const mongoose = require('mongoose');

const vehicleLogSchema = mongoose.Schema(
  {
    checkId: {
      type: String,
      required: true
    },
    comment: {
      type: String,
      required: true
    },
    fileName: {
      type: String
    },
    fileData: {
      type: String // We'll store base64 for now
    },
    submittedBy: {
      type: String,
      default: 'system@imastr.com'
    },
    submittedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('VehicleLog', vehicleLogSchema);
