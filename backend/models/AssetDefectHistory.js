const mongoose = require('mongoose');

const assetDefectHistorySchema = mongoose.Schema(
  {
    assetDefectId: {
      type: String, // Using the string ID like DF-1001 for now, or ObjectId if preferred
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    issue: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      required: true,
    },
    remarks: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('AssetDefectHistory', assetDefectHistorySchema);
