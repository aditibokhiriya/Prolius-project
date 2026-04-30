/**
 * seedAssetWithProfiles.js
 * Updates existing assets with type, manufacturer, model, subCategory etc.
 * from AssetProfile records, and seeds fresh profiles if none exist.
 * Run: node seedAssetWithProfiles.js
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const Asset = require('./models/Asset');
const AssetProfile = require('./models/AssetProfile');
const User = require('./models/User');

const PROFILE_DATA = [
  {
    type: 'Trailers',
    category: 'Trailers',
    subCategory: 'Large trailer',
    manufacturer: 'Commercial',
    model: 'Flat Bed',
    fuelType: 'NA',
    engineType: 'NA',
    profileStatus: 'Active',
    pmiInterval: '6 weeks',
    adrTestInterval: '12 months',
    annualServiceInterval: '12 months',
    corrosionInspectionInterval: '6 months',
    ladenBrakeTestInterval: '6 weeks',
    majorWheelServiceInterval: '12 months',
    rubberIntegrityTestInterval: 'none',
    tankTestInterval: '36 months',
    frontViewImage: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400&h=200&fit=crop',
    backViewImage:  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=200&fit=crop',
    leftViewImage:  'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=400&h=200&fit=crop',
    rightViewImage: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&h=200&fit=crop',
  },
  {
    type: 'Vans',
    category: 'Vans',
    subCategory: 'Panel Van',
    manufacturer: 'Ford',
    model: 'Transit',
    fuelType: 'Diesel',
    engineType: '2.0 EcoBlue',
    profileStatus: 'Active',
    pmiInterval: '6 weeks',
    annualServiceInterval: '12 months',
    corrosionInspectionInterval: '12 months',
    ladenBrakeTestInterval: '6 weeks',
    majorWheelServiceInterval: '12 months',
    frontViewImage: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=400&h=200&fit=crop',
    backViewImage:  'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400&h=200&fit=crop',
    leftViewImage:  'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&h=200&fit=crop',
    rightViewImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=200&fit=crop',
  },
  {
    type: 'Forklifts',
    category: 'Forklifts',
    subCategory: 'Counterbalance',
    manufacturer: 'Toyota',
    model: '8FBE15',
    fuelType: 'Electric',
    engineType: 'Electric Motor',
    profileStatus: 'Active',
    pmiInterval: '6 weeks',
    annualServiceInterval: '12 months',
    corrosionInspectionInterval: '12 months',
    ladenBrakeTestInterval: '6 weeks',
    majorWheelServiceInterval: '12 months',
    frontViewImage: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&h=200&fit=crop',
    backViewImage:  'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=400&h=200&fit=crop',
    leftViewImage:  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=200&fit=crop',
    rightViewImage: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400&h=200&fit=crop',
  },
  {
    type: 'HGV',
    category: 'HGV',
    subCategory: 'Articulated',
    manufacturer: 'Volvo',
    model: 'FH Series',
    fuelType: 'Diesel',
    engineType: 'D13K',
    profileStatus: 'Active',
    pmiInterval: '6 weeks',
    adrTestInterval: '12 months',
    annualServiceInterval: '12 months',
    corrosionInspectionInterval: '6 months',
    ladenBrakeTestInterval: '6 weeks',
    majorWheelServiceInterval: '12 months',
    frontViewImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=200&fit=crop',
    backViewImage:  'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&h=200&fit=crop',
    leftViewImage:  'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400&h=200&fit=crop',
    rightViewImage: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=400&h=200&fit=crop',
  },
  {
    type: 'Tankers',
    category: 'Tankers',
    subCategory: 'Liquid Tanker',
    manufacturer: 'Commercial',
    model: 'Stainless Steel',
    fuelType: 'NA',
    engineType: 'NA',
    profileStatus: 'Active',
    pmiInterval: '6 weeks',
    adrTestInterval: '12 months',
    annualServiceInterval: '12 months',
    corrosionInspectionInterval: '6 months',
    ladenBrakeTestInterval: '6 weeks',
    tankTestInterval: '36 months',
    rubberIntegrityTestInterval: '12 months',
    frontViewImage: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400&h=200&fit=crop',
    backViewImage:  'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=400&h=200&fit=crop',
    leftViewImage:  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=200&fit=crop',
    rightViewImage: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&h=200&fit=crop',
  },
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');

  // 1. Upsert profiles (insert if not exists, update if exists)
  for (const pd of PROFILE_DATA) {
    await AssetProfile.findOneAndUpdate(
      { type: pd.type },
      { $set: pd },
      { upsert: true, new: true }
    );
    console.log(`✅ Profile upserted: ${pd.type}`);
  }

  // 2. Load all profiles into a map keyed by category
  const allProfiles = await AssetProfile.find().lean();
  const profileByCategory = {};
  const profileByType = {};
  allProfiles.forEach(p => {
    profileByCategory[p.category?.toLowerCase()] = p;
    profileByType[p.type?.toLowerCase()] = p;
  });

  // 3. Update every asset that has missing type/manufacturer/model
  const assets = await Asset.find().lean();
  let updated = 0;

  for (const asset of assets) {
    const cat = (asset.category || '').toLowerCase();
    const typ = (asset.type || '').toLowerCase();

    // Find matching profile
    const profile = profileByType[typ] || profileByCategory[cat] || null;
    if (!profile) continue;

    const update = {};
    if (!asset.type)         update.type         = profile.type;
    if (!asset.subCategory)  update.subCategory  = profile.subCategory;
    if (!asset.manufacturer) update.manufacturer = profile.manufacturer;
    if (!asset.model)        update.model        = profile.model;
    if (!asset.fuelType)     update.fuelType     = profile.fuelType;
    if (!asset.engineType)   update.engineType   = profile.engineType;
    if (!asset.assetProfileId) update.assetProfileId = profile._id;

    if (Object.keys(update).length > 0) {
      await Asset.findByIdAndUpdate(asset._id, { $set: update });
      updated++;
    }
  }

  console.log(`\n✅ Updated ${updated} assets with profile data`);
  console.log(`Total assets: ${assets.length}`);
  process.exit(0);
};

run().catch(err => { console.error(err); process.exit(1); });
