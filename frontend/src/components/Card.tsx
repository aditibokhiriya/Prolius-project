import React from 'react';

interface CardProps {
  title?: string;
  value?: string | number;
  icon?: React.ReactNode;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  gradient?: 'blue' | 'green' | 'orange' | 'red' | 'white' | 'light-blue' | 'light-green' | 'light-red' | 'light-orange' | 'emerald' | 'rose' | 'amber' | 'indigo' | 'indigo-dark';
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
  isActive?: boolean;
  isDashboard?: boolean;
}

const Card: React.FC<CardProps> = ({ 
  title, 
  value, 
  icon, 
  trend, 
  gradient = 'white', 
  children,
  className = '',
  onClick,
  isActive = false,
  isDashboard = false
}) => {
  // Gradient styles matching reference image: blue, orange, green, red-coral
  const gradients: Record<string, string> = {
    blue:          'bg-gradient-to-r from-[#4a90d9] to-[#357abd] text-white shadow-md shadow-blue-400/30',
    green:         'bg-gradient-to-r from-[#3cb87a] to-[#27a065] text-white shadow-md shadow-emerald-400/30',
    orange:        'bg-gradient-to-r from-[#f5a623] to-[#e8941a] text-white shadow-md shadow-amber-400/30',
    red:           'bg-gradient-to-r from-[#e8605a] to-[#d94f49] text-white shadow-md shadow-rose-400/30',
    white:         'bg-gradient-to-r from-[#4a90d9] to-[#357abd] text-white shadow-md shadow-blue-400/30',
    'light-blue':  'bg-gradient-to-r from-[#4a90d9] to-[#357abd] text-white shadow-md shadow-blue-400/30',
    'light-green': 'bg-gradient-to-r from-[#3cb87a] to-[#27a065] text-white shadow-md shadow-emerald-400/30',
    'light-red':   'bg-gradient-to-r from-[#e8605a] to-[#d94f49] text-white shadow-md shadow-rose-400/30',
    'light-orange':'bg-gradient-to-r from-[#f5a623] to-[#e8941a] text-white shadow-md shadow-amber-400/30',
    emerald:       'bg-gradient-to-r from-[#3cb87a] to-[#27a065] text-white shadow-md shadow-emerald-400/30',
    rose:          'bg-gradient-to-r from-[#e8605a] to-[#d94f49] text-white shadow-md shadow-rose-400/30',
    amber:         'bg-gradient-to-r from-[#f5a623] to-[#e8941a] text-white shadow-md shadow-amber-400/30',
    indigo:        'bg-gradient-to-r from-[#4a90d9] to-[#357abd] text-white shadow-md shadow-blue-400/30',
    'indigo-dark': 'bg-gradient-to-r from-[#4a90d9] to-[#357abd] text-white shadow-md shadow-blue-400/30',
  };

  return (
    <div 
      onClick={onClick}
      className={`
        rounded-xl flex flex-col transition-all duration-200 border-0
        ${isDashboard ? 'px-3 py-2.5 min-h-[64px]' : 'px-3 py-2.5 min-h-[64px]'}
        ${onClick ? 'cursor-pointer hover:opacity-90 hover:-translate-y-0.5 active:scale-95' : ''}
        ${isActive ? 'ring-2 ring-white/40 ring-offset-1 scale-[1.02] z-10' : ''}
        ${gradients[gradient] || gradients.white} 
        ${className}
      `}
    >
      {/* Top Row: Title and Icon */}
      <div className="flex items-start justify-between mb-1">
        <span className="font-normal uppercase tracking-[0.1em] text-[9px] text-white/70">
          {title}
        </span>
        {icon && React.isValidElement(icon) && (
          <div className="p-1 rounded-lg bg-white/15 text-white/90">
            {React.cloneElement(icon as React.ReactElement<any>, { size: 13 })}
          </div>
        )}
      </div>

      {/* Value and Trend */}
      {(value !== undefined || trend) && (
        <div className="flex items-end justify-between mt-auto">
          <div className="flex flex-col gap-0.5">
            <h3 className="font-normal leading-none tracking-tight text-xl text-white">{value}</h3>
            {trend && (
              <span className="mt-0.5 px-1.5 py-0.5 rounded text-[9px] font-normal bg-white/15 text-white/80 w-fit">
                {trend.value}
              </span>
            )}
          </div>
        </div>
      )}
      
      {children && <div className="mt-1.5 text-sm flex-1">{children}</div>}
    </div>
  );
};

export default Card;
