const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Message = require('./models/Message');
const MessageGroup = require('./models/MessageGroup');
const MessageTemplate = require('./models/MessageTemplate');
const User = require('./models/User'); // We assume there's a basic User model

dotenv.config();

const seedMessages = async () => {
  try {
    await connectDB();
    await Message.deleteMany();
    await MessageGroup.deleteMany();
    await MessageTemplate.deleteMany();

    // 1. Ensure we have mock sender users to match the IDs correctly
    let admin1 = await User.findOne({ email: 'newcastle.operations@icgl.co.uk' });
    if (!admin1) {
      admin1 = await User.create({
        username: 'Newcastle Operations',
        email: 'newcastle.operations@icgl.co.uk',
        password: 'password123',
        role: 'Admin',
        firstName: 'Newcastle',
        lastName: 'Operations',
        company: 'ICGL'
      });
    }

    let admin2 = await User.findOne({ email: 'darcher@icgl.co.uk' });
    if (!admin2) {
      admin2 = await User.create({
        username: 'Devan Archer',
        email: 'darcher@icgl.co.uk',
        password: 'password123',
        role: 'Admin',
        firstName: 'Devan',
        lastName: 'Archer',
        company: 'ICGL'
      });
    }

    // 2. Seed Templates
    const templates = [
      {
        title: 'MSQ',
        content: 'Message check',
        category: 'Safety',
        templateType: 'Multiple choice questionnaire',
        priority: 'Normal',
        createdBy: admin1._id,
        questions: [
          {
            text: 'Do you get message?',
            choices: [
              { text: 'yes', isCorrect: true },
              { text: 'no', isCorrect: false }
            ]
          },
          {
            text: 'Is build ready to release?',
            choices: [
              { text: 'yes', isCorrect: true },
              { text: 'no', isCorrect: false }
            ]
          }
        ]
      },
      {
        title: 'MSQ Template',
        content: 'Test msg',
        category: 'General',
        templateType: 'Multiple choice questionnaire',
        priority: 'High priority',
        createdBy: admin1._id,
        questions: [
          {
            text: 'Q1',
            choices: [
              { text: 'Y', isCorrect: true },
              { text: 'N', isCorrect: false }
            ]
          }
        ]
      },
      {
        title: 'new',
        content: 'hi',
        category: 'Updates',
        templateType: 'Standard message',
        priority: 'Normal',
        createdBy: admin2._id
      }
    ];

    await MessageTemplate.insertMany(templates);

    // 3. Seed History (Messages) matching EXACT requested dates
    const messages = [
      {
        title: 'General Update',
        content: 'Transmission content sent to the team.',
        sender: admin1._id,
        isPrivate: false,
        recipients: 'Users (1)',
        recipientCount: 1,
        templateName: 'No template/template deleted',
        status: 'Sent',
        isRead: false,
        createdAt: new Date('2026-04-17T12:57:06.000Z')
      },
      {
        title: 'Safety Check',
        content: 'Please ensure all check protocols are met.',
        sender: admin1._id,
        isPrivate: false,
        recipients: 'Users (1)',
        recipientCount: 1,
        templateName: 'No template/template deleted',
        status: 'Sent',
        isRead: true,
        createdAt: new Date('2026-01-23T11:29:58.000Z')
      },
      {
        title: 'Policy Review',
        content: 'Review the new policy changes.',
        sender: admin2._id,
        isPrivate: false,
        recipients: 'Users (1)',
        recipientCount: 1,
        templateName: 'No template/template deleted',
        status: 'Sent',
        isRead: true,
        createdAt: new Date('2026-01-20T09:11:58.000Z')
      },
      {
        title: 'Depot Alert',
        content: 'Depot alert for vehicle dispatch.',
        sender: admin1._id,
        isPrivate: false,
        recipients: 'Users (1)',
        recipientCount: 1,
        templateName: 'No template/template deleted',
        status: 'Sent',
        isRead: true,
        createdAt: new Date('2026-01-08T14:32:14.000Z')
      },
      {
        title: 'End of Year Meeting',
        content: 'Please attend the upcoming meeting.',
        sender: admin1._id,
        isPrivate: false,
        recipients: 'Users (1)',
        recipientCount: 1,
        templateName: 'No template/template deleted',
        status: 'Sent',
        isRead: true,
        createdAt: new Date('2025-12-02T12:34:27.000Z')
      }
    ];

    await Message.insertMany(messages);

    console.log('Message Module Data Seeded Successfully!');
    process.exit();
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedMessages();
