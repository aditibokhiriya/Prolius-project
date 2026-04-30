const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const VehicleProfile = require('./models/vehicleProfileModel');

dotenv.config({ path: path.join(__dirname, '.env') });

const CHECKLIST = [
  'Dash Status and Warnings', 'Audible Warnings', 'Horn', 'Windscreen',
  'Tachograph - Operation', 'Tachograph - Spare Rolls', 'Speedometer Operation',
  'Speed Limiter', 'Gearbox', 'Differential', 'Brakes', 'Pedal Rubbers',
  'Steering', 'Seat Security', 'First Aid Kit', 'Eye Wash',
  'PPE - Hi-Vis Jacket, Hard Hat, Chemical Suit, Visor and Hearing Protection',
  'PPE - Steel Toe Cap Boots and Wellingtons',
  'PPE - Eye Protection - Goggles and Glasses', 'PPE - Protective Gloves',
  'PPE - Respirator Filters', 'PPE - Diphoterine Spray',
  'Equipment - Hazard Warning Triangles', 'Equipment - Wheel Chocks',
  'Equipment - Torch', 'Equipment - Spanners, Nuts and Bolts',
  'Equipment - Lid Lug Sealing Tool, 2 Road Hoses',
  'Equipment - White Gaskets or Black Rubber Gaskets', 'Equipment - Toffee Hammer',
  'Equipment - Sample Tap', 'Delivery Notes', 'Drivers Cards and Licences',
  'Operators License', 'ADR Certificate', 'Plating and Ministry Certificate',
  'Vehicle Height Indicator', 'Smoking Signs', 'Instructions in Writing', 'DVS',
  'CCTV System', 'Wipers and Washers', "Check Your Vehicle's Levels",
  'Driving Controls', 'Headlights and Sidelights', 'Indicators and Hazard',
  'Hazard Light Operation', 'Brake and Reverse Lights, Reflectors and Marker Lights',
  'Vehicle Markings', 'Mirrors', 'Wheels and Tyres', 'Wings and Flaps',
  'Bodywork and Number Plate', 'Batteries', 'Fuel Tank and Adblue',
  'Exhaust System', 'Electrical Line Connectors', 'Electrical Lines', 'Air Lines',
  '5th Wheel - Coupling', '5th Wheel - Drawbar', '5th Wheel - Safety Clip',
  '5th Wheel - Runners', 'Leaks', 'Fire Extinguisher - Pin and Seal',
  'Fire Extinguisher', 'Fire Extinguisher Combination',
  'Shovel, Bucket, Drain and Spill kit', 'Spill Kit',
  'Discharge Equipment - Air Compressor', 'Discharge Equipment - Pressure Line',
  'Additional Vehicle Defects',
];

const AD_HOC_DEFECTS = [
  'Clutch', 'Tyre Safety Check', 'Vehicle for MOT', 'Vehicle for Service',
  'Wheel Re-torque Required', 'Wheel Alignment and Tracking',
];

const base = {
  odometerSetting: 'Km',
  usage: 'Commercial',
  description: '',
  notes: '',
  bodybuilder: '',
  grossVehicleWeight: null,
  kerbWeight: null,
  payload: null,
  tyreSizeDrive: '',
  tyreSizeSteer: '',
  tyrePressureDrive: '',
  tyrePressureSteer: '',
  nutSize: '',
  retorque: '',
  lengthMm: null,
  widthMm: null,
  heightMm: null,
  engineSize: '',
  oilGrade: '',
  mpg: null,
  co2: null,
  tankCapacity: null,
  monthlyInsuranceCost: 0,
  monthlyVehicleTax: 0,
  totalMaintenanceBudget: null,
  adrTestInterval: '12 months',
  cambeltChangeInterval: '',
  compressorServiceInterval: '12 months',
  invertorServiceInterval: '',
  ladenBrakeTestInterval: '6 weeks',
  lolerTestInterval: 'None',
  pmiInterval: '6 weeks',
  ptoServiceInterval: '12 months',
  serviceIntervalType: 'Time',
  serviceInterval: '12 months',
  mandatoryReturn: 'On',
  checklist: CHECKLIST,
  adHocDefects: AD_HOC_DEFECTS,
  backViewImage: '',
  frontViewImage: '',
  leftViewImage: '',
  rightViewImage: '',
  profileStatus: 'Active',
};

const profiles = [
  { ...base, type: 'DAF Rigid',  category: 'HGV',     subCategory: 'None', manufacturer: 'DAF',      model: 'CF 330FAN',    fuelType: 'Diesel', engineType: 'Euro V diesel' },
  { ...base, type: 'Man Rigid',  category: 'HGV',     subCategory: 'None', manufacturer: 'MAN',      model: 'Rigid - TGM',  fuelType: 'Diesel', engineType: 'Euro V diesel' },
  { ...base, type: 'man unit',   category: 'HGV',     subCategory: 'HGV',  manufacturer: 'MAN',      model: 'TGX',          fuelType: 'Diesel', engineType: 'Euro VI diesel (Adblue)' },
  { ...base, type: 'Renault',    category: 'HGV',     subCategory: 'None', manufacturer: 'Renault',  model: 'ARTIC',        fuelType: 'Diesel', engineType: 'Euro VI diesel (Adblue)' },
  { ...base, type: 'SHUNTER',    category: 'HGV',     subCategory: 'None', manufacturer: 'MAN',      model: 'ARTIC',        fuelType: 'Diesel', engineType: 'Euro V diesel' },
  { ...base, type: 'Van',        category: 'Non-HGV', subCategory: 'Van',  manufacturer: 'Mercedes', model: 'Sprinter',     fuelType: 'Diesel', engineType: 'Euro VI diesel (Adblue)' },
  { ...base, type: 'Volvo',      category: 'HGV',     subCategory: 'HGV',  manufacturer: 'Volvo',    model: 'Tractor Unit', fuelType: 'Diesel', engineType: 'Euro VI diesel (Adblue)' },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wowdash');
    console.log('MongoDB connected...');
    await VehicleProfile.deleteMany({});
    console.log('Cleared existing vehicle profiles.');
    const inserted = await VehicleProfile.insertMany(profiles);
    console.log(`Seeded ${inserted.length} vehicle profiles successfully.`);
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
};

seed();
