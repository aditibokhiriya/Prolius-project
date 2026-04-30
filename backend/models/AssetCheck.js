const mongoose = require('mongoose');

// Each sub-item within a category
const subItemSchema = new mongoose.Schema({
  defect:  { type: String, required: true },   // e.g. "Safety clip missing/defective"
  result:  { type: String, default: 'No defect' }, // 'No defect' | 'Defect'
  comment: { type: String, default: '' },
}, { _id: false });

const assetCheckSchema = mongoose.Schema(
  {
    checkId:       { type: String, required: true, unique: true },
    assetNumber:   { type: String, required: true },
    asset: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asset',
    },
    assetType:     { type: String, default: 'Stainless Steel Tank' },
    category:      { type: String, default: 'Trailers' },
    manufacturer:  { type: String, default: 'Commercial' },
    model:         { type: String, default: 'Clayton/Lakeland' },
    odometer:      { type: String, default: '0' },
    assetStatus:   { type: String, default: 'Roadworthy' },
    resultSummary: { type: String, default: '0 defects Roadworthy' },

    createdBy:        { type: String, default: 'Inspector' },
    lastModifiedBy:   { type: String, default: '' },
    lastModifiedDate: { type: String, default: '' },
    checkType:        { type: String, default: 'Asset take out' },
    checkDuration:    { type: String, default: '11 mins 07 seconds' },
    connectedVehicle: { type: String, default: '' },

    checkResult: { type: String, default: 'Roadworthy' },
    region:      { type: String, default: 'Hebburn' },

    location: {
      lat: { type: Number, default: 51.4826 },
      lng: { type: Number, default: 0.3046 },
    },

    // Array of categories, each with sub-items
    checkItems: [
      {
        category: { type: String, required: true },
        items:    [subItemSchema],
        _id: false,
      }
    ],

    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AssetCheck', assetCheckSchema);
