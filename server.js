require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const cors = require('cors');
const path = require('path');
const { Readable } = require('stream');
const Registration = require('./models/Registration');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Configure Cloudinary
const isCloudinaryConfigured = 
  process.env.CLOUDINARY_CLOUD_NAME && 
  process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name' &&
  process.env.CLOUDINARY_API_KEY && 
  process.env.CLOUDINARY_API_KEY !== 'your_api_key' &&
  process.env.CLOUDINARY_API_SECRET && 
  process.env.CLOUDINARY_API_SECRET !== 'your_api_secret';

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
  console.log('Cloudinary successfully configured.');
} else {
  console.warn('WARNING: Cloudinary credentials are not fully configured in .env. Image uploads will fail until configured.');
}

// Connect to MongoDB
const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/gurmat_camp';
console.log('Connecting to MongoDB at:', mongoUri);
mongoose.connect(mongoUri)
  .then(() => console.log('Connected to MongoDB successfully.'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    console.warn('Ensure MongoDB is running locally, or configure MONGO_URI in .env file.');
  });

// Multer Config for memory storage, 5MB file limit
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    // Only accept images
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
}).single('photo');

// Helper to upload buffer to Cloudinary
const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    if (!isCloudinaryConfigured) {
      return reject(new Error('Cloudinary credentials are not configured in the .env file. Please configure them to upload images.'));
    }
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'gurmat_camp_2026' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    Readable.from(buffer).pipe(stream);
  });
};

// Route: Get all registrations (Optional, useful for admin/debugging)
app.get('/api/registrations', async (req, res) => {
  try {
    const regs = await Registration.find().sort({ createdAt: -1 });
    res.json(regs);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error retrieving registrations.', error: error.message });
  }
});

// Route: Submit registration
app.post('/api/register', (req, res) => {
  // Use multer upload handler
  upload(req, res, async (err) => {
    // Handle multer specific errors
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: 'File size too large. Max limit is 5MB.' });
      }
      return res.status(400).json({ success: false, message: err.message });
    }

    try {
      const {
        name,
        age,
        gender,
        address,
        fatherName,
        motherName,
        contactNumber,
        parentSignature,
        emergencyContact
      } = req.body;

      // Server-side validation
      const errors = [];
      if (!name || !name.trim()) errors.push('Name is required');
      if (!age) errors.push('Age is required');
      if (!gender) errors.push('Gender is required');
      if (!address || !address.trim()) errors.push('Address is required');
      if (!fatherName || !fatherName.trim()) errors.push("Father's Name is required");
      if (!motherName || !motherName.trim()) errors.push("Mother's Name is required");
      if (!contactNumber || !contactNumber.trim()) errors.push('Contact Number is required');
      if (!parentSignature || !parentSignature.trim()) errors.push("Parent's Signature is required");

      const ageNum = parseInt(age);
      if (isNaN(ageNum) || ageNum < 4 || ageNum > 30) {
        errors.push('Age must be between 4 and 30');
      }

      if (gender && !['Male', 'Female', 'Other'].includes(gender)) {
        errors.push('Gender must be Male, Female, or Other');
      }

      if (errors.length > 0) {
        return res.status(400).json({ success: false, message: 'Validation failed', errors });
      }

      let photoUrl = '';
      let photoPublicId = '';

      // Upload to Cloudinary if file present
      if (req.file) {
        try {
          const uploadResult = await uploadToCloudinary(req.file.buffer);
          photoUrl = uploadResult.secure_url;
          photoPublicId = uploadResult.public_id;
        } catch (uploadError) {
          console.error('Cloudinary upload failure:', uploadError);
          return res.status(500).json({ 
            success: false, 
            message: 'Failed to upload photo to Cloudinary. Check server logs or configure .env credentials.',
            error: uploadError.message 
          });
        }
      }

      // Save to MongoDB
      const newRegistration = new Registration({
        name: name.trim(),
        age: ageNum,
        gender,
        address: address.trim(),
        fatherName: fatherName.trim(),
        motherName: motherName.trim(),
        contactNumber: contactNumber.trim(),
        parentSignature: parentSignature.trim(),
        emergencyContact: emergencyContact ? emergencyContact.trim() : undefined,
        photoUrl,
        photoPublicId
      });

      await newRegistration.save();

      res.status(201).json({
        success: true,
        message: 'Registration successful!',
        data: newRegistration
      });

    } catch (dbError) {
      console.error('Database save error:', dbError);
      res.status(500).json({ 
        success: false, 
        message: 'Database insertion error. Ensure MongoDB is running and your connection is valid.', 
        error: dbError.message 
      });
    }
  });
});

// Serve Frontend (Root Route)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Serve Admin Frontend
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Admin data retrieval endpoint
app.post('/api/admin/data', async (req, res) => {
  try {
    const { username, password } = req.body;
    const adminUser = process.env.ADMIN_USERNAME || 'admin';
    const adminPass = process.env.ADMIN_PASSWORD || 'admin123';

    if (username === adminUser && password === adminPass) {
      const regs = await Registration.find().sort({ createdAt: -1 });
      res.json({ success: true, data: regs });
    } else {
      res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error retrieving data.', error: error.message });
  }
});

// Route: Delete registration (Admin authorized)
app.post('/api/admin/delete/:id', async (req, res) => {
  try {
    const { username, password } = req.body;
    const adminUser = process.env.ADMIN_USERNAME || 'admin';
    const adminPass = process.env.ADMIN_PASSWORD || 'admin123';

    if (username === adminUser && password === adminPass) {
      const regId = req.params.id;
      const deletedReg = await Registration.findByIdAndDelete(regId);
      if (!deletedReg) {
        return res.status(404).json({ success: false, message: 'Registration not found.' });
      }
      res.json({ success: true, message: 'Registration deleted successfully.' });
    } else {
      res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error deleting registration.', error: error.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});

// Self-polling mechanism to keep the Render instance active
const https = require('https');
setInterval(() => {
  https.get('https://kirtanupdate.onrender.com/', (res) => {
    console.log(`Self-ping status: ${res.statusCode}`);
  }).on('error', (err) => {
    console.error(`Self-ping failed: ${err.message}`);
  });
}, 3 * 60 * 1000); // 3 minutes (180,000 ms)
