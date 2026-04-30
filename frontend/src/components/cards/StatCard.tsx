import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  colorScheme?: 'indigo' | 'emerald' | 'rose' | 'amber' | 'sky' | 'violet';
}

const StatCard: React.FC<StatCardProps> = ({ 
  label, 
  value, 
  icon: Icon, 
  trend, 
  colorScheme = 'indigo' 
}) => {
  const schemes = {
    indigo: {
      bg: 'bg-indigo-50/50',
      border: 'border-indigo-100',
      iconBg: 'bg-indigo-100',
      iconColor: 'text-indigo-600',
      valueColor: 'text-indigo-900',
      labelColor: 'text-indigo-400',
      trendColor: 'text-indigo-500',
      trendBg: 'bg-indigo-100/50',
    },
    emerald: {
      bg: 'bg-emerald-50/50',
      border: 'border-emerald-100',
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
      valueColor: 'text-emerald-900',
      labelColor: 'text-emerald-400',
      trendColor: 'text-emerald-500',
      trendBg: 'bg-emerald-100/50',
    },
    rose: {
      bg: 'bg-rose-50/50',
      border: 'border-rose-100',
      iconBg: 'bg-rose-100',
      iconColor: 'text-rose-600',
      valueColor: 'text-rose-900',
      labelColor: 'text-rose-400',
      trendColor: 'text-rose-500',
      trendBg: 'bg-rose-100/50',
    },
    amber: {
      bg: 'bg-amber-50/50',
      border: 'border-amber-100',
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      valueColor: 'text-amber-900',
      labelColor: 'text-amber-400',
      trendColor: 'text-amber-500',
      trendBg: 'bg-amber-100/50',
    },
    sky: {
      bg: 'bg-sky-50/50',
      border: 'border-sky-100',
      iconBg: 'bg-sky-100',
      iconColor: 'text-sky-600',
      valueColor: 'text-sky-900',
      labelColor: 'text-sky-400',
      trendColor: 'text-sky-500',
      trendBg: 'bg-sky-100/50',
    },
    violet: {
      bg: 'bg-violet-50/50',
      border: 'border-violet-100',
      iconBg: 'bg-violet-100',
      iconColor: 'text-violet-600',
      valueColor: 'text-violet-900',
      labelColor: 'text-violet-400',
      trendColor: 'text-violet-500',
      trendBg: 'bg-violet-100/50',
    },
  };

  const s = schemes[colorScheme];
  const valueColor = 'text-slate-900'; // Hardcode black for value as per request
  const labelColor = 'text-slate-900'; // Hardcode black for label as per request

  return (
    <div className={`p-4 rounded-2xl ${s.bg} border ${s.border} shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-1 group flex flex-col justify-between h-full min-h-[110px]`}>
      <div className="flex justify-between items-start mb-2">
        <div className={`p-2 ${s.iconBg} rounded-xl group-hover:scale-110 transition-transform duration-300`}>
          <Icon size={18} className={s.iconColor} />
        </div>
        {trend && (
          <div className={`px-2 py-0.5 rounded-lg ${s.trendBg} flex items-center`}>
            <span className={`text-[10px] font-semibold ${s.trendColor} tracking-tight`}>{trend}</span>
          </div>
        )}
      </div>
      <div>
        <p className={`text-[9px] font-semibold uppercase tracking-[0.1em] ${labelColor} mb-1 opacity-60`}>{label}</p>
        <h3 className={`text-xl font-semibold ${valueColor} tracking-tighter leading-none`}>{value}</h3>
      </div>
    </div>
  );
};

export default StatCard;
