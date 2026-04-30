const express = require('express');
const router = express.Router();
const {
  getDefects,
  getDefectById,
  createDefect,
  updateDefect,
  deleteDefect,
} = require('../controllers/defectController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getDefects)
  .post(protect, createDefect);

router.route('/:id')
  .get(protect, getDefectById)
  .put(protect, updateDefect)
  .delete(protect, admin, deleteDefect);

module.exports = router;
