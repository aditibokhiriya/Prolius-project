const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { getEvents, createEvent, deleteEvent, uploadPlanningFile } = require('../controllers/planningController');

// Multer setup
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`),
});
const upload = multer({ storage });

router.route('/')
  .get(getEvents)
  .post(createEvent);

router.post('/upload', upload.single('file'), uploadPlanningFile);

// Vehicle-specific planning image upload
router.post('/image', upload.single('file'), async (req, res) => {
  try {
    const { vehicleId, fileName } = req.body;
    if (!vehicleId) return res.status(400).json({ message: 'vehicleId is required' });
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const BASE_URL = process.env.BASE_URL || 'http://localhost:5001';
    const fileUrl = `${BASE_URL}/uploads/${req.file.filename}`;
    const Vehicle = require('../models/Vehicle');
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    const entry = { type: 'image', fileUrl, fileName: fileName || req.file.originalname, createdAt: new Date(), createdBy: 'System User' };
    vehicle.planningHistory = [...(vehicle.planningHistory || []), entry];
    await vehicle.save();
    res.json({ message: 'Image saved', fileUrl, entry });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get planning comments for a vehicle
router.get('/:vehicleId/comments', async (req, res) => {
  try {
    const Vehicle = require('../models/Vehicle');
    const vehicle = await Vehicle.findById(req.params.vehicleId);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    res.json(vehicle.planningHistory || []);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Add planning comment for a vehicle
router.post('/:vehicleId/comments', async (req, res) => {
  try {
    const { comment, fileName, fileUrl, createdBy } = req.body;
    const Vehicle = require('../models/Vehicle');
    const vehicle = await Vehicle.findById(req.params.vehicleId);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    const entry = { type: 'comment', comment, fileName, fileUrl, createdBy: createdBy || 'System User', createdAt: new Date() };
    vehicle.planningHistory = [...(vehicle.planningHistory || []), entry];
    await vehicle.save();
    res.json({ message: 'Comment saved', entry });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.route('/:id')
  .delete(deleteEvent);

module.exports = router;
