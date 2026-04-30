import React, { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { Search, FileText, Plus, X, ChevronDown, Loader2 } from 'lucide-react';
import { api } from '../../utils/api';
import { df, ds } from './AssetDetailsHelpers';
import { DateRangePicker, DateRange, SingleDatePicker } from '../VehicleDetails/DateRangePicker';

const MAINT_EVENTS = ['ADR','Annual service','brake test','Corrosion inspection','Laden brake test','Major wheel service','MOT','PMI','Rubber integrity test','Service','Tank test'];

// Portal-based dropdown that always opens downward
const EventDropdown = ({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) => {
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
      setPos({ top: r.bottom + 2, left: r.left, width: r.width });
    }
    setOpen(o => !o);
  };

  const panel = open ? ReactDOM.createPortal(
    <div ref={panelRef} className="bg-white border border-slate-200 rounded-lg shadow-xl overflow-y-auto"
      style={{ position: 'fixed', top: pos.top, left: pos.left, width: Math.max(pos.width, 200), maxHeight: 280, zIndex: 99999 }}>
      {options.map(ev => (
        <button key={ev} type="button" onClick={() => { onChange(ev); setOpen(false); }}
          className={`w-full text-left px-4 py-2.5 text-[13px] hover:bg-indigo-50 transition-colors ${value === ev ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700'}`}>
          {ev}
        </button>
      ))}
    </div>,
    document.body
  ) : null;

  return (
    <>
      <button ref={btnRef} type="button" onClick={handleOpen}
        className="h-[38px] px-3 pr-8 border border-slate-200 rounded-lg text-[13px] text-slate-700 bg-white min-w-[160px] flex items-center justify-between outline-none hover:border-slate-300 transition-all relative">
        <span className="truncate">{value || 'All events'}</span>
        <ChevronDown size={13} className={`absolute right-2 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {panel}
    </>
  );
};

interface MaintenanceTabProps {
  asset: any;
  maintenanceRecords: any[];
  load: () => Promise<void>;
  assetId: string;
}

const MaintenanceTab: React.FC<MaintenanceTabProps> = ({ asset, maintenanceRecords, load, assetId }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewRecord, setViewRecord] = useState<any>(null);
  const [eventFilter, setEventFilter] = useState('All events');
  const [dateRange, setDateRange] = useState<DateRange>({ from: '', to: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [maintForm, setMaintForm] = useState({ maintenanceEvent: 'MOT', plannedEvent: '', eventDate: '', addedBy: 'System User', status: 'Scheduled' });
  const fileRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const allEvents = ['All events', ...Array.from(new Set([...MAINT_EVENTS, ...maintenanceRecords.map(r => r.maintenanceEvent).filter(Boolean)]))];

  const filtered = maintenanceRecords
    .filter(r => eventFilter === 'All events' || r.maintenanceEvent === eventFilter)
    .filter(r => !dateRange.from || (r.eventDate && new Date(r.eventDate) >= new Date(dateRange.from + 'T00:00:00')));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      let fileUrl = '', fileName = '';
      if (selectedFile) {
        const fd = new FormData();
        fd.append('file', selectedFile);
        const res = await api.post('/upload/file', fd);
        fileUrl = res.url || '';
        fileName = selectedFile.name;
      }
      await api.post('/asset-maintenance', {
        ...maintForm,
        assetId,
        assetNumber: asset?.assetNumber,
        fileUrl, fileName,
        documentsAdded: selectedFile ? 1 : 0,
        modifiedBy: 'System User',
        modifiedDate: new Date().toISOString(),
      });
      await load();
      setShowAddModal(false);
      setMaintForm({ maintenanceEvent: 'MOT', plannedEvent: '', eventDate: '', addedBy: 'System User', status: 'Scheduled' });
      setSelectedFile(null);
    } catch (err) { console.error(err); }
    finally { setIsSaving(false); }
  };

  return (
    <div className="animate-in fade-in duration-300 flex flex-col gap-4">
      {/* Filter row */}
      <div className="flex items-center gap-3 flex-wrap" style={{ overflow: 'visible' }}>
        <EventDropdown value={eventFilter} onChange={setEventFilter} options={allEvents} />
        <DateRangePicker value={dateRange} onChange={r => setDateRange(r)} onClear={() => setDateRange({ from: '', to: '' })} />
        <button className="h-[38px] w-[38px] bg-indigo-600 text-white rounded-lg flex items-center justify-center hover:bg-indigo-700 transition-all">
          <Search size={15} />
        </button>
        {(eventFilter !== 'All events' || dateRange.from) && (
          <button onClick={() => { setEventFilter('All events'); setDateRange({ from: '', to: '' }); }}
            className="h-[38px] w-[38px] border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 transition-all">
            <X size={15} />
          </button>
        )}
        <button onClick={() => setShowAddModal(true)}
          className="ml-auto h-[38px] px-5 bg-indigo-600 text-white rounded-lg text-[13px] font-normal hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-sm">
          <Plus size={14} /> Add entry
        </button>
      </div>

      {/* Table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <table className="vd-table">
          <thead>
            <tr>
              {['Maintenance Event','Planned Event','Event Date','Added By','Modified By','Modified Date','Documents','Status','Actions'].map(h => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={9} className="text-center py-8 text-[13px] text-slate-400">No maintenance records found</td></tr>
            ) : filtered.map((r, i) => {
              const modDateStr = (() => {
                const d = new Date(r.modifiedDate || r.updatedAt);
                if (isNaN(d.getTime())) return '';
                return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')} ${d.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' })}`;
              })();
              return (
                <tr key={i}>
                  <td className="whitespace-nowrap">{r.maintenanceEvent}</td>
                  <td>{r.plannedEvent || ''}</td>
                  <td className="whitespace-nowrap">{df(r.eventDate)}</td>
                  <td className="whitespace-nowrap">{r.addedBy || 'System User'}</td>
                  <td className="whitespace-nowrap">{r.modifiedBy || 'System User'}</td>
                  <td className="whitespace-nowrap">{modDateStr}</td>
                  <td>{r.documentsAdded ? 'Yes' : 'No'}</td>
                  <td>
                    <span className={`text-[13px] font-normal ${r.status === 'Complete' ? 'text-emerald-600' : r.status === 'Overdue' ? 'text-rose-600' : 'text-slate-600'}`}>
                      {r.status || 'Incomplete'}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button onClick={() => { setViewRecord(r); setShowViewModal(true); }}
                        className="p-1 rounded hover:bg-indigo-50 transition-colors" title="View">
                        <FileText size={16} className="text-indigo-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="text-[15px] font-normal text-slate-800">Add Maintenance Entry</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700"><X size={20}/></button>
            </div>
            <form onSubmit={handleSave} className="p-8 flex flex-col gap-5">
              <div className="flex items-center gap-4">
                <label className="w-32 text-[13px] text-slate-600">Event Type:</label>
                <select required value={maintForm.maintenanceEvent} onChange={e => setMaintForm({...maintForm, maintenanceEvent: e.target.value})}
                  className="flex-1 px-3 py-2.5 border border-slate-200 rounded-lg text-[13px] outline-none focus:border-indigo-400">
                  {MAINT_EVENTS.map(ev => <option key={ev} value={ev}>{ev}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-4">
                <label className="w-32 text-[13px] text-slate-600">Event Date:</label>
                <div className="flex-1">
                  <SingleDatePicker value={maintForm.eventDate} onChange={v => setMaintForm({...maintForm, eventDate: v})} placeholder="Select date" />
                </div>
              </div>
              <div className="flex items-center gap-4">
                <label className="w-32 text-[13px] text-slate-600">Status:</label>
                <select value={maintForm.status} onChange={e => setMaintForm({...maintForm, status: e.target.value})}
                  className="flex-1 px-3 py-2.5 border border-slate-200 rounded-lg text-[13px] outline-none focus:border-indigo-400">
                  <option value="Scheduled">Scheduled</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Complete">Complete</option>
                  <option value="Overdue">Overdue</option>
                </select>
              </div>
              <div className="flex items-center gap-4">
                <label className="w-32 text-[13px] text-slate-600">Upload File:</label>
                <div className="flex-1 flex items-center gap-2">
                  <input ref={fileRef} type="file" className="hidden" onChange={e => setSelectedFile(e.target.files?.[0] || null)} />
                  <button type="button" onClick={() => fileRef.current?.click()}
                    className="px-4 py-2 bg-indigo-600 text-white text-[13px] font-normal rounded-lg hover:bg-indigo-700 transition-all">
                    Select file
                  </button>
                  {selectedFile && <span className="text-[12px] text-indigo-600 truncate max-w-[150px]">{selectedFile.name}</span>}
                </div>
              </div>
              <div className="flex gap-3 mt-4 justify-center">
                <button type="button" onClick={() => setShowAddModal(false)}
                  className="px-10 py-2.5 border border-slate-200 rounded-lg text-[13px] font-normal text-slate-600 hover:bg-slate-50 transition-all">Cancel</button>
                <button type="submit" disabled={isSaving}
                  className="px-10 py-2.5 bg-indigo-600 text-white rounded-lg text-[13px] font-normal hover:bg-indigo-700 transition-all disabled:opacity-60 flex items-center gap-2">
                  {isSaving && <Loader2 size={13} className="animate-spin" />} Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {showViewModal && viewRecord && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="text-[15px] font-normal text-slate-800">Maintenance Event Details</h3>
              <button onClick={() => setShowViewModal(false)} className="text-slate-400 hover:text-slate-700"><X size={20}/></button>
            </div>
            <div className="p-8 flex flex-col gap-3">
              {[
                { label: 'Event Type', value: viewRecord.maintenanceEvent },
                { label: 'Event Date', value: df(viewRecord.eventDate) },
                { label: 'Status', value: viewRecord.status },
                { label: 'Added By', value: viewRecord.addedBy || 'System User' },
              ].map(row => (
                <div key={row.label} className="flex items-center border-b border-slate-100 py-2">
                  <span className="w-36 text-[13px] text-slate-500">{row.label}:</span>
                  <span className="text-[13px] text-slate-800">{row.value}</span>
                </div>
              ))}
              {viewRecord.fileUrl && (
                <button onClick={() => window.open(viewRecord.fileUrl, '_blank', 'noopener,noreferrer')}
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 border border-indigo-200 text-indigo-600 text-[12px] rounded-lg hover:bg-indigo-100 transition-all">
                  📎 {viewRecord.fileName || 'View file'}
                </button>
              )}
              <button onClick={() => setShowViewModal(false)}
                className="mt-4 w-full py-2.5 bg-indigo-600 text-white rounded-lg text-[13px] font-normal hover:bg-indigo-700 transition-all">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MaintenanceTab;
