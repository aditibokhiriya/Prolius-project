/**
 * MASTER SEED SCRIPT — runs ALL seeds in correct order
 * Usage: node seedAll.js
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const Asset            = require('./models/Asset');
const AssetProfile     = require('./models/AssetProfile');
const AssetCheck       = require('./models/AssetCheck');
const AssetMaintenance = require('./models/AssetMaintenance');
const AssetAssignment  = require('./models/AssetAssignment');
const AssetDocument    = require('./models/AssetDocument');
const AssetStatusHistory = require('./models/AssetStatusHistory');
const AssetNominatedUser = require('./models/AssetNominatedUser');
const AssetPlanningComment = require('./models/AssetPlanningComment');
const Metric           = require('./models/Metric');
const ReportedIssue    = require('./models/ReportedIssue');

// ─── helpers ────────────────────────────────────────────────────────────────
const d = (offsetDays) => { const dt = new Date(); dt.setDate(dt.getDate() + offsetDays); return dt; };
const dm = (offsetMonths) => { const dt = new Date(); dt.setMonth(dt.getMonth() + offsetMonths); return dt; };
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// ─── reference data ──────────────────────────────────────────────────────────
const REGIONS    = ['Hebburn','Newport','Selby','West Thurrock','Widnes'];
const DIVISIONS  = ['Transport','Logistics','Operations','Maintenance','Admin'];
const LOCATIONS  = ['Depot A','Depot B','Yard 1','Yard 2','Workshop'];
const USERS      = ['D Horsman','S Bedford','L Milburn','J Miles','A Wilson','K Harris','P Roud','D Murphy','R Sumner'];
const STATUSES   = ['Roadworthy','Roadworthy','Roadworthy','Roadworthy (with defects)','VOR'];
const AVAIL      = ['In use','In use','In use','Available','Workshop'];
const SUPPLIERS  = ['Pelican','Ebor Trucks','GCA','Lynch Transport','MAN Gateshead'];
const REPAIR_LOCS = ['Pelican','Ebor Trucks','GCA','Lynch Transport'];
const MANUFACTURERS = ['Feldbinder','Crane Fruehauf','LAG','Magyar','Commercial'];
const MODELS     = ['Eurotank','Stainless 30000L','RL-2500','ISO-RL-20','Clayton/Lakeland'];
const TYPES      = ['Stainless Steel Tank','Rubber Lined Tank','Iso Tank - RL','Iso Tank - ST','Powder Tank'];
const CATEGORIES = ['Trailers','Tankers','ISO Containers'];
const SUB_CATS   = ['Large trailer','Small trailer','ISO 20ft','ISO 40ft'];
const DOC_NAMES  = ['MOT Certificate','ADR Certificate','Insurance Document','Service Record','Inspection Report','Compliance Certificate','Operator Licence','Tax Document','Brake Test Certificate','Calibration Certificate'];
const SECTIONS   = ['Administration','Planning','Maintenance','Compliance','Insurance'];
const MAINT_EVENTS = ['ADR test','Annual service','Corrosion Inspection','Laden brake test','Major wheel service','MOT','PMI','Rubber Integrity test','Service','Tank test'];
const MAINT_STATUSES = ['Scheduled','Complete','Complete','Complete','Overdue','Cancelled'];
const ASSET_NUMBERS = [
  'ST34','RL15','RL18','ST3','ST40','RL21','ST22','ISORL65','ST11','RL24',
  'ST39','RL32','ST19','S91','ST38','RL29','ST12','RL7','ST55','RL44',
  'ST27','FL-08','HGV-14','VN-03','RT-05'
];

const CHECK_TYPES    = ['Asset take out','Asset return','Asset regular check'];
const CHECK_RESULTS  = ['Roadworthy','Roadworthy','Roadworthy','Safe to operate','Roadworthy (with defects)'];
const CREATED_BY     = ['L Milburn','J Miles','D Murphy','A Wilson','P Roud','D Horsman','K Harris','R Sumner','S Bedford'];
const DURATIONS      = ['8 mins 42 seconds','11 mins 07 seconds','14 mins 33 seconds','9 mins 15 seconds','12 mins 50 seconds'];
const VEHICLES       = ['EJ74VAY','HGV-001','HGV-002','HGV-003','HGV-004'];

const PLANNING_COMMENTS = [
  'PMI completed on schedule. No defects found. Next PMI due in 6 weeks.',
  'ADR test booked with Pelican for next week. All documentation ready.',
  'Annual service completed. Oil and filters changed. Brake pads checked.',
  'Corrosion inspection passed. Minor surface rust treated and painted.',
  'Tank test overdue — workshop appointment confirmed for 25/04/2026.',
  'Laden brake test completed. Results within acceptable limits.',
  'MOT passed with one advisory: rear marker light slightly dim. Replaced.',
  'Rubber integrity test scheduled. Asset available from 28/04/2026.',
  'Service completed by Ebor Trucks. All fluids topped up. Ready for use.',
  'Major wheel service done. All wheel nuts torqued to specification.',
];

// ─── ASSET PROFILES ──────────────────────────────────────────────────────────
const profiles = [
  { type:'Stainless Steel Tank', category:'Trailers', subCategory:'Large trailer', manufacturer:'Commercial', model:'Magyar/Clayton', fuelType:'NA', engineType:'NA', profileStatus:'Active', description:'General purpose stainless steel tank trailer for chemical transport.', pmiInterval:'6 months', adrTestInterval:'12 months', tankTestInterval:'24 months', frontViewImage:'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400&h=200&fit=crop', backViewImage:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=200&fit=crop', leftViewImage:'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=400&h=200&fit=crop', rightViewImage:'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&h=200&fit=crop' },
  { type:'Rubber Lined Tank', category:'Trailers', subCategory:'Large trailer', manufacturer:'Commercial', model:'Clayton/Lakeland', fuelType:'NA', engineType:'NA', profileStatus:'Active', description:'Rubber-lined tank for corrosive chemical transport.', pmiInterval:'6 months', adrTestInterval:'12 months', tankTestInterval:'24 months', rubberIntegrityTestInterval:'12 months', frontViewImage:'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=400&h=200&fit=crop', backViewImage:'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400&h=200&fit=crop', leftViewImage:'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&h=200&fit=crop', rightViewImage:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=200&fit=crop' },
  { type:'Iso Tank - RL', category:'Trailers', subCategory:'Large trailer', manufacturer:'Commercial', model:'Van Hool/UBH', fuelType:'NA', engineType:'NA', profileStatus:'Active', description:'ISO tank for rubber-lined chemical transport.', pmiInterval:'6 months', adrTestInterval:'12 months', tankTestInterval:'24 months', rubberIntegrityTestInterval:'12 months' },
  { type:'Iso Tank - ST', category:'Trailers', subCategory:'Large trailer', manufacturer:'Commercial', model:'UBH', fuelType:'NA', engineType:'NA', profileStatus:'Active', description:'ISO stainless steel tank trailer.', pmiInterval:'6 months', adrTestInterval:'12 months', tankTestInterval:'24 months' },
  { type:'Powder Tank', category:'Trailers', subCategory:'Small trailer', manufacturer:'Commercial', model:'Spitzer', fuelType:'NA', engineType:'NA', profileStatus:'Active', description:'Powder bulk tanker for dry goods transport.', pmiInterval:'6 months', adrTestInterval:'12 months', tankTestInterval:'24 months' },
  { type:'Tipper', category:'Trailers', subCategory:'Large trailer', manufacturer:'Commercial', model:'Crane Fruehauf/GLN', fuelType:'NA', engineType:'NA', profileStatus:'Active', description:'Tipping trailer for bulk aggregate and waste.', pmiInterval:'6 months', annualServiceInterval:'12 months', ladenBrakeTestInterval:'12 months', frontViewImage:'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&h=200&fit=crop', backViewImage:'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=400&h=200&fit=crop', leftViewImage:'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400&h=200&fit=crop', rightViewImage:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=200&fit=crop' },
  { type:'Curtain Sider', category:'Trailers', subCategory:'Large trailer', manufacturer:'Commercial', model:'Schmitz/M&G', fuelType:'NA', engineType:'NA', profileStatus:'Active', description:'Standard curtain sider trailer for general freight.', pmiInterval:'6 months', annualServiceInterval:'12 months' },
  { type:'Low Loader', category:'Trailers', subCategory:'Large trailer', manufacturer:'Commercial', model:'Andover', fuelType:'NA', engineType:'NA', profileStatus:'Active', description:'Low loader trailer for heavy plant transport.', pmiInterval:'6 months', annualServiceInterval:'12 months', ladenBrakeTestInterval:'12 months' },
  { type:'Skelly', category:'Trailers', subCategory:'Large trailer', manufacturer:'Commercial', model:'Dennison', fuelType:'NA', engineType:'NA', profileStatus:'Active', description:'Skeletal trailer for ISO container transport.', pmiInterval:'6 months', annualServiceInterval:'12 months' },
  { type:'HYPO Tank', category:'Trailers', subCategory:'Large trailer', manufacturer:'Commercial', model:'Clayton/Lakeland', fuelType:'NA', engineType:'NA', profileStatus:'Active', description:'Hypochlorite chemical tank trailer.', pmiInterval:'6 months', adrTestInterval:'12 months', tankTestInterval:'24 months' },
];

// ─── CHECK CATEGORIES (from reference site) ──────────────────────────────────
const CHECK_CATEGORIES = [
  { category:'Trailer Coupling and Security - Safety Clip', defects:['Safety clip missing/defective'] },
  { category:'Trailer Coupling and Security - 5th Wheel', defects:['Is there excessive movement','Not secured'] },
  { category:'Trailer Coupling and Security - Landing Legs', defects:['Difficult to raise or lower','Landing feet damaged'] },
  { category:'Trailer Electrical Coupling', defects:['Damaged','Not connected properly','Missing'] },
  { category:'Trailer Air Coupling', defects:['Damaged','Leaking','Missing'] },
  { category:'Trailer Brakes', defects:['Brake not functioning','Brake fluid leak','Worn brake pads'] },
  { category:'Trailer Leaks', defects:['Fluid leak detected','Air leak detected'] },
  { category:'Trailer Rear Lights', defects:['Not working','Damaged lens','Loose fitting'] },
  { category:'Trailer Brake Lights', defects:['Not working','Damaged lens'] },
  { category:'Trailer Wheels and Tyres', defects:['Tyre worn below legal limit','Tyre damaged','Wheel nut loose'] },
  { category:'Trailer Wings and Spray - Supression', defects:['Missing','Damaged','Not fitted correctly'] },
  { category:'Trailer Ladders', defects:['Damaged','Missing rung','Not secured'] },
  { category:'Trailer Handrails', defects:['Damaged','Missing','Not secured'] },
  { category:'Tanker/Body Shell', defects:['Dent/damage to shell','Corrosion present','Weld crack detected'] },
  { category:'Trailer Valves, Gauges and Man Lids - Leakages', defects:['Leaking valve','Leaking gauge','Leaking man lid'] },
  { category:'Trailer Valves - Pressure Release Valve', defects:['Not functioning','Leaking','Damaged'] },
  { category:'Trailer Valves - Pressure Gauge', defects:['Inaccurate reading','Damaged','Missing'] },
  { category:'Trailer Manlids', defects:['Seal damaged','Lid damaged','Not sealing correctly'] },
  { category:'Trailer Hoses', defects:['Damaged','Leaking','Perished'] },
  { category:'Trailer Fire Extinguisher', defects:['Missing','Out of date','Discharged'] },
  { category:'Trailer ADR Certificate', defects:['Missing','Out of date','Incorrect'] },
  { category:'Trailer Kemler Boards', defects:['Missing','Damaged','Incorrect'] },
  { category:'Additional Trailer Defects', defects:['Other defect noted'] },
];

const generateCheckItems = (hasDefects) => {
  const defectCatIndices = new Set();
  if (hasDefects) {
    const count = randInt(1, 3);
    while (defectCatIndices.size < count) defectCatIndices.add(randInt(0, CHECK_CATEGORIES.length - 1));
  }
  return CHECK_CATEGORIES.map((cat, catIdx) => {
    const catHasDefect = defectCatIndices.has(catIdx);
    const defectItemIdx = catHasDefect ? randInt(0, cat.defects.length - 1) : -1;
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

// ─── METRICS (ER Dashboard) ───────────────────────────────────────────────────
const metricsData = [];
const metricDefs = [
  { code:'M1', description:'Completed records' },
  { code:'M2', description:'Sign off' },
  { code:'M3', description:'Frequency' },
  { code:'M4', description:'Defects' },
  { code:'M5', description:'MOT' },
];
const periodScores = {
  M1: [99.02,100,100,96.30,0,0,0,0,0,0,0,0,0],
  M2: [100,100,100,100,0,0,0,0,0,0,0,0,0],
  M3: [100,100,100,100,0,0,0,0,0,0,0,0,0],
  M4: [100,100,100,91.61,0,0,0,0,0,0,0,0,0],
  M5: [94.15,94.64,95.00,95.00,0,0,0,0,0,0,0,0,0],
};
for (const m of metricDefs) {
  for (let p = 1; p <= 13; p++) {
    metricsData.push({
      code: m.code, description: m.description, period: p, year: 2026,
      score: periodScores[m.code][p - 1] || 0,
      status: p <= 2 ? 'Locked' : 'Action',
    });
  }
}

// ─── REPORTED ISSUES ─────────────────────────────────────────────────────────
const issuesData = [
  { code:'M5', description:'MOT', event:'MOT Inspection', plannedDate:d(-100), eventDate:d(-98), document:true, signOff:false, pmiStatus:'Actioned', fleetType:'Vehicle', registrationNumber:'EJ74VAY', period:1, year:2026, details:'MOT completed but sign-off documentation pending. Vehicle passed with advisory on rear brake pads.' },
  { code:'M5', description:'MOT', event:'MOT Inspection', plannedDate:d(-95), eventDate:null, document:false, signOff:false, pmiStatus:'Incomplete', fleetType:'Asset', registrationNumber:'ST34', period:1, year:2026, details:'MOT overdue. Asset taken out of service pending inspection. Scheduled with approved workshop.' },
  { code:'M5', description:'MOT', event:'MOT Inspection', plannedDate:d(-70), eventDate:d(-68), document:true, signOff:true, pmiStatus:'Complete', fleetType:'Vehicle', registrationNumber:'EJ74VAY', period:2, year:2026, details:'MOT passed. All documentation signed off by fleet manager. No advisories.' },
  { code:'M5', description:'MOT', event:'MOT Inspection', plannedDate:d(-65), eventDate:null, document:false, signOff:false, pmiStatus:'Incomplete', fleetType:'Asset', registrationNumber:'RL15', period:2, year:2026, details:'MOT not yet completed. Asset awaiting workshop availability. Estimated completion within 5 working days.' },
  { code:'M1', description:'Completed records', event:'PMI', plannedDate:d(-40), eventDate:d(-39), document:true, signOff:true, pmiStatus:'Complete', fleetType:'Asset', registrationNumber:'ST34', period:3, year:2026, details:'PMI completed on schedule. All records updated in fleet management system. No defects found.' },
  { code:'M1', description:'Completed records', event:'PMI', plannedDate:d(-35), eventDate:null, document:false, signOff:false, pmiStatus:'Incomplete', fleetType:'Asset', registrationNumber:'RL18', period:3, year:2026, details:'PMI record incomplete. Driver failed to submit post-inspection checklist. Follow-up required with depot manager.' },
  { code:'M1', description:'Completed records', event:'PMI', plannedDate:d(-5), eventDate:null, document:false, signOff:false, pmiStatus:'Incomplete', fleetType:'Asset', registrationNumber:'ST34', period:4, year:2026, details:'PMI record not submitted. Asset was in use during scheduled inspection window. Rescheduled for next available slot.' },
  { code:'M1', description:'Completed records', event:'PMI', plannedDate:d(-3), eventDate:null, document:false, signOff:false, pmiStatus:'Incomplete', fleetType:'Asset', registrationNumber:'RL15', period:4, year:2026, details:'PMI overdue by 3 days. Asset currently assigned to active project. Inspection booked for 22/04/2026.' },
  { code:'M1', description:'Completed records', event:'PMI', plannedDate:d(-7), eventDate:null, document:false, signOff:false, pmiStatus:'Incomplete', fleetType:'Asset', registrationNumber:'RL18', period:4, year:2026, details:'PMI not completed. Asset reported minor hydraulic issue during pre-check. Awaiting parts delivery before inspection.' },
  { code:'M1', description:'Completed records', event:'PMI', plannedDate:d(-3), eventDate:null, document:false, signOff:false, pmiStatus:'Incomplete', fleetType:'Vehicle', registrationNumber:'EJ74VAY', period:4, year:2026, details:'PMI record missing from system. Driver submitted paper form but digital upload failed. IT support contacted.' },
  { code:'M4', description:'Defects', event:'Defect Report', plannedDate:d(-10), eventDate:d(-9), document:true, signOff:false, pmiStatus:'Actioned', fleetType:'Asset', registrationNumber:'ST34', period:4, year:2026, details:'Defect reported: hydraulic seal leak on left stabiliser. Repair actioned by workshop. Sign-off pending final inspection.' },
  { code:'M4', description:'Defects', event:'Defect Report', plannedDate:d(-4), eventDate:null, document:false, signOff:false, pmiStatus:'Incomplete', fleetType:'Vehicle', registrationNumber:'EJ74VAY', period:4, year:2026, details:'Defect reported by driver: warning light on dashboard. Vehicle taken off road. Diagnostic booked with approved garage.' },
];

// ─── MAIN SEED FUNCTION ───────────────────────────────────────────────────────
const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // ── 1. Asset Profiles ──────────────────────────────────────────────────
    console.log('📋 Seeding Asset Profiles...');
    await AssetProfile.deleteMany({});
    const createdProfiles = await AssetProfile.insertMany(profiles);
    console.log(`   ✓ ${createdProfiles.length} profiles seeded`);

    // ── 2. Assets ──────────────────────────────────────────────────────────
    console.log('🚛 Seeding Assets...');
    await Asset.deleteMany({});
    const profileMap = {};
    createdProfiles.forEach(p => { profileMap[p.type] = p._id; });

    const assets = ASSET_NUMBERS.map((num, i) => {
      const region = REGIONS[i % REGIONS.length];
      const status = STATUSES[i % STATUSES.length];
      const user   = rand(USERS);
      const typeKey = TYPES[i % TYPES.length];
      return {
        name: num, assetNumber: num, serialNumber: `SN-${2000 + i}`,
        category: CATEGORIES[i % CATEGORIES.length],
        subCategory: SUB_CATS[i % SUB_CATS.length],
        manufacturer: MANUFACTURERS[i % MANUFACTURERS.length],
        model: MODELS[i % MODELS.length],
        type: typeKey,
        odometer: randInt(10000, 250000),
        status, availability: AVAIL[i % AVAIL.length],
        region, division: DIVISIONS[i % DIVISIONS.length],
        location: `${region} Depot`,
        ownership: i % 5 === 0 ? 'Hired' : 'Owned',
        checkedToday: i % 3 === 0 ? 'Yes' : 'No',
        supplier: rand(SUPPLIERS),
        hireStatus: i % 5 === 0 ? 'On hire' : 'Owned',
        repairMaintenanceLocation: rand(REPAIR_LOCS),
        createdBy: user, lastModifiedBy: user,
        nominatedUser: rand(USERS),
        dateAdded: d(-randInt(100, 500)),
        registrationDate: d(-randInt(365, 1500)),
        replacementDate: d(randInt(365, 1500)),
        operatorLicence: `OL-${1000 + i}`,
        contractId: `CTR-${2000 + i}`,
        poNumber: `PO-${3000 + i}`,
        fuelType: 'Diesel', engineType: 'Euro 6', co2: `${randInt(110, 145)}`,
        nrmmCompliant: 'Yes',
        euTypeApprovalNumber: `E11*2007/46*0${100 + i}*01`,
        weeklyHireCharge: i % 5 === 0 ? randInt(200, 800) : null,
        adrTestInterval: '12 months', pmiInterval: '6 weeks',
        rubberIntegrityTestInterval: '12 months', serviceFrequency: 'Annual', tankTestInterval: '5 years',
        // Next event dates
        adrTest: dm(randInt(2, 12)), annualService: dm(randInt(1, 12)),
        corrosionInspection: dm(randInt(3, 10)), ladenBrakeTest: dm(randInt(-2, 8)),
        majorWheelService: dm(randInt(4, 12)), mot: dm(randInt(2, 11)),
        pmi: dm(randInt(1, 6)), rubberIntegrityTest: dm(randInt(5, 12)),
        tankTest: dm(randInt(6, 36)), nextService: dm(randInt(1, 12)),
        // Last event dates
        lastAdrTest: dm(-randInt(6, 18)), lastAnnualService: dm(-randInt(1, 12)),
        lastCorrosionInspection: dm(-randInt(3, 10)), lastLadenBrakeTest: dm(-randInt(1, 8)),
        lastMajorWheelService: dm(-randInt(4, 12)), lastMot: dm(-randInt(2, 11)),
        lastPmi: dm(-randInt(1, 6)), lastRubberIntegrityTest: dm(-randInt(5, 18)),
        lastService: dm(-randInt(1, 12)), lastTankTest: dm(-randInt(12, 60)),
        contractStartDate: d(-randInt(365, 730)), contractEndDate: d(randInt(365, 730)),
        assetProfileId: profileMap[typeKey] || null,
      };
    });
    const createdAssets = await Asset.insertMany(assets);
    console.log(`   ✓ ${createdAssets.length} assets seeded`);

    // ── 3. Asset Checks ────────────────────────────────────────────────────
    console.log('✅ Seeding Asset Checks...');
    await AssetCheck.deleteMany({});
    const REGION_COORDS = {
      Hebburn: { lat:54.9640, lng:-1.5120 }, Newport: { lat:51.5842, lng:-2.9977 },
      Selby: { lat:53.7833, lng:-1.0700 }, 'West Thurrock': { lat:51.4826, lng:0.3046 },
      Widnes: { lat:53.3633, lng:-2.7290 },
    };
    const jitter = (v, delta=0.05) => v + (Math.random()-0.5)*delta;
    const checks = [];
    const now = new Date();
    for (let i = 0; i < 80; i++) {
      const checkDate = new Date(now); checkDate.setMinutes(checkDate.getMinutes() - i * 20);
      const region = rand(REGIONS);
      const coords = REGION_COORDS[region];
      const assetStatus = rand(['Roadworthy','Roadworthy','Roadworthy','Roadworthy (with defects)']);
      const hasDefects = assetStatus === 'Roadworthy (with defects)';
      const checkResult = hasDefects ? rand(['Roadworthy','Safe to operate']) : rand(['Roadworthy','Roadworthy','Safe to operate']);
      const defectCount = hasDefects ? randInt(1, 3) : 0;
      const createdBy = rand(CREATED_BY);
      checks.push({
        checkId: `AC-${String(i+1).padStart(4,'0')}`,
        assetNumber: rand(ASSET_NUMBERS),
        assetType: rand(TYPES), category: rand(CATEGORIES),
        manufacturer: rand(MANUFACTURERS), model: rand(MODELS),
        odometer: '0', assetStatus,
        resultSummary: `${defectCount} defect${defectCount!==1?'s':''} ${checkResult}`,
        createdBy, lastModifiedBy: createdBy, lastModifiedDate: checkDate.toISOString(),
        checkType: rand(CHECK_TYPES), checkDuration: rand(DURATIONS),
        connectedVehicle: Math.random()>0.4 ? rand(VEHICLES) : '',
        checkResult, region,
        location: { lat: jitter(coords.lat), lng: jitter(coords.lng) },
        checkItems: generateCheckItems(hasDefects),
        notes: '', createdAt: checkDate, updatedAt: checkDate,
      });
    }
    await AssetCheck.insertMany(checks);
    console.log(`   ✓ ${checks.length} asset checks seeded`);

    // ── 4. Asset Maintenance ───────────────────────────────────────────────
    console.log('🔧 Seeding Asset Maintenance...');
    await AssetMaintenance.deleteMany({});
    const maintRecords = [];
    for (const asset of createdAssets) {
      const count = randInt(4, 8);
      for (let i = 0; i < count; i++) {
        const status = rand(MAINT_STATUSES);
        const eventDate = status === 'Overdue' ? d(-randInt(1,60)) : status === 'Completed' ? d(-randInt(1,180)) : d(randInt(1,180));
        const addedBy = rand(USERS);
        maintRecords.push({
          assetId: asset._id, assetNumber: asset.assetNumber,
          maintenanceEvent: rand(MAINT_EVENTS), plannedEvent: rand(MAINT_EVENTS),
          eventDate, addedBy, modifiedBy: rand(USERS),
          modifiedDate: d(-randInt(1,30)), documentsAdded: randInt(0,3),
          comment: rand(['','Completed as scheduled','Parts replaced','Awaiting parts','']),
          status,
        });
      }
    }
    await AssetMaintenance.insertMany(maintRecords);
    console.log(`   ✓ ${maintRecords.length} maintenance records seeded`);

    // ── 5. Asset Assignments ───────────────────────────────────────────────
    console.log('📍 Seeding Asset Assignments...');
    await AssetAssignment.deleteMany({});
    const assignments = [];
    for (const asset of createdAssets) {
      const count = randInt(2, 4);
      for (let i = 0; i < count; i++) {
        const from = d(-(i+1)*90);
        const to   = i === 0 ? null : d(-i*90+89);
        assignments.push({
          assetId: asset._id, assetNumber: asset.assetNumber,
          division: rand(DIVISIONS), region: rand(REGIONS), location: rand(LOCATIONS),
          fromDate: from, toDate: to, addedBy: rand(USERS),
        });
      }
    }
    await AssetAssignment.insertMany(assignments);
    console.log(`   ✓ ${assignments.length} assignments seeded`);

    // ── 6. Asset Documents ─────────────────────────────────────────────────
    console.log('📄 Seeding Asset Documents...');
    await AssetDocument.deleteMany({});
    const documents = [];
    const fileSizes = ['124 KB','256 KB','512 KB','1.2 MB','2.4 MB','89 KB','340 KB'];
    for (const asset of createdAssets) {
      const count = randInt(3, 6);
      for (let i = 0; i < count; i++) {
        documents.push({
          assetId: asset._id, assetNumber: asset.assetNumber,
          documentName: rand(DOC_NAMES), section: rand(SECTIONS),
          fileUrl: '', fileSize: rand(fileSizes), uploadedBy: rand(USERS),
          createdAt: d(-randInt(1,365)),
        });
      }
    }
    await AssetDocument.insertMany(documents);
    console.log(`   ✓ ${documents.length} documents seeded`);

    // ── 7. Asset Status History ────────────────────────────────────────────
    console.log('📊 Seeding Asset Status History...');
    await AssetStatusHistory.deleteMany({});
    const statusHistories = [];
    const statusOptions = ['Roadworthy','Roadworthy (with defects)','Off Road','In Workshop','VOR'];
    for (const asset of createdAssets) {
      const count = randInt(2, 4);
      for (let i = 0; i < count; i++) {
        const from = d(-(i+1)*120);
        const to   = i === 0 ? null : d(-i*120+119);
        statusHistories.push({
          assetId: asset._id, assetNumber: asset.assetNumber,
          assetStatus: i === 0 ? (asset.status || 'Roadworthy') : rand(statusOptions),
          fromDate: from, toDate: to ? to.toLocaleDateString('en-GB') : 'On-going',
          modifiedBy: rand(USERS), modifiedDate: d(-randInt(1,30)),
        });
      }
    }
    await AssetStatusHistory.insertMany(statusHistories);
    console.log(`   ✓ ${statusHistories.length} status history records seeded`);

    // ── 8. Asset Nominated Users (History tab) ─────────────────────────────
    console.log('👤 Seeding Asset Nominated Users...');
    await AssetNominatedUser.deleteMany({});
    const nominatedUsers = [];
    for (const asset of createdAssets) {
      const count = randInt(2, 4);
      for (let i = 0; i < count; i++) {
        const from = d(-(i+1)*90);
        const to   = i === 0 ? null : d(-i*90+89);
        nominatedUsers.push({
          assetId: asset._id, assetNumber: asset.assetNumber,
          nominatedUser: rand(USERS), fromDate: from, toDate: to,
        });
      }
    }
    await AssetNominatedUser.insertMany(nominatedUsers);
    console.log(`   ✓ ${nominatedUsers.length} nominated users seeded`);

    // ── 9. Asset Planning Comments ─────────────────────────────────────────
    console.log('💬 Seeding Asset Planning Comments...');
    await AssetPlanningComment.deleteMany({});
    const planningComments = [];
    for (const asset of createdAssets.slice(0, 15)) {
      const count = randInt(2, 5);
      for (let i = 0; i < count; i++) {
        planningComments.push({
          assetId: asset._id,
          comment: rand(PLANNING_COMMENTS),
          createdBy: rand(USERS),
          createdAt: d(-randInt(1, 90)),
          fileName: Math.random() > 0.6 ? rand(DOC_NAMES) + '.pdf' : '',
          fileUrl: '',
        });
      }
    }
    await AssetPlanningComment.insertMany(planningComments);
    console.log(`   ✓ ${planningComments.length} planning comments seeded`);

    // ── 10. ER Metrics ─────────────────────────────────────────────────────
    console.log('🏆 Seeding ER Metrics...');
    await Metric.deleteMany({});
    await Metric.insertMany(metricsData);
    console.log(`   ✓ ${metricsData.length} metrics seeded`);

    // ── 11. Reported Issues ────────────────────────────────────────────────
    console.log('⚠️  Seeding Reported Issues...');
    await ReportedIssue.deleteMany({});
    await ReportedIssue.insertMany(issuesData);
    console.log(`   ✓ ${issuesData.length} reported issues seeded`);

    console.log('\n🎉 ALL DATA SEEDED SUCCESSFULLY!');
    console.log('─────────────────────────────────────────');
    console.log(`  Asset Profiles  : ${createdProfiles.length}`);
    console.log(`  Assets          : ${createdAssets.length}`);
    console.log(`  Asset Checks    : ${checks.length}`);
    console.log(`  Maintenance     : ${maintRecords.length}`);
    console.log(`  Assignments     : ${assignments.length}`);
    console.log(`  Documents       : ${documents.length}`);
    console.log(`  Status History  : ${statusHistories.length}`);
    console.log(`  Nominated Users : ${nominatedUsers.length}`);
    console.log(`  Planning Notes  : ${planningComments.length}`);
    console.log(`  ER Metrics      : ${metricsData.length}`);
    console.log(`  Reported Issues : ${issuesData.length}`);
    console.log('─────────────────────────────────────────');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
};

seed();
