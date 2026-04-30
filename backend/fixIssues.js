const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });
const ReportedIssue = require('./models/ReportedIssue');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const r1 = await ReportedIssue.updateMany(
    { pmiStatus: 'Complete' },
    { $set: { pmiStatus: 'Incomplete', document: false, signOff: false } }
  );
  const r2 = await ReportedIssue.updateMany(
    { $or: [{ document: true }, { signOff: true }] },
    { $set: { document: false, signOff: false } }
  );
  console.log('Complete→Incomplete:', r1.modifiedCount);
  console.log('doc/signOff→false:', r2.modifiedCount);
  process.exit(0);
}).catch(e => { console.error(e); process.exit(1); });
