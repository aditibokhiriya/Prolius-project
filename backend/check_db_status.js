const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');
const Vehicle = require('./models/Vehicle');
const Asset = require('./models/Asset');
const Report = require('./models/Report');
const WorkshopUser = require('./models/WorkshopUser');
const VehicleCheck = require('./models/VehicleCheck');
const Defect = require('./models/Defect');
const Incident = require('./models/Incident');

const checkCounts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wowdash');
    console.log('Connected to MongoDB');

    const counts = {
      Users: await User.countDocuments(),
      Vehicles: await Vehicle.countDocuments(),
      Assets: await Asset.countDocuments(),
      Reports: await Report.countDocuments(),
      WorkshopUsers: await WorkshopUser.countDocuments(),
      VehicleChecks: await VehicleCheck.countDocuments(),
      Defects: await Defect.countDocuments(),
      Incidents: await Incident.countDocuments(),
    };

    console.log('Current Database Counts:');
    console.table(counts);

    // Check some sample data for status strings
    const vehicleStatuses = await Vehicle.distinct('status');
    console.log('Unique Vehicle Statuses:', vehicleStatuses);

    const checkResults = await VehicleCheck.distinct('result');
    console.log('Unique Check Results:', checkResults);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

checkCounts();
