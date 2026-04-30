const express = require('express');
const router = express.Router();
const Asset = require('../models/Asset');
const AssetProfile = require('../models/AssetProfile');
const AssetCheck = require('../models/AssetCheck');
const AssetDefect = require('../models/AssetDefect');
const { protect } = require('../middleware/authMiddleware');

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc  Find asset by exact asset number → returns { _id, assetNumber }
// @route GET /api/asset-search/by-number/:num
// @access Private
router.get('/by-number/:num', protect, async (req, res) => {
  try {
    const asset = await Asset.findOne({
      assetNumber: { $regex: `^${esc(req.params.num.trim()).replace(/\s+/g, '\\s*')}$`, $options: 'i' },
    }).select('_id assetNumber status region type category').lean();
    if (!asset) return res.status(404).json({ message: 'Asset not found' });
    res.json(asset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @desc  Get distinct filter options
// @route GET /api/asset-search/filters
router.get('/filters', protect, async (req, res) => {
  try {
    const [assetNumbers, statuses, availabilities, regions, types, categories, subCategories, ownerships] =
      await Promise.all([
        Asset.distinct('assetNumber').then(r => r.filter(Boolean).sort()),
        Asset.distinct('status').then(r => r.filter(Boolean).sort()),
        Asset.distinct('availability').then(r => r.filter(Boolean).sort()),
        Asset.distinct('region').then(r => r.filter(Boolean).sort()),
        AssetProfile.distinct('type').then(r => r.filter(Boolean).sort()),
        Asset.distinct('category').then(r => r.filter(Boolean).sort()),
        Asset.distinct('subCategory').then(r => r.filter(Boolean).sort()),
        Asset.distinct('ownership').then(r => r.filter(Boolean).sort()),
      ]);
    res.json({ assetNumbers, statuses, availabilities, regions, types, categories, subCategories, ownerships });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @desc  Search assets with filters
// @route GET /api/asset-search
router.get('/', protect, async (req, res) => {
  try {
    const { assetNumber, status, availability, region, type, category, subCategory } = req.query;

    const query = {};
    if (assetNumber)  query.assetNumber  = { $regex: esc(assetNumber.trim()),  $options: 'i' };
    if (status)       query.status       = { $regex: '^' + esc(status.trim()), $options: 'i' };
    if (availability) query.availability = availability.trim();
    if (region)       query.region       = { $regex: '^' + esc(region.trim()), $options: 'i' };

    let assets = await Asset.find(query).sort({ assetNumber: 1 }).lean();

    // Enrich with profile data
    const allProfiles = await AssetProfile.find().lean();
    const profileMap = {};
    const profileByTypeName = {};
    
    allProfiles.forEach(p => { 
      profileMap[String(p._id)] = p; 
      if (p.type) profileByTypeName[p.type.toLowerCase()] = p;
    });

    const today = new Date(); today.setHours(0, 0, 0, 0);

    // Derive subCategory from category when not set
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

    let enriched = assets.map(asset => {
      // 1. Try matching by ID, 2. Try matching by Type string
      const profile = profileMap[String(asset.assetProfileId)] || 
                     profileByTypeName[(asset.type || '').toLowerCase()] || 
                     profileByTypeName[(asset.category || '').toLowerCase()] || 
                     {};

      // If asset.type looks like a number (e.g. "320", "A02"), it's likely wrong. 
      // Use profile.type or category name instead.
      const isNumberLike = (s) => /^[A-Z]?\d+/.test(String(s).trim());
      
      let resolvedType = profile.type;
      if (!resolvedType || isNumberLike(resolvedType)) {
        resolvedType = asset.category || asset.type || '';
      }
      
      // Capitalize for display if it's just a category
      if (resolvedType && resolvedType.length < 15 && !profile.type) {
        resolvedType = resolvedType.charAt(0).toUpperCase() + resolvedType.slice(1);
      }

      const resolvedCategory = asset.category || profile.category || '';
      const resolvedSubCategory =
        asset.subCategory ||
        profile.subCategory ||
        SUB_CATEGORY_MAP[resolvedType] ||
        SUB_CATEGORY_MAP[resolvedCategory] ||
        (resolvedCategory ? resolvedCategory : '');

      return {
        ...asset,
        type:        resolvedType,
        category:    resolvedCategory,
        subCategory: resolvedSubCategory,
        manufacturer: asset.manufacturer || profile.manufacturer || '',
        model:        asset.model        || profile.model        || '',
        fuelType:     asset.fuelType     || profile.fuelType     || '',
        engineType:   asset.engineType   || profile.engineType   || '',
        ownership:    asset.ownership    || 'Owned',
        checkedToday: asset.checkedToday || 'No',
        assetProfileId: profile._id || asset.assetProfileId || null,
      };
    });

    if (type) {
      const r = new RegExp('^' + esc(type.trim()), 'i');
      enriched = enriched.filter(a => r.test(a.type));
    }
    if (category) {
      const r = new RegExp('^' + esc(category.trim()), 'i');
      enriched = enriched.filter(a => r.test(a.category));
    }
    if (subCategory) {
      const r = new RegExp('^' + esc(subCategory.trim()), 'i');
      enriched = enriched.filter(a => r.test(a.subCategory));
    }

    res.json(enriched);
  } catch (err) {
    console.error('GET /api/asset-search error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

// @desc  Get single asset detail
// @route GET /api/asset-search/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id).lean();
    if (!asset) return res.status(404).json({ message: 'Asset not found' });

    const profile = asset.assetProfileId
      ? await AssetProfile.findById(asset.assetProfileId).lean()
      : null;

    const [defectCount, checkCount, recentDefects, recentChecks] = await Promise.all([
      AssetDefect.countDocuments({ asset: asset._id }),
      AssetCheck.countDocuments({ asset: asset._id }),
      AssetDefect.find({ asset: asset._id }).sort({ createdAt: -1 }).limit(10).lean(),
      AssetCheck.find({ asset: asset._id }).sort({ checkDate: -1 }).limit(10).lean(),
    ]);

    res.json({
      ...asset,
      type: profile?.type || '',
      category: asset.category || profile?.category || '',
      subCategory: asset.subCategory || profile?.subCategory || '',
      ownership: asset.ownership || 'Owned',
      checkedToday: asset.checkedToday || 'No',
      defectCount,
      checkCount,
      recentDefects,
      recentChecks,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
