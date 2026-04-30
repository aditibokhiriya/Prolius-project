const mongoose = require('mongoose');

const messageSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isPrivate: {
      type: Boolean,
      default: false,
    },
    recipients: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    recipientCount: {
      type: Number,
      default: 1,
    },
    templateName: {
      type: String,
      default: 'No template/template deleted',
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['Sent', 'Delivered', 'Failed'],
      default: 'Sent',
    },
    createdAt: {
      type: Date,
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Message', messageSchema);
