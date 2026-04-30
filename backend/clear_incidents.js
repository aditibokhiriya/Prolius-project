const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars
dotenv.config({ path: path.join(__dirname, '../.env') });

const Incident = require('./models/Incident');

const clearIncidents = async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/wowdash');
    console.log('Connected to MongoDB');
    
    const result = await Incident.deleteMany({});
    console.log(`Deleted ${result.deletedCount} incidents.`);
    
    process.exit();
  } catch (error) {
    console.error('Error clearing incidents:', error);
    process.exit(1);
  }
};

clearIncidents();
