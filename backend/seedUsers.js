const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const User = require('./models/User');
const connectDB = require('./config/db');

dotenv.config({ path: path.join(__dirname, '.env') });

const seedUsers = async () => {
  try {
    await connectDB();
    await User.deleteMany();

    const users = [
      { firstName: 'Alexander', lastName: 'Wilson', company: 'ICL - Hebburn', username: 'alexander.wilson', email: 'alexander.wilson@icgl.co.uk', jobTitle: 'HGV Driver', driverTag: '', mobileNumber: '', status: 'Active', lastLoginWeb: null },
      { firstName: 'Andrew', lastName: 'Davidson', company: 'ICL - Port Clarence', username: 'andrew.davidson', email: 'andrew.davidson@icgl.co.uk', jobTitle: 'HGV Driver', driverTag: '', mobileNumber: '', status: 'Active', lastLoginWeb: null },
      { firstName: 'Andrew', lastName: 'Wells', company: 'ICL - Hebburn', username: 'andrew.wells', email: 'andrew.wells@icgl.co.uk', jobTitle: 'HGV Driver', driverTag: '', mobileNumber: '', status: 'Active', lastLoginWeb: null },
      { firstName: 'Andrew', lastName: 'Rockliffe', company: 'ICL - Newport', username: 'andrew.rockliffe', email: 'andrew.rockliffe@icgl.co.uk', jobTitle: 'HGV Driver', driverTag: '', mobileNumber: '', status: 'Active', lastLoginWeb: null },
      { firstName: 'Antony', lastName: 'Doherty', company: 'ICL - Hebburn', username: 'antony.doherty', email: 'antony.doherty@icgl.co.uk', jobTitle: 'HGV Driver', driverTag: '', mobileNumber: '', status: 'Active', lastLoginWeb: null },
      { firstName: 'Arkadiusz', lastName: 'Sterenczak', company: 'ICL - West Thurrock', username: 'arkadiusz.sterenczak', email: 'arkadiusz.sterenczak@icgl.co.uk', jobTitle: 'HGV Driver', driverTag: '', mobileNumber: '', status: 'Active', lastLoginWeb: null },
      { firstName: 'Arminas', lastName: 'Lubis', company: 'ICL - West Thurrock', username: 'arminas.lubis', email: 'arminas.lubis@icgl.co.uk', jobTitle: 'HGV Driver', driverTag: '', mobileNumber: '', status: 'Active', lastLoginWeb: null },
      { firstName: 'Ben', lastName: 'Spence', company: 'ICL - Selby', username: 'ben.spence', email: 'benspence1993@gmail.com', jobTitle: 'HGV Driver', driverTag: '', mobileNumber: '07369225554', status: 'Active', lastLoginWeb: null },
      { firstName: 'Bradley', lastName: 'Carter', company: 'ICL - West Thurrock', username: 'bradley.carter', email: 'bradley.carter@icgl.co.uk', jobTitle: 'HGV Driver', driverTag: '', mobileNumber: '', status: 'Active', lastLoginWeb: null },
      { firstName: 'Brian', lastName: 'Holme', company: 'ICL - Widnes', username: 'brian.holme', email: 'brian.holme@icgl.co.uk', jobTitle: 'HGV Driver', driverTag: '', mobileNumber: '', status: 'Active', lastLoginWeb: null },
      { firstName: 'Calum', lastName: 'Arnison', company: 'ICL - Hebburn', username: 'CArnison@icgl.co.uk', email: 'CArnison@icgl.co.uk', jobTitle: 'HGV Driver', driverTag: '', mobileNumber: '', status: 'Resend invite', lastLoginWeb: null },
      { firstName: 'Carl', lastName: 'Flynn', company: 'ICL - West Thurrock', username: 'carl.flynn', email: 'carl.flynn@icgl.co.uk', jobTitle: 'HGV Driver', driverTag: '', mobileNumber: '', status: 'Active', lastLoginWeb: null },
      { firstName: 'Charlie', lastName: 'Gratton', company: 'ICL - Hebburn', username: 'charlie.gratton', email: 'charlie.gratton@icgl.co.uk', jobTitle: 'HGV Driver', driverTag: '', mobileNumber: '', status: 'Active', lastLoginWeb: null },
      { firstName: 'Chris', lastName: 'Murry', company: 'ICL - Port Clarence', username: 'chris.murry', email: 'chris.murry@icgl.co.uk', jobTitle: 'HGV Driver', driverTag: '', mobileNumber: '', status: 'Active', lastLoginWeb: null },
      { firstName: 'Chris', lastName: 'Doherty', company: 'ICL - Hebburn', username: 'chris.doherty', email: 'chris.doherty@icgl.co.uk', jobTitle: 'HGV Driver', driverTag: '', mobileNumber: '', status: 'Active', lastLoginWeb: null },
      { firstName: 'Colin', lastName: 'Campbell', company: 'ICL - Hebburn', username: 'colin.campbell', email: 'colin.campbell@icgl.co.uk', jobTitle: 'HGV Driver', driverTag: '', mobileNumber: '', status: 'Active', lastLoginWeb: null },
      { firstName: 'Daniel', lastName: 'Thomas', company: 'ICL - Newport', username: 'daniel.thomas', email: 'daniel.thomas@icgl.co.uk', jobTitle: 'HGV Driver', driverTag: '', mobileNumber: '', status: 'Active', lastLoginWeb: null },
      { 
        firstName: 'Daniel', 
        lastName: 'Morgan', 
        company: 'ICL - West Thurrock', 
        username: 'daniel.morgan', 
        email: 'DMorgan@icgl.co.uk', 
        jobTitle: 'Transport Operations', 
        driverTag: 'None', 
        mobileNumber: '07788990011', 
        status: 'Active', 
        lastLoginWeb: new Date('2026-04-14T10:33:28'),
        userId: 'DM-WT-001',
        enableLogin: true,
        imei: '864729045837261',
        lineManager: 'Martin Todorov (MTodorov@icgl.co.uk)',
        businessVehicle: 'None',
        startDate: new Date('2024-08-19'),
        division: 'Transport',
        region: 'West Thurrock',
        costCentre: 'WT-OPS-100'
      },
      { firstName: 'Inactive', lastName: 'User', company: 'ICL - Selby', username: 'inactive.user', email: 'inactive@icgl.co.uk', jobTitle: 'Former Driver', driverTag: 'TAG001', mobileNumber: '0000000000', status: 'Inactive', lastLoginWeb: null },
      { firstName: 'John', lastName: 'Doe', company: 'ICL - Widnes', username: 'john.doe', email: 'john.doe@icgl.co.uk', jobTitle: 'Ex-Driver', driverTag: 'TAG002', mobileNumber: '', status: 'Inactive', lastLoginWeb: null },
      { firstName: 'Sarah', lastName: 'Connor', company: 'ICL - Newport', username: 'sarah.connor', email: 'sarah.c@icgl.co.uk', jobTitle: 'Terminated', driverTag: 'TAG003', mobileNumber: '', status: 'Inactive', lastLoginWeb: null },
      { firstName: 'Mike', lastName: 'Ross', company: 'ICL - Hebburn', username: 'mike.ross', email: 'mross@icgl.co.uk', jobTitle: 'Resigned', driverTag: '', mobileNumber: '', status: 'Inactive', lastLoginWeb: null },
      { 
        firstName: 'Test', 
        lastName: 'Account', 
        company: 'ICL - Widnes', 
        username: 'test.account', 
        email: 'test@icgl.co.uk', 
        jobTitle: 'Internal Auditor', 
        driverTag: 'TAG999', 
        mobileNumber: '1234567890', 
        status: 'Active', 
        lastLoginWeb: new Date(),
        userId: 'TEST-999',
        division: 'Admin',
        region: 'Widnes'
      }
    ];

    const bcrypt = require('bcryptjs');
    const hashedUsers = await Promise.all(users.map(async (u) => {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(u.password || 'password123', salt);
      return { ...u, password: hashedPassword };
    }));

    await User.insertMany(hashedUsers);
    console.log('Users Seeded Successfully!');
    process.exit();
  } catch (error) {
    console.error('Error seeding users:', error);
    process.exit(1);
  }
};

seedUsers();
