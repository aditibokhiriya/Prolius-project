const mongoose = require('mongoose');

const historySchema = new mongoose.Schema({
  user:      { type: String, default: '' },
  userEmail: { type: String, default: '' },
  action:    { type: String, default: '' },
  note:      { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
});

const commentSchema = new mongoose.Schema({
  user:      { type: String, default: '' },
  userEmail: { type: String, default: '' },
  text:      { type: String, default: '' },
  fileName:  { type: String, default: '' },
  date:      { type: Date, default: Date.now },
});

const assetDefectSchema = mongoose.Schema(
  {
    // ── Asset fields (shown in "Asset Summary" section) ──────────────
    assetNumber:       { type: String, default: '' },
    asset: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asset',
    },
    assetCategory:     { type: String, default: '' },
    assetSubCategory:  { type: String, default: '' },
    manufacturer:      { type: String, default: '' },
    model:             { type: String, default: '' },
    odometer:          { type: Number, default: 0 },
    assetStatus:       { type: String, default: 'Roadworthy' },
    assetAvailability: { type: String, default: 'In use' },

    // ── Defect reference ─────────────────────────────────────────────
    dfId: { type: String, required: true, unique: true },

    // ── Defect Data (right column header section) ────────────────────
    createdBy:         { type: String, default: '' },
    createdByEmail:    { type: String, default: '' },
    lastModifiedBy:    { type: String, default: '' },
    lastModifiedEmail: { type: String, default: '' },
    check:             { type: String, default: '' },  // e.g. "Asset take out"

    // ── Defect Details ───────────────────────────────────────────────
    defectCategory:    { type: String, default: '' },
    description:       { type: String, default: '' },  // "Defect" column
    status: {
      type: String,
      enum: ['Reported', 'Acknowledged', 'Allocated', 'Under repair', 'Repair rejected', 'Discharged', 'Resolved', 'Duplicate'],
      default: 'Reported',
    },
    allocatedTo:         { type: String, default: '' },
    estCompletionDate:   { type: String, default: '' },
    estDefectCost:       { type: String, default: '' },
    defectCost:          { type: String, default: '' },
    invoiceDate:         { type: String, default: '' },
    invoiceNumber:       { type: String, default: '' },

    // ── Image ────────────────────────────────────────────────────────
    image: { type: String, default: '' },  // URL or base64

    // ── Misc ─────────────────────────────────────────────────────────
    region:   { type: String, default: '' },

    // ── Sub-docs ─────────────────────────────────────────────────────
    history:  [historySchema],
    comments: [commentSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('AssetDefect', assetDefectSchema);
