const AssetProfile = require('../models/AssetProfile');
const Asset = require('../models/Asset');

// @desc    Get all asset profiles with asset counts
// @route   GET /api/asset-profiles
const getAssetProfiles = async (req, res) => {
  try {
    const query = {};
    if (req.query.type) query.type = { $regex: `^${req.query.type.trim()}$`, $options: 'i' };

    const profiles = await AssetProfile.find(query).lean();

    const ESC = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const SUB_CATEGORY_MAP = {
      'Trailers':   'Standard Trailer',
      'Vans':       'Panel Van',
      'HGV':        'Articulated',
      'LGV':        'Box Van',
      'Forklifts':  'Counterbalance',
      'Tankers':    'Liquid Tanker',
      'Cars':       'Saloon',
      'Minibuses':  'Standard',
      'Motorcycles':'Standard',
      'Plant':      'Standard Plant',
    };

    const results = await Promise.all(
      profiles.map(async (profile) => {
        const assets = await Asset.find({ assetProfileId: profile._id }).lean();
        let count = 0;
        assets.forEach(asset => {
          const resolvedType = asset.type || profile.type || '';
          const resolvedCategory = asset.category || profile.category || '';
          const resolvedSubCategory =
            asset.subCategory ||
            profile.subCategory ||
            SUB_CATEGORY_MAP[resolvedType] ||
            SUB_CATEGORY_MAP[resolvedCategory] ||
            (resolvedCategory ? resolvedCategory : '');

          let matches = true;
          if (profile.type && !new RegExp('^' + ESC(profile.type.trim()), 'i').test(resolvedType)) matches = false;
          if (profile.category && !new RegExp('^' + ESC(profile.category.trim()), 'i').test(resolvedCategory)) matches = false;
          if (profile.subCategory && !new RegExp('^' + ESC(profile.subCategory.trim()), 'i').test(resolvedSubCategory)) matches = false;
          
          if (matches) count++;
        });
        
        return { ...profile, assetCount: count };
      })
    );

    res.json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single asset profile by ID
// @route   GET /api/asset-profiles/:id
const getAssetProfileById = async (req, res) => {
  try {
    const profile = await AssetProfile.findById(req.params.id).lean();
    if (!profile) return res.status(404).json({ message: 'Asset Profile not found' });

    const assetCount = await Asset.countDocuments({ assetProfileId: profile._id });
    res.json({ ...profile, assetCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create an asset profile
// @route   POST /api/asset-profiles
const createAssetProfile = async (req, res) => {
  try {
    const profile = new AssetProfile(req.body);
    const created = await profile.save();
    res.status(201).json(created);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update an asset profile
// @route   PUT /api/asset-profiles/:id
const updateAssetProfile = async (req, res) => {
  try {
    const profile = await AssetProfile.findById(req.params.id);
    if (!profile) return res.status(404).json({ message: 'Asset Profile not found' });
    Object.assign(profile, req.body);
    const updated = await profile.save();
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete an asset profile
// @route   DELETE /api/asset-profiles/:id
const deleteAssetProfile = async (req, res) => {
  try {
    const profile = await AssetProfile.findById(req.params.id);
    if (!profile) return res.status(404).json({ message: 'Asset Profile not found' });
    await profile.deleteOne();
    res.json({ message: 'Asset Profile removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAssetProfiles,
  getAssetProfileById,
  createAssetProfile,
  updateAssetProfile,
  deleteAssetProfile,
};
