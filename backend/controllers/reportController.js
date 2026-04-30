const Vehicle = require('../models/Vehicle');
const Defect = require('../models/Defect');
const VehicleCheck = require('../models/VehicleCheck');
const Report = require('../models/Report');
const Asset = require('../models/Asset');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

// ── GET /api/reports/stats ────────────────────────────────────────────────────
const getStats = async (req, res) => {
  try {
    const { region, type, status, search } = req.query;
    let query = {};
    if (region) query.region = region;
    if (type) query.type = type;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { registrationNumber: { $regex: search, $options: 'i' } },
        { make: { $regex: search, $options: 'i' } },
        { model: { $regex: search, $options: 'i' } },
      ];
    }

    const [totalVehicles, vorVehicles, maintenanceVehicles, activeVehicles,
           totalDefects, openDefects, closedDefects] = await Promise.all([
      Vehicle.countDocuments(query),
      Vehicle.countDocuments({ ...query, status: 'vor' }),
      Vehicle.countDocuments({ ...query, status: 'maintenance' }),
      Vehicle.countDocuments({ ...query, status: 'active' }),
      Defect.countDocuments(),
      Defect.countDocuments({ status: 'open' }),
      Defect.countDocuments({ status: 'closed' }),
    ]);

    const matchedVehicleIds = await Vehicle.find(query).distinct('_id');
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const checksTrendData = await VehicleCheck.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo }, vehicle: { $in: matchedVehicleIds } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    const trend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const match = checksTrendData.find(item => item._id === dateStr);
      trend.push(match ? match.count : 0);
    }

    res.json({
      vehicles: { total: totalVehicles, vor: vorVehicles, maintenance: maintenanceVehicles, active: activeVehicles },
      defects: { total: totalDefects, open: openDefects, closed: closedDefects },
      checksTrend: trend,
      statusSplit: [activeVehicles, maintenanceVehicles, vorVehicles],
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── GET /api/reports ──────────────────────────────────────────────────────────
const getReports = async (req, res) => {
  try {
    const { search, type, status, category, startDate, endDate } = req.query;
    const query = {};

    if (search) query.name = { $regex: search, $options: 'i' };
    if (type && type !== 'All') query.reportType = type;
    if (category && category !== 'All') query.category = category;
    if (status && status !== 'All') query.status = status;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    const reports = await Report.find(query).sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── GET /api/reports/:id ──────────────────────────────────────────────────────
const getReportById = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });
    res.json(report);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── POST /api/reports ─────────────────────────────────────────────────────────
const createReport = async (req, res) => {
  try {
    const { name, description, reportType, category, status, dataSet } = req.body;
    if (!name) return res.status(400).json({ message: 'Report name is required' });

    const report = await Report.create({
      name,
      description: description || '',
      reportType: reportType || 'Standard',
      category: category || 'Fleet',
      status: status || 'Draft',
      dataSet: dataSet || {},
    });
    res.status(201).json(report);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ── PUT /api/reports/:id ──────────────────────────────────────────────────────
const updateReport = async (req, res) => {
  try {
    const { name, description, reportType, category, status, dataSet } = req.body;

    // Build update object explicitly — never blindly spread req.body
    const updateFields = {};
    if (name !== undefined) updateFields.name = name;
    if (description !== undefined) updateFields.description = description;
    if (reportType !== undefined) updateFields.reportType = reportType;
    if (category !== undefined) updateFields.category = category;
    if (status !== undefined) updateFields.status = status;

    // Handle nested dataSet with dot notation to avoid overwriting other fields
    if (dataSet) {
      if (dataSet.includesAsset !== undefined) updateFields['dataSet.includesAsset'] = dataSet.includesAsset;
      if (dataSet.includesVehicle !== undefined) updateFields['dataSet.includesVehicle'] = dataSet.includesVehicle;
      if (dataSet.dateRange !== undefined) updateFields['dataSet.dateRange'] = dataSet.dateRange;
      if (dataSet.allRegions !== undefined) updateFields['dataSet.allRegions'] = dataSet.allRegions;
      if (dataSet.regions !== undefined) updateFields['dataSet.regions'] = dataSet.regions;
    }

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );
    if (!report) return res.status(404).json({ message: 'Report not found' });
    res.json(report);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ── DELETE /api/reports/:id ───────────────────────────────────────────────────
const deleteReport = async (req, res) => {
  try {
    const report = await Report.findByIdAndDelete(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });
    res.json({ message: 'Report deleted successfully', id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── GET /api/reports/:id/details (Icon 1) ────────────────────────────────────
const getReportDetails = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });
    res.json({
      _id: report._id,
      name: report.name,
      description: report.description,
      reportType: report.reportType,
      category: report.category,
      status: report.status,
      lastGenerated: report.lastGenerated,
      createdAt: report.createdAt,
      dataSet: report.dataSet || { includesAsset: true, includesVehicle: true, allRegions: true, regions: [], dateRange: '' },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── GET /api/reports/:id/download-config (Icon 2) ────────────────────────────
const getReportDownloadConfig = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    // Dynamic fields based on report name/category
    const name = (report.name || '').toLowerCase();
    let dataFields = [];

    if (name.includes('asset check')) {
      dataFields = [
        { field: 'Asset Number', source: 'Asset' },
        { field: 'Asset Type', source: 'Asset' },
        { field: 'Asset Category', source: 'Asset' },
        { field: 'Check Type', source: 'Asset' },
        { field: 'Check Result', source: 'Asset' },
        { field: 'Check Duration', source: 'Asset' },
        { field: 'Check Created By', source: 'Asset' },
        { field: 'Check Created Date', source: 'Asset' },
        { field: 'Email', source: 'User' },
        { field: 'First Name', source: 'User' },
        { field: 'Last Name', source: 'User' },
        { field: 'Engineer ID', source: 'User' },
        { field: 'Mobile', source: 'User' },
        { field: 'Company', source: 'User' },
        { field: 'User Division', source: 'User' },
      ];
    } else if (name.includes('asset defect')) {
      dataFields = [
        { field: 'Asset Number', source: 'Asset' },
        { field: 'Asset Type', source: 'Asset' },
        { field: 'Asset Category', source: 'Asset' },
        { field: 'Asset Defect ID', source: 'Asset' },
        { field: 'Asset Defect Created Date', source: 'Asset' },
        { field: 'Asset Defect Category', source: 'Asset' },
        { field: 'Asset Defect Name', source: 'Asset' },
        { field: 'Email', source: 'User' },
        { field: 'First Name', source: 'User' },
        { field: 'Last Name', source: 'User' },
        { field: 'Engineer ID', source: 'User' },
        { field: 'Mobile', source: 'User' },
        { field: 'Company', source: 'User' },
        { field: 'User Division', source: 'User' },
      ];
    } else if (name.includes('asset details') || name.includes('asset vor') || name.includes('asset maintenance')) {
      dataFields = [
        { field: 'Asset Number', source: 'Asset' },
        { field: 'Asset Type', source: 'Asset' },
        { field: 'Asset Category', source: 'Asset' },
        { field: 'Asset Status', source: 'Asset' },
        { field: 'Asset Region', source: 'Asset' },
        { field: 'Asset Availability', source: 'Asset' },
        { field: 'Asset Manufacturer', source: 'Asset' },
        { field: 'Asset Model', source: 'Asset' },
        { field: 'Email', source: 'User' },
        { field: 'First Name', source: 'User' },
        { field: 'Last Name', source: 'User' },
        { field: 'Engineer ID', source: 'User' },
        { field: 'Mobile', source: 'User' },
        { field: 'Company', source: 'User' },
        { field: 'User Division', source: 'User' },
      ];
    } else if (name.includes('vehicle check')) {
      dataFields = [
        { field: 'Registration', source: 'Vehicle' },
        { field: 'Vehicle Type', source: 'Vehicle' },
        { field: 'Vehicle Category', source: 'Vehicle' },
        { field: 'Check Type', source: 'Vehicle' },
        { field: 'Check Result', source: 'Vehicle' },
        { field: 'Check Duration', source: 'Vehicle' },
        { field: 'Check Created By', source: 'Vehicle' },
        { field: 'Check Created Date', source: 'Vehicle' },
        { field: 'Email', source: 'User' },
        { field: 'First Name', source: 'User' },
        { field: 'Last Name', source: 'User' },
        { field: 'Engineer ID', source: 'User' },
        { field: 'Mobile', source: 'User' },
        { field: 'Company', source: 'User' },
        { field: 'User Division', source: 'User' },
      ];
    } else if (name.includes('vehicle defect')) {
      dataFields = [
        { field: 'Registration', source: 'Vehicle' },
        { field: 'Vehicle Type', source: 'Vehicle' },
        { field: 'Vehicle Category', source: 'Vehicle' },
        { field: 'Vehicle Defect ID', source: 'Vehicle' },
        { field: 'Vehicle Defect Created Date', source: 'Vehicle' },
        { field: 'Vehicle Defect Category', source: 'Vehicle' },
        { field: 'Vehicle Defect Name', source: 'Vehicle' },
        { field: 'Email', source: 'User' },
        { field: 'First Name', source: 'User' },
        { field: 'Last Name', source: 'User' },
        { field: 'Engineer ID', source: 'User' },
        { field: 'Mobile', source: 'User' },
        { field: 'Company', source: 'User' },
        { field: 'User Division', source: 'User' },
      ];
    } else if (name.includes('driver') || name.includes('last login')) {
      dataFields = [
        { field: 'Email', source: 'User' },
        { field: 'First Name', source: 'User' },
        { field: 'Last Name', source: 'User' },
        { field: 'Engineer ID', source: 'User' },
        { field: 'Mobile', source: 'User' },
        { field: 'Company', source: 'User' },
        { field: 'User Division', source: 'User' },
        { field: 'Last Login Date', source: 'User' },
        { field: 'Registration', source: 'Vehicle' },
        { field: 'Vehicle Type', source: 'Vehicle' },
        { field: 'Vehicle Region', source: 'Vehicle' },
      ];
    } else if (name.includes('fleet') || name.includes('vehicle details') || name.includes('vehicle maintenance')) {
      dataFields = [
        { field: 'Registration', source: 'Vehicle' },
        { field: 'Vehicle Type', source: 'Vehicle' },
        { field: 'Vehicle Category', source: 'Vehicle' },
        { field: 'Vehicle Status', source: 'Vehicle' },
        { field: 'Vehicle Region', source: 'Vehicle' },
        { field: 'Vehicle Division', source: 'Vehicle' },
        { field: 'Vehicle Manufacturer', source: 'Vehicle' },
        { field: 'Vehicle Model', source: 'Vehicle' },
        { field: 'Email', source: 'User' },
        { field: 'First Name', source: 'User' },
        { field: 'Last Name', source: 'User' },
        { field: 'Engineer ID', source: 'User' },
        { field: 'Mobile', source: 'User' },
        { field: 'Company', source: 'User' },
        { field: 'User Division', source: 'User' },
      ];
    } else {
      // Default: use saved fields or generic
      dataFields = [
        { field: 'Asset Number', source: 'Asset' },
        { field: 'Asset Type', source: 'Asset' },
        { field: 'Asset Category', source: 'Asset' },
        { field: 'Registration', source: 'Vehicle' },
        { field: 'Vehicle Type', source: 'Vehicle' },
        { field: 'Email', source: 'User' },
        { field: 'First Name', source: 'User' },
        { field: 'Last Name', source: 'User' },
        { field: 'Engineer ID', source: 'User' },
        { field: 'Mobile', source: 'User' },
        { field: 'Company', source: 'User' },
        { field: 'User Division', source: 'User' },
      ];
    }

    res.json({
      _id: report._id,
      name: report.name,
      reportType: report.reportType,
      dataSet: report.dataSet || { includesAsset: true, includesVehicle: true, allRegions: true, regions: [], dateRange: '' },
      dataFields,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── GET /api/reports/downloads (New) ──────────────────────────────────────────
const getDownloads = async (req, res) => {
  try {
    const { search } = req.query;
    const query = { status: 'Generated' };
    if (search) query.name = { $regex: search, $options: 'i' };
    const reports = await Report.find(query).sort({ lastGenerated: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── POST /api/reports/:id/download (Icon 2 trigger - clones report) ──────────
const triggerReportDownload = async (req, res) => {
  try {
    const { dateRange, regions, allRegions } = req.body;
    const originalReport = await Report.findById(req.params.id);
    if (!originalReport) return res.status(404).json({ message: 'Report not found' });

    // Create a generated snapshot (clone)
    const generatedReport = await Report.create({
      name: originalReport.name,
      description: originalReport.description,
      reportType: originalReport.reportType,
      category: originalReport.category,
      status: 'Generated',
      lastGenerated: new Date(),
      dataSet: {
        ...(originalReport.dataSet ? originalReport.dataSet.toObject() : {}),
        dateRange: dateRange || (originalReport.dataSet && originalReport.dataSet.dateRange) || '',
        regions: regions || (originalReport.dataSet && originalReport.dataSet.regions) || [],
        allRegions: allRegions !== undefined ? allRegions : (originalReport.dataSet ? originalReport.dataSet.allRegions : true),
      },
      createdBy: req.user ? req.user._id : null,
    });

    res.status(201).json({ message: 'Report generated successfully.', report: generatedReport });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── GET /api/reports/:id/automation (Icon 4) ─────────────────────────────────
const getReportAutomation = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });
    res.json({
      _id: report._id,
      name: report.name,
      updatedAt: report.updatedAt,
      automation: report.automation || { enabled: false, frequency: 'Daily', sendTime: '06:00', recipients: [], lastModifiedBy: '' },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── PUT /api/reports/:id/automation (Icon 4) ─────────────────────────────────
const updateReportAutomation = async (req, res) => {
  try {
    const { automation, modifiedBy } = req.body;
    if (!automation) return res.status(400).json({ message: 'Automation config required' });

    const updateFields = {
      'automation.enabled': automation.enabled,
      'automation.frequency': automation.frequency,
      'automation.sendTime': automation.sendTime,
      'automation.recipients': automation.recipients || [],
      'automation.lastModifiedBy': modifiedBy || automation.lastModifiedBy || 'System',
    };

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true }
    );
    if (!report) return res.status(404).json({ message: 'Report not found' });
    res.json(report);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ── GET /api/reports/:id/excel (New) ──────────────────────────────────────────
const downloadReportExcel = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Report');

    // Headers
    worksheet.mergeCells('A1:B1');
    worksheet.getCell('A1').value = 'Report';
    worksheet.getCell('A1').font = { bold: true };
    worksheet.getCell('C1').value = report.name;

    worksheet.mergeCells('A2:B2');
    worksheet.getCell('A2').value = 'Description';
    worksheet.getCell('A2').font = { bold: true };
    worksheet.getCell('C2').value = report.description || '';

    worksheet.mergeCells('A3:B3');
    worksheet.getCell('A3').value = 'Duration';
    worksheet.getCell('A3').font = { bold: true };
    worksheet.getCell('C3').value = report.dataSet?.dateRange || 'All Time';

    // Space
    worksheet.addRow([]);

    // Get table structure from download config
    const configRes = { params: { id: req.params.id } };
    const configDataWrapper = { json: (data) => data }; // dummy helper
    // We'll manually replicate the helper logic here for now
    const name = (report.name || '').toLowerCase();
    let columns = [];
    if (name.includes('asset maintenance')) {
      columns = [
        { header: 'Asset Number', key: 'assetNumber', width: 18 },
        { header: 'Asset Type', key: 'type', width: 22 },
        { header: 'Asset Category', key: 'category', width: 22 },
        { header: 'Asset Manufacturer', key: 'manufacturer', width: 22 },
        { header: 'Asset Model', key: 'model', width: 22 },
        { header: 'Asset Division', key: 'division', width: 18 },
        { header: 'Asset Registration', key: 'registration', width: 20 },
        { header: 'Asset Location', key: 'location', width: 22 },
        { header: 'Asset Maintenance Type', key: 'maintType', width: 25 },
        { header: 'Asset Maintenance Date', key: 'maintDate', width: 25 },
        { header: 'Asset Event', key: 'event', width: 22 },
        { header: 'Asset Reporter', key: 'reporter', width: 22 },
        { header: 'Asset Event Status', key: 'eventStatus', width: 20 },
      ];
    } else if (name.includes('asset check')) {
      columns = [
        { header: 'Asset Number', key: 'assetNumber', width: 18 },
        { header: 'Asset Type', key: 'type', width: 22 },
        { header: 'Asset Category', key: 'category', width: 22 },
        { header: 'Check Type', key: 'checkType', width: 22 },
        { header: 'Check Result', key: 'checkResult', width: 18 },
        { header: 'Check Duration', key: 'checkDuration', width: 20 },
        { header: 'Check Created By', key: 'createdBy', width: 22 },
        { header: 'Check Created Date', key: 'checkDate', width: 25 },
      ];
    } else if (name.includes('asset defect')) {
      columns = [
        { header: 'Asset Number', key: 'assetNumber', width: 18 },
        { header: 'Asset Type', key: 'type', width: 22 },
        { header: 'Asset Category', key: 'category', width: 22 },
        { header: 'Asset Defect ID', key: 'defectId', width: 20 },
        { header: 'Asset Defect Created Date', key: 'defectDate', width: 28 },
        { header: 'Asset Defect Category', key: 'defectCategory', width: 25 },
        { header: 'Asset Defect Name', key: 'defectName', width: 25 },
      ];
    } else if (name.includes('vehicle')) {
      columns = [
        { header: 'Registration', key: 'registration', width: 18 },
        { header: 'Make', key: 'make', width: 18 },
        { header: 'Model', key: 'model', width: 18 },
        { header: 'Type', key: 'type', width: 18 },
        { header: 'Status', key: 'status', width: 18 },
        { header: 'Last Check', key: 'lastCheck', width: 22 },
      ];
    } else {
      columns = [
        { header: 'Name', key: 'name', width: 30 },
        { header: 'Description', key: 'description', width: 40 },
        { header: 'Type', key: 'reportType', width: 20 },
        { header: 'Category', key: 'category', width: 20 },
        { header: 'Status', key: 'status', width: 15 },
      ];
    }

    worksheet.columns = columns;
    worksheet.getRow(5).values = columns.map(c => c.header);
    worksheet.getRow(5).font = { bold: true };

    // 3. Prepare Data
    let records = [];
    const reportName = report.name.toLowerCase();

    // Parse date range
    let dateFilter = {};
    if (report.dataSet && report.dataSet.dateRange) {
      const parts = report.dataSet.dateRange.split(' - ');
      if (parts.length === 2) {
        const start = new Date(parts[0]);
        const end = new Date(parts[1]);
        end.setHours(23, 59, 59, 999);
        dateFilter = { createdAt: { $gte: start, $lte: end } };
      }
    }

    // Region filter
    let regionFilter = {};
    if (report.dataSet && !report.dataSet.allRegions && report.dataSet.regions?.length > 0) {
      regionFilter = { region: { $in: report.dataSet.regions } };
    }

    const query = { ...dateFilter, ...regionFilter, status: { $ne: 'Deleted' } };

    if (reportName.includes('asset maintenance') || (reportName.includes('asset') && reportName.includes('maintenance'))) {
      const assets = await Asset.find(query).limit(200).lean();
      records = assets.map(a => ({
        assetNumber: a.assetNumber || '',
        type: a.type || '',
        category: a.category || '',
        manufacturer: a.manufacturer || '',
        model: a.model || '',
        division: a.division || '',
        registration: a.serialNumber || '',
        location: a.location || '',
        maintType: 'Scheduled',
        maintDate: a.nextService ? new Date(a.nextService).toLocaleDateString('en-GB') : '',
        event: 'PMI',
        reporter: a.createdBy || 'System',
        eventStatus: a.status || 'Incomplete'
      }));
    } else if (reportName.includes('asset check')) {
      const AssetCheck = require('../models/AssetCheck');
      const checks = await AssetCheck.find(query).limit(200).lean();
      records = checks.map(c => ({
        assetNumber: c.assetNumber || '',
        type: c.assetType || '',
        category: c.assetCategory || '',
        checkType: c.checkType || '',
        checkResult: c.result || '',
        checkDuration: c.checkDuration || '',
        createdBy: c.checkedBy || c.createdBy || '',
        checkDate: c.checkDate ? new Date(c.checkDate).toLocaleDateString('en-GB') : (c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-GB') : ''),
      }));
    } else if (reportName.includes('asset defect')) {
      const AssetDefect = require('../models/AssetDefect');
      const defects = await AssetDefect.find(query).limit(200).lean();
      records = defects.map(d => ({
        assetNumber: d.assetNumber || '',
        type: d.assetType || '',
        category: d.assetCategory || '',
        defectId: d.dfId || d._id?.toString().slice(-6) || '',
        defectDate: d.createdAt ? new Date(d.createdAt).toLocaleDateString('en-GB') : '',
        defectCategory: d.defectCategory || '',
        defectName: d.description || '',
      }));
    } else if (reportName.includes('vehicle')) {
      const vehicles = await Vehicle.find(query).limit(200).lean();
      records = vehicles.map(v => ({
        registration: v.registrationNumber || '',
        make: v.make || '',
        model: v.model || '',
        type: v.type || '',
        status: v.status || '',
        lastCheck: v.lastChecked ? new Date(v.lastChecked).toLocaleDateString('en-GB') : '',
      }));
    } else if (reportName.includes('asset')) {
      const assets = await Asset.find(query).limit(200).lean();
      records = assets.map(a => ({
        assetNumber: a.assetNumber || '',
        type: a.type || '',
        category: a.category || '',
        manufacturer: a.manufacturer || '',
        model: a.model || '',
        division: a.division || '',
        registration: a.serialNumber || '',
        location: a.location || '',
        maintType: 'Scheduled',
        maintDate: a.nextService ? new Date(a.nextService).toLocaleDateString('en-GB') : '',
        event: 'PMI',
        reporter: a.createdBy || 'System',
        eventStatus: a.status || 'Incomplete'
      }));
    } else {
      const items = await Asset.find(query).limit(100).lean();
      records = items.map(it => ({
        name: it.name || '',
        description: it.category || '',
        reportType: 'Standard',
        category: it.category || '',
        status: it.status || '',
      }));
    }

    if (records.length === 0) {
      worksheet.addRow(['No records found for the selected criteria.']);
    } else {
      worksheet.addRows(records);
    }

    // Style table headers
    worksheet.getRow(5).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    const fileName = `${new Date().toISOString().split('T')[0].replace(/-/g, '')}_${report.name.replace(/\s+/g, '_')}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=${fileName}`);

    await workbook.xlsx.write(res);
    res.end();

  } catch (err) {
    console.error('Excel Export Error:', err);
    if (!res.headersSent) res.status(500).json({ message: err.message });
  }
};

const downloadReportPDF = async (req, res) => {
  res.status(200).json({ message: "PDF download is deprecated. Please use the Excel export in the Downloads tab." });
};

module.exports = {
  getStats,
  getReports,
  getReportById,
  createReport,
  updateReport,
  deleteReport,
  downloadReportPDF,
  getReportDetails,
  getReportDownloadConfig,
  getReportAutomation,
  updateReportAutomation,
  getDownloads,
  downloadReportExcel,
  triggerReportDownload,
};
