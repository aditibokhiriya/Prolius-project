// Seed script for Recognition Issues (2024 & 2025 data)
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const RecognitionIssue = require('./models/RecognitionIssue');

dotenv.config();

const dummyIssues = [
  // 2025 Issues
  {
    code: 'M1',
    description: 'Brake pad wear beyond acceptable limit on front axle',
    event: 'PMI',
    plannedDate: new Date('2025-05-14T10:00:00Z'),
    eventDate: new Date('2025-05-14T14:30:00Z'),
    document: 'Yes',
    signOff: 'Yes',
    pmiStatus: 'Complete',
    fleet: 'Vehicle',
    registrationAssetNumber: 'YK23 LMN',
    status: 'Complete',
    category: 'M1',
    period: 'Period 5',
    score: '1.2%'
  },
  {
    code: 'M4',
    description: 'Minor fluid leak near steering column',
    event: 'Defect',
    plannedDate: new Date('2025-08-22T08:00:00Z'),
    eventDate: new Date('2025-08-23T09:15:00Z'),
    document: 'No',
    signOff: 'No',
    pmiStatus: 'Incomplete',
    fleet: 'Asset',
    registrationAssetNumber: 'TR-8942',
    status: 'Action Required',
    category: 'M4',
    period: 'Period 8',
    score: '4.5%'
  },
  {
    code: 'M1',
    description: 'Tire tread depth below 2mm on rear left',
    event: 'PMI',
    plannedDate: new Date('2025-11-05T11:00:00Z'),
    eventDate: new Date('2025-11-06T10:00:00Z'),
    document: 'Yes',
    signOff: 'Yes',
    pmiStatus: 'Complete',
    fleet: 'Vehicle',
    registrationAssetNumber: 'BD71 PQR',
    status: 'Complete',
    category: 'M1',
    period: 'Period 11',
    score: '0.8%'
  },
  // 2024 Issues
  {
    code: 'M4',
    description: 'Headlight bracket loose',
    event: 'Defect',
    plannedDate: new Date('2024-02-18T09:00:00Z'),
    eventDate: new Date('2024-02-18T16:00:00Z'),
    document: 'Yes',
    signOff: 'Yes',
    pmiStatus: 'Complete',
    fleet: 'Vehicle',
    registrationAssetNumber: 'VX68 WXY',
    status: 'Complete',
    category: 'M4',
    period: 'Period 2',
    score: '2.1%'
  },
  {
    code: 'M1',
    description: 'Annual service overdue by 3 days',
    event: 'PMI',
    plannedDate: new Date('2024-07-10T08:00:00Z'),
    eventDate: new Date('2024-07-13T10:30:00Z'),
    document: 'No',
    signOff: 'Yes',
    pmiStatus: 'Complete',
    fleet: 'Asset',
    registrationAssetNumber: 'TR-1025',
    status: 'Complete',
    category: 'M1',
    period: 'Period 7',
    score: '5.0%'
  },
  {
    code: 'M4',
    description: 'Windscreen wiper fluid pump failure',
    event: 'Defect',
    plannedDate: new Date('2024-09-25T14:00:00Z'),
    eventDate: new Date('2024-09-26T09:00:00Z'),
    document: 'Yes',
    signOff: 'No',
    pmiStatus: 'Incomplete',
    fleet: 'Vehicle',
    registrationAssetNumber: 'LJ69 ZAB',
    status: 'Action Required',
    category: 'M4',
    period: 'Period 9',
    score: '3.3%'
  }
];

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/aditi-dashboard')
  .then(async () => {
    console.log('Connected to MongoDB');
    
    // Clear previously seeded 2024/2025 issues just to cleanly re-seed if run multiple times
    const start2024 = new Date('2024-01-01T00:00:00Z');
    const end2025 = new Date('2025-12-31T23:59:59Z');
    await RecognitionIssue.deleteMany({ plannedDate: { $gte: start2024, $lte: end2025 } });

    await RecognitionIssue.insertMany(dummyIssues);
    
    console.log('Issues successfully seeded for 2024 and 2025!');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error connecting to MongoDB', err);
    process.exit(1);
  });
