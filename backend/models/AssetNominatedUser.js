const mongoose = require('mongoose');
const schema = mongoose.Schema({
  assetId:       { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true },
  assetNumber:   { type: String, default: '' },
  nominatedUser: { type: String, required: true },
  fromDate:      { type: Date },
  toDate:        { type: Date },
}, { timestamps: true });
module.exports = mongoose.model('AssetNominatedUser', schema);
