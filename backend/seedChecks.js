require('dotenv').config();
const mongoose = require('mongoose');
const VehicleCheck = require('./models/VehicleCheck');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  await VehicleCheck.deleteMany();
  await VehicleCheck.insertMany([
    {
      checkId: "VC-1001",
      registration: "EY74WNJ",
      dateAddedToFleet: "14 Oct 2024",
      category: "HGV",
      subCategory: "HGV",
      type: "man unit",
      manufacturer: "MAN",
      model: "TGX",
      odometer: "172,876 km",
      vehicleStatus: "Roadworthy (with defects)",
      result: "0 defects Roadworthy",
      createdBy: "J Allen (mark.thompson)",
      createdDate: "08:33:32 19 Mar 2026",
      lastModifiedBy: "Mark Thompson (mark.thompson)",
      lastModifiedDate: "13:16:28 22 Mar 2026",
      checkType: "Vehicle take out",
      checkDuration: "33 mins 28 seconds",
      trailerAttached: "No",
      trailerId: "Not applicable"
    },
    {
      checkId: "VC-1002",
      registration: "BD51 SMR",
      dateAddedToFleet: "05 Jun 2023",
      category: "Vans",
      subCategory: "Panel Van",
      type: "Sprinter",
      manufacturer: "Mercedes",
      model: "314 CDI",
      odometer: "84,200 km",
      vehicleStatus: "Roadworthy",
      result: "Passed",
      createdBy: "S Smith (s.smith)",
      createdDate: "09:15:00 20 Mar 2026",
      lastModifiedBy: "S Smith (s.smith)",
      lastModifiedDate: "09:45:00 20 Mar 2026",
      checkType: "Weekly inspection",
      checkDuration: "14 mins 10 seconds",
      trailerAttached: "No",
      trailerId: "Not applicable"
    },
    {
      checkId: "VC-1003",
      registration: "PO67 WQC",
      dateAddedToFleet: "12 Nov 2025",
      category: "Trailers",
      subCategory: "Large trailer",
      type: "Curtainsider",
      manufacturer: "Montracon",
      model: "Tri-axle",
      odometer: "12,500 km",
      vehicleStatus: "VOR (Vehicle Off Road)",
      result: "Failed - Brake issue",
      createdBy: "A Driver (a.driver)",
      createdDate: "07:30:00 22 Mar 2026",
      lastModifiedBy: "Admin User",
      lastModifiedDate: "08:00:00 22 Mar 2026",
      checkType: "Pre-use check",
      checkDuration: "45 mins 05 seconds",
      trailerAttached: "Yes",
      trailerId: "TR-9002"
    }
  ]);
  console.log('Vehicle Checks Seeded Successfully');
  process.exit();
}).catch(console.error);
