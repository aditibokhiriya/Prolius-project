const mongoose = require('mongoose');

const maintenanceLocationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('MaintenanceLocation', maintenanceLocationSchema);
