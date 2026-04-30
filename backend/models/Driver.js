const mongoose = require('mongoose');

const driverSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a driver name'],
    },
    employeeId: {
      type: String,
      unique: true,
    },
    email: {
      type: String,
    },
    phone: {
      type: String,
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive', 'On Leave', 'Suspended'],
      default: 'Active',
    },
    department: {
      type: String,
      default: 'Logistics',
    },
    licenseNumber: {
      type: String,
      required: [true, 'Please add a license number'],
      unique: true,
    },
    licenseExpiry: {
      type: Date,
      required: [true, 'Please add a license expiry date'],
    },
    licenseType: {
      type: String, // e.g., Cat C, Cat C+E
    },
    cpcExpiry: {
      type: Date,
    },
    tachoCardNumber: {
      type: String,
    },
    riskProfile: {
      type: Number,
      default: 100, // 100 being perfect
    },
    behavioralMetrics: {
      harshBrakingCount: { type: Number, default: 0 },
      speedingEvents: { type: Number, default: 0 },
      idlingTime: { type: Number, default: 0 },
      fuelEfficiency: { type: Number, default: 0 },
    },
    lastTrainingDate: {
      type: Date,
    },
    assignedVehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
    },
    avatar: {
      type: String,
    },
    address: {
      line1: String,
      city: String,
      postcode: String,
    },
    dob: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Driver', driverSchema);
