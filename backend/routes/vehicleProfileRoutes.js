const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const VehicleProfile = require('../models/vehicleProfileModel');
const Vehicle = require('../models/Vehicle');

// @desc    Get all vehicle profiles with computed vehicleCount
// @route   GET /api/vehicle-profiles
router.get('/', async (req, res) => {
  try {
    const { archived } = req.query;
    const filter = archived === 'true' ? {} : { profileStatus: { $ne: 'Inactive' } };
    const profiles = await VehicleProfile.find(filter);

    const profilesWithCount = await Promise.all(
      profiles.map(async (profile) => {
        const count = await Vehicle.countDocuments({
          type: profile.type,
          make: profile.manufacturer,
          model: profile.model,
        });
        const profileObj = profile.toObject();
        profileObj.vehicleCount = count;
        return profileObj;
      })
    );

    res.status(200).json(profilesWithCount);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Create a new vehicle profile
// @route   POST /api/vehicle-profiles
router.post('/', async (req, res) => {
  const { type, category, subCategory, manufacturer, model, fuelType, engineType, profileStatus } = req.body;

  if (!type || !category || !subCategory || !manufacturer || !model || !fuelType || !engineType) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const profile = await VehicleProfile.create({
      type,
      category,
      subCategory,
      manufacturer,
      model,
      fuelType,
      engineType,
      profileStatus: profileStatus || 'Active',
    });
    res.status(201).json(profile);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Get single vehicle profile by ID
// @route   GET /api/vehicle-profiles/:id
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid vehicle profile ID format' });
  }

  try {
    const profile = await VehicleProfile.findById(id);
    if (!profile) return res.status(404).json({ message: 'Vehicle profile not found' });
    res.status(200).json(profile);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Update a vehicle profile
// @route   PUT /api/vehicle-profiles/:id
router.put('/:id', async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid vehicle profile ID format' });
  }

  try {
    // Strip read-only / Mongoose internal fields so they don't cause cast errors
    const { _id, __v, createdAt, updatedAt, vehicleCount, ...updateData } = req.body;

    // Convert numeric string fields to numbers (form inputs return strings)
    const numericFields = [
      'grossVehicleWeight', 'kerbWeight', 'payload',
      'lengthMm', 'widthMm', 'heightMm',
      'mpg', 'co2', 'tankCapacity',
      'monthlyInsuranceCost', 'monthlyVehicleTax', 'totalMaintenanceBudget',
    ];
    numericFields.forEach(field => {
      if (updateData[field] !== undefined && updateData[field] !== '' && updateData[field] !== null) {
        const parsed = Number(updateData[field]);
        updateData[field] = isNaN(parsed) ? null : parsed;
      } else if (updateData[field] === '') {
        updateData[field] = null;
      }
    });

    // Clean up history arrays to prevent Mongoose CastError on empty Date strings
    const cleanHistory = (history) => {
      if (!Array.isArray(history)) return history;
      return history.map(item => {
        const cleaned = { ...item };
        if (cleaned.fromDate === '') cleaned.fromDate = null;
        if (cleaned.toDate === '') cleaned.toDate = null;
        if (cleaned.monthlyCost === '') cleaned.monthlyCost = null;
        else if (cleaned.monthlyCost !== null && cleaned.monthlyCost !== undefined) cleaned.monthlyCost = Number(cleaned.monthlyCost);
        return cleaned;
      });
    };

    const hasInsuranceHistory = Object.prototype.hasOwnProperty.call(req.body, 'insuranceCostsHistory');
    const hasTaxHistory = Object.prototype.hasOwnProperty.call(req.body, 'taxCostsHistory');
    const incHistory = hasInsuranceHistory ? cleanHistory(req.body.insuranceCostsHistory) : undefined;
    const taxHistory = hasTaxHistory ? cleanHistory(req.body.taxCostsHistory) : undefined;

    const profile = await VehicleProfile.findByIdAndUpdate(
      id,
      { 
        $set: updateData,
        ...(hasInsuranceHistory && { insuranceCostsHistory: incHistory || [] }),
        ...(hasTaxHistory && { taxCostsHistory: taxHistory || [] })
      },
      { new: true, runValidators: false }
    );

    if (!profile) return res.status(404).json({ message: 'Vehicle profile not found' });
    res.status(200).json(profile);
  } catch (error) {
    console.error('PUT /vehicle-profiles/:id error:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Delete a vehicle profile
// @route   DELETE /api/vehicle-profiles/:id
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid vehicle profile ID format' });
  }

  try {
    const profile = await VehicleProfile.findByIdAndDelete(id);
    if (!profile) return res.status(404).json({ message: 'Vehicle profile not found' });
    res.status(200).json({ message: 'Vehicle profile deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
