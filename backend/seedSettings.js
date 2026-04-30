const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Setting = require('./models/Setting');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const seedData = {
  siteAppearance: {
    proliusUrl: 'https://icl.prolius.app',
    primaryColor: '#4f46e5',
    logoUrl: 'https://icl.prolius.app/assets/logo.png'
  },
  hmrcRates: [
    { year: '2024/25', category: 'Petrol', minCo2: '0', maxCo2: '50', percentage: '2%', status: 'Active' },
    { year: '2024/25', category: 'Petrol', minCo2: '51', maxCo2: '75', percentage: '5%', status: 'Active' },
    { year: '2024/25', category: 'Diesel', minCo2: '0', maxCo2: '50', percentage: '6%', status: 'Active' },
    { year: '2023/24', category: 'Petrol', minCo2: '0', maxCo2: '50', percentage: '2%', status: 'Historical' }
  ],
  fuelBenefit: {
    commercialCashEquivalent: 0,
    nonCommercialCharge: 0,
    commercialCharge: 0
  },
  insurance: {
    company: 'Pen Underwriting',
    telephone: '0333 010 7190',
    policyNumber: 'MV23Z0018354',
    policyName: 'Fleet Comprehensive',
    certificateUrl: ''
  },
  notifications: {
    vehicleDefect: true,
    assetDefect: true,
    maintenanceReminder: true,
    newTrailer: false
  },
  dvsa: {
    joiningPeriod: 'Period 1',
    joiningYear: '2024',
    commencementDate: '2024-01-01',
    operatorId: 'ACR-008360'
  },
  p11d: {
    taxYear: '2024/25',
    defaultBenefitRate: 20,
    reportGeneratedBy: 'System Administrator'
  },
  systemMessages: {
    statusUpdate: 'User {user} has successfully updated the site configuration.',
    alertNote: 'System Alert: {details}',
    maintenanceNotice: 'The platform will be offline for maintenance on {date}.'
  }
};

const runSeeder = async () => {
  await connectDB();
  try {
    await Setting.deleteMany();
    await Setting.create(seedData);
    console.log('Settings Seeded Successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error with seeding: ${error.message}`);
    process.exit(1);
  }
};

runSeeder();
