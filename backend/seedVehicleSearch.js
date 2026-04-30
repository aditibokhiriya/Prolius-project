/**
 * seedVehicleSearch.js
 * Seeds rich vehicle data matching the fleetmastr reference website structure.
 * Run: node seedVehicleSearch.js
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Vehicle = require('./models/Vehicle');
const User = require('./models/User');

dotenv.config({ path: path.join(__dirname, '.env') });

const REGIONS    = ['West Thurrock', 'Widnes', 'Selby', 'Hebburn', 'Newport'];
const DIVISIONS  = ['Transport', 'Logistics', 'Fleet', 'Operations'];
const ENTITIES   = ['ICL', 'Lanes Group', 'Prolius'];
const STATUSES   = ['active', 'active', 'active', 'active', 'vor', 'maintenance'];
const FUEL_TYPES = ['Diesel', 'Petrol', 'Electric', 'Hybrid'];
const TYPES      = ['HGV', 'LGV', 'Van', 'Tractor', 'Trailer', 'Car'];
const MAKES      = ['DAF', 'Mercedes', 'Volvo', 'Scania', 'MAN', 'Iveco', 'Ford', 'Vauxhall'];
const MODELS_MAP = {
  DAF:      ['XF 530', 'CF 450', 'LF 230'],
  Mercedes: ['Actros', 'Atego', 'Sprinter'],
  Volvo:    ['FH 500', 'FM 420', 'FE 280'],
  Scania:   ['R 500', 'S 450', 'P 280'],
  MAN:      ['TGX 26.500', 'TGM 18.290', 'TGL 12.220'],
  Iveco:    ['Stralis', 'Daily', 'Eurocargo'],
  Ford:     ['Transit', 'Ranger', 'Transit Custom'],
  Vauxhall: ['Vivaro', 'Movano', 'Combo'],
};
const DRIVERS = [
  'Smith', 'Jones', 'Williams', 'Brown', 'Taylor',
  'Davies', 'Evans', 'Wilson', 'Thomas', 'Roberts',
  'Johnson', 'Walker', 'Wright', 'Thompson', 'White',
  'Hughes', 'Edwards', 'Green', 'Hall', 'Wood',
];
const FUNDERS        = ['Lex Autolease', 'Arval', 'LeasePlan', 'Alphabet', 'Hitachi Capital'];
const CONTRACT_TYPES = ['Finance Lease', 'Operating Lease', 'Hire Purchase', 'Outright Purchase'];
const COLOURS        = ['White', 'Silver', 'Black', 'Red', 'Blue', 'Grey'];
const TRANSMISSIONS  = ['Manual', 'Automatic', 'Semi-Automatic'];
const OWNERSHIP      = ['Leased', 'Owned', 'Hired'];
const COST_CENTRES   = ['CC001', 'CC002', 'CC003', 'CC004', 'CC005'];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rnd  = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const futureDate = (daysFromNow) => {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d;
};
const pastDate = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d;
};

// ── Category / SubCategory map keyed by vehicle type ──────────────────────────
const CATEGORY_MAP = {
  HGV:     { category: 'Heavy Goods Vehicle',  subCategory: 'Articulated' },
  LGV:     { category: 'Light Goods Vehicle',  subCategory: 'Box Van' },
  Van:     { category: 'Light Commercial',     subCategory: 'Panel Van' },
  Tractor: { category: 'Agricultural',         subCategory: 'Unit Tractor' },
  Trailer: { category: 'Trailer',              subCategory: 'Curtain Side' },
  Car:     { category: 'Passenger Vehicle',    subCategory: 'Saloon' },
};

const REGISTRATIONS = [
  'EJ74VAY', 'EU15ZPT', 'EX68BXJ', 'EX68BXM', 'EX68BXQ',
  'EX68BXR', 'EY16FHV', 'EY66MZP', 'EY66MZT', 'EY66MZU',
  'EY74WNH', 'FA18XLM', 'FB19YNP', 'FC20ZPQ', 'FD21ARB',
  'FE22BSC', 'FF23CTD', 'FG24DUE', 'FH25EVF', 'FJ26FWG',
  'FK27GXH', 'FL28HYJ', 'FM29JZK', 'FN30KAL', 'FP31LBM',
  'FQ32MCN', 'FR33NDP', 'FS34OEQ', 'FT35PFR', 'FU36QGS',
];

const seedVehicleSearch = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wowdash');
    console.log('MongoDB Connected...');

    const user = await User.findOne();
    if (!user) {
      console.log('No user found. Please create a user first.');
      process.exit(1);
    }

    await Vehicle.deleteMany({});
    console.log('Cleared existing vehicles.');

    const vehicles = REGISTRATIONS.map((reg, i) => {
      const make     = pick(MAKES);
      const model    = pick(MODELS_MAP[make]);
      const status   = STATUSES[i % STATUSES.length];
      const region   = REGIONS[i % REGIONS.length];
      const fuelType = pick(FUEL_TYPES);
      const type     = pick(TYPES);
      const { category, subCategory } = CATEGORY_MAP[type] || { category: 'Fleet Vehicle', subCategory: 'Standard' };

      return {
        registrationNumber: reg,
        make,
        model,
        year:        rnd(2018, 2024),
        status,
        region,
        division:    pick(DIVISIONS),
        entity:      pick(ENTITIES),
        costCentre:  pick(COST_CENTRES),
        type,
        category,
        subCategory,
        fuelType,
        engineType:  fuelType === 'Electric' ? 'Electric Motor' : 'Turbocharged Diesel',
        mileage:     rnd(20000, 250000),
        mpg:         rnd(25, 55),
        rdeCompliant: pick(['RDE2 Compliant', 'Euro 6', 'Euro 5']),
        transmissionType: pick(TRANSMISSIONS),
        exteriorColour:   pick(COLOURS),
        interiorColour:   pick(['Black', 'Grey', 'Beige']),
        vinNumber:        `VIN${reg}${rnd(1000, 9999)}`,
        chassisNumber:    `CHS${rnd(100000, 999999)}`,
        secondaryId:      `SEC-${rnd(1000, 9999)}`,
        ownershipStatus:  pick(OWNERSHIP),
        usageOverride:    pick(['Commercial', 'Private', 'Mixed']),
        supplier:         pick(['Prolius', 'Fleet Solutions', 'AutoFleet']),
        sorn:             false,

        // Assignment
        nominatedDriverName: pick(DRIVERS),
        responsibleOfficer:  `Officer ${pick(DRIVERS)}`,
        fuelCardIssued:      pick(['Yes', 'No']),
        fuelFobIssued:       pick(['Yes', 'No']),
        spareVehicleKey:     pick(['Yes', 'No']),
        spareDeadlockKey:    pick(['Yes', 'No']),

        // Contract & Finance
        contractId:          `CON-${rnd(10000, 99999)}`,
        funder:              pick(FUNDERS),
        contractType:        pick(CONTRACT_TYPES),
        contractStartDate:   pastDate(rnd(180, 730)),
        contractEndDate:     futureDate(rnd(180, 1095)),
        contractOriginalEndDate: futureDate(rnd(365, 1095)),
        p11dPrice:           rnd(20000, 120000),
        listPrice:           rnd(25000, 130000),
        ifrs16Applicable:    pick(['Yes', 'No']),
        advancedCharge:      rnd(500, 5000),

        // Insurance
        midInsuranceNumber:  `MID-${rnd(100000, 999999)}`,
        midCategory:         pick(['Category A', 'Category B', 'Category C']),
        insuranceExcess:     rnd(250, 2000),
        breakdownCover:      pick(['Yes', 'No']),
        congestionCharge:    pick(['Yes', 'No', 'Exempt']),
        roadFeeAddedToInsurance: pick(['Yes', 'No']),

        // Dates
        dateAddedToFleet:       pastDate(rnd(365, 1825)),
        registrationDate:       pastDate(rnd(365, 2190)),
        firstUseInspectionDate: pastDate(rnd(300, 1800)),
        deliveryDate:           pastDate(rnd(300, 1800)),
        collectionDate:         i % 4 === 0 ? futureDate(rnd(30, 365)) : undefined,
        nextService:            futureDate(rnd(30, 180)),
        annualService:          futureDate(rnd(60, 365)),
        nextMOT:                futureDate(rnd(30, 365)),
        nextLOLER:              futureDate(rnd(60, 365)),
        pmi:                    futureDate(rnd(14, 90)),
        tachoCalibration:       futureDate(rnd(30, 730)),
        tax:                    futureDate(rnd(30, 365)),
        adrTest:                i % 3 === 0 ? futureDate(rnd(60, 365)) : undefined,
        ladenBrakeTest:         futureDate(rnd(30, 180)),
        cambeltChangeDate:      i % 3 === 0 ? futureDate(rnd(90, 730)) : undefined,
        compressorService:      i % 5 === 0 ? futureDate(rnd(60, 365)) : undefined,
        invertorService:        i % 6 === 0 ? futureDate(rnd(60, 365)) : undefined,
        ptoService:             futureDate(rnd(60, 365)),
        tankTest:               i % 4 === 0 ? futureDate(rnd(60, 365)) : undefined,
        maintenanceExpiryDate:  futureDate(rnd(180, 730)),
        midRemovedDate:         i % 7 === 0 ? pastDate(rnd(30, 365)) : undefined,
        firstOdometerReading:   rnd(0, 5000),
        repairMaintenanceLocation: pick(['Hebburn Workshop', 'Newport Depot', 'Widnes Garage', 'External Garage']),

        owner: user._id,
      };
    });

    await Vehicle.insertMany(vehicles);
    console.log(`✅ ${vehicles.length} vehicles seeded successfully with full data!`);
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

seedVehicleSearch();
