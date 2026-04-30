import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layout/MainLayout';
import Dashboard from './pages/Dashboard';
import VehicleChecks from './pages/VehicleChecks';
import VehicleCheckDetails from './pages/VehicleCheckDetails';
import VehicleCheckEdit from './pages/VehicleCheckEdit';
import VehicleDefects from './pages/VehicleDefects';
import VehicleDefectDetails from './pages/VehicleDefectDetails';
import AssetChecks from './pages/AssetChecks';
import AssetDefects from './pages/AssetDefects';
import AssetDefectHistory from './pages/AssetDefectHistory';
import AssetDefectDetails from './pages/AssetDefectDetails';
import AssetDefectEdit from './pages/AssetDefectEdit';
import VehicleDefectEdit from './pages/VehicleDefectEdit';
import Workshops from './pages/Workshops';
import Messaging from './pages/Messaging';
import VehiclePlanning from './pages/VehiclePlanning';
import EarnedRecognition from './pages/EarnedRecognition';
import ReportedIssues from './pages/ReportedIssues';
import ReportedIssueDetail from './pages/ReportedIssueDetail';
import ReportedIssueEdit from './pages/ReportedIssueEdit';
import ReportsPage from './pages/ReportsPage';
import ReportDetailsPage from './pages/ReportDetailsPage';
import UserManagement from './pages/UserManagement';
import UserEdit from './pages/UserEdit';
import UserDetails from './pages/UserDetails';
import Settings from './pages/Settings';
import Login from './pages/Login/Login';
import ForgotPassword from './pages/Login/ForgotPassword';
import ResetPassword from './pages/Login/ResetPassword';

import AssetEdit from './pages/AssetEdit';
import AssetDetails from './pages/AssetDetails';
import AssetCheckDetails from './pages/AssetCheckDetails';
import AssetCheckEdit from './pages/AssetCheckEdit';
import AssetProfiles from './pages/AssetProfiles';
import AssetProfile from './pages/AssetProfile';
import AssetSearch from './pages/AssetSearch';
import AssetPlanning from './pages/AssetPlanning';
import VehicleProfileEdit from './pages/VehicleProfileEdit';
import VehicleEdit from './pages/VehicleEdit';
import VehicleSearch from './pages/VehicleSearch';
import VehicleSearchDetail from './pages/VehicleSearchDetail';
import VehicleProfiles from './pages/VehicleProfiles';
import VehicleProfileDetails from './pages/VehicleProfileDetails';
import AddVehiclePage from './pages/AddVehiclePage';
import AddAssetPage from './pages/AddAssetPage';

import IncidentDetails from './pages/IncidentDetails';
import Incidents from './pages/Incidents';

import { SettingsProvider } from './context/SettingsContext';
import { SearchProvider } from './context/SearchContext';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Router>
      <SettingsProvider>
        <SearchProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={
              <ProtectedRoute>
                <MainLayout>
                  <Routes>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/fleet-planning" element={<VehiclePlanning />} />
                  <Route path="/fleet-planning/add-vehicle" element={<AddVehiclePage />} />
                  <Route path="/fleet-planning/add-asset" element={<AddAssetPage />} />
                  <Route path="/checks" element={<VehicleChecks />} />
                  <Route path="/checks/:id" element={<VehicleCheckDetails />} />
                  <Route path="/checks/:id/edit" element={<VehicleCheckEdit />} />
                  <Route path="/defects" element={<VehicleDefects />} />
                  <Route path="/defects/:id" element={<VehicleDefectDetails />} />
                  
                  <Route path="/assets/:id" element={<AssetDetails />} />
                  
                  <Route path="/asset-checks" element={<AssetChecks />} />
                  <Route path="/asset-checks/:id" element={<AssetCheckDetails />} />
                  <Route path="/asset-checks/:id/edit" element={<AssetCheckEdit />} />
                  
                  <Route path="/asset-defects" element={<AssetDefects />} />
                  <Route path="/asset-defects/history/:id" element={<AssetDefectHistory />} />
                  <Route path="/asset-defects/:id" element={<AssetDefectDetails />} />
                  <Route path="/asset-defects/:id/edit" element={<AssetDefectEdit />} />
                  <Route path="/defects/:id/edit" element={<VehicleDefectEdit />} />
                  
                  <Route path="/workshops" element={<Workshops />} />
                  <Route path="/recognition" element={<EarnedRecognition />} />
                  <Route path="/recognition/issues" element={<ReportedIssues />} />
                  <Route path="/recognition/issues/:id" element={<ReportedIssueDetail />} />
                  <Route path="/recognition/issues/:id/edit" element={<ReportedIssueEdit />} />
                  <Route path="/reports" element={<ReportsPage />} />
                  <Route path="/reports/:id" element={<ReportDetailsPage />} />
                  <Route path="/user-management" element={<UserManagement />} />
                  <Route path="/user-management/:id/edit" element={<UserEdit />} />
                  <Route path="/user-details/:id" element={<UserDetails />} />
                  <Route path="/messaging" element={<Messaging />} />
                  <Route path="/asset-profiles" element={<AssetProfiles />} />
                  <Route path="/asset-profiles/add" element={<AssetProfile mode="add" />} />
                  <Route path="/asset-profiles/:id" element={<AssetProfile mode="view" />} />
                  <Route path="/asset-profiles/:id/edit" element={<AssetProfile mode="edit" />} />
                  <Route path="/asset-search" element={<AssetSearch />} />
                  <Route path="/asset-search/edit/:id" element={<AssetEdit />} />
                  <Route path="/asset-planning" element={<AssetPlanning />} />
                  <Route path="/vehicle-search" element={<VehicleSearch />} />
                  <Route path="/vehicle-search/edit/:id" element={<VehicleEdit />} />
                  <Route path="/vehicle-search/:id" element={<VehicleSearchDetail />} />
                  <Route path="/vehicle-profiles" element={<VehicleProfiles />} />
                  <Route path="/vehicle-profiles/add" element={<VehicleProfileEdit />} />
                  <Route path="/vehicle-profiles/:id" element={<VehicleProfileDetails />} />
                  <Route path="/vehicle-profiles/:id/edit" element={<VehicleProfileEdit />} />
                  <Route path="/incidents" element={<Incidents />} />
                  <Route path="/incidents/:id" element={<IncidentDetails />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
              </MainLayout>
            </ProtectedRoute>
          } />
        </Routes>
        </SearchProvider>
      </SettingsProvider>
    </Router>
  );
}

export default App;
