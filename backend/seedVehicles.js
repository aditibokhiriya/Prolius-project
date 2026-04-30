const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Vehicle = require('./models/Vehicle');
const User = require('./models/User');

dotenv.config();

const seedVehicles = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wowdash');
    console.log('MongoDB Connected for seeding...');

    const user = await User.findOne();
    if (!user) {
      console.log('No user found. Please create a user first.');
      process.exit(1);
    }

    await Vehicle.deleteMany({});
    console.log('Existing vehicles cleared.');

    const regions = ['West Thurrock', 'Widnes', 'Selby', 'Hebburn', 'Newport'];
    const divisions = ['Transport', 'Logistics', 'Main', 'Fleet'];

    // Vehicle entries: mix of makes matching what user sees in screenshots
    const vehicleData = [
      // Renault — 27 total (22 active, 3 vor, 2 maintenance)
      ...Array.from({ length: 22 }, () => ({ make: 'Renault', model: 'T 480', status: 'active', category: 'HGV' })),
      ...Array.from({ length: 3 },  () => ({ make: 'Renault', model: 'T 480', status: 'vor', category: 'HGV' })),
      ...Array.from({ length: 2 },  () => ({ make: 'Renault', model: 'T 480', status: 'maintenance', category: 'HGV' })),

      // Man unit — 11 total (9 active, 1 vor, 1 maintenance)
      ...Array.from({ length: 9 },  () => ({ make: 'Man unit', model: 'TGX 18.480', status: 'active', category: 'HGV' })),
      ...Array.from({ length: 1 },  () => ({ make: 'Man unit', model: 'TGX 18.480', status: 'vor', category: 'HGV' })),
      ...Array.from({ length: 1 },  () => ({ make: 'Man unit', model: 'TGX 18.480', status: 'maintenance', category: 'HGV' })),

      // Man Rigid — 10 total (8 active, 1 vor, 1 maintenance)
      ...Array.from({ length: 8 },  () => ({ make: 'Man Rigid', model: 'TGL 12.250', status: 'active', category: 'Non-HGV' })),
      ...Array.from({ length: 1 },  () => ({ make: 'Man Rigid', model: 'TGL 12.250', status: 'vor', category: 'Non-HGV' })),
      ...Array.from({ length: 1 },  () => ({ make: 'Man Rigid', model: 'TGL 12.250', status: 'maintenance', category: 'Non-HGV' })),

      // Volvo — 4 total (3 active, 1 vor)
      ...Array.from({ length: 3 },  () => ({ make: 'Volvo', model: 'FH 540', status: 'active', category: 'HGV' })),
      ...Array.from({ length: 1 },  () => ({ make: 'Volvo', model: 'FH 540', status: 'vor', category: 'HGV' })),

      // DAF Rigid — 1 active
      { make: 'DAF Rigid', model: 'LF 45', status: 'active', category: 'Non-HGV' },

      // SHUNTER — 1 active
      { make: 'SHUNTER', model: 'Terberg YT182', status: 'active', category: 'Non-HGV' },

      // Van — 1 active
      { make: 'Van', model: 'Transit Custom', status: 'active', category: 'Non-HGV' },
    ];

    const regs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const vehicles = vehicleData.map((v, index) => ({
      registrationNumber: `VH${String(index + 1).padStart(4, '0')}`,
      make: v.make,
      model: v.model,
      year: 2018 + (index % 6),
      status: v.status,
      region: regions[index % regions.length],
      division: divisions[index % divisions.length],
      type: v.category,
      category: v.category,
      mileage: 80000 + (index * 2500),
      supplier: 'Prolius',
      location: regions[index % regions.length],
      owner: user._id,

      // Compliance / upcoming dates (spread across next 30 days)
      adrTest:          new Date(Date.now() + ((index % 30) + 1) * 86400000 * 2),
      annualService:    new Date(Date.now() + ((index % 25) + 1) * 86400000 * 3),
      ladenBrakeTest:   new Date(Date.now() + ((index % 14) + 1) * 86400000 * 1),
      nextMOT:          new Date(Date.now() + ((index % 28) + 1) * 86400000 * 4),
      pmi:              new Date(Date.now() + ((index % 7)  + 1) * 86400000 * 2),
      ptoService:       new Date(Date.now() + ((index % 20) + 1) * 86400000 * 3),
      service:          new Date(Date.now() + ((index % 10) + 1) * 86400000 * 2),
      tachoCalibration: new Date(Date.now() + ((index % 15) + 1) * 86400000 * 3),
      tax:              new Date(Date.now() + ((index % 30) + 1) * 86400000 * 4),
      tankTest:         index % 5 === 0 ? new Date(Date.now() + ((index % 20) + 1) * 86400000 * 5) : null,

      contractStartDate: new Date('2024-01-01'),
      contractEndDate:   new Date('2027-01-01'),
    }));

    await Vehicle.insertMany(vehicles);
    console.log(`\n✅ ${vehicles.length} Vehicles seeded successfully!`);
    console.log('   Renault: 27  |  Man unit: 11  |  Man Rigid: 10');
    console.log('   Volvo: 4     |  DAF Rigid: 1  |  SHUNTER: 1  |  Van: 1');
    process.exit(0);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

seedVehicles();
