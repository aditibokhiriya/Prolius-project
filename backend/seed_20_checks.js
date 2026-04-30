const mongoose = require('mongoose');
const dotenv = require('dotenv');
const AssetCheck = require('./models/AssetCheck');
const Vehicle = require('./models/Vehicle');
const Asset = require('./models/Asset');

dotenv.config();

mongoose.connect('mongodb://localhost:27017/wowdash')
  .then(async () => {
    console.log('Connected to DB');
    
    // get all vehicles and assets to assign them some checks
    const vehicles = await Vehicle.find();
    const assets = await Asset.find();
    const items = [...vehicles, ...assets];
    
    await AssetCheck.deleteMany({});
    console.log('Cleared asset checks');

    const checks = [];
    const checkTypes = ["Asset return", "Asset take out", "Safety inspection", "Routine check"];
    const users = ["R Mazietis", "P Stoica", "D Bialas", "P Roud", "R Kurek"];
    
    let checkIndex = 0;
    
    // Create exactly 20 checks for each asset/vehicle
    for (const item of items) {
        let registrationNumber = item.registrationNumber || item.assetNumber;
        if (!registrationNumber) continue;

        for (let i = 0; i < 20; i++) {
            checkIndex++;
            checks.push({
                checkId: `CHK-SEED-2026-${checkIndex}`,
                assetNumber: registrationNumber,
                checkType: checkTypes[i % checkTypes.length],
                checkResult: "Roadworthy",
                createdBy: users[i % users.length],
                createdAt: new Date(Date.now() - Math.floor(Math.random() * 10000000000))
            });
        }
    }
    
    await AssetCheck.insertMany(checks);
    console.log(`Successfully seeded 20 checks for each of the ${items.length} assets.`);
    process.exit(0);
  })
  .catch(err => {
    console.log('ERROR:', err.message);
    if(err.errors) console.log(err.errors);
    process.exit(1);
  });
