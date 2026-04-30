import React, { useState, useMemo } from 'react';
import { df, SBadge } from './Shared';
import { Search, X, FileText, Trash2, Loader2 } from 'lucide-react';
import { DateRangePicker, DateRange, SingleDatePicker } from './DateRangePicker';
import { VehicleImagePanel } from './VehicleImagePanel';
import { api } from '../../utils/api';

const formatDateTime = (v: any) => {
  if (!v) return '';
  try {
    const d = new Date(v);
    if (isNaN(d.getTime())) return '';
    const hh = String(d.getHours()).padStart(2,'0');
    const mm = String(d.getMinutes()).padStart(2,'0');
    const ss = String(d.getSeconds()).padStart(2,'0');
    const day = String(d.getDate()).padStart(2,'0');
    const mon = d.toLocaleString('en-GB', { month: 'short' });
    const yr = d.getFullYear();
    return `${hh}:${mm}:${ss} ${day} ${mon} ${yr}`;
  } catch { return ''; }
};

interface EditForm {
  fromDate: string;
  toDate: string;
  comments: string;
}

export const StatusTab = ({
  filteredStatusHistory,
  vehicle,
  onReload,
}: {
  filteredStatusHistory: any[];
  vehicle?: any;
  onReload?: () => void;
}) => {
  const [dateRange, setDateRange] = useState<DateRange>({ from: '', to: '' });
  const [editItem, setEditItem] = useState<any>(null);
  const [editIdx, setEditIdx] = useState<number>(-1);
  const [editForm, setEditForm] = useState<EditForm>({ fromDate: '', toDate: '', comments: '' });
  const [editStatus, setEditStatus] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  const displayed = useMemo(() => {
    // Map the actual index into the item to preserve it during updates
    const withIdx = filteredStatusHistory.map((h, idx) => ({ ...h, _originalIdx: idx }));
    if (!dateRange.from) return withIdx;
    const from = new Date(dateRange.from + 'T00:00:00').getTime();
    const to   = new Date(dateRange.to   + 'T23:59:59').getTime();
    return withIdx.filter(h => {
      const d = h.fromDate ? new Date(h.fromDate).getTime() : null;
      return d !== null && d >= from && d <= to;
    });
  }, [filteredStatusHistory, dateRange]);

  const openEdit = (h: any, idx: number) => {
    setEditItem(h);
    setEditIdx(h._originalIdx ?? idx);
    setEditStatus(h.status || 'Roadworthy');
    setEditForm({
      fromDate: h.fromDate ? new Date(h.fromDate).toISOString().split('T')[0] : '',
      toDate: h.toDate ? new Date(h.toDate).toISOString().split('T')[0] : '',
      comments: h.comments || '',
    });
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!vehicle?._id) return;
    setIsSaving(true);
    try {
      const updated = [...filteredStatusHistory];
      updated[editIdx] = {
        ...updated[editIdx],
        status: editStatus,
        fromDate: editForm.fromDate || updated[editIdx].fromDate,
        toDate: editForm.toDate || null,
        comments: editForm.comments,
        modifiedDate: new Date().toISOString(),
      };
      await api.put(`/vehicle-search/update/${vehicle._id}`, { statusHistory: updated });
      setEditItem(null);
      if (onReload) onReload();
    } catch (err) { console.error('Save failed', err); }
    finally { setIsSaving(false); }
  };

  const handleDelete = async (idx: number) => {
    if (!vehicle?._id) return;
    if (!window.confirm('Delete this status history record?')) return;
    try {
      const updated = filteredStatusHistory.filter((_, i) => i !== idx);
      await api.put(`/vehicle-search/update/${vehicle._id}`, { statusHistory: updated });
      if (onReload) onReload();
    } catch (err) { console.error('Delete failed', err); }
  };

  return (
    <div className="flex gap-4 animate-in fade-in duration-500" style={{ overflow: 'visible' }}>
      {/* Left: filter + table */}
      <div className="flex-1 min-w-0 flex flex-col gap-6" style={{ overflow: 'visible' }}>
        {/* Filter row and Stats */}
        <div className="flex items-center justify-between gap-3 flex-wrap mt-2" style={{ overflow: 'visible' }}>
          <div className="flex items-center gap-3">
            <DateRangePicker
              value={dateRange}
              onChange={r => setDateRange(r)}
              onClear={() => setDateRange({ from: '', to: '' })}
            />
            <button className="h-[38px] w-[38px] bg-indigo-600 text-white rounded-lg flex items-center justify-center hover:bg-indigo-700 transition-all shadow-sm">
              <Search size={15} />
            </button>
            {dateRange.from && (
              <button className="h-[38px] w-[38px] border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-all"
                onClick={() => setDateRange({ from: '', to: '' })}>
                <X size={15} />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-[11px] font-semibold border border-indigo-100 shadow-sm">
              {displayed.length} {displayed.length === 1 ? 'Record' : 'Records'}
            </span>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)] transition-all duration-300">
          <table className="vd-table w-full">
            <thead>
              <tr className="bg-slate-50/50">
                {['Vehicle Status', 'From Date', 'To Date', 'Modified By', 'Modified Date', 'Actions'].map(h => (
                  <th key={h} className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest py-4 px-6">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayed.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-12 text-center text-[13px] text-slate-400 font-medium italic">No status history found matching the filters</td></tr>
              ) : displayed.map((h: any, i: number) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-lg text-[12px] font-semibold tracking-tight ${(h.status || '').toLowerCase().includes('vor') ? 'bg-rose-50 text-rose-600' : (h.status || '').toLowerCase().includes('maintenance') ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>
                      {h.status || 'Roadworthy'}
                    </span>
                  </td>
                  <td className="py-4 px-6 whitespace-nowrap text-[13px] text-slate-600 font-medium">{df(h.fromDate) || ''}</td>
                  <td className="py-4 px-6 whitespace-nowrap text-[13px] text-slate-500">
                    {h.toDate ? (
                      <span className="text-slate-600">{df(h.toDate)}</span>
                    ) : (
                      <span className="text-slate-400 italic">On-going</span>
                    )}
                  </td>
                  <td className="py-4 px-6 whitespace-nowrap text-[13px] text-slate-500">{h.modifiedBy || 'System'}</td>
                  <td className="py-4 px-6 whitespace-nowrap text-[12px] text-slate-400 font-mono">{formatDateTime(h.modifiedDate || h.updatedAt)}</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <button onClick={() => openEdit(h, i)} title="Edit Record"
                        className="p-2 rounded-xl hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 transition-all duration-200">
                        <FileText size={16} />
                      </button>
                      <button onClick={() => handleDelete(i)} title="Delete Record"
                        className="p-2 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-all duration-200">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* Right: registration plate + images */}
      {vehicle && <VehicleImagePanel vehicle={vehicle} />}

      {/* Edit Modal */}
      {editItem && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[1000] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[28px] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] border border-slate-100 transform animate-in slide-in-from-bottom-6 duration-500">
            {/* Header */}
            <div className="px-8 py-7 border-b border-slate-50 flex items-center justify-between bg-white">
              <div className="flex flex-col gap-1.5">
                <h3 className="text-[18px] font-bold text-slate-900 tracking-tight">Edit Status History</h3>
                <p className="text-[12px] text-slate-400 font-medium">Refine the chronological record for this vehicle.</p>
              </div>
              <button onClick={() => setEditItem(null)} 
                className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-50 text-slate-300 hover:text-slate-600 transition-all">
                <X size={22} />
              </button>
            </div>

            <div className="p-8 flex flex-col gap-7">
              {/* Status Selection */}
              <div className="flex flex-col gap-2.5">
                <label className="text-[13px] font-bold text-slate-700 ml-1">Vehicle Status</label>
                <div className="flex gap-2">
                  {['Roadworthy', 'VOR', 'Maintenance'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setEditStatus(s)}
                      className={`flex-1 py-3 rounded-xl text-[13px] font-semibold transition-all border ${
                        editStatus === s 
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-600/20' 
                          : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-400 hover:text-indigo-600'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* From date */}
              <div className="flex flex-col gap-2.5">
                <label className="text-[13px] font-bold text-slate-700 ml-1">From date <span className="text-rose-500">*</span></label>
                <div className="relative group">
                  <SingleDatePicker
                    value={editForm.fromDate}
                    onChange={v => setEditForm(p => ({ ...p, fromDate: v }))}
                    placeholder="Select start date"
                  />
                </div>
              </div>

              {/* To date */}
              <div className="flex flex-col gap-2.5">
                <label className="text-[13px] font-bold text-slate-700 ml-1">To date</label>
                <div className="relative group">
                  <SingleDatePicker
                    value={editForm.toDate}
                    onChange={v => setEditForm(p => ({ ...p, toDate: v }))}
                    placeholder="Select end date (optional)"
                  />
                </div>
              </div>

              {/* Comments */}
              <div className="flex flex-col gap-2.5">
                <label className="text-[13px] font-bold text-slate-700 ml-1">Internal Comments</label>
                <textarea
                  placeholder="Details about this status change..."
                  value={editForm.comments}
                  onChange={e => setEditForm(p => ({ ...p, comments: e.target.value }))}
                  rows={4}
                  className="w-full px-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl text-[14px] text-slate-700 outline-none focus:border-slate-400 focus:bg-white focus:ring-4 focus:ring-slate-500/5 transition-all duration-300 resize-none hover:border-slate-300 placeholder:text-slate-300"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 pb-8 flex items-center gap-4">
              <button onClick={() => setEditItem(null)}
                className="flex-1 py-4 bg-slate-100 rounded-2xl text-[14px] font-bold text-slate-500 hover:bg-slate-200 hover:text-slate-700 transition-all duration-300">
                Cancel
              </button>
              <button onClick={handleSave} disabled={isSaving || !editForm.fromDate}
                className="flex-[1.5] py-4 bg-indigo-600 text-white rounded-2xl text-[14px] font-bold hover:bg-indigo-700 transition-all duration-300 shadow-xl shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                {isSaving ? <Loader2 size={18} className="animate-spin" /> : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
