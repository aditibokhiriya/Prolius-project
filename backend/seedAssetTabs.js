const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const Asset = require('./models/Asset');
const AssetAssignment = require('./models/AssetAssignment');
const AssetDocument = require('./models/AssetDocument');
const AssetStatusHistory = require('./models/AssetStatusHistory');
const AssetNominatedUser = require('./models/AssetNominatedUser');

const DIVISIONS = ['Transport','Logistics','Operations','Maintenance','Admin'];
const REGIONS   = ['Selby','Hebburn','Newport','West Thurrock','Widnes'];
const LOCATIONS = ['Depot A','Depot B','Yard 1','Yard 2','Workshop'];
const USERS     = ['D Horsman','S Bedford','L Milburn','J Miles','A Wilson','K Harris'];
const STATUSES  = ['Roadworthy','Roadworthy (with defects)','Off Road','In Workshop'];
const SECTIONS  = ['Administration','Planning','Maintenance','Compliance','Insurance'];
const DOC_NAMES = ['MOT Certificate','ADR Certificate','Insurance Document','Service Record','Inspection Report','Compliance Certificate','Operator Licence','Tax Document'];

const rand = arr => arr[Math.floor(Math.random() * arr.length)];
const offsetDays = d => { const dt = new Date(); dt.setDate(dt.getDate() + d); return dt; };

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected');

    await AssetAssignment.deleteMany({});
    await AssetDocument.deleteMany({});
    await AssetStatusHistory.deleteMany({});
    await AssetNominatedUser.deleteMany({});

    const assets = await Asset.find({});
    console.log(`Seeding tabs for ${assets.length} assets`);

    const assignments = [], documents = [], statusHistory = [], nominatedUsers = [];

    for (const asset of assets) {
      // Assignments - 2-4 per asset
      const aCount = Math.floor(Math.random() * 3) + 2;
      for (let i = 0; i < aCount; i++) {
        const from = offsetDays(-(i + 1) * 90);
        const to   = i === 0 ? null : offsetDays(-(i) * 90 + 89);
        assignments.push({
          assetId: asset._id,
          assetNumber: asset.assetNumber || asset.serialNumber,
          division: rand(DIVISIONS),
          region:   rand(REGIONS),
          location: rand(LOCATIONS),
          fromDate: from,
          toDate:   to,
          addedBy:  rand(USERS),
        });
      }

      // Documents - 2-5 per asset
      const dCount = Math.floor(Math.random() * 4) + 2;
      for (let i = 0; i < dCount; i++) {
        const sizes = ['124 KB','256 KB','512 KB','1.2 MB','2.4 MB','89 KB'];
        documents.push({
          assetId:      asset._id,
          assetNumber:  asset.assetNumber || asset.serialNumber,
          documentName: rand(DOC_NAMES),
          section:      rand(SECTIONS),
          fileUrl:      '',
          fileSize:     rand(sizes),
          uploadedBy:   rand(USERS),
          createdAt:    offsetDays(-Math.floor(Math.random() * 365)),
        });
      }

      // Status history - 2-3 per asset
      const sCount = Math.floor(Math.random() * 2) + 2;
      for (let i = 0; i < sCount; i++) {
        const from = offsetDays(-(i + 1) * 120);
        const to   = i === 0 ? null : offsetDays(-(i) * 120 + 119);
        statusHistory.push({
          assetId:      asset._id,
          assetNumber:  asset.assetNumber || asset.serialNumber,
          assetStatus:  i === 0 ? (asset.status || 'Roadworthy') : rand(STATUSES),
          fromDate:     from,
          toDate:       to ? to.toLocaleDateString('en-GB') : 'On-going',
          modifiedBy:   rand(USERS),
          modifiedDate: offsetDays(-Math.floor(Math.random() * 30)),
        });
      }

      // Nominated users - 2-3 per asset
      const nCount = Math.floor(Math.random() * 2) + 2;
      for (let i = 0; i < nCount; i++) {
        const from = offsetDays(-(i + 1) * 90);
        const to   = i === 0 ? null : offsetDays(-(i) * 90 + 89);
        nominatedUsers.push({
          assetId:       asset._id,
          assetNumber:   asset.assetNumber || asset.serialNumber,
          nominatedUser: rand(USERS),
          fromDate:      from,
          toDate:        to,
        });
      }
    }

    await AssetAssignment.insertMany(assignments);
    await AssetDocument.insertMany(documents);
    await AssetStatusHistory.insertMany(statusHistory);
    await AssetNominatedUser.insertMany(nominatedUsers);

    console.log(`Seeded: ${assignments.length} assignments, ${documents.length} documents, ${statusHistory.length} status records, ${nominatedUsers.length} nominated users`);
    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
