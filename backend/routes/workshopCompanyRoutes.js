const express = require('express');
const router = express.Router();
const WorkshopCompany = require('../models/WorkshopCompany');

// GET all companies
router.get('/', async (req, res) => {
  try {
    const companies = await WorkshopCompany.find().sort({ name: 1 });
    res.json(companies);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create company
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ message: 'Company name is required' });
    const existing = await WorkshopCompany.findOne({ name: name.trim() });
    if (existing) return res.status(409).json({ message: 'Company already exists' });
    const company = await WorkshopCompany.create({ name: name.trim() });
    res.status(201).json(company);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE company
router.delete('/:id', async (req, res) => {
  try {
    await WorkshopCompany.findByIdAndDelete(req.params.id);
    res.json({ message: 'Company deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
