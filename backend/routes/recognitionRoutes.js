const express = require('express');
const router = express.Router();
const Metric = require('../models/Metric');
const ReportedIssue = require('../models/ReportedIssue');
const Asset = require('../models/Asset');
const Vehicle = require('../models/Vehicle');
const AssetMaintenance = require('../models/AssetMaintenance');
const AssetAssignment = require('../models/AssetAssignment');
const AssetDocument = require('../models/AssetDocument');
const AssetStatusHistory = require('../models/AssetStatusHistory');
const AssetNominatedUser = require('../models/AssetNominatedUser');

// @desc    Get ER Dashboard data (Heatmap)
// @route   GET /api/recognition/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const { year = 2026 } = req.query;
    const metrics = await Metric.find({ year: parseInt(year) }).sort({ period: 1 });
    res.json(metrics);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @desc    Get Reported Issues with filters (merged with dynamic asset issues)
// @route   GET /api/recognition/issues
router.get('/issues', async (req, res) => {
  try {
    const { period, code, fleetType, year = 2026 } = req.query;
    let query = { year: parseInt(year) };
    
    if (period) query.period = parseInt(period);
    if (code) query.code = code;
    if (fleetType && fleetType !== 'All') query.fleetType = fleetType;

    const issues = await ReportedIssue.find(query).sort({ plannedDate: -1 });

    // Track asset numbers that already have a manual issue record
    const existingAssetNums = new Set(issues.map(i => i.registrationNumber));

    // Auto-generate dynamic issues from Asset Search for M3 (PMI), M4 (Defects), M5 (MOT)
    const shouldIncludeAssets = !fleetType || fleetType === 'All' || fleetType === 'Asset';
    let dynamicIssues = [];

    if (shouldIncludeAssets) {
      const AssetDefect = require('../models/AssetDefect');
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const yearNum = parseInt(year);
      const periodNum = period ? parseInt(period) : null;

      // Derive period from a date
      const getPeriod = (date) => {
        if (!date) return 1;
        const d = new Date(date);
        return Math.min(Math.ceil((d.getMonth() + 1) / 1), 13);
      };

      const assets = await Asset.find({ assetNumber: { $exists: true, $ne: '' } }).lean();

      for (const asset of assets) {
        if (!asset.assetNumber) continue;
        const assetNum = asset.assetNumber;

        // M5 - MOT Expired
        if (!code || code === 'M5') {
          const motDate = asset.mot ? new Date(asset.mot) : null;
          if (motDate && motDate < today) {
            const p = getPeriod(motDate);
            if (!periodNum || periodNum === p) {
              const key = `${assetNum}_M5`;
              if (!existingAssetNums.has(assetNum)) {
                dynamicIssues.push({
                  _id: `dyn_${asset._id}_M5`,
                  code: 'M5', description: 'MOT Expired', event: 'MOT',
                  plannedDate: motDate, eventDate: null,
                  document: false, signOff: false, pmiStatus: 'Incomplete',
                  fleetType: 'Asset', registrationNumber: assetNum,
                  period: p, year: yearNum,
                  details: `MOT expired on ${motDate.toLocaleDateString('en-GB')}`
                });
              }
            }
          }
        }

        // M3 - PMI Overdue (next service / pmi date)
        if (!code || code === 'M3') {
          const pmiDate = asset.pmi ? new Date(asset.pmi) : null;
          if (pmiDate && pmiDate < today) {
            const p = getPeriod(pmiDate);
            if (!periodNum || periodNum === p) {
              if (!existingAssetNums.has(assetNum)) {
                dynamicIssues.push({
                  _id: `dyn_${asset._id}_M3`,
                  code: 'M3', description: 'PMI Overdue', event: 'PMI',
                  plannedDate: pmiDate, eventDate: null,
                  document: false, signOff: false, pmiStatus: 'Incomplete',
                  fleetType: 'Asset', registrationNumber: assetNum,
                  period: p, year: yearNum,
                  details: 'Next PMI date has passed'
                });
              }
            }
          }
        }

        // M4 - Open Defects
        if (!code || code === 'M4') {
          const openDefectCount = await AssetDefect.countDocuments({
            asset: asset._id,
            status: { $not: /^closed$/i }
          });
          if (openDefectCount > 0) {
            const p = periodNum || getPeriod(today);
            if (!existingAssetNums.has(assetNum)) {
              dynamicIssues.push({
                _id: `dyn_${asset._id}_M4`,
                code: 'M4', description: 'Open Defects', event: 'Defect',
                plannedDate: today, eventDate: null,
                document: false, signOff: false, pmiStatus: 'Incomplete',
                fleetType: 'Asset', registrationNumber: assetNum,
                period: p, year: yearNum,
                details: `${openDefectCount} open defect(s) recorded`
              });
            }
          }
        }
      }
    }

    res.json([...issues, ...dynamicIssues]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// @desc    Get single issue details with full asset/vehicle info
// @route   GET /api/recognition/details/:id  (also aliased as /issues/:id)
const getIssueDetails = async (req, res) => {
  try {
    const issue = await ReportedIssue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    let fullAssetData = null;
    if (issue.fleetType === 'Asset') {
      fullAssetData = await Asset.findOne({ assetNumber: issue.registrationNumber });
    } else {
      fullAssetData = await Vehicle.findOne({ registrationNumber: issue.registrationNumber });
    }

    const assetId = fullAssetData?._id;
    let tabData = {};

    if (assetId) {
      const [maintenance, assignments, documents, statusHistory, nominatedUsers] = await Promise.all([
        AssetMaintenance.find({ assetId }).sort({ createdAt: -1 }).catch(() => []),
        AssetAssignment.find({ assetId }).sort({ fromDate: -1 }).catch(() => []),
        AssetDocument.find({ assetId }).sort({ createdAt: -1 }).catch(() => []),
        AssetStatusHistory.find({ assetId }).sort({ fromDate: -1 }).catch(() => []),
        AssetNominatedUser.find({ assetId }).sort({ fromDate: -1 }).catch(() => []),
      ]);
      tabData = { maintenance, assignments, documents, statusHistory, nominatedUsers };
    }

    res.json({
      issue: issue.toObject(),
      asset: fullAssetData ? fullAssetData.toObject() : null,
      assetType: issue.fleetType,
      ...tabData
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

router.get('/details/:id', getIssueDetails);
router.get('/issues/:id', getIssueDetails);

// @desc    Update issue status / fields
// @route   PATCH /api/recognition/issues/:id
router.patch('/issues/:id', async (req, res) => {
  try {
    const { pmiStatus, signOff, document, eventDate, details } = req.body;
    const update = {};
    if (pmiStatus !== undefined) update.pmiStatus = pmiStatus;
    if (signOff !== undefined) update.signOff = signOff;
    if (document !== undefined) update.document = document;
    if (eventDate !== undefined) update.eventDate = eventDate;
    if (details !== undefined) update.details = details;

    const issue = await ReportedIssue.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    res.json(issue);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @desc    Full update of a reported issue (all fields)
// @route   PUT /api/recognition/issues/:id
router.put('/issues/:id', async (req, res) => {
  try {
    const {
      code, description, event, plannedDate, eventDate,
      document, signOff, pmiStatus, fleetType, registrationNumber,
      details, period, year
    } = req.body;

    // Validate required fields
    if (!code || !description || !event || !plannedDate || !fleetType || !registrationNumber || !period || !year) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const update = {
      code, description, event, plannedDate, eventDate: eventDate || null,
      document: !!document, signOff: !!signOff, pmiStatus,
      fleetType, registrationNumber, details, period: parseInt(period), year: parseInt(year)
    };

    const issue = await ReportedIssue.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    res.json(issue);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
});

// @desc    Add comment to issue
// @route   POST /api/recognition/details/:id/comments
router.post('/details/:id/comments', async (req, res) => {
  try {
    const issue = await ReportedIssue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    
    if (!issue.comments) issue.comments = [];
    issue.comments.push({
      text: req.body.text,
      author: req.body.author || 'Current User',
      fileName: req.body.fileName,
      fileUrl: req.body.fileUrl
    });
    
    await issue.save();
    res.json(issue.comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @desc    Delete comment from issue
// @route   DELETE /api/recognition/details/:id/comments/:commentId
router.delete('/details/:id/comments/:commentId', async (req, res) => {
  try {
    const issue = await ReportedIssue.findByIdAndUpdate(
      req.params.id,
      { $pull: { comments: { _id: req.params.commentId } } },
      { new: true }
    );
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    res.json(issue.comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @desc    Seed Recognition Data (Development only)
// @route   POST /api/recognition/seed
router.post('/seed', async (req, res) => {
    // This will be handled by a separate script, but adding a placeholder if needed
    res.status(501).json({ message: 'Use the seedRecognition.js script instead' });
});

// @desc    Get dashboard summary stats (dynamic)
// @route   GET /api/recognition/stats
router.get('/stats', async (req, res) => {
  try {
    const { year = 2026 } = req.query;
    const allIssues = await ReportedIssue.find({ year: parseInt(year) });
    const allMetrics = await Metric.find({ year: parseInt(year), score: { $gt: 0 } });

    const lockedPeriods = [...new Set(allMetrics.filter(m => m.status === 'Locked').map(m => m.period))].length;
    const criticalAlerts = allIssues.filter(i => i.pmiStatus === 'Incomplete').length;
    const pendingActions = allIssues.filter(i => i.pmiStatus === 'Actioned').length;

    res.json({ lockedPeriods, criticalAlerts, pendingActions, totalIssues: allIssues.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
