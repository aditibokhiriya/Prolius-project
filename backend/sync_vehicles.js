const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

// Define temporary schemas for the sync
const VehicleSchema = new mongoose.Schema({
  registrationNumber: { type: String, required: true, unique: true },
  make: String,
  model: String,
  type: String,
  status: String,
  region: String,
});

const VehicleCheckSchema = new mongoose.Schema({
  registration: String,
});

const Vehicle = mongoose.model('Vehicle_Sync', VehicleSchema, 'vehicles');
const VehicleCheck = mongoose.model('VehicleCheck_Sync', VehicleCheckSchema, 'vehiclechecks');

async function sync() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wowdash');
    console.log('Connected to MongoDB');

    // 1. Get all unique registrations from checks
    const checkRegs = await VehicleCheck.distinct('registration');
    console.log(`Found ${checkRegs.length} unique registrations in Vehicle Checks`);

    // 2. Get all existing registrations from vehicles
    const existingVehicles = await Vehicle.distinct('registrationNumber');
    const vehicleSet = new Set(existingVehicles.map(r => r.toUpperCase().replace(/\s+/g, '')));

    let addedCount = 0;

    // 3. Create missing vehicles
    for (const reg of checkRegs) {
      if (!reg) continue;
      const normReg = reg.toUpperCase().replace(/\s+/g, '');
      
      if (!vehicleSet.has(normReg)) {
        console.log(`Creating missing vehicle: ${reg}`);
        await Vehicle.create({
          registrationNumber: reg,
          make: 'System',
          model: 'Generator',
          type: 'HGV',
          status: 'active',
          region: 'Selby'
        });
        addedCount++;
        vehicleSet.add(normReg);
      }
    }

    console.log(`Synchronization complete! Added ${addedCount} missing vehicles.`);
    process.exit(0);
  } catch (error) {
    console.error('Sync failed:', error);
    process.exit(1);
  }
}

sync();
