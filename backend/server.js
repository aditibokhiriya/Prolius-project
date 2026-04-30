const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const path = require('path');

// Load env vars
dotenv.config({ path: path.join(__dirname, '.env') });

// Connect to database
connectDB();

const app = express();

// Middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.use(cors()); // Simplest CORS for troubleshooting
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Routes
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/vehicles', require('./routes/vehicleRoutes'));
app.use('/api/defects', require('./routes/defectRoutes'));
app.use('/api/asset-defect', require('./routes/assetDefectRoutes'));
app.use('/api/assets', require('./routes/assetRoutes'));
app.use('/api/asset-checks', require('./routes/assetCheckRoutes'));
app.use('/api/messages', require('./routes/messageRoutes'));
app.use('/api/recognition', require('./routes/recognitionRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/settings', require('./routes/settingRoutes'));
app.use('/api/planning', require('./routes/planningRoutes'));
app.use('/api/vehicle-planning', require('./routes/planningRoutes'));
app.use('/api/fleet-planning', require('./routes/planningRoutes'));
app.use('/api/checks', require('./routes/vehicleCheckRoutes'));
app.use('/api/workshops', require('./routes/workshopRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));
app.use('/api/incidents', require('./routes/incidentRoutes'));
app.use('/api/drivers', require('./routes/driverRoutes'));
app.use('/api/vehicle-profiles', require('./routes/vehicleProfileRoutes'));
app.use('/api/asset-profiles', require('./routes/assetProfileRoutes'));
app.use('/api/asset-search', require('./routes/assetSearchRoutes'));
app.use('/api/vehicle-search', require('./routes/vehicleSearchRoutes'));
app.use('/api/asset-planning', require('./routes/assetPlanningRoutes'));
app.use('/api/asset-maintenance', require('./routes/assetMaintenanceRoutes'));
app.use('/api/asset-assignments', require('./routes/assetAssignmentRoutes'));
app.use('/api/asset-documents', require('./routes/assetDocumentRoutes'));
app.use('/api/asset-status-history', require('./routes/assetStatusHistoryRoutes'));
app.use('/api/asset-nominated-users', require('./routes/assetNominatedUserRoutes'));
app.use('/api/asset-suppliers', require('./routes/assetSupplierRoutes'));
app.use('/api/vehicle-maintenance', require('./routes/vehicleMaintenanceRoutes'));
app.use('/api/maintenance-locations', require('./routes/maintenanceLocationRoutes'));
app.use('/api/workshop-companies', require('./routes/workshopCompanyRoutes'));
app.use('/api/cost-centres', require('./routes/costCentreRoutes'));
// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is ALIVE and connected!', timestamp: new Date().toISOString() });
});

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve frontend
app.use(express.static(path.join(__dirname, '../frontend/dist')));

app.use((req, res) => {
  res.sendFile(path.resolve(__dirname, '../frontend/dist', 'index.html'));
});

const PORT = process.env.PORT || 5000;

const HOST = '0.0.0.0';

app.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
});
