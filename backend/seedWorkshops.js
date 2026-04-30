const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const WorkshopUser = require('./models/WorkshopUser');

dotenv.config();

const companies = [
  'ICL - Hebburn', 'Industrial Chemicals', 'Renault - West Thurrock', 
  'Purfleet Commercials', 'Commercial Motors - Man', 'Cruselys', 
  'Ebor Trucks', 'GCA', 'Lynch Transport', 'MAN - Gateshead',
  'S&B Commercials', 'Suttons', 'Thinktank', 'Thompsons Commercials',
  'Woodwards - Wigan', 'Yorkshire Rubber Linings', 'Caldicot',
  'ICL - Port Clarence', 'ICL - Selby', 'Renault - Westbury'
];

const firstNames = ['Kevin', 'Devan', 'Steven', 'Michelle', 'Lee', 'Nell', 'James', 'Bradley', 'Daniel', 'Robin', 'Robert', 'Christine', 'Lewis', 'Richard', 'Sue', 'Kris', 'Mark', 'Melissa', 'Alan', 'Sarah'];
const lastNames = ['Taylor', 'Archer', 'Goicoechea', 'Gower', 'Pullen', 'McCarthy', 'Patten', 'Fage', 'Pyman', 'Clayton', 'Jones', 'Kent', 'Biddle', 'Ely', 'Ebor', 'Wilsher', 'Owen', 'Dixon', 'Smith', 'Wilson'];

const seedWorkshops = async () => {
  try {
    await connectDB();
    await WorkshopUser.deleteMany();

    const users = [];
    for (let i = 0; i < 20; i++) {
      const company = companies[i % companies.length];
      const firstName = firstNames[i % firstNames.length];
      const lastName = lastNames[i % lastNames.length];
      const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${company.replace(/\s+/g, '').toLowerCase()}.co.uk`;

      users.push({
        company,
        firstName,
        lastName,
        email,
        landlineNumber: `01${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(100000 + Math.random() * 900000)}`,
        mobileNumber: `07${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(100000 + Math.random() * 900000)}`,
        address1: `${Math.floor(Math.random() * 100) + 1} Industrial Road`,
        townCity: 'London',
        postcode: 'E1 6AN',
        enableAccountLogin: Math.random() > 0.2 ? 'Yes' : 'No',
        status: Math.random() > 0.3 ? 'Activated' : 'Re-send invite'
      });
    }

    await WorkshopUser.insertMany(users);
    console.log('20 Workshop records seeded successfully!');
    process.exit();
  } catch (error) {
    console.error('Error seeding workshop data:', error);
    process.exit(1);
  }
};

seedWorkshops();
