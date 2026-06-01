const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  age: {
    type: Number,
    required: [true, 'Age is required'],
    min: [4, 'Age must be at least 4'],
    max: [30, 'Age cannot exceed 30']
  },
  gender: {
    type: String,
    required: [true, 'Gender is required'],
    enum: {
      values: ['Male', 'Female', 'Other'],
      message: 'Gender must be Male, Female, or Other'
    }
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true
  },
  fatherName: {
    type: String,
    required: [true, "Father's Name is required"],
    trim: true
  },
  motherName: {
    type: String,
    required: [true, "Mother's Name is required"],
    trim: true
  },
  contactNumber: {
    type: String,
    required: [true, 'Contact Number is required'],
    trim: true
  },
  parentSignature: {
    type: String,
    required: [true, "Parent's Signature is required"],
    trim: true
  },
  emergencyContact: {
    type: String,
    trim: true
  },
  photoUrl: {
    type: String,
    trim: true
  },
  photoPublicId: {
    type: String,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Registration', registrationSchema);
