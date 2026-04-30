const mongoose = require('mongoose');
const dotenv = require('dotenv');
const RecognitionIssue = require('./models/RecognitionIssue');

dotenv.config();

const issuesData = [
  {
    code: 'M1',
    description: 'Brake pad wear beyond legal limit on rear axle.',
    event: 'Preventative Maintenance Inspection',
    plannedDate: new Date('2026-03-15'),
    eventDate: new Date('2026-03-16'),
    document: 'Yes',
    signOff: 'Yes',
    pmiStatus: 'Complete',
    fleet: 'Vehicle',
    registrationAssetNumber: 'AB12 CDE',
    status: 'Complete',
    category: 'M1',
    period: 'Period 3',
    score: '100.00%'
  },
  {
    code: 'M4',
    description: 'Oil leak detected in turbocharger unit.',
    event: 'Preventative Maintenance Inspection',
    plannedDate: new Date('2026-04-01'),
    eventDate: new Date('2026-04-02'),
    document: 'No',
    signOff: 'No',
    pmiStatus: 'Incomplete',
    fleet: 'Vehicle',
    registrationAssetNumber: 'FG65 HYT',
    status: 'Action Required',
    category: 'M4',
    period: 'Period 4',
    score: '4.76%'
  },
  {
    code: 'M1',
    description: 'Safety inspection - minor bodywork damage.',
    event: 'Safety Check',
    plannedDate: new Date('2025-11-20'),
    eventDate: new Date('2025-11-21'),
    document: 'Yes',
    signOff: 'Yes',
    pmiStatus: 'Complete',
    fleet: 'Asset',
    registrationAssetNumber: 'ASSET-9921',
    status: 'Complete',
    category: 'M1',
    period: 'Period 11',
    score: '100.00%'
  },
  {
    code: 'M1',
    description: 'Tyre pressure low - corrected.',
    event: 'Routine Check',
    plannedDate: new Date('2024-06-10'),
    eventDate: new Date('2024-06-10'),
    document: 'Yes',
    signOff: 'No',
    pmiStatus: 'Complete',
    fleet: 'Vehicle',
    registrationAssetNumber: 'XY23 QWE',
    status: 'Complete',
    category: 'M1',
    period: 'Period 6',
    score: '95.50%'
  }
];

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wowdash')
  .then(async () => {
    console.log('Connected to MongoDB');
    
    // Clear existing issues to ensure "perfect" dynamic data
    await RecognitionIssue.deleteMany({});
    
    // Insert new mock issues
    await RecognitionIssue.insertMany(issuesData);
    
    console.log('4 Dynamic Recognition Issues successfully seeded!');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error connecting to MongoDB', err);
    process.exit(1);
  });
