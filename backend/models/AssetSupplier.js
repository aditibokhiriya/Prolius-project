const mongoose = require('mongoose');

const assetSupplierSchema = mongoose.Schema({
  name: { type: String, required: true, unique: true },
}, { timestamps: true });

module.exports = mongoose.model('AssetSupplier', assetSupplierSchema);
