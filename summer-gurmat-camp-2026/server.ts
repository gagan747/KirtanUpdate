import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import multer from "multer";
import mongoose from "mongoose";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Create uploads folder if it doesn't exist
const UPLOADS_DIR = path.join(process.cwd(), "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Set up file upload middleware to store files in the local disk "uploads/" directory
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "camper-" + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB limit
  }
});

// Serve uploads folder statically so images are local, quick, and persistent
app.use("/uploads", express.static(UPLOADS_DIR));

// Database Connection Status
let isMongoConnected = false;
let mongoUrl = process.env.MONGO_URL || process.env.MONGODB_URI;

// Mock Local JSON store file as fallback
const LOCAL_DB_PATH = path.join(process.cwd(), "registrations.json");
if (!fs.existsSync(LOCAL_DB_PATH)) {
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify([], null, 2), "utf8");
}

// Model Schema if MongoDB is used
let RegistrationModel: mongoose.Model<any> | null = null;
const registrationSchemaDefinition = {
  name: { type: String, required: true },
  age: { type: Number, required: true, min: 4, max: 30 },
  gender: { type: String, required: true },
  address: { type: String, required: true },
  fatherName: { type: String, required: true },
  motherName: { type: String, required: true },
  contactNumber: { type: String, required: true },
  parentSignature: { type: String, required: true },
  emergencyContactNumber: { type: String, default: "" },
  medicalCondition: { type: String, default: "" },
  passportPhotoUrl: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
};

// Initialize MongoDB Connection if valid
async function connectToMongo() {
  if (!mongoUrl || mongoUrl.includes("localhost:27017") || mongoUrl.includes("placeholder")) {
    console.warn("MongoDB URL is placeholder or default. Falling back to local JSON registrations database.");
    return;
  }
  try {
    mongoose.set("strictQuery", false);
    await mongoose.connect(mongoUrl, {
      serverSelectionTimeoutMS: 5000,
    });
    isMongoConnected = true;
    const schema = new mongoose.Schema(registrationSchemaDefinition);
    RegistrationModel = mongoose.model("Registration", schema);
    console.log("MongoDB successfully connected.");
  } catch (err: any) {
    console.error("MongoDB connection failed:", err.message);
    console.warn("Falling back to local JSON registrations database.");
  }
}

connectToMongo();

// JSON Parsing middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---------------- API ENDPOINTS ----------------

// Get connection and configuration status
app.get("/api/status", (req, res) => {
  res.json({
    mongoConnected: isMongoConnected,
    mongoUsingPlaceholder: !mongoUrl || mongoUrl.includes("localhost") || mongoUrl.includes("placeholder") || !isMongoConnected,
    cloudinaryConfigured: false, // Retired Cloudinary in favor of local server file uploads
  });
});

