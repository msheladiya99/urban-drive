const express = require('express');
const router = express.Router();
const Vehicle = require('../models/Vehicle');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// @route GET /api/vehicles
// @desc Get all vehicles (with filters)
router.get('/', async (req, res) => {
  try {
    const { type, minPrice, maxPrice, search } = req.query;
    let query = {};

    if (type && type !== 'all') {
      query.type = type;
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const vehicles = await Vehicle.find(query).populate('owner', 'name email');
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/vehicles/:id
router.get('/:id', async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate('owner', 'name email');
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    res.json(vehicle);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route POST /api/vehicles
router.post('/', protect, upload.array('images', 5), async (req, res) => {
  try {
    const images = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];
    
    const vehicleData = {
      ...req.body,
      owner: req.user._id,
      images,
      features: req.body.features ? JSON.parse(req.body.features) : []
    };

    const vehicle = await Vehicle.create(vehicleData);
    res.status(201).json(vehicle);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route PUT /api/vehicles/:id
router.put('/:id', protect, upload.array('images', 5), async (req, res) => {
  try {
    let vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });

    // Check ownership
    if (vehicle.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this vehicle' });
    }

    let updatedData = { ...req.body };
    
    // Handle images: start with existing ones meant to be kept, then add new ones
    let currentImages = vehicle.images;
    if (req.body.existingImages) {
      currentImages = JSON.parse(req.body.existingImages);
    }
    
    let newImages = [];
    if (req.files && req.files.length > 0) {
      newImages = req.files.map(file => `/uploads/${file.filename}`);
    }
    
    updatedData.images = [...currentImages, ...newImages];
    
    if (req.body.features) {
      updatedData.features = JSON.parse(req.body.features);
    }

    vehicle = await Vehicle.findByIdAndUpdate(req.params.id, updatedData, { new: true });
    res.json(vehicle);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route DELETE /api/vehicles/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });

    // Check ownership
    if (vehicle.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this vehicle' });
    }

    await Vehicle.findByIdAndDelete(req.params.id);
    res.json({ message: 'Vehicle removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
