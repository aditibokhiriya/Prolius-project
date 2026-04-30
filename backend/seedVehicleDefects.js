require('dotenv').config();
const mongoose = require('mongoose');
const Defect = require('./models/Defect');
const User = require('./models/User');
const Vehicle = require('./models/Vehicle');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  let user = await User.findOne();
  if (!user) {
    user = await User.create({ username: 'system_admin', email: 'admin@system.com', password: 'password', role: 'admin' });
  }

  let vehicles = await Vehicle.find();
  if (vehicles.length === 0) {
    vehicles = await Vehicle.create([
      { registrationNumber: 'LV22URZ', make: 'Renault', model: 'ARTIC', type: 'HGV', year: 2022, owner: user._id },
      { registrationNumber: 'LX70MLN', make: 'Renault', model: 'T-Range', type: 'HGV', year: 2020, owner: user._id },
      { registrationNumber: 'LX70MMO', make: 'Renault', model: 'ARTIC', type: 'HGV', year: 2020, owner: user._id },
      { registrationNumber: 'LV22USW', make: 'Renault', model: 'T-Range', type: 'HGV', year: 2022, owner: user._id },
      { registrationNumber: 'EY74WNU', make: 'Volvo', model: 'FH', type: 'HGV', year: 2022, owner: user._id },
      { registrationNumber: 'LV22USF', make: 'Renault', model: 'T-Range', type: 'HGV', year: 2022, owner: user._id },
      { registrationNumber: 'LX70MPY', make: 'Renault', model: 'T-Range', type: 'HGV', year: 2020, owner: user._id },
      { registrationNumber: 'YD66EVX', make: 'DAF', model: 'CF 330FAN', type: 'HGV', year: 2016, owner: user._id },
      { registrationNumber: 'GF75UYH', make: 'Volvo', model: 'FH', type: 'HGV', year: 2019, owner: user._id },
    ]);
  }

  const users = [
    { name: 'L Zutautas', username: 'linas.zutautas' },
    { name: 'T Sankala', username: 't.sankala' },
    { name: 'L Popa', username: 'lucian.popa' },
    { name: 'A Sterenczak', username: 'a.sterenczak' },
    { name: 'K Crompton', username: 'k.crompton' },
    { name: 'D Murphy', username: 'dave.murphy' },
    { name: 'R Sumner', username: 'r.sumner' },
    { name: 'G Currie', username: 'g.currie' },
    { name: 'C Doherty', username: 'c.doherty' },
  ];

  await Defect.deleteMany({});

  const getVehicle = (reg) => vehicles.find(v => v.registrationNumber === reg) || vehicles[0];

  const defectsData = [
    { vehicle: getVehicle('LV22URZ')._id, reportedBy: user._id, createdBy: 'L Zutautas', defectCategory: 'Windscreen', category: 'Windscreen', description: 'Windscreen chipped', status: 'Reported', priority: 'medium', registration: 'LV22URZ' },
    { vehicle: getVehicle('LV22URZ')._id, reportedBy: user._id, createdBy: 'L Zutautas', defectCategory: 'Additional Vehicle Defects', category: 'Additional Vehicle Defects', description: 'Bumber damaged o/s', status: 'Reported', priority: 'medium', registration: 'LV22URZ' },
    { vehicle: getVehicle('LV22URZ')._id, reportedBy: user._id, createdBy: 'L Zutautas', defectCategory: 'Additional Vehicle Defects', category: 'Additional Vehicle Defects', description: 'Dashboard drawer missing', status: 'Reported', priority: 'low', registration: 'LV22URZ' },
    { vehicle: getVehicle('LX70MLN')._id, reportedBy: user._id, createdBy: 'T Sankala', defectCategory: 'Additional Vehicle Defects', category: 'Additional Vehicle Defects', description: 'Issue on suspension lift air', status: 'Reported', priority: 'medium', registration: 'LX70MLN' },
    { vehicle: getVehicle('LX70MMO')._id, reportedBy: user._id, createdBy: 'L Popa', defectCategory: 'Bodywork and Number Plate', category: 'Bodywork and Number Plate', description: 'Damaged bumper (front)', status: 'Acknowledged', priority: 'medium', registration: 'LX70MMO' },
    { vehicle: getVehicle('LX70MMO')._id, reportedBy: user._id, createdBy: 'L Popa', defectCategory: 'Additional Vehicle Defects', category: 'Additional Vehicle Defects', description: 'Loose headlight panel nearside', status: 'Acknowledged', priority: 'low', registration: 'LX70MMO' },
    { vehicle: getVehicle('LV22USW')._id, reportedBy: user._id, createdBy: 'A Sterenczak', defectCategory: 'Indicators and Hazard', category: 'Indicators and Hazard', description: 'Indicator cracked (front nearside)', status: 'Reported', priority: 'low', registration: 'LV22USW' },
    { vehicle: getVehicle('LV22USW')._id, reportedBy: user._id, createdBy: 'A Sterenczak', defectCategory: 'Additional Vehicle Defects', category: 'Additional Vehicle Defects', description: 'UN number 8 missing', status: 'Reported', priority: 'low', registration: 'LV22USW' },
    { vehicle: getVehicle('EY74WNU')._id, reportedBy: user._id, createdBy: 'K Crompton', defectCategory: 'Additional Vehicle Defects', category: 'Additional Vehicle Defects', description: 'Lumbar supports keep inflating', status: 'Resolved', priority: 'low', registration: 'EY74WNU' },
    { vehicle: getVehicle('EY74WNU')._id, reportedBy: user._id, createdBy: 'K Crompton', defectCategory: 'Dash Status and Warnings', category: 'Dash Status and Warnings', description: 'Battery (Amber)', status: 'Reported', priority: 'medium', registration: 'EY74WNU' },
    { vehicle: getVehicle('LV22USF')._id, reportedBy: user._id, createdBy: 'D Murphy', defectCategory: 'Dash Status and Warnings', category: 'Dash Status and Warnings', description: 'Anti-locking braking system (Amber)', status: 'Repair rejected', priority: 'low', registration: 'LV22USF' },
    { vehicle: getVehicle('LX70MPY')._id, reportedBy: user._id, createdBy: 'R Sumner', defectCategory: 'Dash Status and Warnings', category: 'Dash Status and Warnings', description: 'Service light on dash', status: 'Resolved', priority: 'high', registration: 'LX70MPY' },
    { vehicle: getVehicle('YD66EVX')._id, reportedBy: user._id, createdBy: 'G Currie', defectCategory: 'Audible Warnings', category: 'Audible Warnings', description: 'Left turn warning inoperative', status: 'Acknowledged', priority: 'high', registration: 'YD66EVX' },
    { vehicle: getVehicle('GF75UYH')._id, reportedBy: user._id, createdBy: 'C Doherty', defectCategory: 'Additional Vehicle Defects', category: 'Additional Vehicle Defects', description: 'N/S bumper + step damage', status: 'Resolved', priority: 'low', registration: 'GF75UYH' },
    { vehicle: getVehicle('GF75UYH')._id, reportedBy: user._id, createdBy: 'C Doherty', defectCategory: 'Additional Vehicle Defects', category: 'Additional Vehicle Defects', description: '1st axle N/S wheel trim damage', status: 'Acknowledged', priority: 'medium', registration: 'GF75UYH' },
    { vehicle: getVehicle('EY74WNU')._id, reportedBy: user._id, createdBy: 'K Crompton', defectCategory: 'Additional Vehicle Defects', category: 'Additional Vehicle Defects', description: 'Damaged flaps (offside)', status: 'Duplicate', priority: 'low', registration: 'EY74WNU' },
  ];

  await Defect.insertMany(defectsData);
  console.log('Seeded', defectsData.length, 'Vehicle Defects with proper category and createdBy!');
  process.exit();
}).catch(err => { console.error(err); process.exit(1); });
