const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      return next();
    } catch (error) {
      console.error('JWT Verification Error:', error.message);
      res.status(401);
      return res.json({ message: `Not authorized: ${error.message}` });
    }
  }

  if (!token) {
    res.status(401);
    return res.json({ message: 'Not authorized, no token' });
  }
};

const admin = (req, res, next) => {
  if (req.user && (
    (req.user.role && req.user.role.toLowerCase().includes('admin')) ||
    (req.user.permissions?.desktopAccess?.userManagement)
  )) {
    next();
  } else {
    res.status(403);
    return res.json({ message: 'Not authorized as an admin' });
  }
};

module.exports = { protect, admin };
