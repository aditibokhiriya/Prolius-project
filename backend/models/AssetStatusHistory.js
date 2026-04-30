const mongoose = require('mongoose');
const assetStatusHistorySchema = mongoose.Schema({
  assetId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true },
  assetNumber:  { type: String, default: '' },
  assetStatus:  { type: String, required: true },
  fromDate:     { type: Date },
  toDate:       { type: String, default: 'On-going' },
  modifiedBy:   { type: String, default: 'System User' },
  modifiedDate: { type: Date },
}, { timestamps: true });
module.exports = mongoose.model('AssetStatusHistory', assetStatusHistorySchema);
