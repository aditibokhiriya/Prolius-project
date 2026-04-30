const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Asset = require('../models/Asset');
const Report = require('../models/Report');
const WorkshopUser = require('../models/WorkshopUser');
const VehicleCheck = require('../models/VehicleCheck');
const AssetCheck = require('../models/AssetCheck');
const Defect = require('../models/Defect');
const Incident = require('../models/Incident');

// @desc Get comprehensive dashboard statistics
// @route GET /api/dashboard
const getDashboardStats = async (req, res) => {
  try {
    // 1. Get Totals
    const [
      totalUsers,
      totalVehicles,
      totalAssets,
      totalReports,
      totalWorkshopUsers,
      totalAssetChecks,
      totalVehicleChecks
    ] = await Promise.all([
      User.countDocuments(),
      Vehicle.countDocuments(),
      Asset.countDocuments(),
      Report.countDocuments(),
      WorkshopUser.countDocuments(),
      AssetCheck.countDocuments(),
      VehicleCheck.countDocuments()
    ]);

    // 2. Get Vehicle Status Distribution
    const vehicleStatusData = await Vehicle.aggregate([
      { $group: { _id: { $toLower: '$status' }, count: { $sum: 1 } } }
    ]);

    const vehicleStatus = {
      active: 0,
      maintenance: 0,
      vor: 0
    };

    vehicleStatusData.forEach(item => {
      if (item._id === 'active') vehicleStatus.active = item.count;
      if (item._id === 'maintenance') vehicleStatus.maintenance = item.count;
      if (item._id === 'vor') vehicleStatus.vor = item.count;
    });

    // 3. Get Recent Activity (Combined feed of various audits/reports)
    const [recentReports, recentChecks, recentIncidents, recentAssetChecks] = await Promise.all([
      Report.find().select('name reportType status createdAt').sort({ createdAt: -1 }).limit(10),
      VehicleCheck.find().select('registration vehicleStatus result createdAt').sort({ createdAt: -1 }).limit(10),
      Incident.find().select('incidentType targetType status createdAt').sort({ createdAt: -1 }).limit(10),
      AssetCheck.find().select('assetNumber assetStatus resultSummary createdAt').sort({ createdAt: -1 }).limit(10)
    ]);

    // 4. Incident Stats
    const totalIncidents = await Incident.countDocuments();
    const incidentStatusData = await Incident.aggregate([
      { $group: { _id: { $toLower: '$status' }, count: { $sum: 1 } } }
    ]);
    
    const incidentStatus = {
      open: 0,
      inProgress: 0,
      resolved: 0,
      closed: 0
    };

    incidentStatusData.forEach(item => {
      const s = item._id;
      if (s === 'open') incidentStatus.open = item.count;
      if (s === 'in progress' || s === 'in-progress') incidentStatus.inProgress = item.count;
      if (s === 'resolved') incidentStatus.resolved = item.count;
      if (s === 'closed') incidentStatus.closed = item.count;
    });

    // 5. Generate Weekly Trend (Last 7 days of Checks)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Aggregate data for trends
    const [checksAgg, assetChecksAgg, incidentsAgg, maintenanceAgg] = await Promise.all([
      VehicleCheck.aggregate([
        { $match: { createdAt: { $gte: sevenDaysAgo } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } }
      ]),
      AssetCheck.aggregate([
        { $match: { createdAt: { $gte: sevenDaysAgo } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } }
      ]),
      Incident.aggregate([
        { $match: { createdAt: { $gte: sevenDaysAgo } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } }
      ]),
      Defect.aggregate([
        { $match: { status: { $in: ['resolved', 'Resolved', 'completed', 'Completed'] }, updatedAt: { $gte: sevenDaysAgo } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$updatedAt" } }, count: { $sum: 1 } } }
      ])
    ]);

    // Fill missing days with 0 and combine vehicle/asset checks
    const dayLabelsArr = [];
    const combinedChecksData = new Array(7).fill(0);
    const combinedIncidentsData = new Array(7).fill(0);
    const combinedMaintenanceData = new Array(7).fill(0);

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      dayLabelsArr.push(d.toLocaleDateString('en-US', { weekday: 'short' }));

      const vcMatch = checksAgg.find(item => item._id === dateStr);
      const acMatch = assetChecksAgg.find(item => item._id === dateStr);
      combinedChecksData[6 - i] = (vcMatch ? vcMatch.count : 0) + (acMatch ? acMatch.count : 0);

      const iMatch = incidentsAgg.find(item => item._id === dateStr);
      combinedIncidentsData[6 - i] = iMatch ? iMatch.count : 0;

      const mMatch = maintenanceAgg.find(item => item._id === dateStr);
      combinedMaintenanceData[6 - i] = mMatch ? mMatch.count : 0;
    }

    const activityAnalysis = { 
      days: dayLabelsArr, 
      checks: combinedChecksData, 
      incidents: combinedIncidentsData,
      maintenance: combinedMaintenanceData
    };

    // 6. Vehicles by Make (for Bar Chart)
    const vehiclesByMakeRaw = await Vehicle.aggregate([
      { $group: { _id: '$make', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 7 }
    ]);
    const vehiclesByMake = {
      labels: vehiclesByMakeRaw.map(v => v._id || 'Unknown'),
      data: vehiclesByMakeRaw.map(v => v.count)
    };

    // 7. Defects by Priority (for secondary Bar Chart series)
    const defectsByPriorityRaw = await Defect.aggregate([
      { $group: { _id: { $toUpper: '$priority' }, count: { $sum: 1 } } }
    ]);
    const priorityOrder = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
    const defectsBySeverity = {
      labels: priorityOrder,
      data: priorityOrder.map(s => {
        const found = defectsByPriorityRaw.find(d => d._id === s);
        return found ? found.count : 0;
      })
    };

    // 9. Workshop Stats (dynamic)
    const [pendingDefectsCount, completedChecksCount, urgentDefectsCount, scheduledChecksCount] = await Promise.all([
      Defect.countDocuments({ status: { $in: ['open', 'Reported', 'reported', 'acknowledged'] } }),
      VehicleCheck.countDocuments({ result: { $in: ['Pass', 'pass', 'PASS', 'Complete', 'complete'] } }),
      Defect.countDocuments({ priority: { $in: ['critical', 'high', 'CRITICAL', 'HIGH'] }, status: { $in: ['open', 'Reported', 'reported'] } }),
      VehicleCheck.countDocuments({ status: { $in: ['pending', 'Pending', 'scheduled', 'Scheduled'] } }),
    ]);

    const totalChecks = totalVehicleChecks + totalAssetChecks;
    const totalCompleted = completedChecksCount + (await AssetCheck.countDocuments({ checkResult: { $in: ['Roadworthy', 'roadworthy', 'Pass', 'pass'] } }));
    const efficiencyPct = totalChecks > 0 ? Math.round((totalCompleted / totalChecks) * 100) : 0;

    const workshopStats = {
      efficiency: efficiencyPct,
      pending: pendingDefectsCount,
      workshops: totalWorkshopUsers,
      completed: totalCompleted,
      scheduled: scheduledChecksCount,
      urgentRepairs: urgentDefectsCount,
    };

    res.json({
      totals: {
        users: totalUsers,
        vehicles: totalVehicles,
        assets: totalAssets,
        reports: totalReports,
        workshops: totalWorkshopUsers,
        incidents: totalIncidents
      },
      vehicleStatus,
      incidentStatus,
      vehiclesByMake,
      defectsBySeverity,
      activityAnalysis,
      workshopStats,
      recentActivity: [
        ...recentReports.map(r => ({ ...r._doc, type: 'Report', title: r.name })),
        ...recentChecks.map(c => ({ ...c._doc, type: 'Check', title: `Inspection: ${c.registration}`, status: c.result || c.vehicleStatus || 'Pending' })),
        ...recentIncidents.map(i => ({ ...i._doc, type: 'Incident', title: `${i.incidentType}: ${i.targetType}` })),
        ...recentAssetChecks.map(ac => ({ ...ac._doc, type: 'Asset Check', title: `Asset: ${ac.assetNumber}`, status: ac.resultSummary || ac.assetStatus || 'Pending' }))
      ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 10),
      checksTrend: combinedChecksData,
      regionsDist: await Vehicle.aggregate([
        { $group: { _id: '$region', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]).then(res => ({
        labels: res.map(r => r._id || 'Unknown'),
        data: res.map(r => r.count)
      })),
      divisionsDist: await Vehicle.aggregate([
        { $group: { _id: '$division', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]).then(res => ({
        labels: res.map(r => r._id || 'Unknown'),
        data: res.map(r => r.count)
      }))
    });
  } catch (error) {
    console.error('Dashboard Error:', error);
    res.status(500).json({ message: error.message });
  }
};




// @desc Get fleet dashboard statistics (Vehicle Statistics, Today's Checks, Upcoming Inspections)
// @route GET /api/dashboard/fleet
const getFleetDashboardStats = async (req, res) => {
  try {
    const { entityType = 'Vehicles', region = 'All regions', category = '', subCategory = '' } = req.query;

    const isAssets = entityType === 'Assets (trailers only)';

    // ── Build vehicle filter ──────────────────────────────────────────────
    const vehicleFilter = {};
    if (region && region !== 'All regions') vehicleFilter.region = region;
    if (category) vehicleFilter.category = category;
    if (subCategory) vehicleFilter.subCategory = subCategory;

    // ── Vehicle Statistics ────────────────────────────────────────────────
    const allVehicles = await Vehicle.find(vehicleFilter).lean();
    const totalVehicles = allVehicles.length;

    const roadworthy = allVehicles.filter(v => (v.status || '').toLowerCase() === 'active').length;
    const vor = allVehicles.filter(v => (v.status || '').toLowerCase() === 'vor').length;
    const maintenance = allVehicles.filter(v => (v.status || '').toLowerCase() === 'maintenance').length;
    const other = totalVehicles - roadworthy - vor;

    const roadworthyPct = totalVehicles > 0 ? Math.round((roadworthy / totalVehicles) * 100) : 0;
    const otherPct = totalVehicles > 0 ? Math.round((other / totalVehicles) * 100) : 0;
    const vorPct = totalVehicles > 0 ? Math.round((vor / totalVehicles) * 100) : 0;

    // ── Today's Vehicle Checks ────────────────────────────────────────────
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(); todayEnd.setHours(23, 59, 59, 999);

    const checksFilter = {};
    if (region && region !== 'All regions') checksFilter.region = region;

    const todayChecks = await VehicleCheck.find({
      createdAt: { $gte: todayStart, $lte: todayEnd }
    }).lean();

    // Get unique registrations checked today
    const checkedRegs = new Set(todayChecks.map(c => c.registration));
    const allRegs = new Set(allVehicles.map(v => v.registrationNumber));
    const checkedCount = [...checkedRegs].filter(r => allRegs.has(r)).length;
    const notCheckedCount = totalVehicles - checkedCount;

    const checkedPct = totalVehicles > 0 ? ((checkedCount / totalVehicles) * 100).toFixed(2) : '0.00';
    const notCheckedPct = totalVehicles > 0 ? ((notCheckedCount / totalVehicles) * 100).toFixed(2) : '0.00';

    // Check results breakdown
    const roadworthyChecks = todayChecks.filter(c => (c.vehicleStatus || '').toLowerCase().includes('roadworthy')).length;
    const safeChecks = todayChecks.filter(c => (c.vehicleStatus || '').toLowerCase().includes('safe') && !(c.vehicleStatus || '').toLowerCase().includes('unsafe')).length;
    const unsafeChecks = todayChecks.filter(c => (c.vehicleStatus || '').toLowerCase().includes('unsafe') || (c.vehicleStatus || '').toLowerCase().includes('vor')).length;
    const totalTodayChecks = todayChecks.length;

    const roadworthyCheckPct = totalTodayChecks > 0 ? ((roadworthyChecks / totalTodayChecks) * 100).toFixed(2) : '0.00';
    const safeCheckPct = totalTodayChecks > 0 ? ((safeChecks / totalTodayChecks) * 100).toFixed(2) : '0.00';
    const unsafeCheckPct = totalTodayChecks > 0 ? ((unsafeChecks / totalTodayChecks) * 100).toFixed(2) : '0.00';

    // ── Vehicles Off Road (VOR by Make) ───────────────────────────────────
    const vorVehicles = allVehicles.filter(v => (v.status || '').toLowerCase() === 'vor');
    const makeMap = {};
    allVehicles.forEach(v => {
      const make = v.make || 'Unknown';
      if (!makeMap[make]) makeMap[make] = { total: 0, vor: 0 };
      makeMap[make].total++;
    });
    vorVehicles.forEach(v => {
      const make = v.make || 'Unknown';
      if (!makeMap[make]) makeMap[make] = { total: 0, vor: 0 };
      makeMap[make].vor++;
    });
    const vorByMake = Object.entries(makeMap)
      .map(([make, counts]) => ({ make, total: counts.total, vor: counts.vor }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);

    // ── Upcoming Inspections ──────────────────────────────────────────────
    const now = new Date();
    const day7 = new Date(now); day7.setDate(day7.getDate() + 7);
    const day14 = new Date(now); day14.setDate(day14.getDate() + 14);
    const day30 = new Date(now); day30.setDate(day30.getDate() + 30);

    const inspectionFields = [
      { key: 'adrTest', label: 'ADR' },
      { key: 'annualService', label: 'Annual' },
      { key: 'compressorService', label: 'Compressor' },
      { key: 'invertorService', label: 'Invertor' },
      { key: 'ladenBrakeTest', label: 'Laden' },
      { key: 'nextLOLER', label: 'LOLER' },
      { key: 'pmi', label: 'PMI' },
      { key: 'ptoService', label: 'PTO' },
      { key: 'service', label: 'Service' },
      { key: 'tachoCalibration', label: 'Tachograph' },
      { key: 'tankTest', label: 'Tank' },
    ];

    const expiryFields = [
      { key: 'maintenanceExpiryDate', label: 'Maintenance' },
      { key: 'nextMOT', label: 'MOT' },
      { key: 'tax', label: 'Tax' },
    ];

    const countByPeriod = (vehicles, field) => {
      let passed = 0, next7 = 0, next8_14 = 0, next15_30 = 0;
      vehicles.forEach(v => {
        const d = v[field];
        if (!d) return;
        const date = new Date(d);
        if (date < now) passed++;
        else if (date <= day7) next7++;
        else if (date <= day14) next8_14++;
        else if (date <= day30) next15_30++;
      });
      return { passed, next7, next8_14, next15_30 };
    };

    const upcomingInspections = inspectionFields.map(f => ({
      label: f.label,
      ...countByPeriod(allVehicles, f.key)
    }));

    const upcomingExpiries = expiryFields.map(f => ({
      label: f.label,
      ...countByPeriod(allVehicles, f.key)
    }));

    // ── Regions & Categories for filters ─────────────────────────────────
    const allVehiclesForFilters = await Vehicle.find({}).lean();
    const regions = ['All regions', ...new Set(allVehiclesForFilters.map(v => v.region).filter(Boolean))].sort();
    const categories = [...new Set(allVehiclesForFilters.map(v => v.category).filter(Boolean))].sort();
    const subCategories = [...new Set(allVehiclesForFilters.map(v => v.subCategory).filter(Boolean))].sort();

    res.json({
      vehicleStats: {
        total: totalVehicles,
        roadworthy,
        roadworthyPct,
        other,
        otherPct,
        vor,
        vorPct,
        maintenance,
        pieData: [
          { name: 'Roadworthy', value: roadworthy, color: '#22c55e' },
          { name: 'Other', value: other, color: '#f59e0b' },
          { name: 'VOR', value: vor, color: '#ef4444' },
        ]
      },
      todayChecks: {
        checkedPct,
        notCheckedPct,
        roadworthyPct: roadworthyCheckPct,
        safePct: safeCheckPct,
        unsafePct: unsafeCheckPct,
        pieData: [
          { name: 'Roadworthy', value: roadworthyChecks, color: '#22c55e' },
          { name: 'Safe', value: safeChecks, color: '#f59e0b' },
          { name: 'Unsafe', value: unsafeChecks, color: '#ef4444' },
        ]
      },
      vorByMake,
      upcomingInspections,
      upcomingExpiries,
      filters: { regions, categories, subCategories }
    });
  } catch (error) {
    console.error('Fleet Dashboard Error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getFleetDashboardStats
};