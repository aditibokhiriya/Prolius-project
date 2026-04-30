const mongoose = require('mongoose');

const messageTemplateSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      unique: true,
    },
    content: {
      type: String,
      required: true,
    },
    category: {
      type: String,
    },
    templateType: {
      type: String,
      default: 'Standard message'
    },
    priority: {
      type: String,
      enum: ['Normal', 'High priority', 'Priority 1 alert!'],
      default: 'Normal'
    },
    targetGroup: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MessageGroup',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    questions: [
      {
        text: String,
        choices: [
          {
            text: String,
            isCorrect: Boolean
          }
        ]
      }
    ]
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('MessageTemplate', messageTemplateSchema);
