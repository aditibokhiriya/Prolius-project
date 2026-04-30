const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const VehicleMaintenanceEvent = require('../models/VehicleMaintenanceEvent');
const Vehicle = require('../models/Vehicle');

// ── Multer setup ──────────────────────────────────────────────────────────────
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename:    (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`),
});
const upload = multer({ storage, limits: { fileSize: 20 * 1024 * 1024 } });

const BASE_URL = process.env.BASE_URL || 'http://localhost:5001';

// ── GET all events for a vehicle ──────────────────────────────────────────────
// GET /api/vehicle-maintenance?vehicleId=xxx  OR  ?registration=xxx
router.get('/', async (req, res) => {
  try {
    const { vehicleId, registration, event, from, to } = req.query;
    const query = {};
    if (vehicleId)    query.vehicleId  = vehicleId;
    if (registration) query.registration = { $regex: registration, $options: 'i' };
    if (event)        query.maintenanceEvent = { $regex: event, $options: 'i' };
    if (from || to) {
      query.plannedEvent = {};
      if (from) query.plannedEvent.$gte = new Date(from);
      if (to)   query.plannedEvent.$lte = new Date(to);
    }
    const events = await VehicleMaintenanceEvent.find(query).sort({ plannedEvent: -1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET single event ──────────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const ev = await VehicleMaintenanceEvent.findById(req.params.id);
    if (!ev) return res.status(404).json({ message: 'Not found' });
    res.json(ev);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST create event (with optional file upload) ─────────────────────────────
router.post('/', upload.array('files', 10), async (req, res) => {
  try {
    const body = { ...req.body };

    // Parse numeric fields
    ['totalCost', 'labourCost', 'partsCost', 'odometer'].forEach(f => {
      if (body[f] !== undefined && body[f] !== '') body[f] = Number(body[f]);
    });
    if (body.includesVAT !== undefined) body.includesVAT = body.includesVAT === 'true' || body.includesVAT === true;

    // Attach uploaded files
    const files = (req.files || []).map(f => ({
      originalName: f.originalname,
      filePath:     f.path,
      fileUrl:      `${BASE_URL}/uploads/${f.filename}`,
    }));
    if (files.length) body.files = files;
    if (files.length) body.documentsAdded = true;

    body.modifiedDate = new Date();

    const ev = await VehicleMaintenanceEvent.create(body);

    // Update Vehicle's last/next event dates
    await syncVehicleDates(body.vehicleId, body.maintenanceEvent, body.eventDate, body.plannedEvent);

    res.status(201).json(ev);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── PUT update event ──────────────────────────────────────────────────────────
router.put('/:id', upload.array('files', 10), async (req, res) => {
  try {
    const body = { ...req.body };
    ['totalCost', 'labourCost', 'partsCost', 'odometer'].forEach(f => {
      if (body[f] !== undefined && body[f] !== '') body[f] = Number(body[f]);
    });
    if (body.includesVAT !== undefined) body.includesVAT = body.includesVAT === 'true' || body.includesVAT === true;

    const newFiles = (req.files || []).map(f => ({
      originalName: f.originalname,
      filePath:     f.path,
      fileUrl:      `${BASE_URL}/uploads/${f.filename}`,
    }));

    body.modifiedDate = new Date();
    body.modifiedBy   = body.modifiedBy || 'System User';

    const ev = await VehicleMaintenanceEvent.findById(req.params.id);
    if (!ev) return res.status(404).json({ message: 'Not found' });

    if (newFiles.length) {
      body.files = [...(ev.files || []), ...newFiles];
      body.documentsAdded = true;
    }

    const updated = await VehicleMaintenanceEvent.findByIdAndUpdate(req.params.id, body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── DELETE event ──────────────────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    await VehicleMaintenanceEvent.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET 12-month schedule for a vehicle ───────────────────────────────────────
// Returns events grouped by month for the next 12 months
router.get('/schedule/twelve-month', async (req, res) => {
  try {
    const { vehicleId, registration } = req.query;
    if (!vehicleId && !registration) return res.status(400).json({ message: 'vehicleId or registration required' });

    // Build schedule from Vehicle date fields + maintenance events
    let vehicle = null;
    if (vehicleId) vehicle = await Vehicle.findById(vehicleId).lean();
    else vehicle = await Vehicle.findOne({ registrationNumber: { $regex: registration, $options: 'i' } }).lean();

    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });

    const now = new Date();
    const end = new Date(now);
    end.setMonth(end.getMonth() + 12);

    // Collect all date fields from vehicle
    const dateFields = [
      { key: 'adrTest',           label: 'ADR' },
      { key: 'annualService',     label: 'Annual service' },
      { key: 'cambeltChangeDate', label: 'Cambelt change' },
      { key: 'compressorService', label: 'Compressor service' },
      { key: 'invertorService',   label: 'Invertor service' },
      { key: 'ladenBrakeTest',    label: 'Laden brake test' },
      { key: 'nextLOLER',         label: 'LOLER test' },
      { key: 'nextMOT',           label: 'MOT' },
      { key: 'pmi',               label: 'PMI' },
      { key: 'ptoService',        label: 'PTO service' },
      { key: 'nextService',       label: 'Service' },
      { key: 'tachoCalibration',  label: 'Tacho calibration' },
      { key: 'tankTest',          label: 'Tank test' },
      { key: 'tax',               label: 'Tax' },
      { key: 'maintenanceExpiryDate', label: 'Maintenance expiry' },
    ];

    // Also pull from VehicleMaintenanceEvent (incomplete/scheduled future events)
    const query = vehicle._id ? { vehicleId: vehicle._id } : { registration: vehicle.registrationNumber };
    const dbEvents = await VehicleMaintenanceEvent.find({
      ...query,
      $or: [
        { plannedEvent: { $gte: now, $lte: end } },
        { eventDate: { $gte: now, $lte: end } },
      ],
    }).lean();

    // Build month buckets
    const months = [];
    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
      months.push({
        year:   d.getFullYear(),
        month:  d.getMonth(),
        label:  d.toLocaleString('en-GB', { month: 'long', year: 'numeric' }),
        events: [],
      });
    }

    const addToMonth = (date, label) => {
      if (!date) return;
      const d = new Date(date);
      if (isNaN(d.getTime()) || d < now || d > end) return;
      const bucket = months.find(m => m.year === d.getFullYear() && m.month === d.getMonth());
      if (bucket) {
        bucket.events.push({
          label,
          date: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
          rawDate: d,
        });
      }
    };

    // Add vehicle date fields
    dateFields.forEach(({ key, label }) => addToMonth(vehicle[key], label));

    // Add DB maintenance events (avoid duplicates by label+month)
    dbEvents.forEach(ev => {
      const dateToUse = ev.plannedEvent && !isNaN(new Date(ev.plannedEvent).getTime())
        ? ev.plannedEvent
        : ev.eventDate;
      if (dateToUse) {
        const d = new Date(dateToUse);
        const bucket = months.find(m => m.year === d.getFullYear() && m.month === d.getMonth());
        if (bucket) {
          const exists = bucket.events.find(e => e.label === ev.maintenanceEvent);
          if (!exists) {
            bucket.events.push({
              label:   ev.maintenanceEvent,
              date:    d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
              rawDate: d,
            });
          }
        }
      }
    });

    // Sort events within each month by date
    months.forEach(m => m.events.sort((a, b) => a.rawDate - b.rawDate));

    res.json(months);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET maintenance summary (expiry + last event) for a vehicle ───────────────
router.get('/summary/:vehicleId', async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.vehicleId).lean();
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });

    const EVENTS = [
      { key: 'adrTest',           lastKey: 'lastADRTest',          label: 'ADR test' },
      { key: 'annualService',     lastKey: 'lastAnnualService',     label: 'Annual service' },
      { key: 'cambeltChangeDate', lastKey: 'lastCambeltChange',     label: 'Cambelt change' },
      { key: 'compressorService', lastKey: 'lastCompressorService', label: 'Compressor service' },
      { key: 'invertorService',   lastKey: 'lastInvertorService',   label: 'Invertor service' },
      { key: 'ladenBrakeTest',    lastKey: 'lastLadenBrakeTest',    label: 'Laden brake test' },
      { key: 'nextLOLER',         lastKey: 'lastLOLERTest',         label: 'LOLER test' },
      { key: 'maintenanceExpiryDate', lastKey: 'lastMaintenance',   label: 'Maintenance' },
      { key: 'nextMOT',           lastKey: 'lastMOT',               label: 'MOT' },
      { key: 'pmi',               lastKey: 'lastPMI',               label: 'PMI' },
      { key: 'ptoService',        lastKey: null,                    label: 'PTO service' },
      { key: 'nextService',       lastKey: null,                    label: 'Service' },
      { key: 'tachoCalibration',  lastKey: null,                    label: 'Tacho calibration' },
      { key: 'tankTest',          lastKey: null,                    label: 'Tank test' },
      { key: 'tax',               lastKey: 'lastTax',               label: 'Tax' },
    ];

    const now = new Date();
    const soon = new Date(); soon.setDate(soon.getDate() + 30);

    const summary = EVENTS.map(({ key, lastKey, label }) => {
      const nextDate = vehicle[key] ? new Date(vehicle[key]) : null;
      const lastDate = lastKey && vehicle[lastKey] ? new Date(vehicle[lastKey]) : null;

      let status = 'ok';
      if (nextDate) {
        if (nextDate < now)  status = 'overdue';
        else if (nextDate < soon) status = 'due-soon';
      }

      return {
        label,
        nextEvent: nextDate ? nextDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '',
        lastEvent: lastDate ? lastDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '',
        status,
        rawNext: nextDate,
        rawLast: lastDate,
      };
    });

    res.json({
      registration: vehicle.registrationNumber,
      repairMaintenanceLocation: vehicle.repairMaintenanceLocation || '',
      summary,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Helper: sync vehicle date fields after event save ─────────────────────────
async function syncVehicleDates(vehicleId, eventType, eventDate, plannedEvent) {
  if (!vehicleId) return;
  const update = {};
  const eDate = eventDate ? new Date(eventDate) : null;
  const pDate = plannedEvent ? new Date(plannedEvent) : null;

  const map = {
    'ADR':               { next: 'adrTest',           last: 'lastADRTest' },
    'ADR test':          { next: 'adrTest',           last: 'lastADRTest' },
    'Annual service':    { next: 'annualService',     last: 'lastAnnualService' },
    'Cambelt change':    { next: 'cambeltChangeDate', last: 'lastCambeltChange' },
    'Compressor service':{ next: 'compressorService', last: 'lastCompressorService' },
    'Invertor service':  { next: 'invertorService',   last: 'lastInvertorService' },
    'Laden brake test':  { next: 'ladenBrakeTest',    last: 'lastLadenBrakeTest' },
    'LOLER test':        { next: 'nextLOLER',         last: 'lastLOLERTest' },
    'MOT':               { next: 'nextMOT',           last: 'lastMOT' },
    'PMI':               { next: 'pmi',               last: 'lastPMI' },
    'PTO service':       { next: 'ptoService',        last: null },
    'Service':           { next: 'nextService',       last: null },
    'Tacho calibration': { next: 'tachoCalibration',  last: null },
    'Tank test':         { next: 'tankTest',          last: null },
    'Tax':               { next: 'tax',               last: 'lastTax' },
  };

  const m = map[eventType];
  if (!m) return;
  if (pDate && m.next) update[m.next] = pDate;
  if (eDate && m.last) update[m.last] = eDate;

  if (Object.keys(update).length) {
    await Vehicle.findByIdAndUpdate(vehicleId, update);
  }
}

module.exports = router;
