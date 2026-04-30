require('dotenv').config();
const mongoose = require('mongoose');
const VehicleCheck = require('./models/VehicleCheck');

const templates = [
  { registration: "EY74WNJ", category: "HGV", type: "man unit", manufacturer: "MAN", model: "TGX" },
  { registration: "BD51 SMR", category: "Vans", type: "Sprinter", manufacturer: "Mercedes", model: "314 CDI" },
  { registration: "PO67 WQC", category: "Trailers", type: "Curtainsider", manufacturer: "Montracon", model: "Tri-axle" },
  { registration: "AA22 BBB", category: "HGV", type: "Rigid", manufacturer: "DAF", model: "LF" },
  { registration: "XX99 YYY", category: "Vans", type: "Panel Van", manufacturer: "Ford", model: "Transit" },
  { registration: "ST16", category: "Asset", type: "Trailer", manufacturer: "Montracon", model: "Flatbed" },
  { registration: "HYP17", category: "Asset", type: "Trailer", manufacturer: "SDC", model: "Curtainsider" },
];

const statuses = ["Roadworthy", "Roadworthy (with defects)", "VOR (Vehicle Off Road)"];
const results = ["Passed", "Passed with defects", "Failed - Brake issue", "Pending"];

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const newChecks = [];
  for (let i = 4; i <= 25; i++) {
    const t = templates[i % templates.length];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const result = results[Math.floor(Math.random() * results.length)];
    
    // Create random past dates
    const date = new Date(Date.now() - Math.random() * 10 * 24 * 60 * 60 * 1000); // within last 10 days
    
    // Format date like original seeder: "08:33:32 19 Mar 2026"
    const timeStr = date.toTimeString().split(' ')[0];
    const dayStr = date.getDate().toString().padStart(2, '0');
    const monthStr = date.toLocaleString('default', { month: 'short' });
    const yearStr = date.getFullYear();
    const formattedDate = `${timeStr} ${dayStr} ${monthStr} ${yearStr}`;
    
    newChecks.push({
      checkId: `VC-${1000 + i}`,
      registration: t.registration,
      dateAddedToFleet: "14 Oct 2024",
      category: t.category,
      subCategory: t.category,
      type: t.type,
      manufacturer: t.manufacturer,
      model: t.model,
      odometer: `${Math.floor(Math.random() * 200000)} km`,
      vehicleStatus: status,
      result: result,
      createdBy: "System Generator",
      createdDate: formattedDate,
      lastModifiedBy: "System Simulator",
      lastModifiedDate: formattedDate,
      checkType: i % 2 === 0 ? "Daily check" : "Weekly inspection",
      checkDuration: `${Math.floor(Math.random() * 45) + 5} mins`,
      trailerAttached: i % 3 === 0 ? "Yes" : "No",
      trailerId: i % 3 === 0 ? "TR-9002" : "Not applicable"
    });
  }
  
  await VehicleCheck.insertMany(newChecks);
  console.log(`Successfully added ${newChecks.length} more vehicle checks!`);
  process.exit();
}).catch(err => {
  console.error(err);
  process.exit(1);
});
