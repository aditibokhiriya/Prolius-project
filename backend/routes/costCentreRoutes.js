const express = require('express');
const router = express.Router();
const CostCentre = require('../models/CostCentre');

// GET all cost centres
router.get('/', async (req, res) => {
  try {
    const items = await CostCentre.find().sort({ name: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create cost centre
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ message: 'Cost centre name is required' });
    const existing = await CostCentre.findOne({ name: name.trim() });
    if (existing) return res.status(409).json({ message: 'Cost centre already exists' });
    const item = await CostCentre.create({ name: name.trim() });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE cost centre
router.delete('/:id', async (req, res) => {
  try {
    await CostCentre.findByIdAndDelete(req.params.id);
    res.json({ message: 'Cost centre deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
