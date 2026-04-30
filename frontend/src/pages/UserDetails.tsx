import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { 
  Users, 
  ChevronRight,
  User as UserIcon,
  ShieldCheck,
  Bell,
  Award,
  Truck,
  Package,
  Plus,
  FileText,
  Key,
  CheckCircle,
  AlertCircle,
  Search,
  Calendar,
  X as XIcon,
  Download,
  ChevronDown
} from 'lucide-react';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import DataTable from '../components/DataTable';
import { api } from '../utils/api';

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  company: string;
  username: string;
  email: string;
  jobTitle: string;
  driverTag: string;
  mobileNumber: string;
  landlineNumber: string;
  workLocation?: string;
  userId?: string;
  enableLogin?: boolean;
  imei?: string;
  lineManager?: string;
  businessVehicle?: string;
  companyVehicleUser?: string;
  fuelCardIssued?: boolean;
  tradeUp?: number;
  startDate?: string;
  endDate?: string;
  leaverStatus?: string;
  division?: string;
  region?: string;
  location?: string;
  costCentre?: string;
  role: string;
  permissions: {
    assetChecks: boolean;
    assetDefects: boolean;
    assetProfiles: boolean;
    assetSearch: boolean;
    contactList: boolean;
    dashboardStatistics: boolean;
    earnedRecognition: boolean;
    userManagement: boolean;
    reports: boolean;
    settings: boolean;
  };
  notifications: {
    defectUpdates: boolean;
    maintenancePlanning: boolean;
    newIncidents: boolean;
    dailySummary: boolean;
    weeklyReport: boolean;
    smsAlerts: boolean;
    pushNotifications: boolean;
  };
  training: {
    medicalDate: string;
    eyeTestDate: string;
    inductionDate: string;
    forsTrainingDate: string;
  };
  trainingHistory: {
    date: string;
    course: string;
    attachment: string;
  }[];
  vehicleHistory?: {
    registration: string;
    p11dValue: number;
    tradeUp: number;
    fromDate: string;
    toDate: string;
    duration: string;
    privateUse: string;
  }[];
  assetHistory?: {
    assetId: string;
    name: string;
    fromDate: string;
    toDate: string;
  }[];
  lastLoginWeb: string | null;
  status: 'Active' | 'Resend invite' | 'Inactive';
  createdAt: string;
}

const UserDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'Details';
  const setActiveTab = (tab: string) => setSearchParams({ tab });
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  
  // History Modals & Filters
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [showAssetModal, setShowAssetModal] = useState(false);
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [assetSearch, setAssetSearch] = useState('');
  const [historyDateRange, setHistoryDateRange] = useState('06/04/2026 - 02/04/2026');

  const [newVehicle, setNewVehicle] = useState({
    registration: '', p11dValue: 0, tradeUp: 0, fromDate: '', toDate: '', privateUse: 'No'
  });
  const [newAsset, setNewAsset] = useState({
    assetId: '', name: '', fromDate: '', toDate: ''
  });

  const defaultPermissions = {
    assetChecks: false, assetDefects: false, assetProfiles: false, assetSearch: false,
    contactList: false, dashboardStatistics: true, earnedRecognition: false,
    userManagement: false, reports: false, settings: false
  };
  const defaultNotifications = {
    defectUpdates: true, maintenancePlanning: true, newIncidents: true,
    dailySummary: false, weeklyReport: true, smsAlerts: false, pushNotifications: true
  };

  const [companies, setCompanies] = useState<{ _id: string; name: string }[]>([]);
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', company: '', username: '', email: '',
    jobTitle: '', driverTag: '', mobileNumber: '', landlineNumber: '',
    workLocation: '', userId: '', enableLogin: true, imei: '', lineManager: '',
    businessVehicle: 'None', companyVehicleUser: '', fuelCardIssued: false,
    tradeUp: 0, startDate: '', endDate: '', leaverStatus: '',
    division: '', region: '', location: '', costCentre: '',
    status: 'Active' as 'Active' | 'Resend invite' | 'Inactive',
    role: 'App access only',
    permissions: defaultPermissions,
    notifications: defaultNotifications,
    training: { medicalDate: '', eyeTestDate: '', inductionDate: '', forsTrainingDate: '' },
    trainingHistory: [] as { date: string; course: string; attachment: string }[],
    vehicleHistory: [] as { registration: string; p11dValue: number; tradeUp: number; fromDate: string; toDate: string; duration: string; privateUse: string }[],
    assetHistory: [] as { assetId: string; name: string; fromDate: string; toDate: string }[]
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [userData, companiesData] = await Promise.all([
          api.get(`/users/${id}`),
          api.get('/workshop-companies').catch(() => [])
        ]);
        setUser(userData);
        setCompanies(companiesData);
        setFormData({
          ...userData,
          startDate: userData.startDate ? new Date(userData.startDate).toISOString().split('T')[0] : '',
          endDate: userData.endDate ? new Date(userData.endDate).toISOString().split('T')[0] : '',
          training: userData.training || { medicalDate: '', eyeTestDate: '', inductionDate: '', forsTrainingDate: '' },
          permissions: userData.permissions || defaultPermissions,
          notifications: userData.notifications || defaultNotifications,
          trainingHistory: userData.trainingHistory || [],
          vehicleHistory: userData.vehicleHistory || [],
          assetHistory: userData.assetHistory || []
        });
      } catch (error) {
        console.error('Error fetching data:', error);
        setNotification({ type: 'error', message: 'Failed to fetch user details.' });
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchData();
  }, [id]);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleUpdate = async () => {
    const required = [
      { field: formData.firstName, label: 'First Name' },
      { field: formData.lastName, label: 'Last Name' },
      { field: formData.company, label: 'Company' },
      { field: formData.username, label: 'Username' },
      { field: formData.email, label: 'Email' },
    ];
    const missing = required.filter(r => !r.field || r.field.trim() === '');
    if (missing.length > 0) {
      showNotification('error', `Required field(s) missing: ${missing.map(m => m.label).join(', ')}`);
      return;
    }
    try {
      const updatedUser = await api.put(`/users/${id}`, formData);
      setUser(updatedUser);
      showNotification('success', 'User profile updated successfully!');
    } catch (error) {
      console.error('Error updating user:', error);
      showNotification('error', 'Failed to update user profile.');
    }
  };

  const handleStatusChange = async (newStatus: 'Active' | 'Inactive') => {
    try {
      const updatedUser = await api.put(`/users/${id}`, { ...formData, status: newStatus });
      setUser(updatedUser);
      setFormData(prev => ({ ...prev, status: newStatus }));
      showNotification('success', `User set to ${newStatus} successfully!`);
    } catch (error) {
      console.error('Error changing status:', error);
      showNotification('error', 'Failed to change user status.');
    }
  };

  const calculateDuration = (from: string, to: string) => {
    if (!from || !to) return '—';
    const d1 = new Date(from);
    const d2 = new Date(to);
    const diffTime = Math.abs(d2.getTime() - d1.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 30) return `${diffDays} days`;
    const months = Math.floor(diffDays / 30);
    if (months < 12) return `${months} month${months > 1 ? 's' : ''}`;
    const years = Math.floor(months / 12);
    const remMonths = months % 12;
    return `${years} year${years > 1 ? 's' : ''}${remMonths > 0 ? ` ${remMonths}m` : ''}`;
  };

  const handleAddVehicleHistory = () => {
    const duration = calculateDuration(newVehicle.fromDate, newVehicle.toDate);
    const entry = { ...newVehicle, duration };
    setFormData(prev => ({
      ...prev,
      vehicleHistory: [entry, ...prev.vehicleHistory]
    }));
    setShowVehicleModal(false);
    setNewVehicle({ registration: '', p11dValue: 0, tradeUp: 0, fromDate: '', toDate: '', privateUse: 'No' });
    showNotification('success', 'Vehicle history entry added to list.');
  };

  const handleAddAssetHistory = () => {
    const duration = calculateDuration(newAsset.fromDate, newAsset.toDate);
    const entry = { ...newAsset, duration };
    setFormData(prev => ({
      ...prev,
      assetHistory: [entry, ...prev.assetHistory]
    }));
    setShowAssetModal(false);
    setNewAsset({ assetId: '', name: '', fromDate: '', toDate: '' });
    showNotification('success', 'Asset history entry added to list.');
  };

  const exportToCSV = (type: 'vehicle' | 'asset') => {
    const data = type === 'vehicle' ? formData.vehicleHistory : formData.assetHistory;
    if (data.length === 0) {
      showNotification('error', 'No history to export.');
      return;
    }

    let headers: string[];
    let rows: any[][];

    if (type === 'vehicle') {
      headers = ['Registration', 'P11D Value (£)', 'Trade Up (£)', 'From Date', 'To Date', 'Duration', 'Private Use'];
      rows = data.map((v: any) => [
        v.registration || '',
        v.p11dValue || '',
        v.tradeUp || '',
        v.fromDate ? new Date(v.fromDate).toLocaleDateString('en-GB') : '',
        v.toDate ? new Date(v.toDate).toLocaleDateString('en-GB') : '',
        v.duration || '',
        v.privateUse || 'No',
      ]);
    } else {
      headers = ['Asset ID', 'Name', 'From Date', 'To Date', 'Duration'];
      rows = data.map((a: any) => [
        a.assetId || '',
        a.name || '',
        a.fromDate ? new Date(a.fromDate).toLocaleDateString('en-GB') : '',
        a.toDate ? new Date(a.toDate).toLocaleDateString('en-GB') : '',
        a.duration || '',
      ]);
    }

    // Build Excel workbook using xlsx
    const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    // Auto column widths
    ws['!cols'] = headers.map(h => ({ wch: Math.max(h.length + 2, 14) }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, type === 'vehicle' ? 'Vehicle History' : 'Asset History');
    XLSX.writeFile(wb, `${type}_history_${id}.xlsx`);
    showNotification('success', `${type === 'vehicle' ? 'Vehicle' : 'Asset'} history exported as Excel.`);
  };

  if (loading) return <div className="min-h-screen bg-white" />;

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 space-y-4">
        <AlertCircle size={64} className="text-rose-500 opacity-50" />
        <h2 className="text-xl font-normal text-slate-800">User Not Found</h2>
        <Button onClick={() => navigate('/user-management')} variant="primary">Back to Directory</Button>
      </div>
    );
  }

  const tabs = [
    { id: 'Details', label: 'Details', icon: <UserIcon size={16} /> },
    { id: 'Permissions', label: 'Permissions', icon: <ShieldCheck size={16} /> },
    { id: 'Notifications', label: 'Notifications', icon: <Bell size={16} /> },
    { id: 'Training', label: 'Training', icon: <Award size={16} /> },
    { id: 'Vehicle History', label: 'Vehicle History', icon: <Truck size={16} /> },
    { id: 'Asset History', label: 'Asset History', icon: <Package size={16} /> },
  ];

  const inputClass = (val: string) =>
    `flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-normal blue-focus-input transition-all ${
      !val.trim() ? 'border-rose-300' : ''
    }`;

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'Details':
        return (
          <div className="max-w-4xl mx-auto space-y-12">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4">
                <h3 className="text-lg font-normal text-slate-800 flex items-center gap-3">
                  <div className="p-2 bg-slate-50 text-indigo-600 rounded-lg"><UserIcon size={20} /></div>
                  User Details
                </h3>
                <div className="text-[10px] font-normal text-slate-700 uppercase tracking-tight flex items-center gap-4">
                  <span>Device: Samsung SM-T295 (9)</span>
                  <span>App: Android 1.10.0</span>
                  <span className="text-indigo-600">Last login: {user.lastLoginWeb ? new Date(user.lastLoginWeb).toLocaleString() : 'N/A'}</span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                <div className="flex items-center gap-4">
                  <label className="w-32 text-[11px] font-normal text-black uppercase tracking-widest text-right">First name*:</label>
                  <input type="text" value={formData.firstName} placeholder="Required"
                    onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    className={inputClass(formData.firstName)} />
                </div>
                <div className="flex items-center gap-4">
                  <label className="w-32 text-[11px] font-normal text-black uppercase tracking-widest text-right">Last name*:</label>
                  <input type="text" value={formData.lastName} placeholder="Required"
                    onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    className={inputClass(formData.lastName)} />
                </div>
                <div className="flex items-center gap-4">
                  <label className="w-32 text-[11px] font-normal text-black uppercase tracking-widest text-right">Company*:</label>
                  <div className="flex-1 flex gap-2">
                    <select value={formData.company} onChange={(e) => setFormData({...formData, company: e.target.value})}
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-normal blue-focus-input transition-all appearance-none">
                      <option value="">Select Company</option>
                      {companies.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <label className="w-32 text-[11px] font-normal text-black uppercase tracking-widest text-right">Email*:</label>
                  <input type="email" value={formData.email} placeholder="Required"
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className={inputClass(formData.email)} />
                </div>
                <div className="flex items-center gap-4">
                  <label className="w-32 text-[11px] font-normal text-black uppercase tracking-widest text-right">Job title:</label>
                  <input type="text" value={formData.jobTitle}
                    onChange={(e) => setFormData({...formData, jobTitle: e.target.value})}
                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-normal blue-focus-input transition-all" />
                </div>
                <div className="flex items-center gap-4">
                  <label className="w-32 text-[11px] font-normal text-black uppercase tracking-widest text-right">Mobile number:</label>
                  <input type="text" value={formData.mobileNumber}
                    onChange={(e) => setFormData({...formData, mobileNumber: e.target.value})}
                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-normal blue-focus-input transition-all" />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-3 pb-4">
                <h3 className="text-lg font-normal text-slate-800 flex items-center gap-3">
                  <div className="p-2 bg-slate-100 text-indigo-600 rounded-lg"><ShieldCheck size={20} /></div>
                  Administration
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                <div className="flex items-center gap-4">
                  <label className="w-32 text-[11px] font-normal text-black uppercase tracking-widest text-right">ID:</label>
                  <input type="text" value={user.userId || `USR-${user._id.slice(-6).toUpperCase()}`} readOnly
                    className="flex-1 px-4 py-2.5 bg-slate-100 rounded-lg text-sm font-mono font-normal text-black cursor-not-allowed" />
                </div>
                <div className="flex items-center gap-4">
                  <label className="w-32 text-[11px] font-normal text-black uppercase tracking-widest text-right">Username*:</label>
                  <input type="text" value={formData.username} placeholder="Required"
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                    className={inputClass(formData.username)} />
                </div>
                <div className="flex items-center gap-4">
                  <label className="w-32 text-[11px] font-normal text-black uppercase tracking-widest text-right">Enable account login:</label>
                  <select value={formData.enableLogin ? 'Yes' : 'No'}
                    onChange={(e) => setFormData({...formData, enableLogin: e.target.value === 'Yes'})}
                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-normal blue-focus-input transition-all appearance-none">
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div className="flex items-center gap-4">
                  <label className="w-32 text-[11px] font-normal text-black uppercase tracking-widest text-right">Created:</label>
                  <div className="flex-1 flex items-center justify-between px-1">
                    <span className="text-sm font-normal text-indigo-600">{new Date(user.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                    <button className="text-indigo-600 hover:text-slate-700 text-xs font-normal underline underline-offset-4 decoration-2 decoration-slate-200 hover:decoration-slate-500 transition-all">Password reset</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'Permissions':
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-lg font-normal text-slate-800 flex items-center gap-3">
                <div className="p-2 bg-slate-50 text-indigo-600 rounded-lg"><ShieldCheck size={20} /></div>
                Access Permissions
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(formData.permissions).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between p-4 bg-slate-50/50 rounded-xl hover:bg-white hover:shadow-md transition-all">
                  <span className="text-sm font-normal text-slate-900 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={!!value} onChange={(e) => setFormData({
                      ...formData, permissions: { ...formData.permissions, [key]: e.target.checked }
                    })} className="sr-only peer" />
                    <div className="w-11 h-6 bg-slate-200 peer peer-checked:bg-indigo-600 rounded-full transition-all after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
                  </label>
                </div>
              ))}
            </div>
          </div>
        );

      case 'Notifications':
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-lg font-normal text-slate-800 flex items-center gap-3">
                <div className="p-2 bg-slate-50 text-indigo-600 rounded-lg"><Bell size={20} /></div>
                Notifications
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(formData.notifications).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between p-4 bg-slate-50/50 rounded-xl hover:bg-white hover:shadow-md transition-all">
                  <span className="text-sm font-normal text-slate-900 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={!!value} onChange={(e) => setFormData({
                      ...formData, notifications: { ...formData.notifications, [key]: e.target.checked }
                    })} className="sr-only peer" />
                    <div className="w-11 h-6 bg-slate-200 peer peer-checked:bg-indigo-600 rounded-full transition-all after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
                  </label>
                </div>
              ))}
            </div>
          </div>
        );

      case 'Training':
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-lg font-normal text-slate-800 flex items-center gap-3">
                <div className="p-2 bg-slate-50 text-indigo-600 rounded-lg"><Award size={20} /></div>
                Training & Certifications
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(formData.training).map(([key, value]) => (
                <div key={key} className="flex flex-col gap-2">
                  <label className="text-[11px] font-normal text-black uppercase tracking-widest capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</label>
                  <input type="date" value={value} onChange={(e) => setFormData({
                    ...formData, training: { ...formData.training, [key]: e.target.value }
                  })} className="px-4 py-2.5 bg-slate-50 rounded-lg text-sm font-normal focus:outline-none focus:ring-4 focus:ring-slate-500/10 focus:border-slate-500 transition-all" />
                </div>
              ))}
            </div>
          </div>
        );

      case 'Vehicle History':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* History Filter Bar */}
            <div className="flex flex-wrap items-center gap-4 bg-white p-4 rounded-2xl shadow-sm">
              <div className="relative flex-1 min-w-[200px]">
                <select value="Private use (All)" disabled className="w-full px-4 py-2.5 bg-slate-50 rounded-lg text-sm font-normal appearance-none cursor-not-allowed">
                  <option>Private use (All)</option>
                </select>
                <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-700 pointer-events-none" />
              </div>
              <div className="relative flex-1 min-w-[300px]">
                <input type="text" value={historyDateRange} onChange={(e) => setHistoryDateRange(e.target.value)} 
                  className="w-full pl-4 pr-12 py-2.5 bg-slate-50 rounded-lg text-sm font-normal" />
                <Calendar size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-700 pointer-events-none" />
              </div>
              <div className="flex gap-2">
                <button className="p-2.5 bg-indigo-900 text-white rounded-lg hover:bg-slate-800 transition-all"><Search size={20} /></button>
                <button className="p-2.5 bg-slate-400 text-white rounded-lg hover:bg-slate-500 transition-all"><XIcon size={20} /></button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <h3 className="text-lg font-normal text-slate-800 flex items-center gap-3">
                <div className="p-2 bg-slate-50 text-indigo-600 rounded-lg"><Truck size={20} /></div>
                Vehicle History
              </h3>
              <div className="flex gap-3">
                <button 
                  onClick={() => exportToCSV('vehicle')}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-normal text-slate-600 hover:bg-slate-50 transition-all"
                >
                  <Download size={14} />
                  Export history
                </button>
                <button 
                  onClick={() => setShowVehicleModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-normal hover:bg-indigo-700 transition-all"
                >
                  <Plus size={14} />
                  Add History
                </button>
              </div>
            </div>

            <div className="px-0">
              <DataTable
                data={formData.vehicleHistory}
                columns={[
                  { key: 'registration', label: 'Registration', className: 'font-mono font-normal text-slate-900' },
                  { 
                    key: 'p11dValue', 
                    label: 'P11D Value',
                    render: (row: any) => `£${row.p11dValue?.toLocaleString() || '—'}`
                  },
                  { 
                    key: 'tradeUp', 
                    label: 'Trade Up',
                    className: 'text-indigo-600 font-normal',
                    render: (row: any) => `£${row.tradeUp?.toLocaleString() || '—'}`
                  },
                  { 
                    key: 'fromDate', 
                    label: 'From Date',
                    render: (row: any) => row.fromDate ? new Date(row.fromDate).toLocaleDateString() : '—'
                  },
                  { 
                    key: 'toDate', 
                    label: 'To Date',
                    render: (row: any) => row.toDate ? new Date(row.toDate).toLocaleDateString() : '—'
                  },
                  { key: 'duration', label: 'Duration' },
                  { 
                    key: 'privateUse', 
                    label: 'Private Use',
                    render: (row: any) => (
                      <span className={`px-2 py-1 rounded-full text-[9px] font-normal uppercase ${
                        row.privateUse === 'Yes' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-black'
                      }`}>{row.privateUse || 'No'}</span>
                    )
                  }
                ]}
              />
            </div>
          </div>
        );

      case 'Asset History':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Asset history filters */}
            <div className="flex flex-wrap items-center gap-4 bg-white p-4 rounded-2xl shadow-sm">
              <div className="relative flex-1 min-w-[300px]">
                <input type="text" value={historyDateRange} onChange={(e) => setHistoryDateRange(e.target.value)} 
                  className="w-full pl-4 pr-12 py-2.5 bg-slate-50 rounded-lg text-sm font-normal" />
                <Calendar size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-700 pointer-events-none" />
              </div>
              <div className="flex gap-2">
                <button className="p-2.5 bg-indigo-900 text-white rounded-lg hover:bg-slate-800 transition-all"><Search size={20} /></button>
                <button className="p-2.5 bg-slate-400 text-white rounded-lg hover:bg-slate-500 transition-all"><XIcon size={20} /></button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <h3 className="text-lg font-normal text-slate-800 flex items-center gap-3">
                <div className="p-2 bg-slate-50 text-indigo-600 rounded-lg"><Package size={20} /></div>
                Asset History
              </h3>
              <div className="flex gap-3">
                <button 
                  onClick={() => exportToCSV('asset')}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-normal text-slate-600 hover:bg-slate-50 transition-all"
                >
                  <Download size={14} />
                  Export history
                </button>
                <button 
                  onClick={() => setShowAssetModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-normal hover:bg-indigo-700 transition-all"
                >
                  <Plus size={14} />
                  Add History
                </button>
              </div>
            </div>

            <div className="px-0">
              <DataTable
                data={formData.assetHistory}
                columns={[
                  { key: 'assetId', label: 'Asset ID', className: 'font-mono font-normal text-indigo-600' },
                  { key: 'name', label: 'Name', className: 'font-normal text-slate-900' },
                  { 
                    key: 'fromDate', 
                    label: 'From Date',
                    render: (row: any) => row.fromDate ? new Date(row.fromDate).toLocaleDateString() : '—'
                  },
                  { 
                    key: 'toDate', 
                    label: 'To Date',
                    render: (row: any) => row.toDate ? new Date(row.toDate).toLocaleDateString() : '—'
                  },
                  { key: 'duration', label: 'Duration' },
                ]}
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-6 bg-white min-h-screen">
      {/* Toast Notification */}
      {notification && (
        <div className={`fixed top-6 right-6 z-[100] px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 animate-in slide-in-from-right-full transition-all ${
          notification.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
        }`}>
          {notification.type === 'success' ? <CheckCircle size={24} /> : <AlertCircle size={24} />}
          <span className="font-normal text-sm">{notification.message}</span>
        </div>
      )}

      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Breadcrumbs + Action Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11px] font-normal text-slate-700 uppercase tracking-widest">
            <button onClick={() => navigate('/user-management')} className="hover:text-indigo-600 transition-colors flex items-center gap-1">
              <Users size={12} />
              Home
            </button>
            <ChevronRight size={12} />
            <button onClick={() => navigate('/user-management')} className="hover:text-indigo-600 transition-colors">User Management</button>
            <ChevronRight size={12} />
            <span className="text-indigo-600">Personnel Profile</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate('/user-management')} className="border-slate-300 text-slate-600 hover:bg-slate-50 text-[10px] px-3 py-1.5">
              Back to List
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleStatusChange('Inactive')} className="border-slate-300 text-slate-600 hover:bg-slate-50 text-[10px] px-3 py-1.5">
              Reject / Deactivate
            </Button>
            <Button variant="secondary" size="sm" onClick={() => handleStatusChange('Active')} className="bg-emerald-600 text-white shadow-emerald-100 hover:bg-emerald-700 text-[10px] px-3 py-1.5">
              Approve / Activate
            </Button>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-lg shadow-md border border-slate-200 shadow-slate-200/50 overflow-hidden flex flex-col min-h-0">
          {/* Tabs Navigation */}
          <div className="flex items-center px-3 bg-white border-b border-transparent">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-5 py-3.5 text-[10px] font-normal transition-all border-b-2 whitespace-nowrap ${
                  activeTab === tab.id 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-slate-700 hover:text-slate-600'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-6 bg-white">
            {renderActiveTab()}
          </div>

          {/* Action Footer */}
          <div className="px-5 py-3 bg-white border-t border-transparent flex justify-end gap-2">
            <Button 
              variant="outline" 
              onClick={() => navigate('/user-management')}
              className="border-slate-300 text-slate-600 px-4 py-1.5 text-[10px] font-normal"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleUpdate}
              className="bg-blue-600 hover:bg-blue-700 text-white font-normal px-4 py-1.5 text-[10px] flex items-center gap-1.5"
            >
              <Key size={11} />
              Update Record
            </Button>
          </div>
        </div>
      </div>

      {/* Vehicle History Modal */}
      <Modal 
        isOpen={showVehicleModal} 
        onClose={() => setShowVehicleModal(false)}
        title="Add Vehicle History"
        subtitle="Record a new vehicle assignment"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowVehicleModal(false)}>Cancel</Button>
            <Button onClick={handleAddVehicleHistory} className="bg-indigo-600 text-white font-normal">Add Record</Button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className="text-[10px] font-normal text-slate-700 uppercase tracking-widest">Registration</label>
            <input type="text" value={newVehicle.registration} onChange={e => setNewVehicle({...newVehicle, registration: e.target.value})}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-normal" placeholder="e.g. AB12 CDE" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-normal text-slate-700 uppercase tracking-widest">Private Use</label>
            <select value={newVehicle.privateUse} onChange={e => setNewVehicle({...newVehicle, privateUse: e.target.value})}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-normal">
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-normal text-slate-700 uppercase tracking-widest">P11D Value (£)</label>
            <input type="number" value={newVehicle.p11dValue} onChange={e => setNewVehicle({...newVehicle, p11dValue: Number(e.target.value)})}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-normal" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-normal text-slate-700 uppercase tracking-widest">Trade Up (£)</label>
            <input type="number" value={newVehicle.tradeUp} onChange={e => setNewVehicle({...newVehicle, tradeUp: Number(e.target.value)})}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-normal" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-normal text-slate-700 uppercase tracking-widest">From Date</label>
            <input type="date" value={newVehicle.fromDate} onChange={e => setNewVehicle({...newVehicle, fromDate: e.target.value})}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-normal" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-normal text-slate-700 uppercase tracking-widest">To Date</label>
            <input type="date" value={newVehicle.toDate} onChange={e => setNewVehicle({...newVehicle, toDate: e.target.value})}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-normal" />
          </div>
        </div>
      </Modal>

      {/* Asset History Modal */}
      <Modal 
        isOpen={showAssetModal} 
        onClose={() => setShowAssetModal(false)}
        title="Add Asset History"
        subtitle="Record a new asset assignment"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowAssetModal(false)}>Cancel</Button>
            <Button onClick={handleAddAssetHistory} className="bg-indigo-600 text-white font-normal">Add Record</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-6">
          <div className="space-y-1">
            <label className="text-[10px] font-normal text-slate-700 uppercase tracking-widest">Asset ID / Number</label>
            <input type="text" value={newAsset.assetId} onChange={e => setNewAsset({...newAsset, assetId: e.target.value})}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-normal" placeholder="e.g. AST-900" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-normal text-slate-700 uppercase tracking-widest">Asset Name</label>
            <input type="text" value={newAsset.name} onChange={e => setNewAsset({...newAsset, name: e.target.value})}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-normal" placeholder="e.g. iPhone 15 Pro" />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-[10px] font-normal text-slate-700 uppercase tracking-widest">From Date</label>
              <input type="date" value={newAsset.fromDate} onChange={e => setNewAsset({...newAsset, fromDate: e.target.value})}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-normal" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-normal text-slate-700 uppercase tracking-widest">To Date</label>
              <input type="date" value={newAsset.toDate} onChange={e => setNewAsset({...newAsset, toDate: e.target.value})}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-normal" />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default UserDetails;
