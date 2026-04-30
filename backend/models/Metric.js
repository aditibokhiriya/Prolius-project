const mongoose = require('mongoose');

const metricSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    enum: ['M1', 'M2', 'M3', 'M4', 'M5']
  },
  description: {
    type: String,
    required: true
  },
  period: {
    type: Number,
    required: true,
    min: 1,
    max: 13
  },
  year: {
    type: Number,
    required: true
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  status: {
    type: String,
    enum: ['Locked', 'Action'],
    default: 'Action'
  }
}, {
  timestamps: true
});

// Ensure a metric per period per year is unique
metricSchema.index({ code: 1, period: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Metric', metricSchema);
