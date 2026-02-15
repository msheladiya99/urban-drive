const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const { protect } = require('../middleware/auth');

// @route POST /api/bookings
router.post('/', protect, async (req, res) => {
  try {
    const { vehicleId, startDate, endDate } = req.body;

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ message: 'Invalid dates' });
    }

    if (start < new Date().setHours(0,0,0,0)) {
      return res.status(400).json({ message: 'Start date cannot be in the past' });
    }

    if (end <= start) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    if (!vehicle.availability) return res.status(400).json({ message: 'Vehicle not available' });

    // Calculate total price server-side
    const oneDay = 24 * 60 * 60 * 1000;
    const days = Math.round(Math.abs((end - start) / oneDay));
    const totalPrice = days * vehicle.price;

    // Prevent self-booking
    if (vehicle.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot book your own vehicle' });
    }

    const booking = await Booking.create({
      vehicle: vehicleId,
      user: req.user._id,
      startDate,
      endDate,
      totalPrice
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/bookings/my-bookings
router.get('/my-bookings', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('vehicle')
      .sort('-createdAt');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/bookings/manage (for vehicle owners)
router.get('/manage', protect, async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ owner: req.user._id });
    const vehicleIds = vehicles.map(v => v._id);
    
    const bookings = await Booking.find({ vehicle: { $in: vehicleIds } })
      .populate('vehicle')
      .populate('user', 'name email')
      .sort('-createdAt');
      
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route PUT /api/bookings/:id/status
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id).populate('vehicle');
    
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    
    // Check if user is owner of booking or owner of vehicle
    const isOwner = booking.user.toString() === req.user._id.toString();
    const isVehicleOwner = booking.vehicle.owner.toString() === req.user._id.toString();
    
    if (!isOwner && !isVehicleOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    booking.status = status;
    await booking.save();
    
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
