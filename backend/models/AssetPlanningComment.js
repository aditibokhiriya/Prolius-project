const mongoose = require('mongoose');

const assetPlanningCommentSchema = mongoose.Schema(
  {
    assetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asset',
      required: true,
    },
    comment: {
      type: String,
      default: '',
    },
    fileName: {
      type: String,
      default: '',
    },
    fileUrl: {
      type: String,
      default: '',
    },
    createdBy: {
      type: String,
      default: 'System User',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AssetPlanningComment', assetPlanningCommentSchema);
