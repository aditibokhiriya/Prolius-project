const mongoose = require('mongoose');

const incidentSchema = mongoose.Schema(
  {
    // Core
    incidentNumber: { type: String },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'targetType' },
    targetType: { type: String, required: true, enum: ['Vehicle', 'Asset'] },
    registration: { type: String },

    // Incident Details (from fleetmastr reference)
    incidentType: { type: String, required: true },
    incidentCategory: { type: String, default: '' },
    description: { type: String, required: true },
    location: { type: String, default: '' },
    date: { type: Date, default: Date.now },
    time: { type: String, default: '' },

    // Severity & Impact
    severity: { type: String, enum: ['Minor', 'Moderate', 'Serious', 'Fatal'], default: 'Minor' },
    injuriesReported: { type: String, enum: ['Yes', 'No'], default: 'No' },
    injuryDetails: { type: String, default: '' },
    damageReported: { type: String, enum: ['Yes', 'No'], default: 'No' },
    damageDetails: { type: String, default: '' },
    thirdPartyInvolved: { type: String, enum: ['Yes', 'No'], default: 'No' },
    thirdPartyDetails: { type: String, default: '' },
    witnessDetails: { type: String, default: '' },
    policeAttended: { type: String, enum: ['Yes', 'No'], default: 'No' },
    policeReference: { type: String, default: '' },
    ambulanceAttended: { type: String, enum: ['Yes', 'No'], default: 'No' },

    // Actions & Resolution
    status: { type: String, enum: ['Reported', 'Under investigation', 'Allocated', 'Closed'], default: 'Reported' },
    actionsTaken: { type: String, default: '' },
    preventiveMeasures: { type: String, default: '' },
    estimatedCost: { type: Number, default: 0 },
    actualCost: { type: Number, default: 0 },
    insuranceClaim: { type: String, enum: ['Yes', 'No'], default: 'No' },
    claimReference: { type: String, default: '' },
    resolvedAt: { type: Date },

    // People
    driverName: { type: String, default: '' },
    driverLicence: { type: String, default: '' },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    allocatedTo: { type: String, default: '' },

    // Media
    imageUrl: { type: String, default: '' },
    documents: [{ type: String }],

    // History
    history: [{
      user: String,
      action: String,
      note: String,
      createdAt: { type: Date, default: Date.now },
    }],
  },
  { timestamps: true }
);

// Auto-generate incident number
incidentSchema.pre('save', async function (next) {
  if (!this.incidentNumber) {
    const count = await mongoose.model('Incident').countDocuments();
    this.incidentNumber = `INC-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Incident', incidentSchema);
