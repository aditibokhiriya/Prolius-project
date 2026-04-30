const VehicleCheck = require('../models/VehicleCheck');
const VehicleLog = require('../models/VehicleLog');

// @desc    Get all vehicle checks
// @route   GET /api/checks
// @access  Public
const getVehicleChecks = async (req, res) => {
  try {
    const checks = await VehicleCheck.find()
      .populate('vehicle', 'registrationNumber make model type status')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(checks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get single vehicle check by id
// @route   GET /api/checks/:id
// @access  Public
const getVehicleCheckById = async (req, res) => {
  try {
    // Handling prototype URL `/checks/1`
    if (req.params.id === '1') {
      const checks = await VehicleCheck.find().sort({ createdAt: -1 });
      if (checks.length > 0) return res.json(checks[0]);
      return res.status(404).json({ message: 'No checks found' });
    }

    // Search by _id if it's a valid 24-character hex string, otherwise search by checkId
    let check;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      check = await VehicleCheck.findById(req.params.id);
    }
    
    if (!check) {
      check = await VehicleCheck.findOne({ checkId: req.params.id });
    }

    if (!check) {
      return res.status(404).json({ message: 'Vehicle Check not found' });
    }
    res.json(check);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update vehicle check
// @route   PUT /api/checks/:id
// @access  Public/Admin
const updateVehicleCheck = async (req, res) => {
  try {
    let checkIdToUpdate = req.params.id;

    // Handling prototype URL `/checks/1`
    if (checkIdToUpdate === '1') {
      const checks = await VehicleCheck.find().sort({ createdAt: -1 });
      if (checks.length > 0) checkIdToUpdate = checks[0]._id;
    }

    let check;
    if (String(checkIdToUpdate).match(/^[0-9a-fA-F]{24}$/)) {
      check = await VehicleCheck.findById(checkIdToUpdate);
    }
    
    if (!check) {
      check = await VehicleCheck.findOne({ checkId: checkIdToUpdate });
    }

    if (!check) {
      return res.status(404).json({ message: 'Vehicle Check not found' });
    }

    const todayDate = new Date();
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const formattedDate = `${String(todayDate.getHours()).padStart(2, '0')}:${String(todayDate.getMinutes()).padStart(2, '0')}:${String(todayDate.getSeconds()).padStart(2, '0')} ${todayDate.getDate()} ${months[todayDate.getMonth()]} ${todayDate.getFullYear()}`;

    // Ensure we don't accidentally update the _id field if it's in the body
    const { _id, createdAt, updatedAt, ...updateFields } = req.body;

    // Explicitly allow only safe fields to be updated
    const allowedFields = [
      'registration', 'checkType', 'type', 'vehicleStatus', 'result',
      'odometer', 'createdBy', 'checkDuration', 'trailerAttached', 'trailerId',
      'category', 'manufacturer', 'model', 'dateAddedToFleet',
      'subCategory', 'trailerAssetNumber',
    ];
    const safeUpdate = {};
    allowedFields.forEach(f => {
      if (updateFields[f] !== undefined) safeUpdate[f] = updateFields[f];
    });

    const updatedData = {
      ...safeUpdate,
      lastModifiedDate: formattedDate,
      lastModifiedBy: req.user?.username || 'Admin User',
    };

    const updatedCheck = await VehicleCheck.findByIdAndUpdate(
      check._id,
      updatedData,
      { new: true }
    );

    res.json(updatedCheck);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Add log to vehicle check
// @route   POST /api/checks/:id/logs
// @access  Public
const addVehicleCheckLog = async (req, res) => {
  try {
    const { comment, fileName, fileData, submittedBy, submittedAt } = req.body;
    let checkId = req.params.id;

    // Handling prototype ID '1'
    if (checkId === '1') {
      const checks = await VehicleCheck.find().sort({ createdAt: -1 });
      if (checks.length > 0) checkId = checks[0]._id;
    }

    const newLog = new VehicleLog({
      checkId,
      comment,
      fileName,
      fileData,
      submittedBy,
      submittedAt
    });

    const savedLog = await newLog.save();
    res.status(201).json(savedLog);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete vehicle check
// @route   DELETE /api/checks/:id
const deleteVehicleCheck = async (req, res) => {
  try {
    const check = await VehicleCheck.findById(req.params.id);

    if (check) {
      await VehicleCheck.deleteOne({ _id: check._id });
      res.json({ message: 'Check removed' });
    } else {
      res.status(404).json({ message: 'Check not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const createVehicleCheck = async (req, res) => {
  try {
    const todayDate = new Date();
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const formattedDate = `${String(todayDate.getHours()).padStart(2, '0')}:${String(todayDate.getMinutes()).padStart(2, '0')}:${String(todayDate.getSeconds()).padStart(2, '0')} ${todayDate.getDate()} ${months[todayDate.getMonth()]} ${todayDate.getFullYear()}`;

    const checkData = {
      ...req.body,
      createdDate: formattedDate,
      lastModifiedDate: formattedDate,
      createdBy: req.body.createdBy || 'Admin User',
      lastModifiedBy: req.body.createdBy || 'Admin User'
    };

    // Auto-link vehicle if only registration is provided
    if (!checkData.vehicle && checkData.registration) {
      const vehicle = await require('../models/Vehicle').findOne({
        registrationNumber: { $regex: `^${checkData.registration.trim().replace(/\s+/g, '\\s*')}$`, $options: 'i' }
      });
      if (vehicle) checkData.vehicle = vehicle._id;
    }

    const newCheck = new VehicleCheck(checkData);
    const savedCheck = await newCheck.save();
    res.status(201).json(savedCheck);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

module.exports = {
  getVehicleChecks,
  getVehicleCheckById,
  updateVehicleCheck,
  addVehicleCheckLog,
  deleteVehicleCheck,
  createVehicleCheck
};
