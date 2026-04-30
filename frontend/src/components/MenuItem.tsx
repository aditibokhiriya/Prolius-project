import React from 'react';

interface MenuItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  isCollapsed: boolean;
  onClick?: () => void;
}

const MenuItem: React.FC<MenuItemProps> = ({ icon, label, active = false, isCollapsed, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`
        relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 group cursor-pointer overflow-hidden
        ${active 
          ? 'bg-white/10 text-white shadow-[0_4px_12px_rgba(0,0,0,0.1)] border border-white/20' 
          : 'text-white/60 hover:text-white hover:bg-white/5'
        }
      `}
    >
      {/* Active Glow Effect */}
      {active && (
        <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-purple-400/20 blur-xl opacity-50" />
      )}
      
      {/* Left indicator */}
      {active && (
        <div className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-white rounded-r-full shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
      )}

      <div className={`shrink-0 transition-all duration-300 ${active ? 'text-white scale-110' : 'text-white/50 group-hover:text-white group-hover:scale-110'}`}>
        {icon}
      </div>
      
      {!isCollapsed && (
        <span className={`tracking-wide whitespace-nowrap transition-all duration-300 ${active ? 'translate-x-0' : 'group-hover:translate-x-1'}`}>
          {label}
        </span>
      )}

      {!isCollapsed && active && (
        <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,1)]" />
      )}
      
      {/* Tooltip for collapsed state */}
      {isCollapsed && (
        <div className="absolute left-full ml-4 px-3 py-2 bg-indigo-600 text-white text-xs font-medium rounded-lg opacity-0 group-hover:opacity-100 translate-x-3 group-hover:translate-x-0 transition-all duration-300 pointer-events-none shadow-xl z-50 whitespace-nowrap border border-white/10">
          {label}
          <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 bg-indigo-600 rotate-45" />
        </div>
      )}
    </div>
  );
};

export default MenuItem;
