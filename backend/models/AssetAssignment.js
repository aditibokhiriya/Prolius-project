const mongoose = require('mongoose');
const assetAssignmentSchema = mongoose.Schema({
  assetId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true },
  assetNumber:{ type: String, default: '' },
  division:   { type: String, default: '' },
  region:     { type: String, default: '' },
  location:   { type: String, default: '' },
  fromDate:   { type: Date },
  toDate:     { type: Date },
  addedBy:    { type: String, default: 'System User' },
}, { timestamps: true });
module.exports = mongoose.model('AssetAssignment', assetAssignmentSchema);
