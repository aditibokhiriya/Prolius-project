import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { Download, Plus, Search, X, Eye, Trash2, ChevronDown, Loader2 } from 'lucide-react';
import { api } from '../../utils/api';
import { df } from './AssetDetailsHelpers';
import { DateRangePicker, DateRange, SingleDatePicker } from '../VehicleDetails/DateRangePicker';

interface HistoryTabProps {
  asset: any;
  nominatedUsers: any[];
  load: () => Promise<void>;
  assetId: string;
}

// Portal-based user dropdown
const UserDropdown = ({ value, onChange, users }: { value: string; onChange: (v: string) => void; users: any[] }) => {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (btnRef.current && !btnRef.current.contains(e.target as Node) &&
          panelRef.current && !panelRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const handleOpen = () => {
    if (btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      setPos({ top: r.bottom + 2, left: r.left, width: Math.max(r.width, 320) });
    }
    setOpen(o => !o);
  };

  const panel = open ? ReactDOM.createPortal(
    <div ref={panelRef} className="bg-white border border-slate-200 rounded-lg shadow-xl overflow-y-auto"
      style={{ position: 'fixed', top: pos.top, left: pos.left, width: pos.width, maxHeight: 280, zIndex: 99999 }}>
      <button type="button" onClick={() => { onChange(''); setOpen(false); }}
        className="w-full text-left px-4 py-2.5 text-[13px] text-slate-400 hover:bg-slate-50 border-b border-slate-100">
        Select user
      </button>
      {users.map(u => {
        const name = u.username || u.name || '';
        const email = u.email || '';
        const display = name && email ? `${name} (${email})` : name || email;
        return (
          <button key={u._id} type="button" onClick={() => { onChange(display); setOpen(false); }}
            className={`w-full text-left px-4 py-2.5 text-[13px] hover:bg-indigo-50 transition-colors ${value === display ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700'}`}>
            {display}
          </button>
        );
      })}
    </div>,
    document.body
  ) : null;

  return (
    <>
      <button ref={btnRef} type="button" onClick={handleOpen}
        className="w-full h-[42px] px-3 pr-10 border border-slate-200 rounded-lg text-[13px] bg-white flex items-center justify-between outline-none hover:border-slate-300 transition-all relative">
        <span className={value ? 'text-slate-800' : 'text-slate-400'}>{value || 'Select user'}</span>
        <ChevronDown size={14} className={`absolute right-3 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {panel}
    </>
  );
};

const HistoryTab: React.FC<HistoryTabProps> = ({ asset, nominatedUsers, load, assetId }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>({ from: '', to: '' });
  const [usersList, setUsersList] = useState<any[]>([]);
  const [nominatedForm, setNominatedForm] = useState({ nominatedUser: '', fromDate: '', toDate: '' });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    api.get('/users').then(d => setUsersList(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nominatedForm.nominatedUser || !nominatedForm.fromDate) return;
    setIsSaving(true);
    try {
      await api.post('/asset-nominated-users', {
        ...nominatedForm,
        assetId,
        assetNumber: asset?.assetNumber,
      });
      await load();
      setShowAddModal(false);
      setNominatedForm({ nominatedUser: '', fromDate: '', toDate: '' });
    } catch (err) { console.error(err); }
    finally { setIsSaving(false); }
  };

  const calcDuration = (from: string, to: string) => {
    if (!from) return '';
    const start = new Date(from);
    const end = to ? new Date(to) : new Date();
    if (isNaN(start.getTime())) return '';
    const days = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    if (days < 0) return '0 days';
    if (days < 30) return `${days} day${days !== 1 ? 's' : ''}`;
    return `${Math.floor(days / 30)} month${Math.floor(days / 30) !== 1 ? 's' : ''}`;
  };

  const handleExport = () => {
    const rows = nominatedUsers;
    const csv = ['Nominated User,From Date,To Date,Duration',
      ...rows.map(r => `"${r.nominatedUser || ''}","${df(r.fromDate)}","${df(r.toDate)}","${calcDuration(r.fromDate, r.toDate)}"`)
    ].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `history-${asset?.assetNumber || 'asset'}.csv`;
    a.click();
  };

  const filtered = nominatedUsers.filter(r => !dateRange.from || (r.fromDate && new Date(r.fromDate) >= new Date(dateRange.from + 'T00:00:00')));

  return (
    <div className="animate-in fade-in duration-300 flex flex-col gap-4">
      {/* Filter row */}
      <div className="flex items-center gap-3 flex-wrap" style={{ overflow: 'visible' }}>
        <DateRangePicker value={dateRange} onChange={r => setDateRange(r)} onClear={() => setDateRange({ from: '', to: '' })} />
        <button className="h-[38px] w-[38px] bg-indigo-600 text-white rounded-lg flex items-center justify-center hover:bg-indigo-700 transition-all">
          <Search size={15} />
        </button>
        {dateRange.from && (
          <button onClick={() => setDateRange({ from: '', to: '' })}
            className="h-[38px] w-[38px] border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 transition-all">
            <X size={15} />
          </button>
        )}
        <div className="ml-auto flex items-center gap-2">
          <button onClick={handleExport}
            className="h-[38px] px-4 border border-slate-200 rounded-lg text-[13px] font-normal text-slate-600 hover:bg-slate-50 flex items-center gap-2 transition-all">
            <Download size={13} /> Export history
          </button>
          <button onClick={() => setShowAddModal(true)}
            className="h-[38px] px-5 bg-indigo-600 text-white rounded-lg text-[13px] font-normal hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-sm">
            <Plus size={14} /> Add nominated user
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <table className="vd-table">
          <thead>
            <tr>
              {['Nominated User', 'From Date', 'To Date', 'Duration', 'Actions'].map(h => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-8 text-[13px] text-slate-400">No history records found</td></tr>
            ) : filtered.map((r, i) => (
              <tr key={i}>
                <td className="whitespace-nowrap">{r.nominatedUser}</td>
                <td className="whitespace-nowrap">{df(r.fromDate)}</td>
                <td className="whitespace-nowrap">{df(r.toDate) || 'On-going'}</td>
                <td className="whitespace-nowrap">{calcDuration(r.fromDate, r.toDate)}</td>
                <td>
                  <div className="flex items-center gap-2">
                    <button className="p-1 rounded hover:bg-indigo-50 transition-colors" title="View">
                      <Eye size={16} className="text-indigo-500" />
                    </button>
                    <button onClick={async () => { if(window.confirm('Delete this record?')) { await api.delete(`/asset-nominated-users/${r._id}`); await load(); }}}
                      className="p-1 rounded hover:bg-rose-50 transition-colors" title="Delete">
                      <Trash2 size={16} className="text-slate-300 hover:text-rose-500" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="text-[15px] font-normal text-slate-800">Add Nominated User</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700"><X size={20}/></button>
            </div>
            <form onSubmit={handleSave} className="p-8 flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] text-slate-600">Nominated User:</label>
                <UserDropdown value={nominatedForm.nominatedUser} onChange={v => setNominatedForm({...nominatedForm, nominatedUser: v})} users={usersList} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] text-slate-600">From Date*:</label>
                <SingleDatePicker value={nominatedForm.fromDate} onChange={v => setNominatedForm({...nominatedForm, fromDate: v})} placeholder="Select date" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] text-slate-600">To Date:</label>
                <SingleDatePicker value={nominatedForm.toDate} onChange={v => setNominatedForm({...nominatedForm, toDate: v})} placeholder="Select date" />
              </div>
              <div className="flex gap-3 mt-4 justify-center">
                <button type="button" onClick={() => setShowAddModal(false)}
                  className="px-10 py-2.5 border border-slate-200 rounded-lg text-[13px] font-normal text-slate-600 hover:bg-slate-50 transition-all">Cancel</button>
                <button type="submit" disabled={isSaving || !nominatedForm.nominatedUser || !nominatedForm.fromDate}
                  className="px-10 py-2.5 bg-indigo-600 text-white rounded-lg text-[13px] font-normal hover:bg-indigo-700 transition-all disabled:opacity-60 flex items-center gap-2">
                  {isSaving && <Loader2 size={13} className="animate-spin" />} Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoryTab;
