const mongoose = require('mongoose');
const dotenv = require('dotenv');
const AssetCheck = require('./models/AssetCheck');

dotenv.config();

const dummyCheckItems = [
  {
    category: 'Tyres and Wheels',
    items: [
      { defect: 'Tyre tread depth below legal limit', result: 'OK', comment: '' },
      { defect: 'Wheel nuts loose or missing', result: 'OK', comment: '' },
      { defect: 'Tyre pressure incorrect', result: 'OK', comment: '' }
    ]
  },
  {
    category: 'Brakes and Steering',
    items: [
      { defect: 'Brake fluid leakage or low level', result: 'OK', comment: '' },
      { defect: 'Steering wheel loose or excessively stiff', result: 'OK', comment: '' },
      { defect: 'Brake pads worn extensively', result: 'OK', comment: '' }
    ]
  },
  {
    category: 'Lights and Indicators',
    items: [
      { defect: 'Headlights not functioning correctly', result: 'OK', comment: '' },
      { defect: 'Indicators flashing irregularly or dead', result: 'OK', comment: '' },
      { defect: 'Brake lights failure', result: 'OK', comment: '' }
    ]
  },
  {
    category: 'General Inside/Outside',
    items: [
      { defect: 'Windscreen cracked or chipped', result: 'OK', comment: '' },
      { defect: 'Wipers degraded or ineffective', result: 'OK', comment: '' },
      { defect: 'Mirrors damaged or missing', result: 'OK', comment: '' }
    ]
  }
];

mongoose.connect('mongodb://localhost:27017/wowdash')
  .then(async () => {
    console.log('Connected. Seeding check items...');
    await AssetCheck.updateMany(
      { $or: [{ checkItems: { $exists: false } }, { checkItems: { $size: 0 } }] },
      { $set: { checkItems: dummyCheckItems } }
    );
    console.log('Successfully added check items to all AssetChecks!');
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
