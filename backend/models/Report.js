const mongoose = require('mongoose');

const reportSchema = mongoose.Schema(
  {
    name: { type: String, required: [true, 'Please add a report name'] },
    description: { type: String, default: '' },
    reportType: { type: String, default: 'Standard' },
    category: { type: String, default: 'Fleet' },
    status: {
      type: String,
      enum: ['Draft', 'Final', 'Generated', 'Approved', 'Rejected'],
      default: 'Draft',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    lastGenerated: { type: Date, default: Date.now },
    // Dataset config (icon 1 & 2)
    dataSet: {
      includesAsset: { type: Boolean, default: true },
      includesVehicle: { type: Boolean, default: true },
      dateRange: { type: String, default: '' },
      regions: [{ type: String }],
      allRegions: { type: Boolean, default: true },
    },
    // Automation config (icon 4)
    automation: {
      enabled: { type: Boolean, default: false },
      frequency: { type: String, default: 'Daily' },
      sendTime: { type: String, default: '06:00' },
      recipients: [{ name: { type: String }, email: { type: String } }],
      lastModifiedBy: { type: String, default: '' },
    },
    config: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
