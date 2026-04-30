const express = require('express');
const router = express.Router();
const {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
  getIncidentFilters,
} = require('../controllers/incidentController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/filters', protect, getIncidentFilters);
router.route('/').get(protect, getIncidents).post(protect, createIncident);
router.route('/:id').get(protect, getIncidentById).put(protect, updateIncident).delete(protect, admin, deleteIncident);

module.exports = router;
