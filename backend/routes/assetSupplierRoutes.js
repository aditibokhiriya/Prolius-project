const express = require('express');
const router = express.Router();
const AssetSupplier = require('../models/AssetSupplier');

// Get all suppliers
router.get('/', async (req, res) => {
  try {
    const suppliers = await AssetSupplier.find().sort({ name: 1 });
    res.json(suppliers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create a supplier
router.post('/', async (req, res) => {
  try {
    const supplier = new AssetSupplier({ name: req.body.name });
    const newSupplier = await supplier.save();
    res.status(201).json(newSupplier);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete a supplier
router.delete('/:id', async (req, res) => {
  try {
    await AssetSupplier.findByIdAndDelete(req.params.id);
    res.json({ message: 'Supplier deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
