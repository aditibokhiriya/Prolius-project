const mongoose = require('mongoose');

const vehicleProfileSchema = mongoose.Schema(
  {
    // Core
    profileStatus:    { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    type:             { type: String, required: true },
    category:         { type: String, required: true },
    odometerSetting:  { type: String, default: 'Km' },
    subCategory:      { type: String, required: true },
    usage:            { type: String, default: 'Commercial' },
    manufacturer:     { type: String, required: true },
    model:            { type: String, required: true },
    description:      { type: String, default: '' },
    notes:            { type: String, default: '' },
    bodybuilder:      { type: String, default: '' },

    // Weights
    grossVehicleWeight: { type: Number, default: null },
    kerbWeight:         { type: Number, default: null },
    payload:            { type: Number, default: null },

    // Tyres
    tyreSizeDrive:     { type: String, default: '' },
    tyreSizeSteer:     { type: String, default: '' },
    tyrePressureDrive: { type: String, default: '' },
    tyrePressureSteer: { type: String, default: '' },
    nutSize:           { type: String, default: '' },
    retorque:          { type: String, default: '' },

    // Dimensions
    lengthMm: { type: Number, default: null },
    widthMm:  { type: Number, default: null },
    heightMm: { type: Number, default: null },

    // Engine / Fuel
    fuelType:     { type: String, required: true },
    engineType:   { type: String, required: true },
    engineSize:   { type: String, default: '' },
    oilGrade:     { type: String, default: '' },
    mpg:          { type: Number, default: null },
    co2:          { type: Number, default: null },
    tankCapacity: { type: Number, default: null },

    // Costs
    monthlyInsuranceCost:   { type: Number, default: 0 },
    insuranceCostsHistory: [{
      monthlyCost: { type: Number, required: true },
      fromDate: { type: Date, required: true },
      toDate: { type: Date },
      isContinuous: { type: Boolean, default: false }
    }],
    monthlyVehicleTax:      { type: Number, default: 0 },
    taxCostsHistory: [{
      monthlyCost: { type: Number, required: true },
      fromDate: { type: Date, required: true },
      toDate: { type: Date },
      isContinuous: { type: Boolean, default: false }
    }],
    totalMaintenanceBudget: { type: Number, default: null },

    // Service Intervals
    adrTestInterval:           { type: String, default: '' },
    cambeltChangeInterval:     { type: String, default: '' },
    compressorServiceInterval: { type: String, default: '' },
    invertorServiceInterval:   { type: String, default: '' },
    ladenBrakeTestInterval:    { type: String, default: '' },
    lolerTestInterval:         { type: String, default: '' },
    pmiInterval:               { type: String, default: '' },
    ptoServiceInterval:        { type: String, default: '' },
    serviceIntervalType:       { type: String, default: '' },
    serviceInterval:           { type: String, default: '' },
    mandatoryReturn:           { type: String, default: '' },

    // Checklist & Ad-hoc Defects
    checklist:    { type: [String], default: [] },
    adHocDefects: { type: [String], default: [] },

    // Images
    backViewImage:  { type: String, default: '' },
    frontViewImage: { type: String, default: '' },
    leftViewImage:  { type: String, default: '' },
    rightViewImage: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('VehicleProfile', vehicleProfileSchema);
