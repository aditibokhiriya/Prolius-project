import React, { useState, useMemo, useRef } from 'react';
import { df } from './Shared';
import { Plus, Trash2, Search, X, FileText } from 'lucide-react';
import { DateRangePicker, DateRange } from './DateRangePicker';
import { VehicleImagePanel } from './VehicleImagePanel';

export const AssignmentTab = ({
  filteredAssignments,
  setShowAddAssign,
  deleteAssignment,
  vehicle,
}: {
  filteredAssignments: any[];
  setShowAddAssign: (v: boolean) => void;
  deleteAssignment: (i: number) => void;
  vehicle?: any;
}) => {
  const [dateRange, setDateRange] = useState<DateRange>({ from: '', to: '' });

  const displayed = useMemo(() => {
    if (!dateRange.from) return filteredAssignments;
    const from = new Date(dateRange.from + 'T00:00:00').getTime();
    const to   = new Date(dateRange.to   + 'T23:59:59').getTime();
    return filteredAssignments.filter(a => {
      const d = a.fromDate ? new Date(a.fromDate).getTime() : null;
      return d !== null && d >= from && d <= to;
    });
  }, [filteredAssignments, dateRange]);

  return (
    <div className="flex gap-5 animate-in fade-in duration-300" style={{ overflow: 'visible' }}>
      <div className="flex-1 min-w-0 flex flex-col gap-4" style={{ overflow: 'visible' }}>
      {/* Filter row */}
      <div className="flex items-center gap-3 flex-wrap mt-2" style={{ overflow: 'visible' }}>
        <DateRangePicker
          value={dateRange}
          onChange={r => setDateRange(r)}
          onClear={() => setDateRange({ from: '', to: '' })}
        />
        <button
          className="h-[38px] w-[38px] bg-indigo-600 text-white rounded-lg flex items-center justify-center hover:bg-indigo-700 transition-all"
        >
          <Search size={15} />
        </button>
        {dateRange.from && (
          <button
            className="h-[42px] w-[42px] border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 transition-all"
            onClick={() => setDateRange({ from: '', to: '' })}
          >
            <X size={15} />
          </button>
        )}
        <div className="flex-1" />
        <button
          onClick={() => setShowAddAssign(true)}
          className="h-[38px] px-5 bg-indigo-600 text-white rounded-lg text-[13px] font-normal hover:bg-indigo-700 flex items-center gap-2 transition-all shadow-sm"
        >
          <Plus size={14} /> Add assignment
        </button>
      </div>

      {/* Table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <table className="vd-table">
          <thead className="bg-white border-b border-slate-200">
            <tr>
              {['Division', 'Region', 'Location', 'From Date', 'To Date', 'Actions'].map(h => (
                <th key={h} className="px-5 py-3.5 text-[13px] font-normal text-slate-600 whitespace-nowrap border-b border-slate-200">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {displayed.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-[12px] text-slate-400">No assignments found</td>
              </tr>
            ) : displayed.map((a, i) => (
              <tr key={i} className="hover:bg-slate-50 transition-colors">
                <td className="px-5 py-4 text-[13px] font-normal text-slate-800">{a.division || ''}</td>
                <td className="px-5 py-4 text-[13px] text-slate-600">{a.region || ''}</td>
                <td className="px-5 py-4 text-[13px] text-slate-600">{a.location || 'N/A'}</td>
                <td className="px-5 py-4 text-[13px] text-slate-600">{df(a.fromDate) || ''}</td>
                <td className="px-5 py-4 text-[13px] text-slate-600">{a.toDate ? df(a.toDate) : 'On-going'}</td>
                <td className="px-5 py-4">
                  {a.toDate ? (
                    <FileText size={16} className="text-slate-400 hover:text-indigo-600 cursor-pointer transition-colors" />
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Viewing count */}
      {displayed.length > 0 && (
        <p className="text-[12px] text-slate-500">Viewing 1 - {displayed.length} of {displayed.length}</p>
      )}
      </div>
      {vehicle && <VehicleImagePanel vehicle={vehicle} />}
    </div>
  );
};
