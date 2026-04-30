const express = require('express');
const router = express.Router();
const AssetMaintenance = require('../models/AssetMaintenance');

// GET all maintenance records for an asset
router.get('/', async (req, res) => {
  try {
    const { assetId, assetNumber, maintenanceEvent, status } = req.query;
    const query = {};
    if (assetId)          query.assetId = assetId;
    if (assetNumber)      query.assetNumber = { $regex: assetNumber, $options: 'i' };
    if (maintenanceEvent) query.maintenanceEvent = { $regex: maintenanceEvent, $options: 'i' };
    if (status)           query.status = status;
    const records = await AssetMaintenance.find(query).sort({ eventDate: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create new maintenance record
router.post('/', async (req, res) => {
  try {
    const record = await AssetMaintenance.create(req.body);
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update
router.put('/:id', async (req, res) => {
  try {
    req.body.modifiedDate = new Date();
    const record = await AssetMaintenance.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!record) return res.status(404).json({ message: 'Not found' });
    res.json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE
router.delete('/:id', async (req, res) => {
  try {
    await AssetMaintenance.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
