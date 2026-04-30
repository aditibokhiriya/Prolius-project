const mongoose = require('mongoose');

const recognitionIssueSchema = mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      default: 'M1',
    },
    description: {
      type: String,
      required: true,
    },
    event: {
      type: String,
      required: true,
      default: 'PMI',
    },
    plannedDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    eventDate: {
      type: Date,
    },
    document: {
      type: String,
      default: 'No',
    },
    signOff: {
      type: String,
      default: 'No',
    },
    pmiStatus: {
      type: String,
      default: 'Incomplete',
    },
    fleet: {
      type: String,
      default: 'Asset',
    },
    registrationAssetNumber: {
      type: String,
    },
    status: {
      type: String,
      required: true,
      default: 'Incomplete',
    },
    category: {
      type: String, // e.g. M1, M2, M3, M4, M5
    },
    period: {
      type: String,
    },
    score: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('RecognitionIssue', recognitionIssueSchema);
