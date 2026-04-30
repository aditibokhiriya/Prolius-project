const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

// Use the CORRECT DB from .env (MONGO_URI → wowdash)
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/wowdash';

mongoose.connect(MONGO_URI).then(async () => {
  console.log('Connected to:', MONGO_URI);

  await User.deleteOne({ email: 'system@imastr.com' });

  const user = await User.create({
    company: 'Prolius Fleet',
    username: 'system',
    firstName: 'System',
    lastName: 'Administrator',
    email: 'system@imastr.com',
    password: 'admin@1234',
    role: 'Admin',
    status: 'Active',
  });

  const match = await user.matchPassword('admin@1234');
  console.log('✅ User created! Password check:', match ? 'PASS' : 'FAIL');
  process.exit(0);
}).catch(err => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
