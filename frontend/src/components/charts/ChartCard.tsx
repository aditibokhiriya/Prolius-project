import React from 'react';
import BaseChart from '../Chart';
import type { ApexOptions } from 'apexcharts';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  type: 'bar' | 'line' | 'area' | 'donut' | 'pie' | 'radialBar';
  options: ApexOptions;
  series: any[];
  height?: number;
  colorScheme?: 'indigo' | 'emerald' | 'amber' | 'rose';
}

const ChartCard: React.FC<ChartCardProps> = ({ 
  title, 
  subtitle, 
  type, 
  options, 
  series, 
  height = 300,
  colorScheme = 'indigo'
}) => {
  const accentColors = {
    indigo: 'from-indigo-500 to-violet-600',
    emerald: 'from-emerald-500 to-teal-600',
    amber: 'from-amber-400 to-orange-500',
    rose: 'from-rose-500 to-pink-600',
  };

  return (
    <div className="bg-white rounded-xl shadow-xl p-8 transition-all hover:shadow-2xl">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className={`w-2 h-8 rounded-full bg-gradient-to-b ${accentColors[colorScheme]}`} />
          <div>
            <h3 className="text-sm font-medium text-slate-800 uppercase tracking-[0.15em]">{title}</h3>
            {subtitle && <p className="text-[10px] font-medium text-slate-700 uppercase tracking-widest mt-0.5">{subtitle}</p>}
          </div>
        </div>
      </div>
      <div style={{ height: `${height}px` }}>
        <BaseChart type={type} options={options} series={series} height={height} />
      </div>
    </div>
  );
};

export default ChartCard;
