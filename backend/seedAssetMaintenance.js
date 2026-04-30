const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });
const Asset = require('./models/Asset');
const AssetMaintenance = require('./models/AssetMaintenance');

const EVENTS = ['ADR test','Annual service','Corrosion Inspection','Laden brake test','Major wheel service','MOT','PMI','Rubber Integrity test','Service','Tank test'];
const STATUSES = ['Scheduled','Completed','Completed','Completed','Overdue'];
const USERS = ['D Horsman','S Bedford','L Milburn','J Miles','A Wilson','P Roud','K Harris'];

const offsetDays = (days) => { const d = new Date(); d.setDate(d.getDate() + days); return d; };
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected');

    await AssetMaintenance.deleteMany({});
    const assets = await Asset.find({}).limit(30);

    const records = [];
    for (const asset of assets) {
      const count = Math.floor(Math.random() * 5) + 3;
      for (let i = 0; i < count; i++) {
        const status = rand(STATUSES);
        const eventDate = status === 'Overdue'
          ? offsetDays(-Math.floor(Math.random() * 60) - 1)
          : status === 'Completed'
            ? offsetDays(-Math.floor(Math.random() * 180) - 1)
            : offsetDays(Math.floor(Math.random() * 180) + 1);
        const addedBy = rand(USERS);
        const modifiedBy = rand(USERS);
        records.push({
          assetId: asset._id,
          assetNumber: asset.assetNumber || asset.serialNumber,
          maintenanceEvent: rand(EVENTS),
          plannedEvent: rand(EVENTS),
          eventDate,
          addedBy,
          modifiedBy,
          modifiedDate: offsetDays(-Math.floor(Math.random() * 30)),
          documentsAdded: Math.floor(Math.random() * 3),
          status,
        });
      }
    }

    await AssetMaintenance.insertMany(records);
    console.log(`Seeded ${records.length} maintenance records`);
    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
