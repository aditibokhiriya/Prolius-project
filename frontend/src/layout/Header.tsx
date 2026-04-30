import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Bell, 
  User, 
  CloudSun, 
  Clock as ClockIcon, 
  Calendar, 
  ChevronDown, 
  Home, 
  CalendarDays, 
  ClipboardCheck, 
  Truck, 
  AlertTriangle, 
  CheckSquare, 
  Package, 
  FileText, 
  Zap, 
  Wrench, 
  MessageSquare, 
  Crown, 
  BarChart3, 
  Users, 
  Settings as SettingsIcon 
} from 'lucide-react';
import { useSearch } from '../context/SearchContext';
import { useSettings } from '../context/SettingsContext';
import { useSidebar } from '../context/SidebarContext';
import { api } from '../utils/api';

// Mobile hamburger button â€” only visible on small screens
const MobileMenuButton: React.FC = () => {
  const { openMobile } = useSidebar();
  return (
    <button
      onClick={openMobile}
      className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg hover:bg-slate-100 transition-all text-slate-500 flex-shrink-0"
      aria-label="Open menu"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="3" y1="6" x2="21" y2="6" />
        <line x1="3" y1="12" x2="21" y2="12" />
        <line x1="3" y1="18" x2="21" y2="18" />
      </svg>
    </button>
  );
};

