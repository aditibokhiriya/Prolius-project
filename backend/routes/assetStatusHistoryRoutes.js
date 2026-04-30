const express = require('express');
const router = express.Router();
const AssetStatusHistory = require('../models/AssetStatusHistory');
router.get('/', async (req, res) => {
  try {
    const { assetId, assetNumber } = req.query;
    let query = {};
    if (assetId) query.assetId = assetId;
    if (assetNumber) query.assetNumber = assetNumber;
    
    // If both are provided, we should probably search for either?
    // Actually, usually it's one or the other.
    if (assetId && assetNumber) {
        query = { $or: [{ assetId }, { assetNumber }] };
    }
    
    const records = await AssetStatusHistory.find(query).sort({ fromDate: -1 });
    res.json(records);
  } catch (err) { res.status(500).json({ message: err.message }); }
});
router.post('/', async (req, res) => {
  try {
    const record = await AssetStatusHistory.create(req.body);
    res.status(201).json(record);
  } catch (err) { res.status(400).json({ message: err.message }); }
});
router.put('/:id', async (req, res) => {
  try {
    const record = await AssetStatusHistory.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json(record);
  } catch (err) { res.status(400).json({ message: err.message }); }
});
router.delete('/:id', async (req, res) => {
  try {
    await AssetStatusHistory.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});
module.exports = router;
