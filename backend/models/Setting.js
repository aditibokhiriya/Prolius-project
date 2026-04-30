const mongoose = require('mongoose');

const settingSchema = mongoose.Schema(
  {
    siteAppearance: {
      proliusUrl: { type: String, default: 'https://icl.prolius.app' },
      primaryColor: { type: String, default: '#1E3A8A' },
      logoUrl: { type: String, default: 'https://icl.prolius.app/assets/logo.png' }
    },
    hmrcRates: [
      {
        year: String,
        category: String,
        minCo2: String,
        maxCo2: String,
        percentage: String,
        status: String
      }
    ],
    hmrcTaxYears: [
      {
        year: String,
        date: { type: Date, default: Date.now },
        lastEditedBy: { type: String, default: 'System Admin' }
      }
    ],
    fuelBenefit: {
      commercialCashEquivalent: { type: Number, default: 0 },
      nonCommercialCharge: { type: Number, default: 0 },
      commercialCharge: { type: Number, default: 0 }
    },
    insurance: {
      company: { type: String, default: 'Pen Underwriting' },
      telephone: { type: String, default: '' },
      policyNumber: { type: String, default: 'MV23Z0018354' },
      policyName: { type: String, default: 'Motor Insurance' },
      certificateUrl: { type: String, default: '' },
      certificateName: { type: String, default: '' }
    },
    notifications: {
      vehicleDefect: { type: Boolean, default: false },
      assetDefect: { type: Boolean, default: true },
      maintenanceReminder: { type: Boolean, default: true },
      newTrailer: { type: Boolean, default: true }
    },
    dvsa: {
      joiningPeriod: { type: String, default: 'Period 1' },
      joiningYear: { type: String, default: '2024' },
      commencementDate: { type: String, default: '01 Jan 2024' },
      operatorId: { type: String, default: 'ACR-008360' }
    },
    p11d: {
      taxYear: { type: String, default: '2024/25' },
      defaultBenefitRate: { type: Number, default: 20 },
      reportGeneratedBy: { type: String, default: 'System Admin' },
      finalised: { type: Boolean, default: false }
    },
    systemMessages: {
      statusUpdate: { type: String, default: 'User {user} has updated the system settings.' },
      alertNote: { type: String, default: 'Attention: {details}' },
      maintenanceNotice: { type: String, default: 'Scheduled maintenance will occur on {date}.' }
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Setting', settingSchema);
