const PlanningEvent = require('../models/PlanningEvent');
const Vehicle = require('../models/Vehicle');

// @desc    Upload planning file
// @route   POST /api/planning/upload
// @access  Public
const uploadPlanningFile = async (req, res) => {
  try {
    const { vehicleId } = req.body;
    if (!vehicleId) {
      return res.status(400).json({ message: 'vehicleId is required' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const fileUrl = `${process.env.BASE_URL || 'http://localhost:5001'}/uploads/${req.file.filename}`;

    // Update vehicle's planning history or add a general planning document
    // For now, let's add it to planningHistory as requested by the UI flow
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    const newHistory = {
      comment: `File uploaded: ${req.file.originalname}`,
      fileUrl: fileUrl,
      fileName: req.file.originalname,
      createdAt: new Date()
    };

    vehicle.planningHistory = [...(vehicle.planningHistory || []), newHistory];
    await vehicle.save();

    res.status(200).json({ 
      message: 'File uploaded successfully', 
      fileUrl, 
      fileName: req.file.originalname,
      history: newHistory
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all planning events
// @route   GET /api/planning
// @access  Public
const getEvents = async (req, res) => {
  try {
    const { timeframe, date, region, division, types, month, year } = req.query;
    let filter = {};

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (month && year) {
      // 1-indexed month (January = 1)
      const m = parseInt(month) - 1;
      const y = parseInt(year);
      const start = new Date(y, m, 1);
      const end = new Date(y, m + 1, 0, 23, 59, 59, 999);
      filter.eventDate = { $gte: start, $lte: end };
    } else if (year) {
      const y = parseInt(year);
      const start = new Date(y, 0, 1);
      const end = new Date(y, 11, 31, 23, 59, 59, 999);
      filter.eventDate = { $gte: start, $lte: end };
    } else if (month) {
      const m = parseInt(month) - 1;
      const start = new Date(today.getFullYear(), m, 1);
      const end = new Date(today.getFullYear(), m + 1, 0, 23, 59, 59, 999);
      filter.eventDate = { $gte: start, $lte: end };
    } else if (timeframe === 'today') {
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      filter.eventDate = { $gte: today, $lt: tomorrow };
    } else if (timeframe === 'week') {
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay());
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 7);
      filter.eventDate = { $gte: startOfWeek, $lt: endOfWeek };
    } else if (timeframe === 'month') {
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999);
      filter.eventDate = { $gte: startOfMonth, $lte: endOfMonth };
    } else if (date) {
      // Specific date provided
      const specificDate = new Date(date);
      if (!isNaN(specificDate.getTime())) {
        specificDate.setHours(0, 0, 0, 0);
        const nextDay = new Date(specificDate);
        nextDay.setDate(nextDay.getDate() + 1);
        filter.eventDate = { $gte: specificDate, $lt: nextDay };
      }
    }

    if (region) filter.region = region;
    if (division) filter.division = division;
    if (types) {
      const typeList = Array.isArray(types) ? types : types.split(',');
      filter.type = { $in: typeList };
    }

    let events = await PlanningEvent.find(filter)
      .populate('vehicle')
      .populate('asset')
      .populate('driver')
      .sort({ eventDate: 1 });
    
    // If no events exist overall (not just filtered), seed with initial data
    const totalCount = await PlanningEvent.countDocuments();
    if (totalCount === 0) {
      // Seed dynamically around today's date
      const d1 = new Date(today);
      const d2 = new Date(today); d2.setDate(d2.getDate() + 1);
      const d3 = new Date(today); d3.setDate(d3.getDate() + 5);

      const initialEvents = [
        { time: '09:00 AM', type: 'PMI', vehicleRef: 'TK01', vehicleType: 'Flatbed Truck', date: d1.getDate(), month: 'Current', year: d1.getFullYear(), eventDate: d1 },
        { time: '02:00 PM', type: 'ADR', vehicleRef: 'BX44', vehicleType: 'Box Van', date: d1.getDate(), month: 'Current', year: d1.getFullYear(), eventDate: d1 },
        { time: '08:00 AM', type: 'ADR', vehicleRef: 'VK22', vehicleType: 'Flatbed Truck', date: d2.getDate(), month: 'Current', year: d2.getFullYear(), eventDate: d2 },
        { time: '09:00 AM', type: 'ADR', vehicleRef: 'ST11', vehicleType: 'Stainless Steel Tank', date: d3.getDate(), month: 'Current', year: d3.getFullYear(), eventDate: d3 },
        { time: '10:15 AM', type: 'Laden brake test', vehicleRef: 'LX70MME', vehicleType: 'Renault', date: d3.getDate(), month: 'Current', year: d3.getFullYear(), eventDate: d3 }
      ];
      await PlanningEvent.insertMany(initialEvents);
      events = await PlanningEvent.find(filter).sort({ eventDate: 1 });
    }
    
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a planning event
// @route   POST /api/planning
// @access  Public
const createEvent = async (req, res) => {
  try {
    const eventData = { ...req.body };
    
    // If eventDate is not directly provided, build it from date/month/year
    if (!eventData.eventDate && eventData.date && eventData.year) {
      // Very basic parsing for demo purposes - maps month names to indices
      const monthMap = { 'January': 0, 'February': 1, 'March': 2, 'April': 3, 'May': 4, 'June': 5, 'July': 6, 'August': 7, 'September': 8, 'October': 9, 'November': 10, 'December': 11 };
      const mOffset = monthMap[eventData.month] !== undefined ? monthMap[eventData.month] : new Date().getMonth();
      eventData.eventDate = new Date(eventData.year, mOffset, eventData.date);
    }
    
    // Fallback if still no eventDate
    if (!eventData.eventDate) {
      eventData.eventDate = new Date();
    }

    const event = await PlanningEvent.create(eventData);
    res.status(201).json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a planning event
// @route   DELETE /api/planning/:id
// @access  Public
const deleteEvent = async (req, res) => {
  try {
    const event = await PlanningEvent.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json({ message: 'Event deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getEvents,
  createEvent,
  deleteEvent,
  uploadPlanningFile
};
