const mongoose = require('mongoose');

const assetMaintenanceSchema = mongoose.Schema(
  {
    assetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asset',
      required: true,
    },
    assetNumber:      { type: String, default: '' },
    maintenanceEvent: { type: String, required: true },
    plannedEvent:     { type: String, default: '' },
    eventDate:        { type: Date },
    addedBy:          { type: String, default: 'System User' },
    modifiedBy:       { type: String, default: '' },
    modifiedDate:     { type: Date },
    documentsAdded:   { type: Number, default: 0 },
    comment:          { type: String, default: '' },
    fileName:         { type: String, default: '' },
    fileUrl:          { type: String, default: '' },
    status: {
      type: String,
      enum: ['Incomplete', 'Complete', 'Scheduled', 'Overdue', 'Cancelled'],
      default: 'Incomplete',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AssetMaintenance', assetMaintenanceSchema);
