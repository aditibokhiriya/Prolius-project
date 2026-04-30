const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Vehicle = require('./models/Vehicle');
const Asset = require('./models/Asset');
const Driver = require('./models/Driver');
const PlanningEvent = require('./models/PlanningEvent');
const User = require('./models/User');

dotenv.config({ path: path.join(__dirname, '.env') });

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding fleet planning...');

    // Get an existing user for vehicle owner field
    const systemAdmin = await User.findOne({ username: 'system.admin' });
    const ownerId = systemAdmin ? systemAdmin._id : new mongoose.Types.ObjectId();

    // 1. Clear existing data (NOT assets - they are seeded separately)
    await Vehicle.deleteMany({});
    await Driver.deleteMany({});
    await PlanningEvent.deleteMany({});
    console.log('Existing planning data cleared (assets preserved).');

    // 2. Create Drivers
    const drivers = await Driver.insertMany([
      { name: 'Alexander Wilson', employeeId: 'EMP-001', status: 'Active', licenseNumber: 'WILSONA1234567', licenseExpiry: new Date('2030-12-31'), riskProfile: 95 },
      { name: 'Andrew Davidson', employeeId: 'EMP-002', status: 'Active', licenseNumber: 'DAVIDS2234567', licenseExpiry: new Date('2029-05-15'), riskProfile: 88 },
      { name: 'Andrew Rockliffe', employeeId: 'EMP-003', status: 'Active', licenseNumber: 'ROCKL3334567', licenseExpiry: new Date('2028-11-20'), riskProfile: 92 },
      { name: 'Ben Spence', employeeId: 'EMP-004', status: 'Active', licenseNumber: 'SPENC4444567', licenseExpiry: new Date('2031-01-10'), riskProfile: 75 },
      { name: 'Chris Doherty', employeeId: 'EMP-005', status: 'Active', licenseNumber: 'DOHER5554567', licenseExpiry: new Date('2027-08-05'), riskProfile: 98 },
    ]);
    console.log('Drivers seeded.');

    // 3. Create Vehicles
    const vehiclesData = [
      { registrationNumber: 'TK01', make: 'DAF', model: 'XF', year: 2022, status: 'active', region: 'North', type: 'Flatbed Truck', owner: ownerId, mileage: 45000, division: 'Logistics', nextService: new Date('2026-06-15'), nextMOT: new Date('2026-12-20') },
      { registrationNumber: 'BX44', make: 'Mercedes', model: 'Sprinter', year: 2021, status: 'active', region: 'South', type: 'Box Van', owner: ownerId, mileage: 62000, division: 'Delivery', nextService: new Date('2026-05-10'), nextMOT: new Date('2026-09-05') },
      { registrationNumber: 'VK22', make: 'Volvo', model: 'FH', year: 2023, status: 'maintenance', region: 'Midlands', type: 'Flatbed Truck', owner: ownerId, mileage: 25000, division: 'Heavy Haulage', nextService: new Date('2026-04-20'), nextMOT: new Date('2027-01-15') },
      { registrationNumber: 'ST11', make: 'Scania', model: 'R500', year: 2020, status: 'active', region: 'East', type: 'Stainless Steel Tank', owner: ownerId, mileage: 120000, division: 'Bulk Liquids', nextService: new Date('2026-07-01'), nextMOT: new Date('2026-10-10') },
    ];
    const vehicles = await Vehicle.insertMany(vehiclesData);
    console.log('Vehicles seeded.');

    // Assets are seeded separately via seed_20_plus.js / seeder.js - skip here
    console.log('Assets skipped (seeded separately).');

    // 5. Create Planning Events
    const today = new Date();
    const d1 = new Date(today);
    const d2 = new Date(today); d2.setDate(d2.getDate() + 1);
    const d3 = new Date(today); d3.setDate(d3.getDate() + 2);

    const planningEvents = [
      { time: '09:00 AM', type: 'PMI', vehicleRef: 'TK01', vehicleType: 'Flatbed Truck', date: d1.getDate(), month: d1.getMonth() + 1, year: d1.getFullYear(), eventDate: d1, driver: drivers[0]._id, status: 'Scheduled', notes: 'Monthly inspection' },
      { time: '02:00 PM', type: 'ADR', vehicleRef: 'BX44', vehicleType: 'Box Van', date: d1.getDate(), month: d1.getMonth() + 1, year: d1.getFullYear(), eventDate: d1, driver: drivers[1]._id, status: 'Scheduled' },
      { time: '08:00 AM', type: 'ADR', vehicleRef: 'VK22', vehicleType: 'Flatbed Truck', date: d2.getDate(), month: d2.getMonth() + 1, year: d2.getFullYear(), eventDate: d2, driver: drivers[2]._id, status: 'Scheduled' },
      { time: '10:00 AM', type: 'Laden brake test', vehicleRef: 'ST11', vehicleType: 'Stainless Steel Tank', date: d3.getDate(), month: d3.getMonth() + 1, year: d3.getFullYear(), eventDate: d3, driver: drivers[3]._id, status: 'Scheduled' },
    ];
    await PlanningEvent.insertMany(planningEvents);
    console.log('Planning Events seeded.');

    console.log('Database seeded successfully!');
    process.exit();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
