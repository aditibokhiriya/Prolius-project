const express = require('express');
const router = express.Router();
const {
  getWorkshopUsers,
  createWorkshopUser,
  updateWorkshopUser,
  deleteWorkshopUser,
  resendInvite,
} = require('../controllers/workshopController');

router.route('/').get(getWorkshopUsers).post(createWorkshopUser);
router.route('/:id').put(updateWorkshopUser).delete(deleteWorkshopUser);
router.post('/:id/resend-invite', resendInvite);

module.exports = router;
