import React from 'react';
import { Lock, AlertCircle, TrendingUp } from 'lucide-react';

export interface MetricCell {
  value: string;
  status: 'success' | 'warning' | 'danger' | 'empty';
}

export interface MetricRow {
  code: string;
  description: string;
  periods: MetricCell[];
}

export interface PeriodHeader {
  number: number | string;
  year: string;
  state: 'locked' | 'action' | 'none';
}

export interface MetricGridProps {
  title?: string;
  headers: PeriodHeader[];
  rows: MetricRow[];
}

const MetricGrid: React.FC<MetricGridProps> = ({ title, headers, rows }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-700">
      {title && (
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between">
          <h2 className="text-sm font-medium text-slate-800 flex items-center gap-2 uppercase tracking-wide">
            <TrendingUp size={16} className="text-indigo-500" />
            {title}
          </h2>
        </div>
      )}

      <div className="w-full overflow-x-auto custom-scrollbar">
        <table className="standard-table min-w-[1000px]">
          <thead>
            {/* Row 1: Reporting Period */}
            <tr className="standard-table-row-alt">
              <th className="standard-table-header w-[250px]">
                <div className="flex justify-end">Reporting Period (00)</div>
              </th>
              {headers.map((h, i) => (
                <th key={`p-${i}`} className="standard-table-header text-center min-w-[80px]">
                  {h.number}
                </th>
              ))}
            </tr>
            
            {/* Row 2: Year */}
            <tr className="standard-table-row-alt">
              <th className="standard-table-header">
                 <div className="flex justify-end text-[10px]">Year (0000)</div>
              </th>
              {headers.map((h, i) => (
                <th key={`y-${i}`} className="standard-table-header text-center text-[10px]">
                  {h.year}
                </th>
              ))}
            </tr>

            {/* Row 3: Period Status */}
            <tr className="standard-table-row-alt">
              <th className="standard-table-header">
                <div className="flex justify-end text-[10px]">Period Status</div>
              </th>
              {headers.map((h, i) => (
                <th key={`s-${i}`} className="standard-table-header text-center">
                  {h.state === 'locked' && (
                    <div className="flex justify-center text-slate-700" title="Locked">
                      <Lock size={12} />
                    </div>
                  )}
                  {h.state === 'action' && (
                    <div className="flex justify-center">
                      <span className="text-[10px] font-normal text-indigo-500 uppercase tracking-widest cursor-pointer hover:text-indigo-700 transition-colors">Action</span>
                    </div>
                  )}
                  {h.state === 'none' && (
                    <span className="text-slate-300">-</span>
                  )}
                </th>
              ))}
            </tr>

            {/* Row 4: Column Headers for Code/Description */}
            <tr>
              <th className="standard-table-header">
                <div className="flex items-center gap-6 px-1">
                  <span className="w-8">Code</span>
                  <span className="flex-1">Description</span>
                </div>
              </th>
              <th colSpan={headers.length} className="standard-table-header"></th>
            </tr>
          </thead>
          
          <tbody>
            {rows.map((row, idx) => (
              <tr key={idx} className={idx % 2 === 0 ? 'standard-table-row group' : 'standard-table-row-alt group'}>
                <td className="standard-table-cell bg-white/50 group-hover:bg-slate-50/50 transition-colors">
                  <div className="flex items-center gap-6">
                    <span className="text-xs font-normal text-slate-700 w-8">{row.code}</span>
                    <span className="text-xs font-normal text-slate-600 flex-1">{row.description}</span>
                  </div>
                </td>
                
                {row.periods.map((period, pIdx) => (
                  <td key={pIdx} className="standard-table-cell p-1.5 text-center relative">
                    {period.status === 'empty' ? (
                      <span className="text-slate-300">-</span>
                    ) : (
                      <div className={`
                        w-full h-full min-h-[28px] flex items-center justify-center rounded-lg text-[10px] font-normal tracking-wide transition-all
                        ${period.status === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100/50 shadow-sm' : ''}
                        ${period.status === 'warning' ? 'bg-amber-50 text-amber-700 border border-slate-200 shadow-sm' : ''}
                        ${period.status === 'danger' ? 'bg-rose-50 text-rose-700 border border-slate-200 shadow-sm' : ''}
                      `}>
                        {period.value}
                      </div>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-6 py-3 bg-slate-50/30 border-t border-slate-200">
        <div className="flex items-start gap-2 text-black">
           <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
           <p className="text-[10px] font-normal tracking-wide">Please note that any changes you make to your reports will be updated the next day.</p>
        </div>
      </div>
    </div>
  );
};

export default MetricGrid;
