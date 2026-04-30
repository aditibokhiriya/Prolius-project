const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Metric = require('./models/Metric');
const ReportedIssue = require('./models/ReportedIssue');

dotenv.config({ path: path.join(__dirname, '.env') });

const metricsData = [
  // M1 - Completed records
  { code: 'M1', description: 'Completed records', period: 1, year: 2026, score: 99.02, status: 'Locked' },
  { code: 'M1', description: 'Completed records', period: 2, year: 2026, score: 100.00, status: 'Locked' },
  { code: 'M1', description: 'Completed records', period: 3, year: 2026, score: 100.00, status: 'Action' },
  { code: 'M1', description: 'Completed records', period: 4, year: 2026, score: 96.30, status: 'Action' },
  
  // M2 - Sign off
  { code: 'M2', description: 'Sign off', period: 1, year: 2026, score: 100.00, status: 'Locked' },
  { code: 'M2', description: 'Sign off', period: 2, year: 2026, score: 100.00, status: 'Locked' },
  { code: 'M2', description: 'Sign off', period: 3, year: 2026, score: 100.00, status: 'Action' },
  { code: 'M2', description: 'Sign off', period: 4, year: 2026, score: 100.00, status: 'Action' },

  // M3 - Frequency
  { code: 'M3', description: 'Frequency', period: 1, year: 2026, score: 100.00, status: 'Locked' },
  { code: 'M3', description: 'Frequency', period: 2, year: 2026, score: 100.00, status: 'Locked' },
  { code: 'M3', description: 'Frequency', period: 3, year: 2026, score: 100.00, status: 'Action' },
  { code: 'M3', description: 'Frequency', period: 4, year: 2026, score: 100.00, status: 'Action' },

  // M4 - Defects
  { code: 'M4', description: 'Defects', period: 1, year: 2026, score: 100.00, status: 'Locked' },
  { code: 'M4', description: 'Defects', period: 2, year: 2026, score: 100.00, status: 'Locked' },
  { code: 'M4', description: 'Defects', period: 3, year: 2026, score: 100.00, status: 'Action' },
  { code: 'M4', description: 'Defects', period: 4, year: 2026, score: 91.61, status: 'Action' },

  // M5 - MOT
  { code: 'M5', description: 'MOT', period: 1, year: 2026, score: 94.15, status: 'Locked' },
  { code: 'M5', description: 'MOT', period: 2, year: 2026, score: 94.64, status: 'Locked' },
  { code: 'M5', description: 'MOT', period: 3, year: 2026, score: 95.00, status: 'Action' },
  { code: 'M5', description: 'MOT', period: 4, year: 2026, score: 95.00, status: 'Action' },
];

// Fill other periods with empty/default data
for (let p = 5; p <= 13; p++) {
  ['M1', 'M2', 'M3', 'M4', 'M5'].forEach(code => {
    metricsData.push({
      code,
      description: code === 'M1' ? 'Completed records' : code === 'M2' ? 'Sign off' : code === 'M3' ? 'Frequency' : code === 'M4' ? 'Defects' : 'MOT',
      period: p,
      year: 2026,
      score: 0,
      status: 'Action'
    });
  });
}

