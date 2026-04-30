const express = require('express');
const router = express.Router();
const AssetDocument = require('../models/AssetDocument');
router.get('/', async (req, res) => {
  try {
    const { assetId } = req.query;
    const query = assetId ? { assetId } : {};
    const records = await AssetDocument.find(query).sort({ createdAt: -1 });
    res.json(records);
  } catch (err) { res.status(500).json({ message: err.message }); }
});
router.post('/', async (req, res) => {
  try {
    const record = await AssetDocument.create(req.body);
    res.status(201).json(record);
  } catch (err) { res.status(400).json({ message: err.message }); }
});
router.delete('/:id', async (req, res) => {
  try {
    await AssetDocument.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});
module.exports = router;
