const mongoose = require('mongoose');
const Asset = require('./models/Asset');
const AssetDefect = require('./models/AssetDefect');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/asset-management')
  .then(async () => {
    // Create/Find User
    let user = await User.findOne({ email: 'admin@fleet.com' });
    if (!user) {
      user = await User.create({
        username: 'system-admin',
        name: 'System Administrator',
        email: 'admin@fleet.com',
        password: 'password123',
        role: 'Admin'
      });
    }

    // Create/Find Asset
    let asset = await Asset.findOne({ serialNumber: 'SN-TEST-999' });
    if (!asset) {
      asset = await Asset.create({
        name: 'Test Forklift',
        assetNumber: 'FL-TEST-01',
        category: 'Material Handling',
        manufacturer: 'Toyota',
        status: 'Roadworthy',
        availability: 'In use',
        serialNumber: 'SN-TEST-999'
      });
    }

    // Create Defect
    const defect = await AssetDefect.create({
      asset: asset._id,
      dfId: 'DF-TEST-999',
      description: 'Hydraulic leak detected in main lift cylinder.',
      priority: 'High',
      status: 'Reported',
      reporter: user._id,
      comments: []
    });

    console.log('CREATED_DEFECT_ID=' + defect._id);
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
