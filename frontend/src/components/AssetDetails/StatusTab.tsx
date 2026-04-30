import React, { useState } from 'react';
import { FileText, Trash2, X, Loader2 } from 'lucide-react';
import { api } from '../../utils/api';
import { df } from './AssetDetailsHelpers';

interface StatusTabProps {
  asset: any;
  statusHistory: any[];
  load: (silent?: boolean) => Promise<void>;
  assetId: string;
}

/* ── shared styles matching VehicleEdit ─────────────────────────────── */
const inp = "w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-900 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all bg-white";

const StatusTab: React.FC<StatusTabProps> = ({ asset, statusHistory, load, assetId }) => {
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const openEdit = (r: any) => {
    setFromDate(r.fromDate ? new Date(r.fromDate).toISOString().split('T')[0] : '');
    setToDate(r.toDate   ? new Date(r.toDate).toISOString().split('T')[0]   : '');
    setEditingRecord(r);
  };

  const closeModal = () => {
    setEditingRecord(null);
    setFromDate('');
    setToDate('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord) return;
    setIsSaving(true);
    try {
      if (editingRecord._id) {
        await api.put(`/asset-status-history/${editingRecord._id}`, {
          fromDate,
          toDate: toDate || null,
          modifiedBy: 'System User',
        });
      } else {
        await api.post('/asset-status-history', {
          assetId,
          assetNumber: asset?.assetNumber,
          assetStatus: editingRecord.assetStatus || asset?.status || 'Roadworthy',
          fromDate,
          toDate: toDate || null,
          modifiedBy: 'System User',
        });
      }
      await load(true);
      closeModal();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (r: any) => {
    if (!r._id) return;
    if (!window.confirm('Delete this status record?')) return;
    try {
      await api.delete(`/asset-status-history/${r._id}`);
      await load(true);
    } catch (err) { console.error(err); }
  };

  const calcDuration = (from: string, to: string) => {
    if (!from) return '';
    const start = new Date(from);
    if (isNaN(start.getTime())) return '';
    const end = to ? new Date(to) : new Date();
    const days = Math.floor((end.getTime() - start.getTime()) / 86400000);
    if (days < 0) return '0 days';
    return `${days} day${days !== 1 ? 's' : ''}`;
  };

  const statusColor = (s: string) => {
    const v = (s || '').toLowerCase();
    if (v.includes('vor')) return 'text-rose-500';
    if (v.includes('maintenance')) return 'text-amber-500';
    return 'text-emerald-600';
  };

  const rows: any[] = statusHistory.length > 0
    ? statusHistory
    : [{
        _synthetic: true,
        assetStatus: asset?.status || 'Roadworthy',
        fromDate: asset?.createdAt || '',
        toDate: '',
        modifiedBy: asset?.createdBy || 'System',
      }];

  return (
    <>
      {/* Modal — VehicleEdit design, position:fixed bypasses overflow:hidden */}
      {editingRecord !== null && (
        <div
          onClick={closeModal}
          style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.4)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-xl border border-slate-200 shadow-2xl overflow-hidden"
          >
            {/* Header — blue-50 like VehicleEdit section headers */}
            <div className="px-5 py-3 border-b border-blue-100 bg-blue-50 flex items-center justify-between">
              <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Edit Asset Status History</h3>
              <button type="button" onClick={closeModal} className="text-slate-400 hover:text-slate-700 transition-colors">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 flex flex-col gap-4">
              {/* From Date */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-semibold text-slate-800 uppercase tracking-widest">
                  From Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={e => setFromDate(e.target.value)}
                  required
                  className={inp}
                />
              </div>

              {/* To Date */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-semibold text-slate-800 uppercase tracking-widest">To Date</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={e => setToDate(e.target.value)}
                  className={inp}
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 py-2.5 border border-slate-200 bg-white rounded-lg text-[11px] font-semibold text-slate-600 uppercase tracking-widest hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || !fromDate}
                  className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg text-[11px] font-semibold uppercase tracking-widest hover:bg-blue-700 transition-all disabled:opacity-60 disabled:pointer-events-none flex items-center justify-center gap-2"
                >
                  {isSaving && <Loader2 size={12} className="animate-spin" />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="animate-in fade-in duration-300 flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="text-[14px] font-semibold text-slate-800">Status History</h3>
          <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[11px] font-medium border border-indigo-100">
            {rows.length} {rows.length === 1 ? 'Record' : 'Records'}
          </span>
        </div>

        {/* Table */}
        <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <table className="vd-table">
            <thead>
              <tr>
                {['Status', 'From Date', 'To Date', 'Duration', 'Modified By', 'Actions'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r: any, i: number) => {
                const statusVal = r.assetStatus || r.status || 'Roadworthy';
                return (
                  <tr key={i}>
                    <td className="whitespace-nowrap">
                      <span className={`text-[13px] font-medium ${statusColor(statusVal)}`}>{statusVal}</span>
                    </td>
                    <td className="whitespace-nowrap">{df(r.fromDate)}</td>
                    <td className="whitespace-nowrap text-slate-400 italic">{df(r.toDate) || 'On-going'}</td>
                    <td className="whitespace-nowrap">{calcDuration(r.fromDate, r.toDate)}</td>
                    <td className="whitespace-nowrap">{r.modifiedBy || r.createdBy || 'System'}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(r._synthetic ? { assetStatus: r.assetStatus, fromDate: r.fromDate, toDate: r.toDate } : r)}
                          className="p-1 rounded hover:bg-indigo-50 transition-colors"
                          title="Edit"
                        >
                          <FileText size={16} className="text-indigo-500" />
                        </button>
                        {!r._synthetic ? (
                          <button type="button" onClick={() => handleDelete(r)}
                            className="p-1 rounded hover:bg-rose-50 transition-colors" title="Delete">
                            <Trash2 size={16} className="text-slate-300 hover:text-rose-500" />
                          </button>
                        ) : (
                          <span className="p-1 cursor-not-allowed"><Trash2 size={16} className="text-slate-200" /></span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default StatusTab;
