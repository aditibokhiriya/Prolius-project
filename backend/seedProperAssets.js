const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });
const Asset = require('./models/Asset');

const d = (offsetDays) => { const dt = new Date(); dt.setDate(dt.getDate() + offsetDays); return dt; };
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];

const REGIONS = ['Hebburn','Newport','Selby','West Thurrock','Widnes'];
const DIVISIONS = ['Transport','Logistics','Operations','Maintenance'];
const STATUSES = ['Roadworthy','Roadworthy','Roadworthy','Roadworthy (with defects)','VOR'];
const AVAIL = ['In use','In use','In use','Available','Workshop'];
const SUPPLIERS = ['Pelican','Ebor Trucks','GCA','Lynch Transport','MAN Gateshead'];
const REPAIR_LOCS = ['Pelican','Ebor Trucks','GCA','Lynch Transport'];
const MANUFACTURERS = ['Feldbinder','Crane Fruehauf','LAG','Magyar','Commercial'];
const MODELS = ['Eurotank','Stainless 30000L','RL-2500','ISO-RL-20','Clayton/Lakeland'];
const TYPES = ['Stainless Steel Tank','Rubber Lined Tank','Iso Tank - RL','Iso Tank - ST','Powder Tank'];
const CATEGORIES = ['Trailers','Tankers','ISO Containers'];
const SUB_CATS = ['Large trailer','Small trailer','ISO 20ft','ISO 40ft'];
const USERS = ['D Horsman','S Bedford','L Milburn','J Miles','A Wilson','K Harris','Katie Newcastle Ops'];

const assetNumbers = [
  'ST34','RL15','RL18','ST3','ST40','RL21','ST22','ISORL65','ST11','RL24',
  'ST39','RL32','ST19','S91','ST38','RL29','ST12','RL7','ST55','RL44',
  'ST27','FL-08','HGV-14','VN-03','RT-05'
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected');
    await Asset.deleteMany({});

    const assets = assetNumbers.map((num, i) => {
      const region = REGIONS[i % REGIONS.length];
      const status = STATUSES[i % STATUSES.length];
      const user = rand(USERS);
      return {
        name: num,
        assetNumber: num,
        serialNumber: `SN-${2000 + i}`,
        category: CATEGORIES[i % CATEGORIES.length],
        subCategory: SUB_CATS[i % SUB_CATS.length],
        manufacturer: MANUFACTURERS[i % MANUFACTURERS.length],
        model: MODELS[i % MODELS.length],
        type: TYPES[i % TYPES.length],
        odometer: Math.floor(Math.random() * 200000),
        status,
        availability: AVAIL[i % AVAIL.length],
        region,
        division: DIVISIONS[i % DIVISIONS.length],
        location: `${region} Depot`,
        ownership: i % 5 === 0 ? 'Hired' : 'Owned',
        checkedToday: i % 3 === 0 ? 'Yes' : 'No',
        supplier: rand(SUPPLIERS),
        hireStatus: i % 5 === 0 ? 'On hire' : 'Owned',
        repairMaintenanceLocation: rand(REPAIR_LOCS),
        createdBy: user,
        lastModifiedBy: user,
        nominatedUser: rand(USERS),
        dateAdded: d(-Math.floor(Math.random() * 500)),
        registrationDate: d(-Math.floor(Math.random() * 1000)),
        replacementDate: d(Math.floor(Math.random() * 1000) + 365),
        operatorLicence: `OL-${1000 + i}`,
        contractId: `CTR-${2000 + i}`,
        poNumber: `PO-${3000 + i}`,
        fuelType: 'Diesel',
        engineType: 'Euro 6',
        co2: '120',
        nrmmCompliant: 'Yes',
        euTypeApprovalNumber: 'E11*2007/46*0123*01',
        hireStatus: i % 5 === 0 ? 'On hire' : 'Owned',
        supplier: rand(SUPPLIERS),
        ownership: i % 5 === 0 ? 'Hired' : 'Owned',
        checkedToday: i % 3 === 0 ? 'Yes' : 'No',
        adrTestInterval: '12 months',
        pmiInterval: '6 weeks',
        rubberIntegrityTestInterval: '12 months',
        serviceFrequency: 'Annual',
        tankTestInterval: '5 years',
        // Next event dates
        adrTest: d(Math.floor(Math.random() * 400) - 50),
        annualService: d(Math.floor(Math.random() * 300) - 30),
        corrosionInspection: d(Math.floor(Math.random() * 200) - 20),
        ladenBrakeTest: d(Math.floor(Math.random() * 100) - 10),
        majorWheelService: d(Math.floor(Math.random() * 400) + 30),
        mot: d(Math.floor(Math.random() * 300) + 60),
        pmi: d(Math.floor(Math.random() * 60) - 5),
        rubberIntegrityTest: d(Math.floor(Math.random() * 300) + 100),
        tankTest: d(Math.floor(Math.random() * 500) + 200),
        nextService: d(Math.floor(Math.random() * 200) + 30),
        // Last event dates
        lastAdrTest: d(-Math.floor(Math.random() * 365) - 30),
        lastAnnualService: d(-Math.floor(Math.random() * 300) - 30),
        lastCorrosionInspection: d(-Math.floor(Math.random() * 200) - 10),
        lastLadenBrakeTest: d(-Math.floor(Math.random() * 100) - 5),
        lastMajorWheelService: d(-Math.floor(Math.random() * 400) - 60),
        lastMot: d(-Math.floor(Math.random() * 365) - 60),
        lastPmi: d(-Math.floor(Math.random() * 60) - 5),
        lastRubberIntegrityTest: d(-Math.floor(Math.random() * 365) - 100),
        lastService: d(-Math.floor(Math.random() * 200) - 30),
        lastTankTest: d(-Math.floor(Math.random() * 1000) - 200),
        contractStartDate: d(-Math.floor(Math.random() * 730) - 365),
        contractEndDate: d(Math.floor(Math.random() * 730) + 365),
      };
    });

    await Asset.insertMany(assets);
    console.log(`Seeded ${assets.length} assets with full data`);
    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
