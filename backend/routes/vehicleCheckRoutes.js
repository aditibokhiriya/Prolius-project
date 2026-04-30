const express = require('express');
const router = express.Router();
const { 
  getVehicleChecks,
  getVehicleCheckById, 
  updateVehicleCheck,
  addVehicleCheckLog,
  deleteVehicleCheck,
  createVehicleCheck
} = require('../controllers/vehicleCheckController');

// @route   GET /api/checks
// @route   POST /api/checks
router.route('/')
  .get(getVehicleChecks)
  .post(createVehicleCheck);

// @desc    Get single check
// @route   GET /api/checks/:id
router.get('/:id', getVehicleCheckById);

// @desc    Update and delete check
// @route   PUT /api/checks/:id
// @route   DELETE /api/checks/:id
router.route('/:id')
  .put(updateVehicleCheck)
  .delete(deleteVehicleCheck);

// @desc    Add log
// @route   POST /api/checks/:id/logs
router.post('/:id/logs', addVehicleCheckLog);

module.exports = router;
