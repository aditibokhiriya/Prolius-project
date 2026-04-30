const mongoose = require('mongoose');

const vehicleMaintenanceEventSchema = new mongoose.Schema(
  {
    vehicleId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    registration:   { type: String, required: true },
    maintenanceEvent: { type: String, required: true }, // ADR, PMI, MOT, etc.
    bookingDate:    { type: Date },
    bookingTime:    { type: String },
    plannedEvent:   { type: Date },
    eventDate:      { type: Date },
    totalCost:      { type: Number, default: 0 },
    labourCost:     { type: Number, default: 0 },
    partsCost:      { type: Number, default: 0 },
    includesVAT:    { type: Boolean, default: false },
    odometer:       { type: Number, default: 0 },
    workshop:       { type: String },
    status:         { type: String, enum: ['Incomplete', 'Complete', 'Scheduled', 'Cancelled'], default: 'Incomplete' },
    comments:       { type: String },
    addedBy:        { type: String, default: 'System User' },
    modifiedBy:     { type: String, default: 'System User' },
    modifiedDate:   { type: Date, default: Date.now },
    documentsAdded: { type: Boolean, default: false },
    nominatedDriver:{ type: String },
    lineManager:    { type: String },
    // File attachments
    files: [
      {
        originalName: { type: String },
        filePath:     { type: String },
        fileUrl:      { type: String },
        uploadedAt:   { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('VehicleMaintenanceEvent', vehicleMaintenanceEventSchema);
