const mongoose = require('mongoose');
const Vehicle = require('./models/Vehicle');
const User = require('./models/User');
const dotenv = require('dotenv');
dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/wowdash';

const seedData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    const adminUser = await User.findOne({ role: 'Admin' });
    if (!adminUser) {
      console.log('No admin user found. Please run create_admin.js first.');
      process.exit(1);
    }

    const regions = ['North', 'South', 'East', 'West', 'Central'];
    const types = ['HGV', 'Van', 'Car', 'Trailer'];
    const statuses = ['active', 'maintenance', 'vor'];
    const makes = ['Volvo', 'Scania', 'Ford', 'Tesla', 'Mercedes'];

    // Clear existing vehicles to start fresh for demo
    await Vehicle.deleteMany({});

    const vehicles = [];
    for (let i = 0; i < 20; i++) {
      const reg = `AB${Math.floor(Math.random() * 90) + 10} ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`;
      const region = regions[Math.floor(Math.random() * regions.length)];
      const type = types[Math.floor(Math.random() * types.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const make = makes[Math.floor(Math.random() * makes.length)];

      vehicles.push({
        registrationNumber: reg,
        make: make,
        model: 'Series ' + (i + 1),
        year: 2020 + Math.floor(Math.random() * 6),
        status: status,
        region: region,
        type: type,
        owner: adminUser._id
      });
    }

    await Vehicle.insertMany(vehicles);
    console.log(`✅ Successfully seeded ${vehicles.length} vehicles with regions and types.`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error.message);
    process.exit(1);
  }
};

seedData();
