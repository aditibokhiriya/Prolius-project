const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const countUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const count = await User.countDocuments();
    console.log(`Total users in database: ${count}`);
    const users = await User.find({}, { firstName: 1, lastName: 1, email: 1 });
    console.log('Users found:', users);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

countUsers();
