const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const VehicleCheck = require('./models/VehicleCheck');
const Defect = require('./models/Defect');
const Incident = require('./models/Incident');

const checkDates = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wowdash');
    
    const newestCheck = await VehicleCheck.findOne().sort({ createdAt: -1 });
    const newestDefect = await Defect.findOne().sort({ createdAt: -1 });
    const newestIncident = await Incident.findOne().sort({ createdAt: -1 });

    console.log('Newest VehicleCheck:', newestCheck ? newestCheck.createdAt : 'None');
    console.log('Newest Defect:', newestDefect ? newestDefect.createdAt : 'None');
    console.log('Newest Incident:', newestIncident ? newestIncident.createdAt : 'None');

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    console.log('7 Days Ago was:', sevenDaysAgo);

    const checksInLast7Days = await VehicleCheck.countDocuments({ createdAt: { $gte: sevenDaysAgo } });
    console.log('Checks in last 7 days:', checksInLast7Days);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

checkDates();
