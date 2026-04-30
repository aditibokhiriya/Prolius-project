import React, { useState, useMemo, useRef, useEffect } from 'react';
import { df } from './Shared';
import { Plus, Trash2, Download, Search, X, ChevronDown } from 'lucide-react';
import * as XLSX from 'xlsx';
import { DateRangePicker, DateRange } from './DateRangePicker';
import { VehicleImagePanel } from './VehicleImagePanel';

export const HistoryTab = ({
  filteredHistory,
  setShowAddNominated,
  deleteHistory,
  vehicle,
}: {
  filteredHistory: any[];
  setShowAddNominated: (v: boolean) => void;
  deleteHistory: (i: number) => void;
  vehicle?: any;
}) => {
  const [privateFilter, setPrivateFilter] = useState('All');
  const [dateRange, setDateRange] = useState<DateRange>({ from: '', to: '' });

  const displayed = useMemo(() => {
    return filteredHistory.filter(h => {
      const matchPrivate = privateFilter === 'All' || h.privateUse === privateFilter;
      if (!dateRange.from) return matchPrivate;
      const from = new Date(dateRange.from + 'T00:00:00').getTime();
      const to   = new Date(dateRange.to   + 'T23:59:59').getTime();
      const checkDate = (d: any) => { if (!d) return false; const t = new Date(d).getTime(); return t >= from && t <= to; };
      const matchDate = checkDate(h.fromDate) || checkDate(h.toDate);
      return matchPrivate && matchDate;
    });
  }, [filteredHistory, privateFilter, dateRange]);

  const exportExcel = () => {
    const rows = displayed.map(h => ({
      'Nominated Driver': h.driverName || '',
      'From Date': df(h.fromDate) || '',
      'To Date': h.toDate ? df(h.toDate) : 'Current',
      'Duration': h.duration || '',
      'Private Use': h.privateUse || '',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Vehicle history');
    XLSX.writeFile(wb, 'vehicle_history.xls');
  };

  return (
    <div className="flex gap-5 animate-in fade-in duration-300">
      <div className="flex-1 min-w-0 flex flex-col gap-4">
      {/* Filter row */}
      <div className="flex items-center gap-3 flex-wrap mt-2">
        {/* Private use dropdown */}
        <div className="relative flex items-center min-w-[160px]">
          <select
            value={privateFilter}
            onChange={e => setPrivateFilter(e.target.value)}
            className="h-[42px] pl-3 pr-8 border border-slate-200 rounded-lg text-[12px] text-slate-700 bg-white outline-none appearance-none w-full"
          >
            <option value="All">Private use (All)</option>
            <option value="Yes">Yes</option>
            <option value="No">No</option>
          </select>
          <ChevronDown size={13} className="absolute right-2 text-slate-500 pointer-events-none" />
        </div>

        {/* DateRangePicker — portal-based, never clipped */}
        <DateRangePicker
          value={dateRange}
          onChange={r => setDateRange(r)}
          onClear={() => setDateRange({ from: '', to: '' })}
        />

        {/* Search */}
        <button className="h-[38px] w-[38px] bg-indigo-600 text-white rounded-lg flex items-center justify-center hover:bg-indigo-700 transition-all">
          <Search size={15} />
        </button>

        {/* Clear */}
        {(privateFilter !== 'All' || dateRange.from) && (
          <button
            onClick={() => { setPrivateFilter('All'); setDateRange({ from: '', to: '' }); }}
            className="h-[42px] w-[42px] border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 transition-all"
          >
            <X size={15} />
          </button>
        )}

        <div className="flex-1" />

        <button
          onClick={exportExcel}
          className="h-[38px] px-4 border border-slate-200 rounded-lg text-[13px] font-normal text-slate-600 hover:bg-slate-50 flex items-center gap-2 transition-all"
        >
          <Download size={13} /> Export history
        </button>

        <button
          onClick={() => setShowAddNominated(true)}
          className="h-[38px] px-5 bg-indigo-600 text-white rounded-lg text-[13px] font-normal hover:bg-indigo-700 flex items-center gap-2 transition-all shadow-sm"
        >
          <Plus size={14} /> Add nominated driver
        </button>
      </div>

      {/* Table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <table className="vd-table">
          <thead className="bg-white border-b border-slate-200">
            <tr>
              {['Nominated Driver', 'From Date', 'To Date', 'Duration', 'Private Use', 'Actions'].map(h => (
                <th key={h} className="px-5 py-3.5 text-[13px] font-normal text-slate-600 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {displayed.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-[12px] text-slate-400">No information available</td>
              </tr>
            ) : displayed.map((h, i) => (
              <tr key={i} className="hover:bg-slate-50 transition-colors">
                <td className="px-5 py-4 text-[13px] font-normal text-slate-800">{h.driverName || ''}</td>
                <td className="px-5 py-4 text-[13px] text-slate-600">{df(h.fromDate) || ''}</td>
                <td className="px-5 py-4 text-[13px] text-slate-600">{h.toDate ? df(h.toDate) : 'Current'}</td>
                <td className="px-5 py-4 text-[13px] text-slate-500">{h.duration || ''}</td>
                <td className="px-5 py-4">
                  <span className={`text-[13px] font-normal ${h.privateUse === 'Yes' ? 'text-indigo-600' : 'text-slate-500'}`}>
                    {h.privateUse || ''}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <Trash2 size={16} className="text-slate-300 hover:text-rose-600 cursor-pointer transition-colors" onClick={() => deleteHistory(i)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </div>
      {vehicle && <VehicleImagePanel vehicle={vehicle} />}
    </div>
  );
};
