/**
 * Links existing assets to asset profiles using assetProfileId.
 * Asset counts from the image:
 * Amines Tank=1, Curtain Sider=2, HAULIER 12 WEEKS=2, HYPO Tank=17,
 * Iso Tank-RL=2, Iso Tank-ST=7, Low Loader=1, Powder Tank=3,
 * Rubber Lined Tank=27, Skelly=15, ST45=0, Stainless Steel Tank=55,
 * Tipper=3, Trailer=1, Trailer-12 Weeks=1
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const Asset = require('./models/Asset');
const AssetProfile = require('./models/AssetProfile');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB Connected...');
};

// Image counts per profile type
const PROFILE_COUNTS = {
  'Amines Tank':        1,
  'Curtain Sider':      2,
  'HAULIER 12 WEEKS':   2,
  'HYPO Tank':          17,
  'Iso Tank - RL':      2,
  'Iso Tank - ST':      7,
  'Low Loader':         1,
  'Powder Tank':        3,
  'Rubber Lined Tank':  27,
  'Skelly':             15,
  'ST45':               0,
  'Stainless Steel Tank': 55,
  'Tipper':             3,
  'Trailer':            1,
  'Trailer - 12 Weeks': 1,
};

const run = async () => {
  await connectDB();

  // Clear all existing assetProfileId links
  await Asset.updateMany({}, { $unset: { assetProfileId: '' } });
  console.log('Cleared existing profile links');

  // Delete all existing assets and recreate with proper counts
  await Asset.deleteMany({});
  console.log('Cleared old assets');

  const profiles = await AssetProfile.find().lean();
  const profileMap = {};
  profiles.forEach(p => { profileMap[p.type] = p._id; });

  let serialCounter = 1000;
  let assetNumber = 1;
  const assetsToInsert = [];

  for (const [profileType, count] of Object.entries(PROFILE_COUNTS)) {
    const profileId = profileMap[profileType];
    if (!profileId) { console.warn(`Profile not found: ${profileType}`); continue; }

    for (let i = 0; i < count; i++) {
      serialCounter++;
      assetsToInsert.push({
        name: `${profileType} - ${String(assetNumber).padStart(3, '0')}`,
        category: 'Trailers',
        subCategory: 'Large trailer',
        serialNumber: `SN-${serialCounter}`,
        assetNumber: `AST-${String(assetNumber).padStart(4, '0')}`,
        assetProfileId: profileId,
        status: 'Roadworthy',
        availability: 'In use',
        region: 'North',
        division: 'Main',
      });
      assetNumber++;
    }
  }

  if (assetsToInsert.length > 0) {
    await Asset.insertMany(assetsToInsert);
    console.log(`✅ Inserted ${assetsToInsert.length} assets linked to profiles`);
  }

  // Verify counts
  console.log('\n--- Verification ---');
  for (const profile of profiles) {
    const count = await Asset.countDocuments({ assetProfileId: profile._id });
    console.log(`  ${profile.type}: ${count} assets`);
  }

  process.exit(0);
};

run().catch(e => { console.error(e); process.exit(1); });
