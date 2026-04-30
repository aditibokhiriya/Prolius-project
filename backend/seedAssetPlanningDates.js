const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });
const Asset = require('./models/Asset');

// Generate a date offset from today by given months (positive = future, negative = past)
const offsetMonths = (months) => {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d;
};

const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const assets = await Asset.find({});
    console.log(`Found ${assets.length} assets to update`);

    for (const asset of assets) {
      // Spread events across next 12 months, last events in past 6-18 months
      const updates = {
        adrTest:              offsetMonths(randomBetween(2, 12)),
        lastAdrTest:          offsetMonths(randomBetween(-18, -6)),
        annualService:        offsetMonths(randomBetween(1, 12)),
        lastAnnualService:    offsetMonths(randomBetween(-12, -1)),
        corrosionInspection:  offsetMonths(randomBetween(3, 10)),
        lastCorrosionInspection: offsetMonths(randomBetween(-10, -3)),
        ladenBrakeTest:       offsetMonths(randomBetween(1, 8)),
        lastLadenBrakeTest:   offsetMonths(randomBetween(-8, -1)),
        majorWheelService:    offsetMonths(randomBetween(4, 12)),
        lastMajorWheelService: offsetMonths(randomBetween(-12, -4)),
        mot:                  offsetMonths(randomBetween(2, 11)),
        lastMot:              offsetMonths(randomBetween(-11, -2)),
        pmi:                  offsetMonths(randomBetween(1, 6)),
        lastPmi:              offsetMonths(randomBetween(-6, -1)),
        rubberIntegrityTest:  offsetMonths(randomBetween(5, 12)),
        lastRubberIntegrityTest: offsetMonths(randomBetween(-18, -5)),
        nextService:          offsetMonths(randomBetween(1, 12)),
        lastService:          offsetMonths(randomBetween(-12, -1)),
        tankTest:             offsetMonths(randomBetween(6, 36)),
        lastTankTest:         offsetMonths(randomBetween(-36, -6)),
        repairMaintenanceLocation: asset.repairMaintenanceLocation || 'Pelican',
        adrTestInterval:      '12 months',
        pmiInterval:          '6 weeks',
        rubberIntegrityTestInterval: 'none',
        serviceFrequency:     '12 months',
        tankTestInterval:     '36 months',
      };

      // Randomly make one event overdue (past date) for realism
      if (Math.random() > 0.6) {
        updates.ladenBrakeTest = offsetMonths(randomBetween(-3, -1));
      }

      await Asset.findByIdAndUpdate(asset._id, updates);
    }

    console.log(`Updated planning dates for ${assets.length} assets`);
    await mongoose.disconnect();
    console.log('Done');
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();
