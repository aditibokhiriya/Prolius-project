const Setting = require('../models/Setting');

// @desc    Get site settings
// @route   GET /api/settings
// @access  Public
const getSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();
    
    // If no settings exist, create default
    if (!settings) {
      settings = await Setting.create({});
    }
    
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update site settings
// @route   PUT /api/settings
// @access  Public
const updateSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();
    
    if (settings) {
      settings = await Setting.findOneAndUpdate({}, req.body, { new: true });
    } else {
      settings = await Setting.create(req.body);
    }
    
    res.json(settings);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  getSettings,
  updateSettings
};
