const express = require('express');
const router = express.Router();
const { getDashboardStats, getFleetDashboardStats } = require('../controllers/dashboardController');

router.get('/', getDashboardStats);
router.get('/fleet', getFleetDashboardStats);

module.exports = router;
