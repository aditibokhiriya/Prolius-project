const Booking = require('../models/Booking');

const getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('vehicle', 'registrationNumber make model')
      .populate('user', 'username email');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createBooking = async (req, res) => {
  const { vehicle, startDate, endDate, purpose, status } = req.body;
  try {
    const booking = await Booking.create({
      vehicle,
      user: req.user._id,
      startDate,
      endDate,
      purpose,
      status
    });
    res.status(201).json(booking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  getBookings,
  createBooking
};
