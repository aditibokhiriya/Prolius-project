const mongoose = require('mongoose');

const planningEventSchema = mongoose.Schema(
  {
    time: {
      type: String, // e.g., "08:00"
    },
    type: {
      type: String,
      required: true, // e.g., "MOT", "Service", "Inspection"
    },
    vehicleRef: {
      type: String,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
    },
    asset: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asset',
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver',
    },
    eventDate: {
      type: Date,
      required: true,
    },
    // Supporting fields for calendar grouping
    day: {
      type: Number,
    },
    month: {
      type: Number, // 1-12
    },
    year: {
      type: Number,
    },
    region: {
      type: String,
    },
    division: {
      type: String,
    },
    notes: {
      type: String,
    },
    status: {
      type: String,
      enum: ['Scheduled', 'In Progress', 'Completed', 'Cancelled', 'Overdue'],
      default: 'Scheduled',
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('PlanningEvent', planningEventSchema);
