const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Incident = require('./models/Incident');
const Vehicle = require('./models/Vehicle');
const Asset = require('./models/Asset');
const User = require('./models/User');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });
connectDB();

const ALLOCATED = [
  'Company', 'Insurance company', 'Insurance broker',
  'Commercial Motors - Man (Christine Kent)', 'Commercial Motors - Man (Robert Jones)',
  'Commercial Motors - Man (Robin Clayton)', 'Fleet Manager', 'Safety Officer', 'Workshop'
];
const TYPES = ['Collision', 'Near Miss', 'Vehicle Fire', 'Theft', 'Vandalism', 'Breakdown', 'Spillage', 'Personal Injury', 'Road Traffic Accident', 'Reversing Incident'];
const STATUSES = ['Reported', 'Under investigation', 'Allocated', 'Closed'];
const LOCS = ['M25 Junction 12', 'A1 Northbound', 'Depot Car Park', 'Customer Site', 'Loading Bay', 'High Street', 'Industrial Estate', 'Motorway Services'];
const DRIVERS = ['J. Smith', 'M. Jones', 'R. Williams', 'T. Brown', 'S. Davies', 'K. Evans', 'P. Wilson', 'L. Thomas'];
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pastDate = d => { const x = new Date(); x.setDate(x.getDate() - d); return x; };

const seedIncidents = async () => {
  try {
    await Incident.deleteMany();

    const vehicles = await Vehicle.find({});
    const user = await User.findOne({});

    if (!vehicles.length || !user) {
      console.log('Ensure vehicles and users are seeded first.');
      process.exit();
    }

    const incidentsData = vehicles.slice(0, 20).map((v, i) => {
      const iType = pick(TYPES);
      const loc = pick(LOCS);
      const incDate = pastDate(rnd(1, 180));
      return {
        targetId: v._id,
        targetType: 'Vehicle',
        registration: v.registrationNumber,
        incidentType: iType,
        incidentCategory: pick(['At Fault', 'Not At Fault', 'Unknown']),
        description: iType + ' involving vehicle ' + v.registrationNumber + ' at ' + loc + '. Driver reported immediately.',
        location: loc,
        date: incDate,
        time: String(rnd(6, 22)).padStart(2, '0') + ':' + String(rnd(0, 59)).padStart(2, '0'),
        severity: pick(['Minor', 'Moderate', 'Serious', 'Fatal']),
        injuriesReported: i % 3 === 0 ? 'Yes' : 'No',
        injuryDetails: i % 3 === 0 ? 'Minor cuts and bruises. First aid administered.' : '',
        damageReported: i % 2 === 0 ? 'Yes' : 'No',
        damageDetails: i % 2 === 0 ? 'Front bumper damage noted.' : '',
        thirdPartyInvolved: i % 4 === 0 ? 'Yes' : 'No',
        thirdPartyDetails: i % 4 === 0 ? 'Third party: AB12 CDE. Details exchanged.' : '',
        witnessDetails: i % 3 === 0 ? 'One witness. Statement taken.' : '',
        policeAttended: i % 3 === 0 ? 'Yes' : 'No',
        policeReference: i % 3 === 0 ? 'POL-' + rnd(10000, 99999) : '',
        ambulanceAttended: i % 5 === 0 ? 'Yes' : 'No',
        status: pick(STATUSES),
        actionsTaken: 'Vehicle removed from service. Fleet manager notified. Investigation started.',
        preventiveMeasures: 'Driver briefing scheduled. Route risk assessment to be reviewed.',
        estimatedCost: rnd(500, 15000),
        actualCost: rnd(0, 12000),
        insuranceClaim: i % 3 === 0 ? 'Yes' : 'No',
        claimReference: i % 3 === 0 ? 'CLM-' + rnd(10000, 99999) : '',
        driverName: v.nominatedDriverName || pick(DRIVERS),
        driverLicence: 'DL' + rnd(100000, 999999),
        reportedBy: user._id,
        allocatedTo: pick(ALLOCATED),
        history: [{ user: user.username || 'System', action: 'created incident', note: 'Incident reported and logged.', createdAt: incDate }],
        createdAt: incDate,
      };
    });

    await Incident.insertMany(incidentsData);
    console.log('Incidents Seeded Successfully! Count:', incidentsData.length);
    process.exit();
  } catch (error) {
    console.error('Error seeding incidents:', error);
    process.exit(1);
  }
};

seedIncidents();
