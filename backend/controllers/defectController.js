const Defect = require('../models/Defect');

const generateDefectId = async () => {
  const count = await Defect.countDocuments();
  return `VD-${String(count + 1).padStart(4, '0')}`;
};

// @desc    Get all defects with optional filtering
// @route   GET /api/defects?status=&region=&allocatedTo=&dateFrom=&dateTo=
// @access  Private
const getDefects = async (req, res) => {
  try {
    const { status, region, allocatedTo, dateFrom, dateTo, search } = req.query;
    const query = {};

    if (status && status !== 'All' && status !== '') {
      query.status = { $regex: new RegExp(`^${status}$`, 'i') };
    }
    if (region && region !== '') {
      query.region = { $regex: new RegExp(`^${region}$`, 'i') };
    }
    if (allocatedTo && allocatedTo !== '') {
      query.allocatedTo = { $regex: new RegExp(allocatedTo, 'i') };
    }
    if (dateFrom || dateTo) {
      query.createdAt = {};
      if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
      if (dateTo) {
        const to = new Date(dateTo);
        to.setHours(23, 59, 59, 999);
        query.createdAt.$lte = to;
      }
    }
    if (search) {
      query.$or = [
        { registration: { $regex: search, $options: 'i' } },
        { defectId: { $regex: search, $options: 'i' } },
        { createdBy: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const defects = await Defect.find(query)
      .populate('vehicle', 'registrationNumber make model type status odometer dateAddedToFleet funder')
      .populate('reportedBy', 'username email firstName lastName')
      .sort({ createdAt: -1 })
      .limit(100);

    const enriched = defects.map(d => {
      const obj = d.toObject();
      // Always pull from populated refs if direct fields are empty
      if (!obj.registration) obj.registration = obj.vehicle?.registrationNumber || '';
      if (!obj.createdBy) obj.createdBy = obj.reportedBy?.username || obj.reportedBy?.email || '';
      if (!obj.category) obj.category = obj.defectCategory || '';
      if (!obj.lastModifiedBy) obj.lastModifiedBy = obj.createdBy;
      return obj;
    });

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get defect by ID
// @route   GET /api/defects/:id
// @access  Private
const getDefectById = async (req, res) => {
  try {
    const defect = await Defect.findById(req.params.id)
      .populate('vehicle', 'registrationNumber make model type status odometer dateAddedToFleet funder region')
      .populate('reportedBy', 'username email firstName lastName');

    if (!defect) return res.status(404).json({ message: 'Defect not found' });

    const obj = defect.toObject();
    if (!obj.registration) obj.registration = obj.vehicle?.registrationNumber || '';
    if (!obj.createdBy) obj.createdBy = obj.reportedBy?.username || obj.reportedBy?.email || '';
    if (!obj.category) obj.category = obj.defectCategory || '';
    if (!obj.lastModifiedBy) obj.lastModifiedBy = obj.createdBy;
    if (!obj.defectId && !obj.dfId) {
      obj.defectId = `VD-${String(obj._id).slice(-4).toUpperCase()}`;
    }

    res.json(obj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Report new defect
// @route   POST /api/defects
// @access  Private
const createDefect = async (req, res) => {
  try {
    const defectData = {
      ...req.body,
      reportedBy: req.user?._id,
      createdBy: req.user?.username || req.user?.email || 'System User',
    };

    // Auto-link vehicle if only registration is provided
    if (!defectData.vehicle && defectData.registration) {
      const Vehicle = require('../models/Vehicle');
      const vehicle = await Vehicle.findOne({
        registrationNumber: { $regex: `^${defectData.registration.trim().replace(/\s+/g, '\\s*')}$`, $options: 'i' }
      });
      if (vehicle) defectData.vehicle = vehicle._id;
    }

    if (!defectData.defectId && !defectData.dfId) {
      defectData.defectId = await generateDefectId();
    }

    const defect = await Defect.create(defectData);
    res.status(201).json(defect);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update defect
// @route   PUT /api/defects/:id
// @access  Private
const updateDefect = async (req, res) => {
  try {
    const defect = await Defect.findById(req.params.id);
    if (!defect) return res.status(404).json({ message: 'Defect not found' });

    const allowed = ['description', 'priority', 'status', 'allocatedTo', 'estCompletionDate',
      'estimatedCost', 'actualCost', 'invoiceDate', 'invoiceNumber', 'daysVOR', 'vorCost',
      'region', 'category', 'defectCategory', 'roadsideAssistance', 'lastModifiedBy', 'imageUrl', 'history'];

    allowed.forEach(field => {
      if (req.body[field] !== undefined) defect[field] = req.body[field];
    });

    // Add history entry
    if (req.body.status && req.body.status !== defect.status) {
      defect.history.push({
        user: req.user?.username || req.user?.email || 'System User',
        action: `set defect status to "${req.body.status}"`,
        createdAt: new Date(),
      });
    }
    defect.lastModifiedBy = req.user?.username || req.user?.email || 'System User';

    const updated = await defect.save();
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete defect
// @route   DELETE /api/defects/:id
// @access  Private/Admin
const deleteDefect = async (req, res) => {
  try {
    const defect = await Defect.findById(req.params.id);
    if (!defect) return res.status(404).json({ message: 'Defect not found' });
    await Defect.deleteOne({ _id: defect._id });
    res.json({ message: 'Defect removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDefects, getDefectById, createDefect, updateDefect, deleteDefect };
