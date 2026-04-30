const mongoose = require('mongoose');

const defectHistorySchema = new mongoose.Schema({
  user: String,
  action: String,
  note: String,
  createdAt: { type: Date, default: Date.now },
});

const defectSchema = mongoose.Schema(
  {
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
    },
    registration: { type: String, default: '' },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    createdBy: { type: String, default: '' },
    lastModifiedBy: { type: String, default: '' },
    description: { type: String, default: '' },
    defectCategory: { type: String, default: 'General' },
    category: { type: String, default: 'General' },
    defectId: { type: String, default: '' },
    dfId: { type: String, default: '' },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    status: {
      type: String,
      default: 'Reported',
    },
    region: { type: String, default: '' },
    allocatedTo: { type: String, default: '' },
    roadsideAssistance: { type: String, default: 'No' },
    estCompletionDate: { type: String, default: '' },
    estimatedCost: { type: Number, default: 0 },
    actualCost: { type: Number, default: 0 },
    invoiceDate: { type: String, default: '' },
    invoiceNumber: { type: String, default: '' },
    daysVOR: { type: Number, default: 0 },
    vorCost: { type: Number, default: 0 },
    imageUrl: { type: String, default: '' },
    checkType: { type: String, default: '' },
    trailerAttached: { type: String, default: '' },
    trailerId: { type: String, default: '' },
    history: [defectHistorySchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Defect', defectSchema);
