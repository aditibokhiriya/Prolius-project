const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wowdash');

// Models
const Setting = require('./models/Setting');
const Message = require('./models/Message');
const MessageGroup = require('./models/MessageGroup');
const MessageTemplate = require('./models/MessageTemplate');
const EarnedRecognitionMetric = require('./models/EarnedRecognitionMetric');
const User = require('./models/User');

const seedData = async () => {
  try {
    console.log('Clearing existing dynamic page data...');
    await Setting.deleteMany({});
    await Message.deleteMany({});
    await MessageGroup.deleteMany({});
    await MessageTemplate.deleteMany({});
    await EarnedRecognitionMetric.deleteMany({});

    // 1. Settings
    console.log('Seeding Settings...');
    await Setting.create({
      siteAppearance: {
        proliusUrl: 'https://prolius.yourdomain.com',
        primaryColor: '#4f46e5',
        logoUrl: 'https://via.placeholder.com/150x50.png?text=Wowdash+Logo'
      },
      hmrcRates: [
        { year: '2025/26', category: 'Petrol', minCo2: '0', maxCo2: '50', percentage: '2%', status: 'Active' },
        { year: '2025/26', category: 'Petrol', minCo2: '51', maxCo2: '75', percentage: '5%', status: 'Active' },
        { year: '2025/26', category: 'Diesel', minCo2: '0', maxCo2: '50', percentage: '6%', status: 'Active' },
        { year: '2024/25', category: 'Petrol', minCo2: '0', maxCo2: '50', percentage: '2%', status: 'Historical' }
      ],
      fuelBenefit: {
        commercialCashEquivalent: 3960,
        nonCommercialCharge: 27800,
        commercialCharge: 750
      },
      insurance: {
        company: 'Aviva Group',
        telephone: '0800 123 4567',
        policyNumber: 'POL-9938-2026',
        policyName: 'Fleet Comprehensive Cover'
      },
      notifications: {
        vehicleDefect: true,
        assetDefect: true,
        maintenanceReminder: true,
        newTrailer: false
      },
      dvsa: {
        joiningPeriod: 'Period 4',
        joiningYear: '2023',
        commencementDate: '15 Sep 2023',
        operatorId: 'ACR-008360'
      }
    });

    // 2. Auth / Sender mock
    // Create a mock admin user if none exists
    let admin = await User.findOne({ username: 'system_admin' });
    if (!admin) {
      admin = await User.create({
        username: 'system_admin',
        email: 'admin@wowdash.com',
        password: 'password123',
        role: 'admin',
        status: 'Active'
      });
    }

    // Ensure we also inject a sender with the hardcoded ID we saw in frontend for flawless execution without touching auth
    const frontendHardcodedId = new mongoose.Types.ObjectId('65f0a1b2c3d4e5f6a7b8c9d0');
    let placeholderSender = await User.findById(frontendHardcodedId);
    if (!placeholderSender) {
        try {
            placeholderSender = await User.create({
                _id: frontendHardcodedId,
                username: 'System Automated',
                email: 'system@wowdash.com',
                password: 'password123',
                role: 'admin',
                status: 'Active'
            });
        } catch (e) {
            console.log("Could not create hardcoded sender, using existing admin.", e.message);
            placeholderSender = admin;
        }
    }

    // 3. Messages
    console.log('Seeding Messages...');
    await MessageGroup.create([
      { name: 'Northern Division Hub', description: 'All drivers based in North', createdBy: placeholderSender._id },
      { name: 'Senior Management', description: 'Fleet and HR leads', createdBy: placeholderSender._id }
    ]);

    await MessageTemplate.create([
      { title: 'Severe Weather Alert', content: 'Drive cautiously, snow expected on routes A1 and M1.', category: 'Urgent alert', createdBy: placeholderSender._id },
      { title: 'Weekly Maintenance Update', content: 'Please bring in your fleet vehicles for routine weekly checks.', category: 'Standard message', createdBy: placeholderSender._id }
    ]);

    await Message.insertMany([
      { title: 'Weather Warning', content: 'Heavy rain expected', sender: placeholderSender._id, recipients: 'all', recipientCount: 142, templateName: 'Severe Weather Alert', status: 'Sent' },
      { title: 'New policy update', content: 'Review new policies', sender: placeholderSender._id, recipients: 'managers', recipientCount: 15, templateName: 'No template', status: 'Sent' }
    ]);

    // 4. Earned Recognition Metrics
    console.log('Seeding Earned Recognition Metrics...');
    const emptyPeriods = Array(10).fill({ value: '-', status: 'empty' });
    await EarnedRecognitionMetric.create({
      year: '2026',
      rows: [
        {
          code: 'M1',
          description: 'Completed records',
          periods: [
            { value: '98.50%', status: 'warning' },
            { value: '100.00%', status: 'success' },
            { value: '92.45%', status: 'danger' },
            ...emptyPeriods
          ]
        },
        {
          code: 'M2',
          description: 'Sign off',
          periods: [
            { value: '100.00%', status: 'success' },
            { value: '100.00%', status: 'success' },
            { value: '100.00%', status: 'success' },
            ...emptyPeriods
          ]
        },
         {
          code: 'M3',
          description: 'Frequency',
          periods: [
            { value: '100.00%', status: 'success' },
            { value: '100.00%', status: 'success' },
            { value: '100.00%', status: 'success' },
            ...emptyPeriods
          ]
        },
        {
          code: 'M4',
          description: 'Defects',
          periods: [
            { value: '100.00%', status: 'success' },
            { value: '100.00%', status: 'success' },
            { value: '95.10%', status: 'danger' },
            ...emptyPeriods
          ]
        },
        {
          code: 'M5',
          description: 'MOT',
          periods: [
            { value: '92.15%', status: 'warning' },
            { value: '96.64%', status: 'warning' },
            { value: '98.15%', status: 'success' },
            ...emptyPeriods
          ]
        }
      ],
      summaries: [
        { label: 'OVERALL COMPLIANCE', value: '98.1%', trend: '+0.5%', icon: 'CheckCircle2', gradient: 'blue' },
        { label: 'COMPLETED RECORDS', value: '99.5%', trend: '+0.1%', icon: 'FileText', gradient: 'green' },
        { label: 'DEFECTS CLEARED', value: '96.2%', trend: '-1.4%', icon: 'Wrench', gradient: 'orange' },
        { label: 'MOT PASS RATE', value: '97.6%', trend: '+2.1%', icon: 'Truck', gradient: 'red' },
      ],
      chartData: {
        categories: ['16 Mar', '17 Mar', '18 Mar', '19 Mar', '20 Mar', '21 Mar', '22 Mar', '23 Mar', '24 Mar', '25 Mar'],
        completedChecks: [50, 110, 45, 60, 35, 65, 55, 80, 65, 90],
        pendingTasks: [55, 115, 65, 85, 45, 90, 85, 100, 85, 110]
      }
    });

    console.log('Successfully seeded dynamic page data!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
