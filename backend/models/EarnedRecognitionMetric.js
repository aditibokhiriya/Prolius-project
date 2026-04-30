const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const periodSchema = new Schema({
  value: { type: String, required: true },
  status: { type: String, enum: ['success', 'warning', 'danger', 'empty'], required: true }
}, { _id: false });

const metricRowSchema = new Schema({
  code: { type: String, required: true },
  description: { type: String, required: true },
  periods: [periodSchema]
});

const summarySchema = new Schema({
  label: { type: String, required: true },
  value: { type: String, required: true },
  trend: { type: String, required: true },
  icon: { type: String, required: true },
  gradient: { type: String, required: true }
});

const chartDataSchema = new Schema({
  categories: [{ type: String }],
  completedChecks: [{ type: Number }],
  pendingTasks: [{ type: Number }]
}, { _id: false });

const EarnedRecognitionMetricSchema = new Schema({
  year: { type: String, required: true },
  rows: [metricRowSchema],
  summaries: [summarySchema],
  chartData: chartDataSchema
}, {
  timestamps: true
});

module.exports = mongoose.model('EarnedRecognitionMetric', EarnedRecognitionMetricSchema);
