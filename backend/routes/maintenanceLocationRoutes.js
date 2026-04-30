const express = require('express');
const router = express.Router();
const MaintenanceLocation = require('../models/MaintenanceLocation');

// Get all locations
router.get('/', async (req, res) => {
  try {
    const locations = await MaintenanceLocation.find().sort({ name: 1 });
    res.json(locations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add a location
router.post('/', async (req, res) => {
  try {
    const location = await MaintenanceLocation.create(req.body);
    res.status(201).json(location);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete a location
router.delete('/:id', async (req, res) => {
  try {
    const location = await MaintenanceLocation.findByIdAndDelete(req.params.id);
    if (!location) return res.status(404).json({ message: 'Location not found' });
    res.json({ message: 'Location deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
