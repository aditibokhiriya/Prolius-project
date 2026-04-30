const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const Defect = require('./models/Defect');
const Vehicle = require('./models/Vehicle');

const checkValues = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wowdash');
    
    const severities = await Defect.distinct('severity');
    console.log('Unique Defect Severities:', severities);

    const makes = await Vehicle.distinct('make');
    console.log('Unique Vehicle Makes:', makes);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

checkValues();
