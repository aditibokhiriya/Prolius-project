const mongoose = require('mongoose');

const reportedIssueSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    enum: ['M1', 'M2', 'M3', 'M4', 'M5']
  },
  description: {
    type: String,
    required: true
  },
  event: {
    type: String,
    required: true
  },
  plannedDate: {
    type: Date,
    required: true
  },
  eventDate: {
    type: Date
  },
  document: {
    type: Boolean,
    default: false
  },
  signOff: {
    type: Boolean,
    default: false
  },
  pmiStatus: {
    type: String,
    enum: ['Complete', 'Incomplete', 'Actioned'],
    default: 'Incomplete'
  },
  fleetType: {
    type: String,
    enum: ['Asset', 'Vehicle'],
    required: true
  },
  registrationNumber: {
    type: String,
    required: true
  },
  details: {
    type: String
  },
  period: {
    type: Number,
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  comments: [{
    text: String,
    author: String,
    createdAt: { type: Date, default: Date.now },
    fileName: String,
    fileUrl: String
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('ReportedIssue', reportedIssueSchema);
