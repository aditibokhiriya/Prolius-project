const express = require('express');
const router = express.Router();
const { 
  getStats, 
  getReports, 
  createReport, 
  updateReport, 
  deleteReport,
  downloadReportPDF,
  getReportById,
  getReportDetails,
  getReportDownloadConfig,
  getReportAutomation,
  updateReportAutomation,
  getDownloads,
  downloadReportExcel,
  triggerReportDownload,
} = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

router.get('/stats', protect, getStats);
router.get('/downloads', protect, getDownloads);
router.get('/', protect, getReports);
router.get('/:id', protect, getReportById);
router.get('/:id/details', protect, getReportDetails);
router.get('/:id/download-config', protect, getReportDownloadConfig);
router.get('/:id/excel', protect, downloadReportExcel);
router.post('/:id/download', protect, triggerReportDownload);
router.get('/:id/automation', protect, getReportAutomation);
router.put('/:id/automation', protect, updateReportAutomation);
router.get('/:id/pdf', protect, downloadReportPDF);
router.post('/', protect, createReport);
router.put('/:id', protect, updateReport);
router.delete('/:id', protect, deleteReport);

module.exports = router;
