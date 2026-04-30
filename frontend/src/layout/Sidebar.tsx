import React from 'react';
import { useLocation } from 'react-router-dom';
import {
  Home,
  BarChart3,
  Settings,
  CalendarDays,
  Truck,
  Package,
  Wrench,
  Users,
  ClipboardCheck,
  ShieldCheck,
  MessageSquare,
  Search,
  Layers,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Logo from '../components/Logo';
import SidebarItem from '../components/common/SidebarItem';
import { useSidebar } from '../context/SidebarContext';
import { useSettings } from '../context/SettingsContext';

// Custom CheckSquare icon
const CheckSquareIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 11 12 14 22 4" />
    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
  </svg>
);

// All menu items — dynamic, no static data
const menuItems = [
  { icon: <Home size={18} />,             label: 'Dashboard',           path: '/dashboard' },
  { icon: <CalendarDays size={18} />,     label: 'Fleet Planning',      path: '/fleet-planning' },
  { icon: <ClipboardCheck size={18} />,   label: 'Vehicle Checks',      path: '/checks' },
  { icon: <Truck size={18} />,            label: 'Vehicle Defects',     path: '/defects' },
  { icon: <AlertTriangle size={18} />,    label: 'Reported Incidents',  path: '/incidents' },
  { icon: <Layers size={18} />,           label: 'Vehicle Profiles',    path: '/vehicle-profiles' },
  { icon: <Search size={18} />,           label: 'Vehicle Search',      path: '/vehicle-search' },
  { icon: <CheckSquareIcon size={18} />,  label: 'Asset Checks',        path: '/asset-checks' },
  { icon: <Package size={18} />,          label: 'Asset Defects',       path: '/asset-defects' },
  { icon: <Layers size={18} />,           label: 'Asset Profiles',      path: '/asset-profiles' },
  { icon: <Search size={18} />,           label: 'Asset Search',        path: '/asset-search' },
  { icon: <MessageSquare size={18} />,    label: 'Messaging',           path: '/messaging' },
  { icon: <Wrench size={18} />,           label: 'Workshops',           path: '/workshops' },
  { icon: <ShieldCheck size={18} />,      label: 'Earned Recognition',  path: '/recognition' },
  { icon: <BarChart3 size={18} />,        label: 'Reports',             path: '/reports' },
  { icon: <Users size={18} />,            label: 'User Management',     path: '/user-management' },
  { icon: <Settings size={18} />,         label: 'Settings',            path: '/settings' },
];

const Sidebar: React.FC = () => {
  const { primaryColor } = useSettings();
  const location = useLocation();
  const { isCollapsed, isMobileOpen, toggleSidebar, closeMobile } = useSidebar();

  const isActive = (path: string) => {
    const [pathname, search] = path.split('?');
    if (search) {
      return location.pathname === pathname && location.search === `?${search}`;
    }
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <>
      {/* ── Mobile overlay backdrop ── */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={closeMobile}
        />
      )}

      {/* ── Sidebar panel ── */}
      <aside
        className={[
          'h-screen bg-white border-r border-slate-100 flex flex-col flex-shrink-0 z-50 relative overflow-x-hidden',
          'transition-[width] duration-300 ease-in-out',
          isCollapsed ? 'w-[64px]' : 'w-[220px]',
          'fixed md:sticky top-0 self-start',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
          'transition-transform md:transition-[width] duration-300 ease-in-out',
        ].join(' ')}
      >
        {/* ── Logo + Toggle button row ── */}
        <div className={[
          'flex items-center h-14 flex-shrink-0',
          isCollapsed ? 'justify-center px-2' : 'justify-between px-3',
        ].join(' ')}>
          {/* Logo */}
          <Logo iconOnly={isCollapsed} />

          {/* Toggle button — only show when expanded (collapsed has it below divider) */}
          {!isCollapsed && (
            <button
              onClick={toggleSidebar}
              className="hidden md:flex items-center justify-center w-6 h-6 rounded-md bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 transition-all duration-200 flex-shrink-0"
              title="Collapse sidebar"
            >
              <ChevronLeft size={12} strokeWidth={2.5} />
            </button>
          )}
        </div>

        {/* Thin divider */}
        <div className="mx-3 h-px bg-slate-100 flex-shrink-0" />

        {/* Expand button when collapsed — sits just below divider, centered */}
        {isCollapsed && (
          <div className="flex justify-center py-1 flex-shrink-0">
            <button
              onClick={toggleSidebar}
              className="hidden md:flex items-center justify-center w-5 h-5 rounded bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-all duration-200 overflow-hidden"
              title="Expand sidebar"
            >
              <ChevronRight size={10} strokeWidth={2} />
            </button>
          </div>
        )}

        {/* ── Navigation list — scrollbar hidden, no gap ── */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-1 px-2 space-y-0.5 scrollbar-none">
          {menuItems.map((item, idx) => (
            <SidebarItem
              key={idx}
              icon={item.icon}
              label={item.label}
              path={item.path}
              isActive={isActive(item.path)}
              primaryColor={primaryColor}
            />
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
