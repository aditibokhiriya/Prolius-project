const mongoose = require('mongoose');
const Report = require('./backend/models/Report');
require('dotenv').config({ path: './backend/.env' });

async function seed() {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/frontend';
    await mongoose.connect(mongoUri);
    console.log('Connected to DB');
    
    const count = await Report.countDocuments();
    if (count === 0) {
      await Report.insertMany([
        {name: "Asset Check Report", description: "This report keeps track of asset checks by asset number.", reportType: "Standard"},
        {name: "Asset Defect Report", description: "This report keeps track of asset defects by Asset number.", reportType: "Standard"},
        {name: "Asset Details Report", description: "This report keeps track of Asset details.", reportType: "Standard"},
        {name: "Asset Maintenance Report", description: "This report keeps track of Asset maintenance details.", reportType: "Standard"},
        {name: "Asset VOR Status Report", description: "This report keeps track of assets that have been VOR'd in the date range requested.", reportType: "Standard"},
        {name: "Fleet Archive Report", description: "This report provides an overview of the archived vehicles and associated details.", reportType: "Standard"},
        {name: "User Checks Report", description: "This report keeps track of user vehicle checks.", reportType: "Standard"},
        {name: "Vehicle Defects Report", description: "This report keeps track of vehicle defects by registration number.", reportType: "Standard"}
      ]);
      console.log('Successfully inserted mock reports data!');
    } else {
      console.log('Reports already exist.');
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
seed();
