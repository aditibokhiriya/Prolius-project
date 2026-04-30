const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });
const AssetCheck = require('./models/AssetCheck');

const ASSET_NUMBERS  = ['ST34','RL15','RL18','ST3','ST40','RL21','ST22','ISORL65','ST11','RL24','ST39','RL32','ST19','S91','ST38','RL29','ST12','RL7','ST55','RL44'];
const CHECK_TYPES    = ['Asset take out','Asset return','Asset regular check'];
const ASSET_TYPES    = ['Stainless Steel Tank','Rubber Lined Tank','Iso Tank - RL'];
const CATEGORIES     = ['Trailers','Tankers','ISO Containers'];
const MANUFACTURERS  = ['Commercial','Feldbinder','Crane Fruehauf','LAG','Magyar'];
const MODELS         = ['Clayton/Lakeland','Eurotank','Stainless 30000L','RL-2500','ISO-RL-20'];
const ASSET_STATUSES = ['Roadworthy','Roadworthy (with defects)'];
const CREATED_BY     = ['L Milburn','J Miles','D Murphy','A Wilson','P Roud','L Dausynas','D Jackow','R Ziobrowski','D Price','D Adamson','S Windsor','R Sumner','D Horsman','T Sankala','P Davidson','B Thompson','K Harris','M Clarke'];
const REGIONS        = ['Hebburn','Newport','Selby','West Thurrock','Widnes'];
const VEHICLES       = ['HGV-001','HGV-002','HGV-003','HGV-004','HGV-005'];
const DURATIONS      = ['8 mins 42 seconds','11 mins 07 seconds','14 mins 33 seconds','9 mins 15 seconds','12 mins 50 seconds','7 mins 28 seconds'];

const REGION_COORDS = {
  Hebburn:         { lat: 54.9640, lng: -1.5120 },
  Newport:         { lat: 51.5842, lng: -2.9977 },
  Selby:           { lat: 53.7833, lng: -1.0700 },
  'West Thurrock': { lat: 51.4826, lng:  0.3046 },
  Widnes:          { lat: 53.3633, lng: -2.7290 },
};

// All categories with their exact sub-item defect descriptions (from image)
const CHECK_CATEGORIES = [
  { category: 'Trailer Coupling and Security - Safety Clip',
    defects: ['Safety clip missing/defective'] },
  { category: 'Trailer Coupling and Security - 5th Wheel',
    defects: ['Is there excessive movement','Not secured'] },
  { category: 'Trailer Coupling and Security - Landing Legs',
    defects: ['Difficult to raise or lower','Landing feet damaged'] },
  { category: 'Trailer Coupling and Security - Winding Handle',
    defects: ['No missing','Handle damaged'] },
  { category: 'Trailer Electrical Coupling',
    defects: ['Damaged','Not connected properly','Missing'] },
  { category: 'Trailer Air Coupling',
    defects: ['Damaged','Leaking','Missing'] },
  { category: 'Trailer Twist Locks',
    defects: ['Damaged','Not locking correctly','Missing'] },
  { category: 'Trailer Brakes',
    defects: ['Brake not functioning','Brake fluid leak','Worn brake pads'] },
  { category: 'Trailer Leaks',
    defects: ['Fluid leak detected','Air leak detected'] },
  { category: 'Trailer Tanker Washout',
    defects: ['Washout not completed','Residue present'] },
  { category: 'Trailer Rear Lights',
    defects: ['Not working','Damaged lens','Loose fitting'] },
  { category: 'Trailer Brake Lights',
    defects: ['Not working','Damaged lens'] },
  { category: 'Trailer Reversing Lights',
    defects: ['Not working','Damaged lens'] },
  { category: 'Trailer Fog Lights',
    defects: ['Not working','Damaged lens'] },
  { category: 'Trailer Marker Lights',
    defects: ['Not working','Missing','Damaged'] },
  { category: 'Trailer Reflectors',
    defects: ['Missing','Damaged','Dirty/obscured'] },
  { category: 'Trailer Number Plate Lights',
    defects: ['Not working','Damaged'] },
  { category: 'Trailer Indicators and Hazard',
    defects: ['Not working','Damaged lens','Incorrect flash rate'] },
  { category: 'Trailer Wheels and Tyres',
    defects: ['Tyre worn below legal limit','Tyre damaged','Wheel nut loose','Wheel damaged'] },
  { category: 'Trailer Wings and Spray - Supression',
    defects: ['Missing','Damaged','Not fitted correctly'] },
  { category: 'Trailer Wings and Spray - Underrun Bar',
    defects: ['Damaged','Missing','Not secured'] },
  { category: 'Trailer Wings and Spray - Sideguard',
    defects: ['Damaged','Missing','Not secured'] },
  { category: 'Trailer Ladders',
    defects: ['Damaged','Missing rung','Not secured'] },
  { category: 'Trailer Handrails',
    defects: ['Damaged','Missing','Not secured'] },
  { category: 'Trailer Catwalks',
    defects: ['Damaged','Slippery surface','Not secured'] },
  { category: 'Tanker/Body Shell',
    defects: ['Dent/damage to shell','Corrosion present','Weld crack detected'] },
  { category: 'Trailer Valves, Gauges and Man Lids - Leakages',
    defects: ['Leaking valve','Leaking gauge','Leaking man lid'] },
  { category: 'Trailer Valves - Pressure Release Valve',
    defects: ['Not functioning','Leaking','Damaged'] },
  { category: 'Trailer Valves - Pressure Gauge',
    defects: ['Inaccurate reading','Damaged','Missing'] },
  { category: 'Trailer Valves - Non-Return Valves',
    defects: ['Not functioning','Leaking','Damaged'] },
  { category: 'Trailer Valves - Control Valves',
    defects: ['Stiff operation','Leaking','Damaged'] },
  { category: 'Trailer Valves - Foot Valve',
    defects: ['Not functioning','Leaking','Damaged'] },
  { category: 'Trailer Valves - Saunders/Butterfly Valve',
    defects: ['Not functioning','Leaking','Damaged'] },
  { category: 'Equipment - Vapour Return Pipe',
    defects: ['Damaged','Leaking','Missing'] },
  { category: 'Trailer Manlids',
    defects: ['Seal damaged','Lid damaged','Not sealing correctly'] },
  { category: 'Trailer Inlet Pipe',
    defects: ['Damaged','Leaking','Blocked'] },
  { category: 'Trailer Outlet Pipe',
    defects: ['Damaged','Leaking','Blocked'] },
  { category: 'Trailer Hose Rack',
    defects: ['Damaged','Missing','Not secured'] },
  { category: 'Trailer Hoses Straps',
    defects: ['Damaged','Missing','Not secured'] },
  { category: 'Trailer Hoses',
    defects: ['Damaged','Leaking','Perished'] },
  { category: 'Trailer Hose Numbers',
    defects: ['Missing number','Illegible number'] },
  { category: 'Trailer Hose Test Tag',
    defects: ['Missing tag','Out of date tag'] },
  { category: 'Trailer Fire Extinguisher - Pin and Seal',
    defects: ['Pin missing','Seal broken'] },
  { category: 'Trailer Fire Extinguisher',
    defects: ['Missing','Out of date','Discharged'] },
  { category: 'Trailer Plate Certificate',
    defects: ['Missing','Out of date','Illegible'] },
  { category: 'Trailer ADR Certificate',
    defects: ['Missing','Out of date','Incorrect'] },
  { category: 'Trailer Kemler Boards',
    defects: ['Missing','Damaged','Incorrect'] },
  { category: 'Trailer Haz Board',
    defects: ['Haz board damages','Missing','Incorrect information'] },
  { category: 'Trailer UN Numbers',
    defects: ['Missing','Incorrect','Damaged'] },
  { category: 'Additional Trailer Defects',
    defects: ['Other defect noted'] },
];

