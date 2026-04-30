const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });
const Report = require('./models/Report');
const User = require('./models/User');

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOne();

  await Report.deleteMany({});

  const reports = [
    { name: 'Asset Check Report',           description: 'This report keeps track of asset checks by asset number.',                          reportType: 'Standard',   category: 'Fleet',       status: 'Final',    lastGenerated: new Date('2026-04-23T06:00:38') },
    { name: 'Asset Check Report - Duplicate 1', description: 'This report keeps track of asset checks by asset number.',                      reportType: 'Duplicate',  category: 'Fleet',       status: 'Draft',    lastGenerated: null },
    { name: 'Asset Defect Report',           description: 'This report keeps track of asset defects by Asset number.',                         reportType: 'Standard',   category: 'Fleet',       status: 'Final',    lastGenerated: new Date('2026-04-17T10:47:00') },
    { name: 'Asset Details Report',          description: 'This report keeps track of Asset details.',                                         reportType: 'Standard',   category: 'Fleet',       status: 'Approved', lastGenerated: new Date('2025-05-16T07:48:49') },
    { name: 'Asset Maintenance Report',      description: 'This report keeps track of Asset maintenance details.',                             reportType: 'Standard',   category: 'Fleet',       status: 'Approved', lastGenerated: new Date('2026-04-13T15:37:52') },
    { name: 'Asset VOR Status Report',       description: 'This report keeps track of assets that have been VOR\'d in the date range requested.', reportType: 'Standard', category: 'Compliance', status: 'Final',    lastGenerated: new Date('2026-04-14T06:55:23') },
    { name: 'Fleet Archive Report',          description: 'This report provides an overview of the archived vehicles and associated details.',  reportType: 'Standard',   category: 'Fleet',       status: 'Final',    lastGenerated: new Date('2025-12-12T04:36:34') },
    { name: 'Fleet Disposition Report',      description: 'This report provides an overview of the fleet and associated details.',             reportType: 'Standard',   category: 'Fleet',       status: 'Approved', lastGenerated: new Date('2026-02-20T05:21:45') },
    { name: 'Last Login Report',             description: 'This report keeps track of the last time users logged in.',                         reportType: 'Standard',   category: 'Operations',  status: 'Final',    lastGenerated: new Date('2026-04-16T09:13:34') },
    { name: 'Vehicle Check Report',          description: 'This report keeps track of vehicle checks by registration number.',                 reportType: 'Standard',   category: 'Fleet',       status: 'Final',    lastGenerated: new Date('2026-04-22T08:30:00') },
    { name: 'Vehicle Defect Report',         description: 'This report keeps track of vehicle defects by registration number.',                reportType: 'Standard',   category: 'Fleet',       status: 'Approved', lastGenerated: new Date('2026-04-20T11:15:00') },
    { name: 'Vehicle Details Report',        description: 'This report keeps track of vehicle details.',                                       reportType: 'Standard',   category: 'Fleet',       status: 'Final',    lastGenerated: new Date('2026-04-18T09:00:00') },
    { name: 'Vehicle Maintenance Report',    description: 'This report keeps track of vehicle maintenance details.',                           reportType: 'Standard',   category: 'Fleet',       status: 'Approved', lastGenerated: new Date('2026-04-15T14:20:00') },
    { name: 'PMI Compliance Report',         description: 'This report keeps track of PMI completion rates across all assets and vehicles.',   reportType: 'Automated',  category: 'Compliance',  status: 'Final',    lastGenerated: new Date('2026-04-21T06:00:00') },
    { name: 'MOT Status Report',             description: 'This report keeps track of MOT expiry dates for all vehicles.',                     reportType: 'Automated',  category: 'Compliance',  status: 'Final',    lastGenerated: new Date('2026-04-19T06:00:00') },
    { name: 'Driver Activity Report',        description: 'This report keeps track of driver check activity and completion rates.',            reportType: 'Standard',   category: 'Operations',  status: 'Approved', lastGenerated: new Date('2026-04-17T07:00:00') },
    { name: 'DVSA Earned Recognition Report','description': 'This report provides DVSA Earned Recognition compliance metrics.',               reportType: 'Standard',   category: 'Compliance',  status: 'Final',    lastGenerated: new Date('2026-04-10T08:00:00') },
    { name: 'Fleet Cost Report',             description: 'This report provides an overview of fleet maintenance and operational costs.',      reportType: 'Custom',     category: 'Operations',  status: 'Draft',    lastGenerated: new Date('2026-03-31T10:00:00') },
  ].map(r => ({ ...r, createdBy: user?._id }));

  await Report.insertMany(reports);
  console.log(`✅ Seeded ${reports.length} reports`);
  process.exit(0);
};

run().catch(e => { console.error(e); process.exit(1); });
