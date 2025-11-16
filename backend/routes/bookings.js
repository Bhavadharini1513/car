const express = require('express');
const Booking = require('../models/Booking');
const Car = require('../models/Car');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Create booking (user only)
router.post('/', protect, authorize('user'), async (req, res) => {
  try {
    const { carId, startTime, endTime } = req.body;
    const car = await Car.findById(carId);
    if (!car) return res.status(404).json({ message: 'Car not found' });

    // Calculate total cost (assuming rate is per hour)
    const hours = (new Date(endTime) - new Date(startTime)) / (1000 * 60 * 60);
    const totalCost = hours * car.rate;

    const booking = await Booking.create({
      user: req.user._id,
      car: carId,
      startTime,
      endTime,
      totalCost
    });

    res.status(201).json(booking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get user's bookings
router.get('/my-bookings', protect, authorize('user'), async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id }).populate('car', 'type imageUrl rate');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all bookings (for admin/owner, but since no admin, maybe owner can see bookings for their cars)
router.get('/', protect, authorize('owner'), async (req, res) => {
  try {
    const bookings = await Booking.find({}).populate('car user', 'type name email');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update booking status (owner only)
router.put('/:id', protect, authorize('owner'), async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // Check if owner owns the car
    const car = await Car.findById(booking.car);
    if (car.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updatedBooking = await Booking.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json(updatedBooking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
