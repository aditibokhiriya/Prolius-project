const express = require('express');
const router = express.Router();
const {
  getAssetProfiles,
  getAssetProfileById,
  createAssetProfile,
  updateAssetProfile,
  deleteAssetProfile,
} = require('../controllers/assetProfileController');

router.route('/')
  .get(getAssetProfiles)
  .post(createAssetProfile);

router.route('/:id')
  .get(getAssetProfileById)
  .put(updateAssetProfile)
  .delete(deleteAssetProfile);

module.exports = router;
