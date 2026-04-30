const mongoose = require('mongoose');
const assetDocumentSchema = mongoose.Schema({
  assetId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true },
  assetNumber:  { type: String, default: '' },
  documentName: { type: String, required: true },
  section:      { type: String, default: 'General' },
  fileUrl:      { type: String, default: '' },
  fileSize:     { type: String, default: '' },
  uploadedBy:   { type: String, default: 'System User' },
}, { timestamps: true });
module.exports = mongoose.model('AssetDocument', assetDocumentSchema);
