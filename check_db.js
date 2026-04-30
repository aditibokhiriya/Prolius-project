const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, 'backend/.env') });

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    const User = mongoose.model('User', new mongoose.Schema({}));
    const Vehicle = mongoose.model('Vehicle', new mongoose.Schema({}));
    const Asset = mongoose.model('Asset', new mongoose.Schema({}));
    const Report = mongoose.model('Report', new mongoose.Schema({}));
    const VehicleCheck = mongoose.model('VehicleCheck', new mongoose.Schema({}));
    const Defect = mongoose.model('Defect', new mongoose.Schema({}));

    const stats = {
      users: await User.countDocuments(),
      vehicles: await Vehicle.countDocuments(),
      assets: await Asset.countDocuments(),
      reports: await Report.countDocuments(),
      checks: await VehicleCheck.countDocuments(),
      defects: await Defect.countDocuments()
    };

    console.log('Database Stats:', JSON.stringify(stats, null, 2));
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

connectDB();
