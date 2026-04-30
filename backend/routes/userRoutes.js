const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  loginUser,
  forgotPassword,
  resetPassword
} = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

// @desc    List all / Create
// @route   GET  /api/users
// @route   POST /api/users
router.route('/')
  .get(protect, getUsers)
  .post(protect, admin, createUser);

// @desc    Login user
// @route   POST /api/users/login
router.post('/login', loginUser);

// @desc    Forgot password
// @route   POST /api/users/forgot-password
router.post('/forgot-password', forgotPassword);

// @desc    Reset password
// @route   PUT /api/users/reset-password/:resettoken
router.put('/reset-password/:resettoken', resetPassword);

// @desc    Register user (same as create but public or can be restricted)
// @route   POST /api/users/register
router.post('/register', createUser);

// @desc    Get / Update / Delete single
// @route   GET    /api/users/:id
// @route   PUT    /api/users/:id
// @route   DELETE /api/users/:id
router.route('/:id')
  .get(protect, getUserById)
  .put(protect, updateUser)
  .delete(protect, deleteUser);

module.exports = router;
