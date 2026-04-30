const mongoose = require('mongoose');
const AssetDefect = require('./models/AssetDefect');
const dotenv = require('dotenv');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/asset-management')
  .then(async () => {
    const defect = await AssetDefect.findOne();
    if (defect) {
      console.log('FOUND_DEFECT_ID=' + defect._id);
    } else {
      console.log('NO_DEFECTS_FOUND');
    }
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
