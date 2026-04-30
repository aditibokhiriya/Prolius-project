import React from 'react';
import { LucideIcon } from 'lucide-react';

interface SummaryCardProps {
  label: string;
  value: string | number;
  trend?: string;
  icon: LucideIcon;
  gradient: 'blue' | 'green' | 'orange' | 'red' | 'white' | string;
  isActive?: boolean;
  onClick?: () => void;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ 
  label, 
  value, 
  trend = '', 
  icon: Icon, 
  gradient,
  isActive = false,
  onClick
}) => {
  const gradients: Record<string, string> = {
    blue: 'bg-gradient-card-blue text-white',
    green: 'bg-gradient-card-green text-white',
    orange: 'bg-gradient-card-orange text-white',
    red: 'bg-gradient-card-red text-white',
    purple: 'bg-gradient-card-purple text-white',
    gray: 'bg-gradient-card-purple text-white',
    white: 'bg-white text-gray-800 shadow-sm border border-indigo-200',
  };

  const bgClass = gradients[gradient] || (gradient.startsWith('bg-') ? `${gradient} text-white` : gradient);
  const isWhite = gradient === 'white';

  return (
    <div 
      onClick={onClick}
      className={`
        relative overflow-hidden rounded-2xl p-3.5 flex flex-col justify-between transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 cursor-pointer min-h-[90px] shadow-sm
        ${bgClass}
        ${isActive ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-50 shadow-xl' : ''}
      `}
    >
      {/* Top Row: Label and Icon */}
      <div className="flex justify-between items-start mb-0.5 px-0.5">
        <span className={`text-[9px] font-medium uppercase tracking-[0.2em] leading-none ${isWhite ? 'text-slate-900' : 'text-white'}`}>
          {label}
        </span>
        <div className={`${isWhite ? 'text-slate-900' : 'text-white opacity-70'}`}>
          <Icon size={16} />
        </div>
      </div>

      {/* Bottom Row: Value and Trend */}
      <div className="flex items-end justify-between px-0.5">
        <h3 className={`text-2xl font-medium leading-none ${isWhite ? 'text-slate-900' : 'text-white'} tracking-tight`}>
          {value}
        </h3>
        {trend && (
          <div className={`px-1.5 py-0.5 rounded-lg backdrop-blur-md ${isWhite ? 'bg-slate-100' : 'bg-white/25'}`}>
            <span className={`text-[9px] font-medium whitespace-nowrap flex items-center gap-1 ${isWhite ? 'text-slate-900' : 'text-white'}`}>
              {trend.startsWith('+') || trend.includes('↑') ? '↑' : '↓'} {trend.replace(/[+-↑↓]/g, '').trim()}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default SummaryCard;
