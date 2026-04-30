const FuelEntry = require('../models/FuelEntry');

const getFuelEntries = async (req, res) => {
  try {
    const entries = await FuelEntry.find()
      .populate('vehicle', 'registrationNumber make model')
      .populate('driver', 'username');
    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createFuelEntry = async (req, res) => {
  const { vehicle, fuelCardNumber, liters, cost, odometer, date } = req.body;
  try {
    const entry = await FuelEntry.create({
      vehicle,
      driver: req.user._id,
      fuelCardNumber,
      liters,
      cost,
      odometer,
      date
    });
    res.status(201).json(entry);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  getFuelEntries,
  createFuelEntry
};