const Header = () => {
  const { proliusUrl } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();
  const [time, setTime] = useState(new Date());
  const [user, setUser] = useState<any>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (e) {
        console.error('Failed to parse user data');
      }
    }
    
    // Fetch notifications/alerts count
    const fetchAlerts = async () => {
      try {
        const defects = await api.get('/defects');
        const activeDefects = defects.filter((d: any) => d.status !== 'Resolved');
        setAlerts(activeDefects);
      } catch (err) {
        console.error('Failed to fetch alerts', err);
      }
    };
    fetchAlerts();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-GB', { hour12: false });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-GB', { 
      weekday: 'short', 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
  };
  
  const getPageInfo = () => {
    const path = location.pathname;
    const map: Record<string, { title: string; icon: React.ReactNode }> = {
      '/dashboard':        { title: 'Dashboard',           icon: <Home size={18} className="text-blue-500" /> },
      '/fleet-planning': { title: 'Fleet Planning',      icon: <CalendarDays size={18} className="text-blue-500" /> },
      '/checks':           { title: 'Vehicle Checks',      icon: <ClipboardCheck size={18} className="text-blue-500" /> },
      '/defects':          { title: 'Vehicle Defects',     icon: <Truck size={18} className="text-blue-500" /> },
      '/asset-checks':     { title: 'Asset Checks',        icon: <CheckSquare size={18} className="text-blue-500" /> },
      '/asset-defects':    { title: 'Asset Defects',       icon: <AlertTriangle size={18} className="text-blue-500" /> },
      '/asset-profiles':   { title: 'Asset Profiles',      icon: <Package size={18} className="text-blue-500" /> },
      '/asset-search':     { title: 'Asset Search',        icon: <Package size={18} className="text-blue-500" /> },
      '/asset-planning':   { title: 'Asset Planning',      icon: <CalendarDays size={18} className="text-blue-500" /> },
      '/vehicle-search':   { title: 'Vehicle Search',      icon: <Truck size={18} className="text-blue-500" /> },
      '/vehicle-profiles': { title: 'Vehicle Profiles',    icon: <Truck size={18} className="text-blue-500" /> },
      '/workshops':        { title: 'Workshops',           icon: <Wrench size={18} className="text-blue-500" /> },
      '/messaging':        { title: 'Communication Hub',   icon: <MessageSquare size={18} className="text-blue-500" /> },
      '/recognition':      { title: 'Earned Recognition',  icon: <Crown size={18} className="text-blue-500" /> },
      '/recognition/issues': { title: 'Reported Issues',  icon: <AlertTriangle size={18} className="text-blue-500" /> },
      '/reports':          { title: 'Reports',             icon: <BarChart3 size={18} className="text-blue-500" /> },
      '/user-management':  { title: 'User Management',     icon: <Users size={18} className="text-blue-500" /> },
      '/incidents':        { title: 'Incidents',           icon: <AlertTriangle size={18} className="text-blue-500" /> },
      '/settings':         { title: 'Settings',            icon: <SettingsIcon size={18} className="text-blue-500" /> },
    };
    for (const key of Object.keys(map)) {
      if (path === key || path.startsWith(key + '/')) return map[key];
    }
    return { title: 'Fleet Intelligence', icon: <Zap size={18} className="text-blue-500" /> };
  };

  const pageInfo = getPageInfo();

  return (
    <header className="h-12 bg-blue-50 border-b border-blue-100 flex items-center justify-between px-4 sticky top-0 z-50">
      {/* Mobile hamburger â€” only on small screens */}
      <MobileMenuButton />

      {/* Page Title â€” icon + name matching active menu item */}
      <div className="flex-1 px-2 flex items-center">
        <h2 className="text-[16px] font-semibold text-blue-700 tracking-tight flex items-center gap-2">
          {pageInfo.icon}
          {pageInfo.title}
        </h2>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-1">
        
        {/* Notifications */}
        <button className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-blue-100 transition-all text-blue-500 relative">
          <Bell size={15} />
          {alerts.length > 0 && (
            <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-blue-600 rounded-full border border-white" />
          )}
        </button>

        <div className="w-px h-4 bg-blue-200 mx-0.5" />

        {/* Weather */}
        <div className="h-7 px-2 flex items-center gap-1.5 bg-amber-50 rounded-lg border border-amber-100 cursor-pointer">
          <CloudSun size={13} className="text-amber-500" />
          <span className="text-[11px] font-semibold text-amber-600">17Â°C</span>
        </div>

        {/* Clock */}
        <div className="h-7 px-2 flex items-center gap-1.5 bg-indigo-50 rounded-lg border border-indigo-100 cursor-pointer">
          <ClockIcon size={13} className="text-indigo-500" />
          <span className="text-[11px] font-semibold text-indigo-600 tabular-nums">
            {formatTime(time)}
          </span>
        </div>

        {/* Date */}
        <div className="h-7 px-2 flex items-center gap-1.5 bg-emerald-50 rounded-lg border border-emerald-100 cursor-pointer text-emerald-600">
          <Calendar size={13} />
          <span className="text-[11px] font-semibold">
            {formatDate(time)}
          </span>
        </div>

        <div className="w-px h-4 bg-blue-200 mx-0.5" />

        {/* User Profile */}
        <div className="relative group">
          <div 
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            className="flex items-center gap-1.5 pl-1 pr-1.5 py-0.5 rounded-lg hover:bg-blue-100 transition-all cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white">
               <User size={14} />
            </div>
            <div className="hidden md:flex flex-col">
              <div className="flex items-center gap-0.5">
                <span className="text-[11px] font-medium text-blue-700 leading-tight">System</span>
                <ChevronDown size={10} className="text-blue-400" />
              </div>
              <span className="text-[9px] font-normal text-blue-400 uppercase tracking-tighter">ADMINISTRATOR</span>
            </div>
          </div>
          
          {showUserDropdown && (
            <div className="absolute top-12 right-0 w-48 bg-white rounded-xl shadow-2xl border border-slate-200 p-1.5 z-[100] animate-in fade-in slide-in-from-top-2">
               <a 
                 href={proliusUrl} 
                 target="_blank" 
                 rel="noopener noreferrer"
                 className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-50 text-[11px] font-normal text-slate-700 transition-all border-b border-slate-100 mb-1"
               >
                 <Zap size={14} className="text-indigo-500" />
                 Go to Portal
               </a>
               <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-rose-50 text-[11px] font-normal text-rose-600 transition-all">
                Sign Out
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};

export default Header;

