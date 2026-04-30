const mongoose = require('mongoose');

const vehicleSchema = mongoose.Schema(
  {
    registrationNumber: {
      type: String,
      required: [true, 'Please add a registration number'],
      unique: true,
    },
    make: {
      type: String,
      required: [true, 'Please add a make'],
    },
    model: {
      type: String,
      required: [true, 'Please add a model'],
    },
    year: {
      type: Number,
      required: [true, 'Please add a year'],
    },
    status: {
      type: String,
      enum: ['active', 'maintenance', 'vor'],
      default: 'active',
    },
    region: {
      type: String,
      default: 'North',
    },
    division: {
      type: String,
      default: 'Main',
    },
    type: {
      type: String,
      default: 'HGV',
    },
    mileage: {
      type: Number,
      default: 0,
    },
    trailerAttached: {
      type: Boolean,
      default: false,
    },
    trailerId: {
      type: String,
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
    supplier: {
      type: String,
      default: 'Prolius',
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
    cambeltChangeDate: {
      type: Date,
    },
    collectionDate: {
      type: Date,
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
    compressorService: {
      type: Date,
    },
    invertorService: {
      type: Date,
    },
    ladenBrakeTest: {
      type: Date,
    },
    pmi: {
      type: Date,
    },
    ptoService: {
      type: Date,
    },
    service: {
      type: Date,
    },
    tachoCalibration: {
      type: Date,
    },
    tankTest: {
      type: Date,
    },
    tax: {
      type: Date,
    },
    deliveryDate: {
      type: Date,
    },
    dateAddedToFleet: { type: Date },
    secondaryId: { type: String },
    usageOverride: { type: String },
    ownershipStatus: { type: String },
    transmissionType: { type: String },
    exteriorColour: { type: String },
    interiorColour: { type: String },
    sorn: { type: Boolean, default: false },
    fuelCardIssued: { type: String },
    fuelFobIssued: { type: String },
    spareVehicleKey: { type: String },
    spareDeadlockKey: { type: String },
    
    nominatedDriverName: { type: String },
    responsibleOfficer: { type: String },
    registrationDate: { type: Date },
    firstUseInspectionDate: { type: Date },
    firstOdometerReading: { type: Number },
    p11dPrice: { type: Number },
    vinNumber: { type: String },
    chassisNumber: { type: String },
    rdeCompliant: { type: String },
    conversion: { type: String },
    contractId: { type: String },
    fuelType: { type: String },
    engineType: { type: String },
    mpg: { type: Number },
    
    entity: { type: String },
    costCentre: { type: String },
    
    listPrice: { type: Number },
    listPriceNote: { type: String },
    manufacturerOptionsPrice: { type: Number },
    manufacturerOptionsNote: { type: String },
    dealerOptionsPrice: { type: Number },
    dealerOptionsNote: { type: String },
    customOptionsPrice: { type: Number },
    customOptionsNote: { type: String },

    // Contract Fields
    funder: { type: String },
    contractType: { type: String },
    paymentScheduleUpfront: { type: Number },
    paymentScheduleRemaining: { type: Number },
    ifrs16Applicable: { type: String },
    advancedCharge: { type: Number },
    
    // Vehicle Planning Dates
    repairMaintenanceLocation: { type: String },
    maintenanceExpiryDate: { type: Date },

    // Vehicle Insurance
    midInsuranceNumber: { type: String },
    midCategory: { type: String },
    insuranceExcess: { type: Number },
    midRemovedDate: { type: Date },

    // Vehicle Road Fees
    roadFeeAddedToInsurance: { type: String },
    roadFeeAddedToInsuranceNote: { type: String },
    breakdownCover: { type: String },
    breakdownCoverNote: { type: String },
    congestionCharge: { type: String },
    congestionChargeNote: { type: String },

    // Images & Documents
    frontViewImage: { type: String },
    backViewImage: { type: String },
    leftViewImage: { type: String },
    rightViewImage: { type: String },
    vehicleDocuments: [{ type: String }],

    category: { type: String },
    subCategory: { type: String },

    // Maintenance Event Tracking (Last Event dates)
    lastADRTest: { type: Date },
    lastAnnualService: { type: Date },
    lastCambeltChange: { type: Date },
    lastCompressorService: { type: Date },
    lastInvertorService: { type: Date },
    lastLadenBrakeTest: { type: Date },
    lastLOLERTest: { type: Date },
    lastMaintenance: { type: Date },
    lastMOT: { type: Date },
    lastPMI: { type: Date },
    lastTax: { type: Date },

    // Planning history (Comments and Files)
    planningHistory: [
      {
        comment: { type: String },
        files: [{ type: String }],
        createdAt: { type: Date, default: Date.now },
      },
    ],

    // Assignment history
    assignments: [
      {
        division: { type: String },
        region: { type: String },
        location: { type: String },
        fromDate: { type: Date },
        toDate: { type: Date },
        addedBy: { type: String, default: 'System User' },
        createdAt: { type: Date, default: Date.now },
      }
    ],

    // Documents
    vehicleDocuments: [
      {
        name: { type: String },
        url: { type: String },
        section: { type: String },
        size: { type: String },
        uploadedBy: { type: String, default: 'System User' },
        createdAt: { type: Date, default: Date.now }
      }
    ],

    // Profile Specs
    odometerSetting: { type: String, default: 'Km' },
    description: { type: String },
    bodyBuilder: { type: String },
    grossVehicleWeight: { type: String },
    kerbWeight: { type: String },
    payload: { type: String },
    tyreSizeDrive: { type: String },
    tyreSizeSteer: { type: String },
    tyrePressureDrive: { type: String },
    tyrePressureSteer: { type: String },
    nutSize: { type: String },
    reTorque: { type: String },
    dimensions: { type: String },
    oilGrade: { type: String },
    tankCapacity: { type: String },
    co2Emissions: { type: String },
    monthlyVehicleTax: { type: String },
    totalMaintenanceBudget: { type: String },
    adrTestInterval: { type: String, default: '12 months' },
    cambeltChangeInterval: { type: String },
    compressorServiceInterval: { type: String, default: '12 months' },
    invertorServiceInterval: { type: String },
    ladenBrakeTestInterval: { type: String, default: '6 weeks' },
    lolerTestInterval: { type: String, default: 'None' },
    pmiInterval: { type: String, default: '6 weeks' },
    ptoServiceInterval: { type: String, default: '12 months' },
    serviceIntervalType: { type: String, default: 'Time' },
    serviceInterval: { type: String, default: '12 months' },
    tankTestInterval: { type: String, default: '36 months' },
    mandatoryReturn: { type: String, default: 'On' },

    // Driver History
    driverHistory: [
      {
        driverName: { type: String },
        fromDate: { type: Date },
        toDate: { type: Date },
        duration: { type: String },
        privateUse: { type: String },
        createdAt: { type: Date, default: Date.now }
      }
    ],

    // Status History
    statusHistory: [
      {
        status: { type: String },
        fromDate: { type: Date },
        toDate: { type: Date },
        modifiedBy: { type: String },
        modifiedDate: { type: Date, default: Date.now },
        comments: { type: String }
      }
    ],

    // Location coordinates (for map display)
    lat: { type: Number, default: null },
    lng: { type: Number, default: null },


    assignedDriver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);
