const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Check if models are already registered to avoid OverwriteModelError
    const User = mongoose.models.User || mongoose.model('User', new mongoose.Schema({}));
    const Vehicle = mongoose.models.Vehicle || mongoose.model('Vehicle', new mongoose.Schema({}));
    const Asset = mongoose.models.Asset || mongoose.model('Asset', new mongoose.Schema({}));
    const Report = mongoose.models.Report || mongoose.model('Report', new mongoose.Schema({}));
    const VehicleCheck = mongoose.models.VehicleCheck || mongoose.model('VehicleCheck', new mongoose.Schema({}));
    const Defect = mongoose.models.Defect || mongoose.model('Defect', new mongoose.Schema({}));
    const WorkshopUser = mongoose.models.WorkshopUser || mongoose.model('WorkshopUser', new mongoose.Schema({}));

    const stats = {
      users: await User.countDocuments(),
      vehicles: await Vehicle.countDocuments(),
      assets: await Asset.countDocuments(),
      reports: await Report.countDocuments(),
      checks: await VehicleCheck.countDocuments(),
      defects: await Defect.countDocuments(),
      workshopUsers: await WorkshopUser.countDocuments()
    };

    console.log('Database Stats:', JSON.stringify(stats, null, 2));
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

connectDB();
