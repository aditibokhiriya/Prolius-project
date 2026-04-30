const express = require('express');
const router = express.Router();
const {
  getAssetChecks,
  getAssetCheckById,
  createAssetCheck,
  updateAssetCheck,
  deleteAssetCheck,
} = require('../controllers/assetCheckController');

// @desc    List all / Create
// @route   GET  /api/asset-checks
// @route   POST /api/asset-checks
router.route('/')
  .get(getAssetChecks)
  .post(createAssetCheck);

// @desc    Get / Update / Delete single
// @route   GET    /api/asset-checks/:id
// @route   PUT    /api/asset-checks/:id
// @route   DELETE /api/asset-checks/:id
router.route('/:id')
  .get(getAssetCheckById)
  .put(updateAssetCheck)
  .delete(deleteAssetCheck);

module.exports = router;