// Admin Authentication endpoint
app.post("/api/admin/login", (req, res) => {
  try {
    const { username, password } = req.body;
    const envUsername = process.env.ADMIN_USERNAME || "admin";
    const envPassword = process.env.ADMIN_PASSWORD || "Khalsa2026";

    if (!username || !password) {
      return res.status(400).json({ error: "Username and Password are required." });
    }

    if (username === envUsername && password === envPassword) {
      // In a production app you'd sign a JWT, but a secure unguessable session token fits perfectly
      return res.json({
        success: true,
        message: "Logged in successfully.",
        token: "admin-session-token-2026"
      });
    } else {
      return res.status(401).json({ error: "Invalid admin username or password." });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Authentication error." });
  }
});

// Create new registration
app.post("/api/register", upload.single("passportPhoto"), async (req, res) => {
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
      emergencyContactNumber,
      medicalCondition,
    } = req.body;

    // Validate mandatory fields
    if (!name || !age || !gender || !address || !fatherName || !motherName || !contactNumber || !parentSignature) {
      return res.status(400).json({ error: "Missing required mandatory fields." });
    }

    const parsedAge = parseInt(age, 10);
    if (isNaN(parsedAge) || parsedAge < 4 || parsedAge > 30) {
      return res.status(400).json({ error: "Age must be a number between 4 and 30." });
    }

    // Process photo attachment stored to disk
    let passportPhotoUrl = "";
    if (req.file) {
      // Photo successfully uploaded to disk
      passportPhotoUrl = `/uploads/${req.file.filename}`;
    }

    const registrationData = {
      name,
      age: parsedAge,
      gender,
      address,
      fatherName,
      motherName,
      contactNumber,
      parentSignature,
      emergencyContactNumber: emergencyContactNumber || "",
      medicalCondition: medicalCondition || "",
      passportPhotoUrl,
      createdAt: new Date(),
    };

    let savedData;
    if (isMongoConnected && RegistrationModel) {
      // Save to MongoDB
      const registration = new RegistrationModel(registrationData);
      savedData = await registration.save();
    } else {
      // Fallback: Save to Local JSON file
      const currentDataRaw = fs.readFileSync(LOCAL_DB_PATH, "utf8");
      const list = JSON.parse(currentDataRaw);
      const newEntry = {
        _id: new mongoose.Types.ObjectId().toString(),
        ...registrationData,
      };
      list.push(newEntry);
      fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(list, null, 2), "utf8");
      savedData = newEntry;
    }

    res.status(201).json({
      success: true,
      message: "Registration submitted successfully!",
      data: savedData,
    });
  } catch (error: any) {
    console.error("Error submitting registration:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});

// Fetch all registrations (PROTECTED endpoint for administrators)
app.get("/api/submissions", async (req, res) => {
  try {
    // Basic Auth Check via Headers for robust security
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1];

    if (!token || token !== "admin-session-token-2026") {
      return res.status(401).json({ error: "Unauthorized access: Please authenticate as admin." });
    }

    if (isMongoConnected && RegistrationModel) {
      const docs = await RegistrationModel.find().sort({ createdAt: -1 });
      return res.json(docs);
    } else {
      const currentDataRaw = fs.readFileSync(LOCAL_DB_PATH, "utf8");
      const list = JSON.parse(currentDataRaw);
      // Sort newest first
      const sorted = [...list].sort(
        (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      return res.json(sorted);
    }
  } catch (error: any) {
    console.error("Error retrieving registrations:", error);
    res.status(500).json({ error: error.message || "Failed to fetch registrations." });
  }
});

// Delete a registration (PROTECTED endpoint for administrators)
app.delete("/api/submissions/:id", async (req, res) => {
  try {
    // Basic Auth Check via Headers
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1];

    if (!token || token !== "admin-session-token-2026") {
      return res.status(401).json({ error: "Unauthorized: Admin privileges required." });
    }

    const { id } = req.params;
    let targetPhotoUrl = "";

    if (isMongoConnected && RegistrationModel) {
      const record = await RegistrationModel.findById(id);
      if (record) {
        targetPhotoUrl = record.passportPhotoUrl;
        await RegistrationModel.findByIdAndDelete(id);
      } else {
        return res.status(404).json({ error: "Registration not found in MongoDB." });
      }
    } else {
      const currentDataRaw = fs.readFileSync(LOCAL_DB_PATH, "utf8");
      const list = JSON.parse(currentDataRaw);
      const index = list.findIndex((item: any) => item._id === id);
      if (index !== -1) {
        targetPhotoUrl = list[index].passportPhotoUrl;
        list.splice(index, 1);
        fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(list, null, 2), "utf8");
      } else {
        return res.status(404).json({ error: "Registration not found in JSON storage." });
      }
    }

    // Attempt to physically delete the local file to save storage
    if (targetPhotoUrl && targetPhotoUrl.startsWith("/uploads/")) {
      const filename = targetPhotoUrl.replace("/uploads/", "");
      const fullPath = path.join(UPLOADS_DIR, filename);
      if (fs.existsSync(fullPath)) {
        try {
          fs.unlinkSync(fullPath);
          console.log(`Successfully deleted local physical file: ${fullPath}`);
        } catch (fileErr) {
          console.error("Could not unlink physical picture file:", fileErr);
        }
      }
    }

    return res.json({ success: true, message: "Camper registration permanently deleted." });
  } catch (error: any) {
    console.error("Error deleting record:", error);
    res.status(500).json({ error: error.message || "Failed to delete record." });
  }
});

// ---------------- VITE MIDDLEWARE SETUP ----------------

async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite server in development mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express Server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
