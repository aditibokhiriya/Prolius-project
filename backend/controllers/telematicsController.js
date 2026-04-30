const Telematics = require('../models/Telematics');

const getTelematics = async (req, res) => {
  try {
    const telematics = await Telematics.find().populate('vehicle', 'registrationNumber make model type');
    res.json(telematics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createTelematics = async (req, res) => {
  const { vehicle, location, speed, driverScore, harshBrakingEvents, speedingEvents } = req.body;
  try {
    const newRecord = await Telematics.create({
      vehicle,
      location,
      speed,
      driverScore,
      harshBrakingEvents,
      speedingEvents
    });
    res.status(201).json(newRecord);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  getTelematics,
  createTelematics
};
