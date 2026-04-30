const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const makeAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/wowdash');
    const user = await User.findOne({ email: 'system@imastr.com' });
    if (user) {
      user.role = 'admin';
      await user.save();
      console.log('User system@imastr.com is now an ADMIN');
    } else {
      console.log('User not found');
    }
    process.exit();
  } catch (error) {
    console.error('Error updating role:', error);
    process.exit(1);
  }
};

makeAdmin();