const randomFrom = arr => arr[Math.floor(Math.random() * arr.length)];
const jitter = (v, d = 0.05) => v + (Math.random() - 0.5) * d;

const generateCheckItems = (hasDefects) => {
  // Pick random categories to have defects
  const defectCatIndices = new Set();
  if (hasDefects) {
    const count = Math.floor(Math.random() * 3) + 1;
    while (defectCatIndices.size < count) {
      defectCatIndices.add(Math.floor(Math.random() * CHECK_CATEGORIES.length));
    }
  }

  return CHECK_CATEGORIES.map((cat, catIdx) => {
    const catHasDefect = defectCatIndices.has(catIdx);
    // Pick one defect item to mark as defective
    const defectItemIdx = catHasDefect ? Math.floor(Math.random() * cat.defects.length) : -1;

    return {
      category: cat.category,
      items: cat.defects.map((defect, itemIdx) => ({
        defect,
        result: (catHasDefect && itemIdx === defectItemIdx) ? 'Defect' : 'No defect',
        comment: (catHasDefect && itemIdx === defectItemIdx) ? `${defect} requires attention` : '',
      })),
    };
  });
};

const generateChecks = () => {
  const checks = [];
  const now = new Date();

  for (let i = 0; i < 60; i++) {
    const date = new Date(now);
    date.setMinutes(date.getMinutes() - i * 15);

    const region = randomFrom(REGIONS);
    const coords = REGION_COORDS[region];
    const assetStatus = randomFrom(ASSET_STATUSES);
    const hasDefects = assetStatus === 'Roadworthy (with defects)';
    const checkResult = hasDefects
      ? (Math.random() > 0.3 ? 'Roadworthy' : 'Safe to operate')
      : (Math.random() > 0.7 ? 'Safe to operate' : 'Roadworthy');

    const defectCount = hasDefects ? Math.floor(Math.random() * 3) + 1 : 0;
    const resultSummary = `${defectCount} defect${defectCount !== 1 ? 's' : ''} ${checkResult}`;
    const createdBy = randomFrom(CREATED_BY);

    checks.push({
      checkId:          `AC-${String(i + 1).padStart(4, '0')}`,
      assetNumber:      randomFrom(ASSET_NUMBERS),
      assetType:        randomFrom(ASSET_TYPES),
      category:         randomFrom(CATEGORIES),
      manufacturer:     randomFrom(MANUFACTURERS),
      model:            randomFrom(MODELS),
      odometer:         '0',
      assetStatus,
      resultSummary,
      createdBy,
      lastModifiedBy:   createdBy,
      lastModifiedDate: date.toISOString(),
      checkType:        randomFrom(CHECK_TYPES),
      checkDuration:    randomFrom(DURATIONS),
      connectedVehicle: Math.random() > 0.4 ? randomFrom(VEHICLES) : '',
      checkResult,
      region,
      location: { lat: jitter(coords.lat), lng: jitter(coords.lng) },
      checkItems: generateCheckItems(hasDefects),
      notes: '',
      createdAt: date,
      updatedAt: date,
    });
  }
  return checks;
};

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
    await AssetCheck.deleteMany({});
    console.log('Cleared existing asset checks');
    const checks = generateChecks();
    await AssetCheck.insertMany(checks);
    console.log(`Seeded ${checks.length} asset checks with full check items`);
    await mongoose.disconnect();
    console.log('Done');
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();
