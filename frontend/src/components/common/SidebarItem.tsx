import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSidebar } from '../../context/SidebarContext';

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  path: string;
  isActive: boolean;
  primaryColor?: string;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ icon, label, path, isActive, primaryColor }) => {
  const { isCollapsed, setIsCollapsed, closeMobile } = useSidebar();
  const navigate = useNavigate();

  // Click anywhere on the item → navigate
  // Click on the label text specifically → also collapse sidebar
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    closeMobile();
    navigate(path);
  };

  const handleLabelClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    closeMobile();
    navigate(path);
  };

  const activeStyle = isActive ? { backgroundColor: primaryColor || '#4f46e5' } : {};

  return (
    <a
      href={path}
      onClick={handleClick}
      className={[
        'group relative flex items-center rounded-lg cursor-pointer select-none',
        'transition-all duration-200 ease-in-out',
        isCollapsed ? 'justify-center w-10 h-10 mx-auto' : 'px-3 py-2.5 w-full gap-3',
        isActive
          ? isCollapsed
            ? 'text-white' // collapsed active: no background, just white icon
            : 'text-white shadow-sm' // expanded active: full background
          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800',
      ].join(' ')}
      style={isActive && !isCollapsed ? activeStyle : {}}
    >


      {/* Icon */}
      <span
        className={[
          'flex-shrink-0 flex items-center justify-center',
          isActive && !isCollapsed ? 'text-white' : 'text-slate-500 group-hover:text-slate-700',
        ].join(' ')}
      >
        {icon}
      </span>

      {/* Label — click collapses sidebar + navigates */}
      {!isCollapsed && (
        <span
          onClick={handleLabelClick}
          className={[
            'text-[13px] font-normal whitespace-nowrap overflow-hidden cursor-pointer',
            'transition-all duration-300 ease-in-out',
            isActive ? 'text-white' : 'text-slate-600',
          ].join(' ')}
        >
          {label}
        </span>
      )}

      {/* Tooltip — collapsed only */}
      {isCollapsed && (
        <div
          className={[
            'absolute left-full ml-3 z-[300]',
            'px-2.5 py-1.5 rounded-lg shadow-xl',
            'text-[11px] font-medium text-white whitespace-nowrap',
            'pointer-events-none',
            'opacity-0 group-hover:opacity-100',
            '-translate-x-1 group-hover:translate-x-0',
            'transition-all duration-150 ease-out',
          ].join(' ')}
          style={{ backgroundColor: primaryColor || '#4f46e5' }}
        >
          {label}
          <span
            className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 rotate-45"
            style={{ backgroundColor: primaryColor || '#4f46e5' }}
          />
        </div>
      )}
    </a>
  );
};

export default SidebarItem;
