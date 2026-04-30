const mongoose = require('mongoose');
const Vehicle = require('./models/Vehicle');
const VehicleCheck = require('./models/VehicleCheck');
const Defect = require('./models/Defect');
const Asset = require('./models/Asset');
const AssetCheck = require('./models/AssetCheck');
const AssetDefect = require('./models/AssetDefect');
const User = require('./models/User');
require('dotenv').config();

const fixMissingVehicles = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wowdash');
    console.log('Connected to MongoDB...');

    const user = await User.findOne();
    if (!user) {
      console.log('No user found. Please run seeder first.');
      process.exit(1);
    }

    const checkRegs = await VehicleCheck.distinct('registration');
    const defectRegs = await Defect.distinct('registration');
    const allRegs = [...new Set([...checkRegs, ...defectRegs])].filter(Boolean);

    console.log(`Found ${allRegs.length} unique registrations in checks/defects.`);

    for (const reg of allRegs) {
      const exists = await Vehicle.findOne({
        registrationNumber: { $regex: `^${reg.trim().replace(/\s+/g, '\\s*')}$`, $options: 'i' }
      });

      if (!exists) {
        console.log(`Creating missing vehicle: ${reg}`);
        await Vehicle.create({
          registrationNumber: reg,
          make: 'Generic',
          model: 'Fleet Vehicle',
          year: 2022,
          status: 'active',
          region: 'North',
          owner: user._id
        });
      } else {
        console.log(`Vehicle exists: ${reg}`);
      }
    }

    console.log('Finished fixing missing vehicles.');

    // --- ASSETS ---
    const assetCheckNumbers = await AssetCheck.distinct('assetNumber');
    const assetDefectNumbers = await AssetDefect.distinct('assetNumber');
    const allAssetNums = [...new Set([...assetCheckNumbers, ...assetDefectNumbers])].filter(Boolean);

    console.log(`Found ${allAssetNums.length} unique asset numbers in checks/defects.`);

    for (const num of allAssetNums) {
      const exists = await Asset.findOne({
        assetNumber: { $regex: `^${num.trim().replace(/\s+/g, '\\s*')}$`, $options: 'i' }
      });

      if (!exists) {
        console.log(`Creating missing asset: ${num}`);
        await Asset.create({
          assetNumber: num,
          name: `RefAsset-${num}`,
          serialNumber: `SN-FIX-${num}`,
          category: 'Trailers',
          status: 'Roadworthy',
          region: 'North',
          owner: user._id
        });
      } else {
        console.log(`Asset exists: ${num}`);
      }
    }

    console.log('Finished fixing missing assets.');
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

fixMissingVehicles();
