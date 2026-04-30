const AssetCheck = require('../models/AssetCheck');

// @desc    Get all asset checks (with optional filters)
// @route   GET /api/asset-checks
const getAssetChecks = async (req, res) => {
  try {
    const { region, checkType, checkResult, assetNumber, createdBy, dateFrom, dateTo } = req.query;

    const query = {};

    if (region && region !== 'All regions') {
      query.region = { $regex: region, $options: 'i' };
    }
    if (checkType) {
      query.checkType = { $regex: checkType, $options: 'i' };
    }
    if (checkResult) {
      query.checkResult = { $regex: checkResult, $options: 'i' };
    }
    if (assetNumber) {
      query.assetNumber = { $regex: assetNumber, $options: 'i' };
    }
    if (createdBy) {
      query.createdBy = { $regex: createdBy, $options: 'i' };
    }
    if (dateFrom || dateTo) {
      query.createdAt = {};
      if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
      if (dateTo) query.createdAt.$lte = new Date(new Date(dateTo).setHours(23, 59, 59, 999));
    }

    const checks = await AssetCheck.find(query)
      .populate('asset', 'assetNumber name region type status')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(checks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get a single asset check by ID or checkId
// @route   GET /api/asset-checks/:id
const getAssetCheckById = async (req, res) => {
  try {
    let check;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      check = await AssetCheck.findById(req.params.id);
    }
    if (!check) {
      check = await AssetCheck.findOne({ checkId: req.params.id });
    }
    if (!check) return res.status(404).json({ message: 'Asset check not found' });

    const obj = check.toObject();

    // If checkItems is empty, populate with default asset check categories
    if (!obj.checkItems || obj.checkItems.length === 0) {
      obj.checkItems = [
        {
          category: 'General Condition',
          items: [
            { defect: 'Body damage', result: 'No defect', comment: '' },
            { defect: 'Corrosion', result: 'No defect', comment: '' },
            { defect: 'Paintwork condition', result: 'No defect', comment: '' },
          ],
        },
        {
          category: 'Safety Equipment',
          items: [
            { defect: 'Safety valves present', result: 'No defect', comment: '' },
            { defect: 'Emergency equipment', result: 'No defect', comment: '' },
            { defect: 'Warning signs', result: 'No defect', comment: '' },
          ],
        },
        {
          category: 'Mechanical',
          items: [
            { defect: 'Brakes operational', result: 'No defect', comment: '' },
            { defect: 'Tyres condition', result: 'No defect', comment: '' },
            { defect: 'Lights working', result: 'No defect', comment: '' },
          ],
        },
        {
          category: 'Documentation',
          items: [
            { defect: 'Test certificates present', result: 'No defect', comment: '' },
            { defect: 'Inspection records up to date', result: 'No defect', comment: '' },
          ],
        },
      ];
    }

    res.json(obj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create an asset check
// @route   POST /api/asset-checks
const createAssetCheck = async (req, res) => {
  try {
    const checkData = { ...req.body };
    if (!checkData.checkId) {
      const count = await AssetCheck.countDocuments();
      checkData.checkId = `AC-${String(count + 1).padStart(4, '0')}`;
    }

    // Auto-link asset if only assetNumber is provided
    if (!checkData.asset && checkData.assetNumber) {
      const Asset = require('../models/Asset');
      const asset = await Asset.findOne({
        assetNumber: { $regex: `^${checkData.assetNumber.trim().replace(/\s+/g, '\\s*')}$`, $options: 'i' }
      });
      if (asset) checkData.asset = asset._id;
    }

    const check = await AssetCheck.create(checkData);
    res.status(201).json(check);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update an asset check
// @route   PUT /api/asset-checks/:id
const updateAssetCheck = async (req, res) => {
  try {
    req.body.lastModifiedDate = new Date().toISOString();
    const check = await AssetCheck.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!check) return res.status(404).json({ message: 'Asset check not found' });
    res.json(check);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete an asset check
// @route   DELETE /api/asset-checks/:id
const deleteAssetCheck = async (req, res) => {
  try {
    const check = await AssetCheck.findByIdAndDelete(req.params.id);
    if (!check) return res.status(404).json({ message: 'Asset check not found' });
    res.json({ message: 'Asset check deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAssetChecks,
  getAssetCheckById,
  createAssetCheck,
  updateAssetCheck,
  deleteAssetCheck,
};
