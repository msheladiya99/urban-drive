const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a title for the vehicle'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Please provide a description'],
  },
  type: {
    type: String,
    required: [true, 'Please provide a vehicle type'],
    enum: ['car', 'motorcycle', 'truck', 'van', 'suv', 'other'],
  },
  price: {
    type: Number,
    required: [true, 'Please provide a price per day'],
  },
  location: {
    type: String,
    required: [true, 'Please provide a location'],
  },
  images: [{
    type: String, // URLs to images
  }],
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  availability: {
    type: Boolean,
    default: true,
  },
  features: [String],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Vehicle', vehicleSchema);
