const express = require('express');
const router = express.Router();
const AssetNominatedUser = require('../models/AssetNominatedUser');

router.get('/', async (req, res) => {
  try {
    const { assetId } = req.query;
    const records = await AssetNominatedUser.find(assetId ? { assetId } : {}).sort({ fromDate: -1 });
    res.json(records);
  } catch (err) { res.status(500).json({ message: err.message }); }
});
router.post('/', async (req, res) => {
  try { res.status(201).json(await AssetNominatedUser.create(req.body)); }
  catch (err) { res.status(400).json({ message: err.message }); }
});
router.delete('/:id', async (req, res) => {
  try { await AssetNominatedUser.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); }
  catch (err) { res.status(500).json({ message: err.message }); }
});
module.exports = router;
