const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  jobTitle: { type: String, trim: true },
  driverTag: { type: String, trim: true },
  mobileNumber: { type: String, trim: true },
  landlineNumber: { type: String, trim: true },
  workLocation: { type: String, trim: true },

  // Administration
  userId: { type: String, trim: true },
  enableLogin: { type: Boolean, default: true },
  imei: { type: String, trim: true },
  lineManager: { type: String, trim: true },
  businessVehicle: { type: String, trim: true },
  companyVehicleUser: { type: String, trim: true },
  fuelCardIssued: { type: Boolean, default: false },
  tradeUp: { type: Number, default: 0 },

  // Employment Status
  startDate: { type: Date },
  endDate: { type: Date },
  leaverStatus: { type: String, trim: true },

  // Assignment
  division: { type: String, trim: true },
  region: { type: String, trim: true },
  location: { type: String, trim: true },
  costCentre: { type: String, trim: true },

  // Permissions
  role: { type: String, default: 'App access only' },
  permissions: {
    desktopAccess: {
      assetChecks: { type: Boolean, default: false },
      assetDefects: { type: Boolean, default: false },
      assetProfiles: { type: Boolean, default: false },
      assetSearch: { type: Boolean, default: false },
      contactList: { type: Boolean, default: false },
      dashboardStatistics: { type: Boolean, default: false },
      earnedRecognition: { type: Boolean, default: false },
      fleetPlanning: { type: Boolean, default: false },
      messaging: { type: Boolean, default: false },
      reportedIncidents: { type: Boolean, default: false },
      settings: { type: Boolean, default: false },
      userManagement: { type: Boolean, default: false },
      vehicleChecks: { type: Boolean, default: false },
      vehicleDefects: { type: Boolean, default: false },
      vehicleProfiles: { type: Boolean, default: false },
      vehicleSearch: { type: Boolean, default: false },
      workshops: { type: Boolean, default: false }
    },
    reportsAccess: {
      all: { type: Boolean, default: false },
      reports: { type: Boolean, default: false },
      downloads: { type: Boolean, default: false },
      automatedReportSettings: { type: Boolean, default: false }
    },
    mobileAccess: {
      appAccess: { type: Boolean, default: false }
    },
    messagingPermissions: {
      all: { type: Boolean, default: false },
      locations: [{ type: String }]
    },
    workshopsPermission: { type: Boolean, default: false },
    vehiclePermissions: {
      all: { type: Boolean, default: false },
      locations: [{ type: String }]
    },
    assetPermissions: {
      all: { type: Boolean, default: false },
      locations: [{ type: String }]
    }
  },

  // Notifications
  notifications: {
    defectAndStatusUpdates: {
      newDefectVehicles: { type: Boolean, default: false },
      newDefectAssets: { type: Boolean, default: false },
      vehicleUnsafe: { type: Boolean, default: false },
      newIncident: { type: Boolean, default: false },
      dailyDefectSummary: { type: Boolean, default: false }
    },
    maintenanceSummary: {
      weeklyVehicle: { type: Boolean, default: false },
      weeklyAsset: { type: Boolean, default: false }
    },
    maintenanceAndPlanning: {
      adrTest: { type: Boolean, default: false },
      annualService: { type: Boolean, default: false },
      cambeltChange: { type: Boolean, default: false },
      compressorService: { type: Boolean, default: false },
      invertorService: { type: Boolean, default: false },
      ladenBrakeTest: { type: Boolean, default: false },
      lolerTest: { type: Boolean, default: false },
      motExpiry: { type: Boolean, default: false },
      serviceDistance: { type: Boolean, default: false },
      serviceTime: { type: Boolean, default: false },
      pmiReminder: { type: Boolean, default: false },
      ptoService: { type: Boolean, default: false },
      tachoCalibration: { type: Boolean, default: false },
      tankTest: { type: Boolean, default: false },
      taxExpiry: { type: Boolean, default: false }
    },
    newTrailerAdded: {
      newTrailer: { type: Boolean, default: false }
    },
    dvsaEarnedRecognition: {
      maintenanceAndSafety: { type: Boolean, default: false }
    }
  },

  // History and Training
  training: {
    medicalDate: { type: Date },
    eyeTestDate: { type: Date },
    inductionDate: { type: Date },
    forsTrainingDate: { type: Date }
  },
  trainingHistory: [{
    date: Date,
    course: String,
    attachment: String,
    fileName: String
  }],
  vehicleHistory: [{
    registration: String,
    p11dValue: Number,
    tradeUp: Number,
    fromDate: Date,
    toDate: Date,
    duration: String,
    privateUse: String
  }],
  assetHistory: [{
    assetId: String,
    assetNumber: String,
    name: String,
    fromDate: Date,
    toDate: Date,
    duration: String
  }],

  lastLoginWeb: { type: Date, default: null },
  status: {
    type: String,
    enum: ['Active', 'Resend invite', 'Inactive'],
    default: 'Active'
  },
  password: { 
    type: String, 
    required: false, // Temporarily relaxed for seeding
    minlength: 6,
    select: false,
    default: 'password123'
  },
  resetPasswordToken: String,
  resetPasswordExpire: Date
}, {
  timestamps: true
});

// Encrypt password using bcrypt
userSchema.pre('save', async function() {
  if (!this.isModified('password')) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  const isMatch = await bcrypt.compare(enteredPassword, this.password);
  return isMatch;
};

// Generate and hash password token
userSchema.methods.getResetPasswordToken = function() {
  // Generate token
  const resetToken = crypto.randomBytes(20).toString('hex');

  // Hash token and set to resetPasswordToken field
  this.resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  // Set expire (10 minutes)
  this.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

  return resetToken;
};

module.exports = mongoose.model('User', userSchema);