const issuesData = [
  // Period 1 - M5 issues (MOT)
  {
    code: 'M5', description: 'MOT', event: 'MOT Inspection',
    plannedDate: new Date('2026-01-10'), eventDate: new Date('2026-01-12'),
    document: true, signOff: false, pmiStatus: 'Actioned',
    fleetType: 'Vehicle', registrationNumber: 'EJ74VAY', period: 1, year: 2026,
    details: 'MOT completed but sign-off documentation pending. Vehicle passed with advisory on rear brake pads.'
  },
  {
    code: 'M5', description: 'MOT', event: 'MOT Inspection',
    plannedDate: new Date('2026-01-15'), eventDate: null,
    document: false, signOff: false, pmiStatus: 'Incomplete',
    fleetType: 'Asset', registrationNumber: 'ST34', period: 1, year: 2026,
    details: 'MOT overdue. Asset has been taken out of service pending inspection. Scheduled with approved workshop.'
  },
  // Period 2 - M5 issues
  {
    code: 'M5', description: 'MOT', event: 'MOT Inspection',
    plannedDate: new Date('2026-02-08'), eventDate: new Date('2026-02-09'),
    document: true, signOff: true, pmiStatus: 'Complete',
    fleetType: 'Vehicle', registrationNumber: 'EJ74VAY', period: 2, year: 2026,
    details: 'MOT passed. All documentation signed off by fleet manager. No advisories.'
  },
  {
    code: 'M5', description: 'MOT', event: 'MOT Inspection',
    plannedDate: new Date('2026-02-20'), eventDate: null,
    document: false, signOff: false, pmiStatus: 'Incomplete',
    fleetType: 'Asset', registrationNumber: 'RL15', period: 2, year: 2026,
    details: 'MOT not yet completed. Asset awaiting workshop availability. Estimated completion within 5 working days.'
  },
  // Period 3 - M1 issues
  {
    code: 'M1', description: 'Completed records', event: 'PMI',
    plannedDate: new Date('2026-03-05'), eventDate: new Date('2026-03-06'),
    document: true, signOff: true, pmiStatus: 'Complete',
    fleetType: 'Asset', registrationNumber: 'ST34', period: 3, year: 2026,
    details: 'PMI completed on schedule. All records updated in fleet management system. No defects found.'
  },
  {
    code: 'M1', description: 'Completed records', event: 'PMI',
    plannedDate: new Date('2026-03-12'), eventDate: null,
    document: false, signOff: false, pmiStatus: 'Incomplete',
    fleetType: 'Asset', registrationNumber: 'RL18', period: 3, year: 2026,
    details: 'PMI record incomplete. Driver failed to submit post-inspection checklist. Follow-up required with depot manager.'
  },
  // Period 4 - M1, M4 issues (current period)
  {
    code: 'M1', description: 'Completed records', event: 'PMI',
    plannedDate: new Date('2026-04-15'), eventDate: null,
    document: false, signOff: false, pmiStatus: 'Incomplete',
    fleetType: 'Asset', registrationNumber: 'ST34', period: 4, year: 2026,
    details: 'PMI record not submitted. Asset was in use during scheduled inspection window. Rescheduled for next available slot.'
  },
  {
    code: 'M1', description: 'Completed records', event: 'PMI',
    plannedDate: new Date('2026-04-17'), eventDate: null,
    document: false, signOff: false, pmiStatus: 'Incomplete',
    fleetType: 'Asset', registrationNumber: 'RL15', period: 4, year: 2026,
    details: 'PMI overdue by 3 days. Asset currently assigned to active project. Inspection booked for 22/04/2026.'
  },
  {
    code: 'M1', description: 'Completed records', event: 'PMI',
    plannedDate: new Date('2026-04-13'), eventDate: null,
    document: false, signOff: false, pmiStatus: 'Incomplete',
    fleetType: 'Asset', registrationNumber: 'RL18', period: 4, year: 2026,
    details: 'PMI not completed. Asset reported minor hydraulic issue during pre-check. Awaiting parts delivery before inspection.'
  },
  {
    code: 'M1', description: 'Completed records', event: 'PMI',
    plannedDate: new Date('2026-04-17'), eventDate: null,
    document: false, signOff: false, pmiStatus: 'Incomplete',
    fleetType: 'Vehicle', registrationNumber: 'EJ74VAY', period: 4, year: 2026,
    details: 'PMI record missing from system. Driver submitted paper form but digital upload failed. IT support contacted.'
  },
  {
    code: 'M4', description: 'Defects', event: 'Defect Report',
    plannedDate: new Date('2026-04-10'), eventDate: new Date('2026-04-11'),
    document: true, signOff: false, pmiStatus: 'Actioned',
    fleetType: 'Asset', registrationNumber: 'ST34', period: 4, year: 2026,
    details: 'Defect reported: hydraulic seal leak on left stabiliser. Repair actioned by workshop. Sign-off pending final inspection.'
  },
  {
    code: 'M4', description: 'Defects', event: 'Defect Report',
    plannedDate: new Date('2026-04-14'), eventDate: null,
    document: false, signOff: false, pmiStatus: 'Incomplete',
    fleetType: 'Vehicle', registrationNumber: 'EJ74VAY', period: 4, year: 2026,
    details: 'Defect reported by driver: warning light on dashboard. Vehicle taken off road. Diagnostic booked with approved garage.'
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await Metric.deleteMany({});
    await Metric.insertMany(metricsData);
    console.log('Metrics seeded');

    await ReportedIssue.deleteMany({});
    await ReportedIssue.insertMany(issuesData);
    console.log('Issues seeded');

    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
