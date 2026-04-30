const express = require('express');
const router = express.Router();
const Vehicle = require('../models/Vehicle');
const VehicleProfile = require('../models/vehicleProfileModel');
const { protect } = require('../middleware/authMiddleware');

let VehicleCheck, Defect;
try { VehicleCheck = require('../models/VehicleCheck'); } catch { VehicleCheck = null; }
try { Defect = require('../models/Defect'); } catch { Defect = null; }

// ─── helpers ──────────────────────────────────────────────────────────────────
const normaliseStatus = (s = '') => {
  const l = s.toLowerCase();
  if (l === 'vor')         return 'VOR';
  if (l === 'maintenance') return 'Maintenance';
  if (l === 'active')      return 'Roadworthy';
  return s || 'Roadworthy';
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Derive category from type when DB field is empty
const CATEGORY_MAP = {
  HGV:     { category: 'Heavy Goods Vehicle',  subCategory: 'Articulated' },
  LGV:     { category: 'Light Goods Vehicle',  subCategory: 'Box Van' },
  Van:     { category: 'Light Commercial',     subCategory: 'Panel Van' },
  Tractor: { category: 'Agricultural',         subCategory: 'Unit Tractor' },
  Trailer: { category: 'Trailer',              subCategory: 'Curtain Side' },
  Car:     { category: 'Passenger Vehicle',    subCategory: 'Saloon' },
};
const resolveCategory = (v, profile) => {
  const cat = v.category || profile?.category || CATEGORY_MAP[v.type]?.category || 'Fleet Vehicle';
  const sub = v.subCategory || profile?.subCategory || CATEGORY_MAP[v.type]?.subCategory || 'Standard';
  return { category: cat, subCategory: sub };
};

// @desc    Search vehicles with filters + enrichment
// @route   GET /api/vehicle-search
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const {
      registration, vehicleStatus, region,
      manufacturer, model, type, checkedToday,
      lastName, fuelType, division, entity, category,
    } = req.query;

    const query = {};
    if (registration) query.registrationNumber = { $regex: escapeRegex(registration.trim()), $options: 'i' };
    if (region)       query.region    = { $regex: '^' + escapeRegex(region.trim()),       $options: 'i' };
    if (manufacturer) query.make      = { $regex: '^' + escapeRegex(manufacturer.trim()), $options: 'i' };
    if (model)        query.model     = { $regex: '^' + escapeRegex(model.trim()),        $options: 'i' };
    if (type)         query.type      = { $regex: '^' + escapeRegex(type.trim()),         $options: 'i' };
    if (fuelType)     query.fuelType  = { $regex: '^' + escapeRegex(fuelType.trim()),     $options: 'i' };
    if (division)     query.division  = { $regex: '^' + escapeRegex(division.trim()),     $options: 'i' };
    if (entity)       query.entity    = { $regex: '^' + escapeRegex(entity.trim()),       $options: 'i' };
    if (category)     query.category  = { $regex: '^' + escapeRegex(category.trim()),     $options: 'i' };
    if (vehicleStatus) {
      const s = vehicleStatus.trim().toLowerCase();
      if (s === 'vor')              query.status = 'vor';
      else if (s === 'maintenance') query.status = 'maintenance';
      else                          query.status = 'active';
    }
    if (lastName) query.nominatedDriverName = { $regex: escapeRegex(lastName.trim()), $options: 'i' };

    const vehicles = await Vehicle.find(query)
      .populate('owner', 'username email')
      .populate('assignedDriver', 'name licenseNumber')
      .sort({ registrationNumber: 1 })
      .limit(100);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const enriched = await Promise.all(vehicles.map(async (v) => {
      const vObj = v.toObject();

      // Enrich with vehicle profile
      const profile = await VehicleProfile.findOne({
        manufacturer: { $regex: '^' + escapeRegex(v.make || ''), $options: 'i' },
        model:        { $regex: '^' + escapeRegex(v.model || ''), $options: 'i' },
      }).lean();

      const resolved   = resolveCategory(v, profile);
      vObj.category    = resolved.category;
      vObj.subCategory = resolved.subCategory;
      vObj.profileType = profile?.type || v.type || '';

      // Checked today flag
      if (VehicleCheck) {
        const check = await VehicleCheck.findOne({
          registration: v.registrationNumber,
          createdAt: { $gte: today },
        }).lean();
        vObj.checkedToday = check ? 'Yes' : 'No';
      } else {
        vObj.checkedToday = 'No';
      }

      vObj.vehicleStatus = normaliseStatus(v.status);
      vObj.profileId = profile?._id || null;
      return vObj;
    }));

    const result = checkedToday
      ? enriched.filter(v => v.checkedToday.toLowerCase() === checkedToday.toLowerCase())
      : enriched;

    res.status(200).json(result);
  } catch (error) {
    console.error('GET /api/vehicle-search error:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Get distinct filter values for dropdowns
// @route   GET /api/vehicle-search/filters
// @access  Private
router.get('/filters', protect, async (req, res) => {
  try {
    const [regions, manufacturers, models, types, statuses, fuelTypes, divisions, entities, categories, subCategories] = await Promise.all([
      Vehicle.distinct('region').then(r => r.filter(Boolean).sort()),
      Vehicle.distinct('make').then(r => r.filter(Boolean).sort()),
      Vehicle.distinct('model').then(r => r.filter(Boolean).sort()),
      Vehicle.distinct('type').then(r => r.filter(Boolean).sort()),
      Vehicle.distinct('status').then(r => r.filter(Boolean).sort()),
      Vehicle.distinct('fuelType').then(r => r.filter(Boolean).sort()),
      Vehicle.distinct('division').then(r => r.filter(Boolean).sort()),
      Vehicle.distinct('entity').then(r => r.filter(Boolean).sort()),
      Vehicle.distinct('category').then(r => r.filter(Boolean).sort()),
      Vehicle.distinct('subCategory').then(r => r.filter(Boolean).sort()),
    ]);
    res.status(200).json({ regions, manufacturers, models, types, statuses, fuelTypes, divisions, entities, categories, subCategories });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Find vehicle by exact registration number → returns { _id, registrationNumber }
// @route   GET /api/vehicle-search/by-registration/:reg
// @access  Private
router.get('/by-registration/:reg', protect, async (req, res) => {
  try {
    const vehicle = await Vehicle.findOne({
      registrationNumber: { $regex: `^${escapeRegex(req.params.reg.trim()).replace(/\s+/g, '\\s*')}$`, $options: 'i' },
    }).select('_id registrationNumber make model status region').lean();
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    res.status(200).json(vehicle);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Get single vehicle detail (enriched) for Vehicle Search detail page
// @route   GET /api/vehicle-search/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id)
      .populate('owner', 'username email')
      .populate('assignedDriver', 'name licenseNumber')
      .lean();

    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });

    // Enrich with profile
    const profile = await VehicleProfile.findOne({
      manufacturer: { $regex: '^' + escapeRegex(vehicle.make || ''), $options: 'i' },
      model:        { $regex: '^' + escapeRegex(vehicle.model || ''), $options: 'i' },
    }).lean();

    const resolvedSingle = resolveCategory(vehicle, profile);
    vehicle.category    = resolvedSingle.category;
    vehicle.subCategory = resolvedSingle.subCategory;
    vehicle.profileType = profile?.type || vehicle.type || '';
    vehicle.vehicleStatus = normaliseStatus(vehicle.status);

    // Attach recent checks (last 20)
    if (VehicleCheck) {
      vehicle.recentChecks = await VehicleCheck.find({ registration: vehicle.registrationNumber })
        .sort({ createdAt: -1 }).limit(20).lean();
    } else {
      vehicle.recentChecks = [];
    }

    // Attach recent defects (last 20)
    if (Defect) {
      vehicle.recentDefects = await Defect.find({ registration: vehicle.registrationNumber })
        .sort({ createdAt: -1 }).limit(20).lean();
    } else {
      vehicle.recentDefects = [];
    }

    // Checked today
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (VehicleCheck) {
      const todayCheck = await VehicleCheck.findOne({
        registration: vehicle.registrationNumber,
        createdAt: { $gte: today },
      }).lean();
      vehicle.checkedToday = todayCheck ? 'Yes' : 'No';
    } else {
      vehicle.checkedToday = 'No';
    }

    res.status(200).json(vehicle);
  } catch (error) {
    console.error('GET /api/vehicle-search/:id error:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Update vehicle from Edit page
// @route   PUT /api/vehicle-search/update/:id
// @access  Private
router.put('/update/:id', protect, async (req, res) => {
  try {
    const allowed = [
      'registrationNumber','make','model','year','status','region','division','type',
      'mileage','fuelType','engineType','transmissionType','exteriorColour','interiorColour',
      'vinNumber','chassisNumber','secondaryId','ownershipStatus','usageOverride','supplier',
      'sorn','nominatedDriverName','responsibleOfficer','fuelCardIssued','fuelFobIssued',
      'spareVehicleKey','spareDeadlockKey','contractId','funder','contractType','entity',
      'costCentre','mpg','rdeCompliant','conversion','ifrs16Applicable','advancedCharge',
      'p11dPrice','listPrice','midInsuranceNumber','midCategory','insuranceExcess',
      'breakdownCover','breakdownCoverNote','congestionCharge','congestionChargeNote',
      'roadFeeAddedToInsurance','roadFeeAddedToInsuranceNote','repairMaintenanceLocation',
      'dateAddedToFleet','registrationDate','firstUseInspectionDate','deliveryDate',
      'collectionDate','firstOdometerReading','nextService','annualService','nextMOT',
      'nextLOLER','pmi','tachoCalibration','tax','adrTest','ladenBrakeTest',
      'cambeltChangeDate','compressorService','invertorService','ptoService','tankTest',
      'maintenanceExpiryDate','midRemovedDate','contractStartDate','contractEndDate',
      'contractOriginalEndDate','listPriceNote','manufacturerOptionsPrice',
      'manufacturerOptionsNote','dealerOptionsPrice','dealerOptionsNote',
      'customOptionsPrice','customOptionsNote','paymentScheduleUpfront',
      'paymentScheduleRemaining','frontViewImage','backViewImage',
      'leftViewImage','rightViewImage','vehicleDocuments','planningHistory','assignments',
      'category','subCategory','lastADRTest','lastAnnualService','lastCambeltChange',
      'lastCompressorService','lastInvertorService','lastLadenBrakeTest',
      'lastLOLERTest','lastMaintenance','lastMOT','lastPMI','lastTax',
      'odometerSetting','description','bodyBuilder','grossVehicleWeight','kerbWeight',
      'payload','tyreSizeDrive','tyreSizeSteer','tyrePressureDrive','tyrePressureSteer',
      'nutSize','reTorque','dimensions','oilGrade','tankCapacity','co2Emissions',
      'monthlyVehicleTax','totalMaintenanceBudget','adrTestInterval',
      'cambeltChangeInterval','compressorServiceInterval','invertorServiceInterval',
      'ladenBrakeTestInterval','lolerTestInterval','pmiInterval','ptoServiceInterval',
      'serviceIntervalType','serviceInterval','tankTestInterval','mandatoryReturn',
      'driverHistory', 'statusHistory'
    ];
    const update = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) update[k] = req.body[k]; });
    const updated = await Vehicle.findByIdAndUpdate(req.params.id, { $set: update }, { new: true });
    if (!updated) return res.status(404).json({ message: 'Vehicle not found' });
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Upload document for vehicle
// @route   POST /api/vehicle-search/upload-doc/:id
// @access  Private
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`),
});
const upload = multer({ storage, limits: { fileSize: 20 * 1024 * 1024 } });

const BASE_URL = process.env.BASE_URL || 'http://localhost:5001';

router.post('/upload-doc/:id', protect, upload.single('file'), async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });

    const { section, expiryDate } = req.body;
    const file = req.file;

    if (!file) return res.status(400).json({ message: 'No file uploaded' });

    const newDoc = {
      name: file.originalname,
      url: `${BASE_URL}/uploads/${file.filename}`,
      section: section || 'General',
      size: `${(file.size / 1024).toFixed(2)} KB`,
      uploadedBy: req.user?.username || 'System User',
      expiryDate: expiryDate || null,
      createdAt: new Date(),
    };

    vehicle.vehicleDocuments = vehicle.vehicleDocuments || [];
    vehicle.vehicleDocuments.push(newDoc);
    await vehicle.save();

    res.status(201).json({ message: 'Document uploaded successfully', document: newDoc });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @desc    Get vehicle profile info by vehicle ID (for edit page right panel)
// @route   GET /api/vehicle-search/:id/profile
// @access  Private
router.get('/:id/profile', protect, async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).select('make model').lean();
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });

    const profile = await VehicleProfile.findOne({
      manufacturer: { $regex: '^' + escapeRegex(vehicle.make || ''), $options: 'i' },
      model:        { $regex: '^' + escapeRegex(vehicle.model || ''), $options: 'i' },
    }).lean();

    if (!profile) {
      // Try matching by manufacturer only
      const profileByMake = await VehicleProfile.findOne({
        manufacturer: { $regex: '^' + escapeRegex(vehicle.make || ''), $options: 'i' },
      }).lean();
      return res.status(200).json(profileByMake || null);
    }

    res.status(200).json(profile);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
