const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Asset = require('./models/Asset');
const AssetDefect = require('./models/AssetDefect');
const Message = require('./models/Message');
const RecognitionIssue = require('./models/RecognitionIssue');
const User = require('./models/User');
const Vehicle = require('./models/Vehicle');
const Report = require('./models/Report');
const VehicleCheck = require('./models/VehicleCheck');
const MessageGroup = require('./models/MessageGroup');
const MessageTemplate = require('./models/MessageTemplate');
const AssetCheck = require('./models/AssetCheck');
const bcrypt = require('bcryptjs');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    // Clear existing data
    await Asset.deleteMany();
    await AssetDefect.deleteMany();
    await Message.deleteMany();
    await RecognitionIssue.deleteMany();
    await Vehicle.deleteMany();
    await Report.deleteMany();
    await VehicleCheck.deleteMany();
    await AssetCheck.deleteMany();
    await MessageGroup.deleteMany();
    await MessageTemplate.deleteMany();

    console.log('Data cleared...');

    // Create 13 Personnel (Users)
    await User.deleteMany({});
    
    console.log('Users cleared...');

    const admin = await User.create({
      firstName: 'System',
      lastName: 'Admin',
      company: 'ICGL',
      username: 'admin',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin'
    });

    const user = admin; // For backward compatibility in script

    // Create 16 Assets with full compliance data
    const assetCategories = ['Trailers', 'Vans', 'Forklifts', 'HGV', 'Tankers'];
    const assetNumbers = ['ST27', 'FL-08', 'HGV-14', 'VN-03', 'RT-05', 'TK-09', '320', 'A02', 'BA1', 'BA2/RL16', 'BT1', 'BT4', 'BT5', 'C409360', 'CP1', 'ST16'];
    const divisions = ['Transport', 'Logistics', 'Main'];
    const regionsList = ['North', 'South', 'Selby', 'West Thurrock', 'Widnes', 'Hebburn', 'Newport'];

    const assetsToCreate = assetNumbers.map((num, i) => {
      const dateOffset = (i - 8) * 30; // Some past, some future
      const getRandDate = (offset = 0) => {
        const d = new Date();
        d.setDate(d.getDate() + offset + Math.floor(Math.random() * 60));
        return d;
      };

      return {
        name: num,
        assetNumber: num,
        category: assetCategories[i % assetCategories.length],
        subCategory: 'Industrial',
        manufacturer: 'Generic',
        model: 'Model-X',
        serialNumber: `SN-${1000 + i}`,
        odometer: 1000 * i,
        status: i % 5 === 0 ? 'Off Road' : 'Roadworthy',
        availability: i % 4 === 0 ? 'Workshop' : 'In use',
        division: divisions[i % divisions.length],
        region: regionsList[i % regionsList.length],
        location: `Bay ${i + 1}`,
        adrTest: getRandDate(dateOffset),
        annualService: getRandDate(dateOffset + 15),
        corrosionInspection: getRandDate(dateOffset - 10),
        electricalInspection: getRandDate(dateOffset + 45),
        ladenBrakeTest: getRandDate(dateOffset + 5),
        loi: getRandDate(dateOffset + 90),
        majorWheelService: getRandDate(dateOffset + 120),
        mot: getRandDate(dateOffset + 200),
        pmi: getRandDate(dateOffset - 5),
        rubberIntegrityTest: getRandDate(dateOffset + 180),
        tankTest: getRandDate(dateOffset + 365),
        tax: getRandDate(dateOffset + 100)
      };
    });

    const assets = await Asset.create(assetsToCreate);

    // Create 13 Asset Defects
    const defectTemplates = [
      { asset: assets[0]._id, dfId: '2685', description: 'Body damage on tanker shell', defectCategory: 'Tanker/Body Shell', reporter: user._id, priority: 'High', status: 'Acknowledged', allocatedTo: 'Maintenance Team A', estCompletionDate: '25 Mar 2026', estDefectCost: '450.00' },
      { asset: assets[1]._id, dfId: 'DF-1002', description: 'Left steering motor cutting out', defectCategory: 'Electrical', reporter: user._id, priority: 'Medium', status: 'Reported' },
      { asset: assets[2]._id, dfId: 'DF-1003', description: 'Brake pad wear indicator triggered', defectCategory: 'Brakes', reporter: user._id, priority: 'High', status: 'Reported' },
      { asset: assets[3]._id, dfId: 'DF-1004', description: 'Rear door latch mechanism broken', defectCategory: 'Body/Structure', reporter: user._id, priority: 'Medium', status: 'Acknowledged' },
      { asset: assets[4]._id, dfId: 'DF-1005', description: 'Battery not holding charge', defectCategory: 'Electrical', reporter: user._id, priority: 'High', status: 'Reported' },
      { asset: assets[5]._id, dfId: 'DF-1006', description: 'Fuel tank leak at valve joint', defectCategory: 'Fuel System', reporter: user._id, priority: 'High', status: 'Acknowledged' },
    ];

    const additionalDefects = Array.from({ length: 7 }, (_, i) => ({
      asset: assets[i % assets.length]._id,
      dfId: `DF-${2000 + i}`,
      description: `Minor maintenance issue ${i + 1}`,
      defectCategory: 'General',
      reporter: user._id,
      priority: 'Low',
      status: 'Reported'
    }));

    await AssetDefect.create([...defectTemplates, ...additionalDefects]);

    // Create 13 Recognition Issues
    const issueTemplates = [
      { code: 'M1', description: 'Completed records', event: 'PMI', plannedDate: new Date('2026-04-17'), document: 'No', signOff: 'No', pmiStatus: 'Incomplete', fleet: 'Asset', registrationAssetNumber: 'ST16', status: 'Incomplete', category: 'M1', period: 'Period 4 - 2026', score: '4.76%' },
      { code: 'M1', description: 'Completed records', event: 'PMI', plannedDate: new Date('2026-04-11'), document: 'No', signOff: 'No', pmiStatus: 'Incomplete', fleet: 'Asset', registrationAssetNumber: 'SK4/ISOST54', status: 'Incomplete', category: 'M1', period: 'Period 4 - 2026', score: '4.76%' },
      { code: 'M1', description: 'Completed records', event: 'PMI', plannedDate: new Date('2026-04-15'), document: 'No', signOff: 'No', pmiStatus: 'Incomplete', fleet: 'Asset', registrationAssetNumber: 'HYP17', status: 'Incomplete', category: 'M1', period: 'Period 4 - 2026', score: '4.76%' },
      { code: 'M1', description: 'Completed records', event: 'PMI', plannedDate: new Date('2026-04-10'), document: 'No', signOff: 'No', pmiStatus: 'Incomplete', fleet: 'Asset', registrationAssetNumber: 'CP1', status: 'Incomplete', category: 'M1', period: 'Period 4 - 2026', score: '4.76%' },
      { code: 'M1', description: 'Completed records', event: 'PMI', plannedDate: new Date('2026-04-17'), document: 'No', signOff: 'No', pmiStatus: 'Incomplete', fleet: 'Asset', registrationAssetNumber: 'HYP5', status: 'Incomplete', category: 'M1', period: 'Period 4 - 2026', score: '4.76%' },
    ];

    const additionalIssues = Array.from({ length: 8 }, (_, i) => ({
      code: 'M2',
      description: `Historical issue ${i + 1}`,
      event: 'PMI',
      plannedDate: new Date(`2026-04-0${(i % 9) + 1}`),
      document: 'Yes',
      signOff: 'Yes',
      pmiStatus: 'Complete',
      fleet: 'Vehicle',
      registrationAssetNumber: `VEH-${100 + i}`,
      status: 'Complete',
      category: 'M2',
      period: 'Period 4 - 2026',
      score: '2.5%'
    }));

    await RecognitionIssue.create([...issueTemplates, ...additionalIssues]);

    // Create 10 more to reach 11 (admin + 10)
    const additionalPersonnel = Array.from({ length: 10 }, (_, i) => ({
      firstName: 'Driver',
      lastName: `${i + 1}`,
      company: 'ICGL',
      username: `driver_${i + 1}`,
      email: `driver${i + 1}@example.com`,
      password: 'password123',
      role: 'driver'
    }));

    // Hash passwords for additional personnel
    const hashedPersonnel = await Promise.all(additionalPersonnel.map(async (p) => {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(p.password || 'password123', salt);
      return { ...p, password: hashedPassword };
    }));
    await User.insertMany(hashedPersonnel);

    // Create 16 Vehicles with full compliance data
    const vehicleMakes = ['Volvo', 'Scania', 'Ford', 'Tesla', 'Mercedes'];
    const vehicleStatuses = ['active', 'maintenance', 'vor'];
    const vehiclesToCreate = Array.from({ length: 16 }, (_, i) => {
      const dateOffset = (i - 8) * 20;
      const getRandDate = (offset = 0) => {
        const d = new Date();
        d.setDate(d.getDate() + offset + Math.floor(Math.random() * 30));
        return d;
      };

      return {
        registrationNumber: `REG-${200 + i} ${String.fromCharCode(65 + (i % 26))}X${String.fromCharCode(66 + (i % 26))}`,
        make: vehicleMakes[i % vehicleMakes.length],
        model: `Series ${i + 1}`,
        year: 2020 + (i % 6),
        status: vehicleStatuses[i % vehicleStatuses.length],
        region: regionsList[i % regionsList.length],
        division: divisions[i % divisions.length],
        location: `Depot ${i % 3}`,
        type: i % 3 === 0 ? 'HGV' : 'Van',
        owner: user._id,
        adrTest: getRandDate(dateOffset),
        annualService: getRandDate(dateOffset + 10),
        cambeltChangeDate: getRandDate(dateOffset + 500),
        collectionDate: getRandDate(dateOffset - 2),
        compressorService: getRandDate(dateOffset + 30),
        invertorService: getRandDate(dateOffset + 40),
        ladenBrakeTest: getRandDate(dateOffset + 5),
        nextMOT: getRandDate(dateOffset + 180),
        nextLOLER: getRandDate(dateOffset + 190),
        pmi: getRandDate(dateOffset - 3),
        ptoService: getRandDate(dateOffset + 60),
        service: getRandDate(dateOffset + 15),
        tachoCalibration: getRandDate(dateOffset + 730),
        tankTest: getRandDate(dateOffset + 400),
        tax: getRandDate(dateOffset + 100)
      };
    });
    const vehicles = await Vehicle.insertMany(vehiclesToCreate);

    // Create 13 Reports
    const reportTypes = ['Standard', 'Maintenance', 'Compliance', 'Safety'];
    const reportStatuses = ['Draft', 'Final', 'Generated', 'Approved'];
    const reports = Array.from({ length: 13 }, (_, i) => ({
      name: `Fleet Performance Report - P${i + 1}`,
      description: `Detailed analytics for period ${i + 1}`,
      reportType: reportTypes[i % reportTypes.length],
      status: reportStatuses[i % reportStatuses.length],
      createdBy: user._id,
      lastGenerated: new Date()
    }));
    await Report.insertMany(reports);

    // Now we have 1 + 10 = 11. Add last 2 to reach 13.
    // Hash passwords for messaging users
    const hashedMessagingUsers = await Promise.all([
      { firstName: 'Newcastle', lastName: 'Ops', company: 'ICGL', username: 'newcastle.operations@icgl.co.uk', email: 'newcastle.operations@icgl.co.uk', password: 'password123', role: 'admin' },
      { firstName: 'D', lastName: 'Archer', company: 'ICGL', username: 'darcher@icgl.co.uk', email: 'darcher@icgl.co.uk', password: 'password123', role: 'user' },
    ].map(async (u) => {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(u.password, salt);
      return { ...u, password: hashedPassword };
    }));
    const messagingUsers = await User.insertMany(hashedMessagingUsers);

    const sender1 = messagingUsers[0]._id;
    const sender2 = messagingUsers[1]._id;
    const adminUserId = admin._id; 

    // Message History from Screenshot
    await Message.insertMany([
      { title: 'System Alert', content: 'Message content for history', sender: sender1, recipients: 'All', recipientCount: 1, templateName: 'No template/template deleted', createdAt: new Date('2026-01-23T11:29:58') },
      { title: 'Driver Update', content: 'Another history message', sender: sender2, recipients: 'Drivers', recipientCount: 1, templateName: 'No template/template deleted', createdAt: new Date('2026-01-20T09:11:58') },
      { title: 'Weekly Report', content: 'Check your weekly stats', sender: sender1, recipients: 'Managers', recipientCount: 1, templateName: 'No template/template deleted', createdAt: new Date('2026-01-08T14:32:14') },
      { title: 'Holiday Notice', content: 'Office closed for holidays', sender: sender1, recipients: 'All', recipientCount: 1, templateName: 'No template/template deleted', createdAt: new Date('2025-12-02T12:34:27') },
      { title: 'Safety Bulletin', content: 'New safety guidelines', sender: sender1, recipients: 'All', recipientCount: 1, templateName: 'No template/template deleted', createdAt: new Date('2025-09-01T15:13:57') },
      { title: 'Training Session', content: 'Mandatory training tomorrow', sender: sender1, recipients: 'Drivers', recipientCount: 1, templateName: 'No template/template deleted', createdAt: new Date('2025-08-26T16:15:19') },
    ]);

    // Create 13 Vehicle Checks (Inspections) distributed over last 7 days
    const checkTypes = ['Vehicle take out', 'Shift handover', 'Pre-use check', 'Safety audit'];
    const vehicleChecks = Array.from({ length: 13 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (i % 7)); // Spread over 7 days
      return {
        registration: vehicles[i % vehicles.length].registrationNumber,
        category: vehicles[i % vehicles.length].type,
        type: vehicles[i % vehicles.length].make,
        vehicleStatus: 'Roadworthy',
        checkType: checkTypes[i % checkTypes.length],
        checkDuration: '15 mins',
        createdAt: date
      };
    });
    await VehicleCheck.insertMany(vehicleChecks);

    // Create 16 Asset Checks with valid references
    const assetChecks = Array.from({ length: 16 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (i % 7));
      return {
        asset: assets[i % assets.length]._id,
        assetNumber: assets[i % assets.length].assetNumber,
        checkId: `AC-${10000 + i}`,
        checkedBy: user._id,
        checkDate: date,
        result: i % 10 === 0 ? 'Fail' : 'Pass',
        status: 'Complete',
        notes: 'Regular maintenance check'
      };
    });
    await AssetCheck.insertMany(assetChecks);

    // Create Message Groups and Templates as before
    await MessageGroup.insertMany([
      { name: 'MCQ', description: 'MCQ Group', createdBy: adminUserId },
      { name: 'Drivers', description: 'All Drivers', createdBy: adminUserId },
      { name: 'Managers', description: 'Fleet Managers', createdBy: adminUserId },
    ]);

    await MessageTemplate.insertMany([
      { title: 'MCQ', content: 'MCQ Template content', category: 'Standard message', createdBy: adminUserId },
      { title: 'MCQ Template', content: 'Secondary MCQ template', category: 'Standard message', createdBy: adminUserId },
      { title: 'new', content: 'New template content', category: 'Standard message', createdBy: adminUserId },
    ]);


    console.log('Data seeded successfully!');
    process.exit();
  } catch (error) {
    console.error('Error seeding data:');
    console.error(error);
    process.exit(1);
  }
};

seedData();
