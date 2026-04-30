const mongoose = require('mongoose');
const dotenv = require('dotenv');
const RecognitionIssue = require('./models/RecognitionIssue');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/aditi-dashboard')
  .then(async () => {
    console.log('Connected to MongoDB');
    
    const start2024 = new Date('2024-01-01T00:00:00Z');
    const end2025 = new Date('2025-12-31T23:59:59Z');
    
    // Delete all issues within 2024 and 2025
    const result = await RecognitionIssue.deleteMany({ plannedDate: { $gte: start2024, $lte: end2025 } });
    console.log(`Deleted ${result.deletedCount} issues from 2024 and 2025.`);
    
    process.exit(0);
  })
  .catch(err => {
    console.error('Error connecting to MongoDB', err);
    process.exit(1);
  });
