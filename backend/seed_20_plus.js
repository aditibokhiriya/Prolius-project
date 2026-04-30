const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Asset = require('./models/Asset');
const Vehicle = require('./models/Vehicle');
const Report = require('./models/Report');
const VehicleCheck = require('./models/VehicleCheck');
const AssetCheck = require('./models/AssetCheck');
const User = require('./models/User');
const Defect = require('./models/Defect');
const AssetDefect = require('./models/AssetDefect');
const VehicleMaintenanceEvent = require('./models/VehicleMaintenanceEvent');

dotenv.config({ path: path.join(__dirname, '.env') });

const seedAll = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected. Clearing relevant collections...');

    await Vehicle.deleteMany({});
    await Asset.deleteMany({});
    await Report.deleteMany({});
    await VehicleCheck.deleteMany({});
    await AssetCheck.deleteMany({});
    await Defect.deleteMany({});
    await AssetDefect.deleteMany({});
    await VehicleMaintenanceEvent.deleteMany({});
    
    console.log('Collections cleared.');

    const user = await User.findOne({ email: 'test@icgl.co.uk' });
    if (!user) {
        console.error('Core user not found. Please run seedUsers.js first.');
        process.exit(1);
    }

    const regions = ['North', 'South', 'Selby', 'West Thurrock', 'Widnes', 'Hebburn', 'Newport'];
    const divisions = ['Transport', 'Logistics', 'Main', 'Fleet'];
    const assetCategories = ['Trailers', 'Vans', 'Forklifts', 'HGV', 'Tankers'];
    const statusOptions = ['active', 'vor', 'maintenance'];
    const checkTypes = ['Vehicle take out', 'Shift handover', 'Pre-use check', 'Safety audit'];

    // 1. Create 25 Vehicles with comprehensive mock data to prevent empty tabs
    console.log('Seeding 25 Vehicles with comprehensive mock data...');
    const vehiclesData = Array.from({ length: 25 }, (_, i) => ({
      registrationNumber: `VEH-${100 + i}-XYZ`,
      make: i % 2 === 0 ? 'Volvo' : 'Scania',
      model: `Series ${i + 1}`,
      year: 2020 + (i % 6),
      status: statusOptions[i % statusOptions.length],
      region: regions[i % regions.length],
      division: divisions[i % divisions.length],
      location: `Depot ${i % 4}`,
      type: i % 3 === 0 ? 'HGV' : 'Van',
      owner: user._id,
      pmi: new Date(),
      nextMOT: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
      tax: new Date(Date.now() + 100 * 24 * 60 * 60 * 1000),
      dateAddedToFleet: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
      secondaryId: `SEC-${1000 + i}`,
      usage: 'Commercial',
      ownershipStatus: i % 2 === 0 ? 'Owned' : 'Leased',
      supplier: 'Prolius',
      contractType: 'Operating Lease',
      telematics: 'Yes',
      poolVehicle: 'No',
      fuelCardIssued: 'Yes',
      fuelFobIssued: 'Yes',
      spareVehicleKey: 'Location A',
      spareDeadlockKey: 'Location B',
      electricRange: 'N/A',
      mileage: 50000 + (i * 1500),
      transmissionType: 'Automatic',
      fuelType: 'Diesel',
      category: i % 3 === 0 ? 'HGV' : 'Light Commercial',
      subCategory: 'Standard',
      
      // History, Assignments, Docs, Status arrays completely populated
      driverHistory: [
        { driverName: `John Doe ${i}`, fromDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), toDate: new Date(), duration: '2 months', privateUse: 'No' },
        { driverName: `Jane Smith ${i}`, fromDate: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000), toDate: new Date(Date.now() - 61 * 24 * 60 * 60 * 1000), duration: '2 months', privateUse: 'Yes' }
      ],
      assignments: [
        { division: 'Transport', region: 'North', location: 'Depot 1', fromDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), toDate: null, addedBy: 'System User' }
      ],
      statusHistory: [
        { status: 'Active', fromDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), toDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), comments: 'Initial status', modifiedBy: 'Admin' },
        { status: statusOptions[i % statusOptions.length], fromDate: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000), toDate: null, comments: 'Recent update', modifiedBy: 'System' }
      ],
      vehicleDocuments: [
        { name: 'registration_document.pdf', url: '#', section: 'Registration', size: '200KB', uploadedBy: 'System User' },
        { name: 'insurance_policy.pdf', url: '#', section: 'Insurance', size: '150KB', uploadedBy: 'System User' }
      ]
    }));
    const vehicles = await Vehicle.insertMany(vehiclesData);

    // Seed Maintenance Events
    console.log('Seeding Vehicle Maintenance Events...');
    const maintEvents = [];
    for (let i = 0; i < 25; i++) {
        maintEvents.push(
            {
                vehicleId: vehicles[i]._id,
                registration: vehicles[i].registrationNumber,
                maintenanceEvent: 'MOT',
                plannedEvent: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                eventDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                workshop: 'Main Garage',
                odometer: 15000,
                totalCost: 150,
                status: 'Complete'
            },
            {
                vehicleId: vehicles[i]._id,
                registration: vehicles[i].registrationNumber,
                maintenanceEvent: 'Annual service',
                plannedEvent: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
                workshop: 'Dealer network',
                status: 'Scheduled'
            }
        );
    }
    await VehicleMaintenanceEvent.insertMany(maintEvents);

    // 2. Create 25 Assets
    console.log('Seeding 25 Assets...');
    const assetsData = Array.from({ length: 25 }, (_, i) => ({
      name: `Asset-${i + 1}`,
      assetNumber: `AST-${1000 + i}`,
      serialNumber: `ASN-${2000 + i}`,
      category: assetCategories[i % assetCategories.length],
      status: i % 4 === 0 ? 'Off Road' : 'Roadworthy',
      availability: i % 3 === 0 ? 'Available' : 'In use',
      region: regions[i % regions.length],
      division: divisions[i % divisions.length],
      lastCheckDate: new Date()
    }));
    const assets = await Asset.insertMany(assetsData);

    // 3. Create 25 Reports
    console.log('Seeding 25 Reports...');
    const reportsData = Array.from({ length: 25 }, (_, i) => ({
      name: `Compliance Report - ${i + 1}`,
      description: `Detailed analysis for period ${i + 1}`,
      reportType: i % 2 === 0 ? 'Compliance' : 'Safety',
      status: 'Final',
      createdBy: user._id,
      lastGenerated: new Date()
    }));
    await Report.insertMany(reportsData);

    // 4. Create 30 Vehicle Checks
    console.log('Seeding 30 Vehicle Checks...');
    const vChecksData = Array.from({ length: 30 }, (_, i) => ({
      registration: vehicles[i % vehicles.length].registrationNumber,
      category: vehicles[i % vehicles.length].type,
      type: vehicles[i % vehicles.length].make,
      vehicleStatus: 'Roadworthy',
      checkType: checkTypes[i % checkTypes.length],
      checkDuration: '10 mins',
      result: 'Pass',
      createdAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000)
    }));
    await VehicleCheck.insertMany(vChecksData);

    // 5. Create 30 Asset Checks
    console.log('Seeding 30 Asset Checks...');
    const aChecksData = Array.from({ length: 30 }, (_, i) => {
      const asset = assets[i % assets.length];
      return {
        asset: asset._id,
        assetNumber: asset.assetNumber,
        checkId: `ACHK-${10000 + i}`,
        checkedBy: user.username || 'admin',
        checkDate: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
        result: i % 10 === 0 ? 'Fail' : 'Pass',
        status: 'Complete',
        checkItems: [
          {
            category: 'General',
            items: [
              { defect: 'Safety clip missing/defective', result: i % 10 === 0 ? 'Defect' : 'No defect' }
            ]
          }
        ]
      };
    });
    await AssetCheck.insertMany(aChecksData);

    // 6. Create 25 Vehicle Defects
    console.log('Seeding 25 Vehicle Defects...');
    const vDefectsData = Array.from({ length: 25 }, (_, i) => ({
      vehicle: vehicles[i % vehicles.length]._id,
      registration: vehicles[i % vehicles.length].registrationNumber,
      reportedBy: user._id,
      createdBy: user.username,
      description: `Vehicle defect #${i + 1}: Minor issue with component ${i % 10}`,
      defectCategory: 'General',
      priority: ['low', 'medium', 'high', 'critical'][i % 4],
      status: 'Reported',
      defectId: `VDEF-${1000 + i}`,
      dfId: `VDEF-${1000 + i}`
    }));
    await Defect.insertMany(vDefectsData);

    // 7. Create 25 Asset Defects
    console.log('Seeding 25 Asset Defects...');
    const aDefectsData = Array.from({ length: 25 }, (_, i) => {
      const asset = assets[i % assets.length];
      return {
        assetNumber: asset.assetNumber,
        assetCategory: asset.category,
        dfId: `ADEF-${1000 + i}`,
        createdBy: user.username,
        createdByEmail: user.email,
        description: `Asset defect #${i + 1}: Operational issue reported`,
        status: 'Reported',
        priority: 'High'
      };
    });
    await AssetDefect.insertMany(aDefectsData);

    console.log('Full Seeding Completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
};

seedAll();
