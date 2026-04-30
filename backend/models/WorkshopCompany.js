const mongoose = require('mongoose');

const workshopCompanySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true },
}, { timestamps: true });

module.exports = mongoose.model('WorkshopCompany', workshopCompanySchema);
