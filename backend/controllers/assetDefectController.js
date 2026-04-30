const AssetDefect = require('../models/AssetDefect');
const AssetDefectHistory = require('../models/AssetDefectHistory');

const generateDfId = async () => {
  const count = await AssetDefect.countDocuments();
  return `AD-${String(count + 1).padStart(4, '0')}`;
};

// GET /api/asset-defect  (with optional filters)
const getAssetDefects = async (req, res) => {
  try {
    const { region, allocatedTo, status, dateFrom, dateTo, assetNumber, dfId, createdBy } = req.query;
    const filter = {};

    if (region && region !== 'All regions') filter.region = region;
    if (allocatedTo) filter.allocatedTo = { $regex: allocatedTo, $options: 'i' };
    if (status && status !== 'All') filter.status = status;
    if (assetNumber) filter.assetNumber = { $regex: assetNumber, $options: 'i' };
    if (dfId) filter.dfId = { $regex: dfId, $options: 'i' };
    if (createdBy) filter.createdBy = { $regex: createdBy, $options: 'i' };

    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    const defects = await AssetDefect.find(filter)
      .populate('asset', 'assetNumber name region type status')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(defects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/asset-defect/:id
const getAssetDefectById = async (req, res) => {
  try {
    const defect = await AssetDefect.findById(req.params.id)
      .populate('asset', 'assetNumber name region type status');
    if (!defect) return res.status(404).json({ message: 'Defect not found' });
    res.json(defect);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/asset-defect
const createAssetDefect = async (req, res) => {
  try {
    const resolvedDfId = req.body.dfId || (await generateDfId());
    const defectData = { ...req.body, dfId: resolvedDfId };

    // Auto-link asset if only assetNumber is provided
    if (!defectData.asset && defectData.assetNumber) {
      const Asset = require('../models/Asset');
      const asset = await Asset.findOne({
        assetNumber: { $regex: `^${defectData.assetNumber.trim().replace(/\s+/g, '\\s*')}$`, $options: 'i' }
      });
      if (asset) defectData.asset = asset._id;
    }

    const defect = await AssetDefect.create(defectData);

    // Add initial history entry
    defect.history.push({
      user: req.body.createdBy || 'System',
      userEmail: req.body.createdByEmail || '',
      action: 'created asset defect',
      note: req.body.description || '',
      createdAt: new Date(),
    });
    await defect.save();

    res.status(201).json(defect);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// PUT /api/asset-defect/:id
const updateAssetDefect = async (req, res) => {
  try {
    const defect = await AssetDefect.findById(req.params.id);
    if (!defect) return res.status(404).json({ message: 'Defect not found' });

    // Track who last modified
    const { lastModifiedBy, lastModifiedEmail, status, description } = req.body;

    const updatedDefect = await AssetDefect.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    // Append history entry if status changed
    if (status && status !== defect.status) {
      updatedDefect.history.push({
        user:      lastModifiedBy || defect.lastModifiedBy || defect.createdBy || 'System',
        userEmail: lastModifiedEmail || defect.lastModifiedEmail || defect.createdByEmail || '',
        action:    `set defect status to "${status}"`,
        note:      req.body.remarks || '',
        createdAt: new Date(),
      });
      await updatedDefect.save();
    }

    res.json(updatedDefect);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// POST /api/asset-defect/:id/comments
const addAssetDefectComment = async (req, res) => {
  try {
    const defect = await AssetDefect.findById(req.params.id);
    if (!defect) return res.status(404).json({ message: 'Defect not found' });

    const { text, user, userEmail } = req.body;
    let fileName = req.body.fileName || '';
    let fileUrl = '';
    
    if (req.file) {
      const BASE_URL = process.env.BASE_URL || 'http://localhost:5001';
      fileUrl = `${BASE_URL}/uploads/${req.file.filename}`;
      fileName = req.file.originalname;
    }

    // Add comment
    defect.comments.push({ text, user, userEmail, fileName, fileUrl, date: new Date() });

    // Also add to embedded history
    defect.history.push({
      user:      user || 'System',
      userEmail: userEmail || '',
      action:    fileUrl ? `added comment with file: ${fileName}` : 'added comment',
      note:      fileUrl ? `${text}\nFile attached: ${fileUrl}` : text,
      createdAt: new Date(),
    });

    await defect.save();
    res.status(201).json(defect);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE /api/asset-defect/:id
const deleteAssetDefect = async (req, res) => {
  try {
    const defect = await AssetDefect.findById(req.params.id);
    if (!defect) return res.status(404).json({ message: 'Defect not found' });
    await AssetDefect.findByIdAndDelete(req.params.id);
    res.json({ message: 'Defect deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAssetDefects,
  createAssetDefect,
  updateAssetDefect,
  getAssetDefectById,
  addAssetDefectComment,
  deleteAssetDefect,
};
