const mongoose = require('mongoose');

const assetProfileSchema = mongoose.Schema(
  {
    // ── Core Identity (from image columns) ──────────────────
    profileStatus: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    type:          { type: String, required: true },
    category:      { type: String, required: true },
    subCategory:   { type: String, default: '' },
    manufacturer:  { type: String, default: '' },
    model:         { type: String, default: '' },
    fuelType:      { type: String, default: 'NA' },
    engineType:    { type: String, default: 'NA' },

    // ── Description & Notes ─────────────────────────────────
    description: { type: String, default: '' },
    notes:       { type: String, default: '' },

    // ── Checklist & Ad-hoc Defects ──────────────────────────
    checklist:    { type: [String], default: [] },
    adHocDefects: { type: [String], default: [] },

    // ── Planning Intervals ──────────────────────────────────
    adrTestInterval:              { type: String, default: '' },
    annualServiceInterval:        { type: String, default: '' },
    corrosionInspectionInterval:  { type: String, default: '' },
    electricalInspectionInterval: { type: String, default: '' },
    ladenBrakeTestInterval:       { type: String, default: '' },
    loiInterval:                  { type: String, default: '' },
    majorWheelServiceInterval:    { type: String, default: '' },
    motInterval:                  { type: String, default: '' },
    pmiInterval:                  { type: String, default: '' },
    rubberIntegrityTestInterval:  { type: String, default: '' },
    tankTestInterval:             { type: String, default: '' },
    taxInterval:                  { type: String, default: '' },

    // ── Images ──────────────────────────────────────────────
    frontViewImage: { type: String, default: '' },
    backViewImage:  { type: String, default: '' },
    leftViewImage:  { type: String, default: '' },
    rightViewImage: { type: String, default: '' },

    // ── Documents ───────────────────────────────────────────
    documents: [
      {
        name:      { type: String, default: '' },
        data:      { type: String, default: '' },
        createdAt: { type: Date,   default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('AssetProfile', assetProfileSchema);
