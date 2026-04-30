const Asset = require('../models/Asset');
const AssetDefect = require('../models/AssetDefect');
const AssetCheck = require('../models/AssetCheck');

// @desc    Get all assets
// @route   GET /api/assets
const getAssets = async (req, res) => {
  try {
    const { region, division, status, category, search } = req.query;
    let query = {};

    if (region) query.region = region;
    if (division) query.division = division;
    if (status) query.status = status;
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { assetNumber: { $regex: search, $options: 'i' } },
        { serialNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const assets = await Asset.find(query).limit(20);
    res.json(assets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create an asset
// @route   POST /api/assets
const createAsset = async (req, res) => {
  try {
    const asset = await Asset.create(req.body);
    res.status(201).json(asset);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all assets enriched with defect & check counts
// @route   GET /api/assets/with-stats
const getAssetsWithStats = async (req, res) => {
  try {
    const assets = await Asset.find().lean();

    // Get defect and check counts for all assets in parallel
    const enriched = await Promise.all(
      assets.map(async (asset) => {
        const [defectCount, checkCount, lastCheck] = await Promise.all([
          AssetDefect.countDocuments({ asset: asset._id }),
          AssetCheck.countDocuments({ asset: asset._id }),
          AssetCheck.findOne({ asset: asset._id }).sort({ checkDate: -1 }).lean(),
        ]);
        return {
          ...asset,
          defectCount,
          checkCount,
          lastCheckDate: lastCheck ? lastCheck.checkDate : null,
          lastCheckResult: lastCheck ? lastCheck.result : 'N/A',
        };
      })
    );

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get asset by ID
// @route   GET /api/assets/:id
const getAssetById = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id).lean();
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    const [defectCount, checkCount, recentDefects, recentChecks] = await Promise.all([
      AssetDefect.countDocuments({ asset: asset._id }),
      AssetCheck.countDocuments({ asset: asset._id }),
      AssetDefect.find({ asset: asset._id }).sort({ createdAt: -1 }).limit(5).lean(),
      AssetCheck.find({ asset: asset._id }).sort({ checkDate: -1 }).limit(5).lean(),
    ]);

    res.json({
      ...asset,
      defectCount,
      checkCount,
      recentDefects,
      recentChecks,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateAsset = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) return res.status(404).json({ message: 'Asset not found' });

    const updateFields = [
      'name', 'category', 'subCategory', 'manufacturer', 'model', 'odometer',
      'status', 'availability', 'serialNumber', 'assetNumber', 'nextService',
      'nextMOT', 'nextLOLER', 'region', 'division', 'location',
      'adrTest', 'annualService', 'corrosionInspection', 'electricalInspection',
      'ladenBrakeTest', 'loi', 'majorWheelService', 'mot', 'pmi',
      'rubberIntegrityTest', 'tankTest', 'tax',
      'contractStartDate', 'contractEndDate', 'contractOriginalEndDate',
      // New fields
      'ownership', 'checkedToday', 'supplier', 'hireStatus', 'dateAdded',
      'nominatedUser', 'registrationDate', 'replacementDate', 'operatorLicence',
      'contractId', 'poNumber', 'nrmmCompliant', 'euTypeApprovalNumber',
      'weeklyHireCharge', 'repairMaintenanceLocation', 'firstPmiDate',
      'createdBy', 'lastModifiedBy', 'type',
      'fuelType', 'engineType', 'co2',
      'adrTestInterval', 'pmiInterval', 'rubberIntegrityTestInterval',
      'serviceFrequency', 'tankTestInterval',
    ];

    updateFields.forEach(field => {
      if (req.body[field] !== undefined) {
        asset[field] = req.body[field];
      }
    });

    const updatedAsset = await asset.save();
    res.json(updatedAsset);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteAsset = async (req, res) => {
  try {
    const asset = await Asset.findByIdAndDelete(req.params.id);
    if (!asset) return res.status(404).json({ message: 'Asset not found' });
    res.json({ message: 'Asset deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAssets,
  createAsset,
  getAssetsWithStats,
  getAssetById,
  updateAsset,
  deleteAsset,
};
