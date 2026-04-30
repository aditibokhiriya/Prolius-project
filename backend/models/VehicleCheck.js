const mongoose = require('mongoose');

const vehicleCheckSchema = mongoose.Schema(
  {
    checkId: {
      type: String,
      required: true,
      unique: true,
      default: () => "VC-" + Math.floor(Math.random() * 1000000)
    },
    registration: {
      type: String,
      required: true,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
    },
    dateAddedToFleet: {
      type: Date,
    },
    category: {
      type: String,
    },
    subCategory: {
      type: String,
    },
    type: {
      type: String,
    },
    manufacturer: {
      type: String,
    },
    model: {
      type: String,
    },
    odometer: {
      type: String,
    },
    vehicleStatus: {
      type: String,
      default: "Roadworthy"
    },
    result: {
      type: String,
    },
    createdBy: {
      type: String,
      default: "Inspector"
    },
    inspector: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdDate: {
      type: String,
    },
    lastModifiedBy: {
      type: String,
    },
    lastModifiedDate: {
      type: String,
    },
    checkType: {
      type: String,
      default: "Daily Check"
    },
    checkDuration: {
      type: String,
    },
    trailerAttached: {
      type: String,
      default: "No"
    },
    trailerId: {
      type: String,
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('VehicleCheck', vehicleCheckSchema);
