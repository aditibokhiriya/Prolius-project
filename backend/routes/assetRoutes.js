const express = require('express');
const router = express.Router();
const { getAssets, createAsset, getAssetsWithStats, getAssetById, updateAsset, deleteAsset } = require('../controllers/assetController');

// Must be before /:id to avoid conflict
router.get('/with-stats', getAssetsWithStats);

router.route('/')
  .get(getAssets)
  .post(createAsset);

router.route('/:id')
  .get(getAssetById)
  .put(updateAsset)
  .delete(deleteAsset);

module.exports = router;
