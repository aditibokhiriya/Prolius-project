const express = require('express');
const router = express.Router();
const AssetDefect = require('../models/AssetDefect');
const AssetDefectHistory = require('../models/AssetDefectHistory');
const { 
  getAssetDefects, 
  createAssetDefect, 
  updateAssetDefect,
  getAssetDefectById,
  addAssetDefectComment,
  deleteAssetDefect
} = require('../controllers/assetDefectController');

// @desc    Get all asset defects
// @route   GET /api/asset-defect
router.get('/', getAssetDefects);

// @desc    Create a new asset defect
// @route   POST /api/asset-defect
router.post('/', createAssetDefect);

// @desc    Get history for a specific asset defect (MUST be before /:id)
// @route   GET /api/asset-defect/history/:id
router.get('/history/:id', async (req, res) => {
  try {
    const history = await AssetDefectHistory.find({ assetDefectId: req.params.id }).sort({ createdAt: -1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add comment to asset defect (MUST be before /:id)
// @route   POST /api/asset-defect/:id/comments
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const commentsUploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(commentsUploadsDir)) fs.mkdirSync(commentsUploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, commentsUploadsDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\\s+/g, '_')}`)
});
const upload = multer({ storage, limits: { fileSize: 20 * 1024 * 1024 } });

router.post('/:id/comments', upload.single('file'), addAssetDefectComment);

// @desc    Get single asset defect by ID
// @route   GET /api/asset-defect/:id
router.get('/:id', getAssetDefectById);

// @desc    Update asset defect
// @route   PUT /api/asset-defect/:id
router.put('/:id', updateAssetDefect);

// @desc    Delete asset defect
// @route   DELETE /api/asset-defect/:id
router.delete('/:id', deleteAssetDefect);

// @desc    Upload image for asset defect
// @route   POST /api/asset-defect/:id/image
router.post('/:id/image', async (req, res) => {
  try {
    const multer = require('multer');
    const path = require('path');
    const fs = require('fs');
    const uploadsDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
    const storage = multer.diskStorage({
      destination: (req, file, cb) => cb(null, uploadsDir),
      filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`),
    });
    const upload = multer({ storage, limits: { fileSize: 20 * 1024 * 1024 } }).single('image');
    upload(req, res, async (err) => {
      if (err) return res.status(400).json({ message: err.message });
      if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
      const BASE_URL = process.env.BASE_URL || 'http://localhost:5001';
      const imageUrl = `${BASE_URL}/uploads/${req.file.filename}`;
      const defect = await AssetDefect.findByIdAndUpdate(
        req.params.id,
        { $set: { image: imageUrl } },
        { new: true }
      );
      if (!defect) return res.status(404).json({ message: 'Defect not found' });
      res.json({ url: imageUrl, defect });
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
