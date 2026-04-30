const mongoose = require('mongoose');

const assetSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add an asset name'],
    },
    category: {
      type: String,
      required: [true, 'Please add a category'],
    },
    subCategory: {
      type: String,
    },
    manufacturer: {
      type: String,
    },
    model: {
      type: String,
    },
    type: {
      type: String,
    },
    odometer: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      default: 'Roadworthy',
    },
    availability: {
      type: String,
      default: 'In use',
    },
    serialNumber: {
      type: String,
      required: [true, 'Please add a serial number'],
      unique: true,
    },
    assetNumber: {
      type: String,
      unique: true,
    },
    nextService: {
      type: Date,
    },
    nextMOT: {
      type: Date,
    },
    nextLOLER: {
      type: Date,
    },
    region: {
      type: String,
      default: 'North',
    },
    division: {
      type: String,
      default: 'Main',
    },
    ownership: {
      type: String,
      default: 'Owned',
    },
    checkedToday: {
      type: String,
      default: 'No',
    },
    location: {
      type: String,
    },
    adrTest: {
      type: Date,
    },
    annualService: {
      type: Date,
    },
    corrosionInspection: {
      type: Date,
    },
    electricalInspection: {
      type: Date,
    },
    ladenBrakeTest: {
      type: Date,
    },
    loi: {
      type: Date,
    },
    majorWheelService: {
      type: Date,
    },
    mot: {
      type: Date,
    },
    pmi: {
      type: Date,
    },
    rubberIntegrityTest: {
      type: Date,
    },
    tankTest: {
      type: Date,
    },
    tax: {
      type: Date,
    },
    contractStartDate: {
      type: Date,
    },
    contractEndDate: {
      type: Date,
    },
    contractOriginalEndDate: {
      type: Date,
    },
    assetProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AssetProfile',
      default: null,
    },
    // Administration fields
    nominatedUser:       { type: String, default: '' },
    fuelType:            { type: String, default: '' },
    engineType:          { type: String, default: '' },
    co2:                 { type: String, default: '' },
    registrationDate:    { type: Date },
    replacementDate:     { type: Date },
    operatorLicence:     { type: String, default: '' },
    contractId:          { type: String, default: '' },
    poNumber:            { type: String, default: '' },
    nrmmCompliant:       { type: String, default: 'NA' },
    euTypeApprovalNumber: { type: String, default: '0' },
    hireStatus:          { type: String, default: '' },
    supplier:            { type: String, default: '' },
    ownership:           { type: String, default: 'Owned' },
    checkedToday:        { type: String, default: 'No' },
    dateAdded:           { type: Date },
    createdBy:           { type: String, default: 'System User' },
    lastModifiedBy:      { type: String, default: '' },
    weeklyHireCharge:    { type: Number, default: null },
    repairMaintenanceLocation: { type: String, default: '' },
    // Interval fields
    adrTestInterval:             { type: String, default: '' },
    pmiInterval:                 { type: String, default: '' },
    rubberIntegrityTestInterval: { type: String, default: '' },
    serviceFrequency:            { type: String, default: '' },
    tankTestInterval:            { type: String, default: '' },
    // Planning dates
    firstPmiDate:        { type: Date },
    mot:                 { type: Date },
    majorWheelService:   { type: Date },
    rubberIntegrityTest: { type: Date },
    corrosionInspection: { type: Date },
    electricalInspection: { type: Date },
    // Last event dates
    lastAdrTest:              { type: Date },
    lastAnnualService:        { type: Date },
    lastCorrosionInspection:  { type: Date },
    lastLadenBrakeTest:       { type: Date },
    lastMajorWheelService:    { type: Date },
    lastMot:                  { type: Date },
    lastPmi:                  { type: Date },
    lastRubberIntegrityTest:  { type: Date },
    lastService:              { type: Date },
    lastTankTest:             { type: Date },

    // Location coordinates (for map display)
    lat: { type: Number, default: null },
    lng: { type: Number, default: null },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Asset', assetSchema);
