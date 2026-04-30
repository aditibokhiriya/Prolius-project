const WorkshopUser = require('../models/WorkshopUser');

// @desc    Get all workshop users
// @route   GET /api/workshops
// @access  Private
const getWorkshopUsers = async (req, res) => {
  try {
    const { search, status } = req.query;
    let query = {};
    if (search) {
      query.$or = [
        { company: { $regex: search, $options: 'i' } },
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (status && status !== 'All') {
      query.status = status;
    }
    const users = await WorkshopUser.find(query).sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new workshop user
// @route   POST /api/workshops
// @access  Private
const createWorkshopUser = async (req, res) => {
  try {
    const user = await WorkshopUser.create(req.body);
    res.status(201).json(user);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'A workshop user with this email already exists' });
    }
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a workshop user
// @route   PUT /api/workshops/:id
// @access  Private
const updateWorkshopUser = async (req, res) => {
  try {
    const user = await WorkshopUser.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'A workshop user with this email already exists' });
    }
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a workshop user
// @route   DELETE /api/workshops/:id
// @access  Private
const deleteWorkshopUser = async (req, res) => {
  try {
    const user = await WorkshopUser.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Resend invite to workshop user
// @route   POST /api/workshops/:id/resend-invite
// @access  Private
const resendInvite = async (req, res) => {
  try {
    const user = await WorkshopUser.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Update status back to Pending (invite resent)
    user.status = 'Pending';
    user.inviteSentAt = new Date();
    await user.save();

    // In production: send actual email here
    // await sendEmail({ to: user.email, subject: 'Account Creation', ... })

    res.json({ message: 'Invite resent successfully', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getWorkshopUsers,
  createWorkshopUser,
  updateWorkshopUser,
  deleteWorkshopUser,
  resendInvite,
};
