const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/asset-management')
  .then(async () => {
    const user = await User.findOne({ email: 'admin@fleet.com' });
    if (user) {
      console.log('USER_ID=' + user._id);
    } else {
      console.log('USER_NOT_FOUND');
    }
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
