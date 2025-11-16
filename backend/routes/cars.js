const express = require('express');
const Car = require('../models/Car');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all cars (public)
router.get('/', async (req, res) => {
  try {
    const cars = await Car.find({ isAvailable: true }).populate('owner', 'name');
    res.json(cars);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single car (public)
router.get('/:id', async (req, res) => {
  try {
    const car = await Car.findById(req.params.id).populate('owner', 'name');
    if (!car) return res.status(404).json({ message: 'Car not found' });
    res.json(car);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create car (owner only)
router.post('/', protect, authorize('owner'), async (req, res) => {
  try {
    const car = await Car.create({ ...req.body, owner: req.user._id });
    res.status(201).json(car);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update car (owner only, own cars)
router.put('/:id', protect, authorize('owner'), async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: 'Car not found' });
    if (car.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const updatedCar = await Car.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedCar);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete car (owner only, own cars)
router.delete('/:id', protect, authorize('owner'), async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: 'Car not found' });
    if (car.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await Car.findByIdAndDelete(req.params.id);
    res.json({ message: 'Car removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get owner's cars
router.get('/owner/my-cars', protect, authorize('owner'), async (req, res) => {
  try {
    const cars = await Car.find({ owner: req.user._id });
    res.json(cars);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
