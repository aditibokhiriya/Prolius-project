import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Edit, Save, X, Calendar as CalendarIcon, ChevronDown, Search, ClipboardCheck, AlertTriangle, FileWarning } from 'lucide-react';
import { api } from '../utils/api';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';

import { EF, SBadge } from '../components/VehicleDetails/Shared';
import { SingleDatePicker } from '../components/VehicleDetails/DateRangePicker';

import { SummaryTab } from '../components/VehicleDetails/SummaryTab';
import { AdministrationTab } from '../components/VehicleDetails/AdministrationTab';
import { PlanningTab } from '../components/VehicleDetails/PlanningTab';
import { MaintenanceTab } from '../components/VehicleDetails/MaintenanceTab';
import { AssignmentTab } from '../components/VehicleDetails/AssignmentTab';
import { InsuranceTab } from '../components/VehicleDetails/InsuranceTab';
import { DocumentsTab } from '../components/VehicleDetails/DocumentsTab';
import { ProfileTab } from '../components/VehicleDetails/ProfileTab';
import { HistoryTab } from '../components/VehicleDetails/HistoryTab';
import { StatusTab } from '../components/VehicleDetails/StatusTab';

type Tab = 'summary' | 'administration' | 'planning' | 'maintenance' | 'assignment' | 'insurance' | 'documents' | 'profile' | 'history' | 'status';

const MAINTENANCE_EVENTS = [
  'ADR test','Annual service','Cambelt change','Compressor service',
  'Invertor service','Laden brake test','LOLER test','MOT','PMI',
  'PTO service','Service','Tacho calibration','Tank test','Tax','Maintenance expiry',
];

const TwelveMonthModal: React.FC<{ vehicleId: string; onClose: () => void }> = ({ vehicleId, onClose }) => {
  const [months, setMonths] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get(`/vehicle-maintenance/schedule/twelve-month?vehicleId=${vehicleId}`)
      .then(data => setMonths(Array.isArray(data) ? data : []))
      .catch(() => setMonths([]))
      .finally(() => setLoading(false));
  }, [vehicleId]);
  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[600] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-blue-100">
          <h3 className="text-[14px] font-normal text-slate-800">12 Month Schedule</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-zinc-100 text-zinc-500"><X size={16} /></button>
        </div>
        <div className="overflow-y-auto flex-1">
          {loading ? (
            <div className="flex items-center justify-center h-40"><Loader2 size={24} className="animate-spin text-blue-400" /></div>
          ) : (
            <table className="w-full border-collapse">
              <tbody>
                {months.map((m, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                    <td className="px-6 py-4 text-[13px] text-slate-700 border border-slate-200 w-[180px] align-top whitespace-nowrap">{m.label}</td>
                    <td className="px-6 py-4 text-[13px] text-slate-700 border border-slate-200">
                      {m.events.length === 0 ? <span className="text-slate-300">—</span> : (
                        <div className="flex flex-col gap-1">
                          {m.events.map((ev: any, j: number) => (
                            <span key={j}>{ev.label} ({ev.date})</span>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

const AddMaintenanceModal = ({ vehicleId, registration, onClose, onSaved }: any) => {
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    maintenanceEvent: 'MOT', bookingDate: '', bookingTime: '', workshop: '',
    eventDate: '', odometer: '', labourCost: '', partsCost: '', totalCost: '',
    includesVAT: 'No', status: 'Scheduled', comments: '', jobType: 'Routine',
    plannedEvent: '', addedBy: 'System User', file: null as File | null
  });

  const setF = (n: string, v: string) => setForm(p => ({ ...p, [n]: v }));

  useEffect(() => {
    const t = (Number(form.labourCost) || 0) + (Number(form.partsCost) || 0);
    if (t > 0 && String(t) !== form.totalCost) setF('totalCost', String(t));
  }, [form.labourCost, form.partsCost]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const fd = new FormData();
      fd.append('vehicleId', vehicleId);
      fd.append('registration', registration);
      Object.entries(form).forEach(([k, v]: [string, any]) => {
        if (v instanceof File) fd.append('files', v);
        else if (v !== null && v !== undefined) fd.append(k, String(v));
      });
      await api.post('/vehicle-maintenance', fd);
      onSaved();
      onClose();
    } catch (e) { 
      console.error(e); 
      alert('Error saving maintenance: ' + (e as any).message);
    } finally { setIsSaving(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[2000] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in duration-200 flex flex-col my-8">
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-indigo-600 to-indigo-700 shadow-lg">
          <h3 className="text-[15px] font-normal text-white leading-none">Register Maintenance Event</h3>
          <button onClick={onClose} className="bg-white/10 hover:bg-white/20 p-2 rounded-lg text-white transition-all"><X size={18} /></button>
        </div>
        <div className="p-8 overflow-y-auto grid md:grid-cols-2 gap-x-10 gap-y-6 max-h-[70vh]">
           <EF label="Event Type" name="maintenanceEvent" value={form.maintenanceEvent} onChange={setF} 
               opts={MAINTENANCE_EVENTS} />
           <EF label="Booking Date" type="date" name="bookingDate" value={form.bookingDate} onChange={setF} />
           <EF label="Event Date" type="date" name="eventDate" value={form.eventDate} onChange={setF} />
           <EF label="Odometer" name="odometer" value={form.odometer} onChange={setF} />
           <EF label="Workshop" name="workshop" value={form.workshop} onChange={setF} />
           <EF label="Job Type" name="jobType" value={form.jobType} opts={['Routine','Repair','Breakdown','Recall','Warranty']} onChange={setF} />
           <EF label="Labour Cost (£)" name="labourCost" value={form.labourCost} onChange={setF} />
           <EF label="Parts Cost (£)" name="partsCost" value={form.partsCost} onChange={setF} />
           <EF label="Total Cost (£)" name="totalCost" value={form.totalCost} onChange={setF} />
           <EF label="Status" name="status" value={form.status} opts={['Scheduled','Complete','Incomplete','Cancelled']} onChange={setF} />
           <div className="md:col-span-2">
              <EF label="Planned Description" name="plannedEvent" value={form.plannedEvent} onChange={setF} />
           </div>
           <div className="md:col-span-2">
              <EF label="Upload Evidence" name="file" type="file" value={(form as any).file} onChange={setF} />
           </div>
           <div className="md:col-span-2 flex flex-col gap-1">
              <label className="text-[13px] font-normal text-slate-700">Comments</label>
              <textarea name="comments" value={form.comments} onChange={e => setF('comments', e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-blue-100 rounded-lg text-[13px] h-20 outline-none focus:border-indigo-400 focus:bg-white transition-all font-sans" />
           </div>
        </div>
        <div className="p-6 bg-white border-t border-slate-200 flex justify-end gap-3 font-sans">
          <button onClick={onClose} className="px-6 py-2.5 text-[13px] font-normal text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">Cancel</button>
          <button onClick={handleSave} disabled={isSaving} className="px-8 py-2.5 bg-indigo-600 text-white rounded-lg text-[13px] font-normal hover:bg-indigo-700 shadow-md flex items-center gap-2 active:scale-95 disabled:bg-slate-400">
             {isSaving && <Loader2 size={13} className="animate-spin" />} Save Event
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Assignment field dropdown — portal-based so it's never clipped ──── */
const AssignDropdown = ({ opts, value, onChange }: { opts: string[]; value: string; onChange: (v: string) => void }) => {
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
      // panel aligns to the full field (parent row), width = 200
      setPos({ top: r.bottom + 2, left: r.right - 200, width: 200 });
    }
    setOpen(o => !o);
  };

  const panel = open ? ReactDOM.createPortal(
    <div ref={panelRef} className="bg-white border border-slate-200 rounded-lg shadow-2xl overflow-y-auto"
      style={{ position: 'fixed', top: pos.top, left: pos.left, width: pos.width, maxHeight: 220, zIndex: 99999 }}>
      {opts.map(o => (
        <button key={o} type="button" onClick={() => { onChange(o); setOpen(false); }}
          className={`w-full text-left px-4 py-2.5 text-[13px] hover:bg-slate-50 transition-colors ${value === o ? 'bg-slate-100 font-semibold' : 'text-slate-700'}`}>
          {o}
        </button>
      ))}
    </div>,
    document.body
  ) : null;

  return (
    <>
      <button ref={btnRef} type="button" onClick={handleOpen}
        className="h-[42px] w-[42px] bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 transition-all shrink-0">
        <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {panel}
    </>
  );
};

/* ── Nominated driver searchable dropdown ─────────────────────────────── */
const NominatedDriverDropdown = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  // Fetch drivers from backend dynamically
  const [drivers, setDrivers] = useState<string[]>([]);
  useEffect(() => {
    // Try to get drivers from users endpoint; fallback to empty
    import('../utils/api').then(({ api: a }) => {
      a.get('/users').then((data: any[]) => {
        const names = data.map((u: any) => u.username || u.name || u.email).filter(Boolean);
        setDrivers(names);
      }).catch(() => setDrivers([]));
    });
  }, []);

  const filtered = drivers.filter(d => d.toLowerCase().includes(q.toLowerCase()));

  return (
    <div ref={ref} className="relative w-full">
      <button
        type="button"
        onClick={() => { setOpen(o => !o); setQ(''); }}
        className="w-full h-[42px] px-3 pr-10 border border-slate-200 rounded-lg text-[13px] bg-white flex items-center justify-between outline-none hover:border-slate-300 transition-all"
      >
        <span className={value ? 'text-slate-800' : 'text-slate-400'}>{value || 'Select'}</span>
        <ChevronDown size={14} className={`absolute right-3 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 right-0 bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden" style={{ top: '100%', marginTop: 2, zIndex: 9999 }}>
          <div className="flex items-center border-b border-slate-100 px-3">
            <Search size={13} className="text-slate-400 shrink-0" />
            <input
              autoFocus
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search..."
              className="w-full px-2 py-2 text-[13px] outline-none bg-transparent"
            />
          </div>
          <div className="overflow-y-auto" style={{ maxHeight: 200 }}>
            {/* Allow manual entry */}
            {q && !filtered.includes(q) && (
              <button
                type="button"
                onClick={() => { onChange(q); setOpen(false); setQ(''); }}
                className="w-full text-left px-4 py-2.5 text-[13px] text-indigo-600 hover:bg-indigo-50 transition-colors"
              >
                Use "{q}"
              </button>
            )}
            {filtered.length === 0 && !q ? (
              <p className="px-4 py-3 text-[13px] text-slate-400">No drivers found — type a name above</p>
            ) : filtered.map(d => (
              <button
                key={d}
                type="button"
                onClick={() => { onChange(d); setOpen(false); setQ(''); }}
                className={`w-full text-left px-4 py-2.5 text-[13px] hover:bg-slate-50 transition-colors ${value === d ? 'bg-slate-100 font-semibold' : 'text-slate-700'}`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Private use searchable dropdown ──────────────────────────────────── */
const PrivateUseDropdown = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const opts = ['Yes', 'No'];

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
    setQ('');
  };

  const filtered = opts.filter(o => o.toLowerCase().includes(q.toLowerCase()));

  const panel = open ? ReactDOM.createPortal(
    <div ref={panelRef} className="bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden"
      style={{ position: 'fixed', top: pos.top, left: pos.left, width: pos.width, zIndex: 99999 }}>
      <div className="flex items-center border-b border-slate-100 px-3">
        <Search size={13} className="text-slate-400 shrink-0" />
        <input autoFocus value={q} onChange={e => setQ(e.target.value)}
          className="w-full px-2 py-2 text-[13px] outline-none bg-transparent" />
      </div>
      <div className="overflow-y-auto" style={{ maxHeight: 160 }}>
        {filtered.map(o => (
          <button key={o} type="button" onClick={() => { onChange(o); setOpen(false); setQ(''); }}
            className={`w-full text-left px-4 py-2.5 text-[13px] hover:bg-slate-50 transition-colors ${value === o ? 'bg-slate-100 font-normal text-indigo-600' : 'text-slate-700'}`}>
            {o}
          </button>
        ))}
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <div className="relative w-full">
      <button ref={btnRef} type="button" onClick={handleOpen}
        className="w-full h-[42px] px-3 pr-10 border border-slate-200 rounded-lg text-[13px] bg-white flex items-center justify-between outline-none hover:border-slate-300 transition-all">
        <span className={value ? 'text-slate-800' : 'text-slate-400'}>{value || 'Select'}</span>
        <ChevronDown size={14} className={`absolute right-3 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {panel}
    </div>
  );
};

/* ── Date field with calendar icon ────────────────────────────────────── */
const NomDateField = ({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) => {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="relative flex items-center">
      <input
        ref={ref}
        id={id}
        type="date"
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full h-[42px] pl-3 pr-12 border border-slate-200 rounded-lg text-[13px] text-slate-700 outline-none focus:border-slate-400 transition-all bg-white"
      />
      <button
        type="button"
        onClick={() => ref.current?.showPicker?.()}
        className="absolute right-0 top-0 bottom-0 w-11 bg-indigo-600 text-white rounded-r-lg flex items-center justify-center hover:bg-indigo-700 transition-all"
      >
        <CalendarIcon size={14} />
      </button>
    </div>
  );
};

const VehicleSearchDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') || 'summary') as Tab;
  const [form, setForm] = useState<any>({});
  const [isSaving, setIsSaving] = useState(false);
  const setActiveTab = (tab: string) => setSearchParams(prev => { prev.set('tab', tab); return prev; });

  const [maintEvents, setMaintEvents] = useState<any[]>([]);
  const [maintSummary, setMaintSummary] = useState<any>(null);
  const [showAddMaint, setShowAddMaint] = useState(false);
  const [maintReportDate, setMaintReportDate] = useState('');

  const [showAddAssign, setShowAddAssign] = useState(false);
  const [assignForm, setAssignForm] = useState({ division: 'Transport', region: 'North', location: 'Depot', fromDate: '', toDate: '' });
  const [savingAssign, setSavingAssign] = useState(false);
  const [filteredAssignments, setFilteredAssignments] = useState<any[]>([]);

  const [showAddDoc, setShowAddDoc] = useState(false);
  const [filteredDocs, setFilteredDocs] = useState<any[]>([]);
  const [isSavingDoc, setIsSavingDoc] = useState(false);
  const [docForm, setDocForm] = useState({ section: 'General', expiryDate: '', file: null as File | null, fileName: '' });

  const [showAddNominated, setShowAddNominated] = useState(false);
  const [nominatedForm, setNominatedForm] = useState({ driverName: '', fromDate: '', toDate: '', privateUse: 'No' });
  const [filteredHistory, setFilteredHistory] = useState<any[]>([]);
  const [savingNominated, setSavingNominated] = useState(false);

  const [filteredStatusHistory, setFilteredStatusHistory] = useState<any[]>([]);

  const load = async () => {
    setIsLoading(true);
    try {
      const data = await api.get(`/vehicle-search/${id}`);
      setVehicle(data);
      setForm(data);
      setFilteredAssignments(data.assignments || []);
      setFilteredDocs(data.vehicleDocuments || []);
      setFilteredHistory(data.driverHistory || []);
      setFilteredStatusHistory(data.statusHistory || []);
    } catch (err) { console.error(err); }
    setIsLoading(false);
  };

  const loadMaintenance = async () => {
    if (!id) return;
    try {
      const [events, summary] = await Promise.all([
        api.get(`/vehicle-maintenance?vehicleId=${id}`),
        api.get(`/vehicle-maintenance/summary/${id}`),
      ]);
      setMaintEvents(Array.isArray(events) ? events : []);
      setMaintSummary(summary);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { load(); }, [id]);
  useEffect(() => { if (activeTab === 'maintenance' || activeTab === 'planning') loadMaintenance(); }, [activeTab, id]);

  const deleteAssignment = async (index: number) => {
    if (!window.confirm("Are you sure you want to delete this assignment?")) return;
    try {
      const newList = [...filteredAssignments];
      newList.splice(index, 1);
      await api.put(`/vehicle-search/update/${id}`, { assignments: newList });
      load();
    } catch (err) { console.error(err); }
  };

  const deleteDoc = async (index: number) => {
    if (!window.confirm("Are you sure you want to delete this document?")) return;
    try {
      const newList = [...filteredDocs];
      newList.splice(index, 1);
      await api.put(`/vehicle-search/update/${id}`, { vehicleDocuments: newList });
      load();
    } catch (err) { console.error(err); }
  };

  const deleteHistory = async (index: number) => {
    if (!window.confirm("Are you sure you want to delete this history record?")) return;
    try {
      const newList = [...filteredHistory];
      newList.splice(index, 1);
      await api.put(`/vehicle-search/update/${id}`, { driverHistory: newList });
      load();
    } catch (err) { console.error(err); }
  };

  const deleteMaintenance = async (maintId: string) => {
    if (!window.confirm("Are you sure you want to delete this maintenance record?")) return;
    try {
      await api.delete(`/vehicle-maintenance/${maintId}`);
      loadMaintenance();
    } catch (err) { console.error(err); }
  };

  if (isLoading) return <div className="flex-1 flex items-center justify-center min-h-[400px]"><Loader2 size={28} className="animate-spin text-indigo-400" /></div>;
  if (!vehicle) return <div className="flex-1 flex items-center justify-center min-h-[400px]"><p className="text-[13px] text-zinc-400">Vehicle not found.</p></div>;

  const vs = (vehicle.vehicleStatus || vehicle.status || '').toLowerCase();
  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: 'summary',        label: 'Summary' },
    { key: 'administration', label: 'Administration' },
    { key: 'planning',       label: 'Planning' },
    { key: 'maintenance',    label: 'Maintenance' },
    { key: 'assignment',     label: 'Assignment' },
    { key: 'insurance',      label: 'Insurance' },
    { key: 'documents',      label: 'Documents' },
    { key: 'profile',        label: 'Profile' },
    { key: 'history',        label: 'History', count: (vehicle.driverHistory || []).length },
    { key: 'status',         label: 'Status' },
  ];

  return (
    <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">
      
      {/* TOOLBAR */}
      <div className="bg-white px-5 py-3 rounded-xl border border-zinc-200 shadow-sm flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-500 transition-all"><ArrowLeft size={16} /></button>
            <p className="text-[13px] font-normal text-zinc-400 flex items-center gap-1.5">
              <span onClick={() => navigate('/')} className="cursor-pointer hover:text-indigo-500 transition-colors">Home</span>
              <span className="text-zinc-300">›</span>
              <span onClick={() => navigate('/vehicle-search')} className="cursor-pointer hover:text-indigo-500 transition-colors">Vehicle Search</span>
              <span className="text-zinc-300">›</span>
              <span className="text-zinc-600">{vehicle.registrationNumber}</span>
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => navigate(`/vehicle-search/edit/${id}`)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white text-[11px] uppercase tracking-widest rounded-lg hover:bg-indigo-700 transition-all shadow-md"
            >
              <Edit size={12} /> Edit Vehicle
            </button>
            <button
              onClick={() => navigate(`/checks?registration=${vehicle.registrationNumber}`)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-[11px] uppercase tracking-widest rounded-lg hover:bg-slate-50 transition-all"
            >
              <ClipboardCheck size={12} /> Vehicle Checks
            </button>
            <button
              onClick={() => navigate(`/defects?registration=${vehicle.registrationNumber}`)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-[11px] uppercase tracking-widest rounded-lg hover:bg-slate-50 transition-all"
            >
              <AlertTriangle size={12} /> Vehicle Defects
            </button>
            <button
              onClick={() => navigate(`/incidents?registration=${vehicle.registrationNumber}`)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-[11px] uppercase tracking-widest rounded-lg hover:bg-slate-50 transition-all"
            >
              <FileWarning size={12} /> Vehicle Incidents
            </button>
          </div>
        </div>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Registration', value: vehicle.registrationNumber, color: 'from-indigo-600 to-indigo-700' },
          { label: 'Status',       value: vehicle.vehicleStatus || vehicle.status, color: vs === 'vor' ? 'from-rose-500 to-rose-600' : vs === 'maintenance' ? 'from-amber-500 to-amber-600' : 'from-emerald-500 to-emerald-600' },
          { label: 'Make / Model', value: `${vehicle.make} ${vehicle.model}`, color: 'from-slate-600 to-slate-700' },
          { label: 'Odometer',     value: vehicle.mileage ? `${vehicle.mileage.toLocaleString()} mi` : '-', color: 'from-blue-600 to-indigo-600' },
        ].map((c, i) => (
          <div key={i} className={`bg-gradient-to-br ${c.color} rounded-xl px-4 py-3 text-white shadow-lg`}>
            <p className="text-[10px] font-medium uppercase tracking-widest opacity-70 mb-1">{c.label}</p>
            <p className="text-[16px] font-semibold">{c.value || 'N/A'}</p>
          </div>
        ))}
      </div>

      {/* MAIN CONTAINER */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col" style={{ overflow: 'visible' }}>
        <div className="flex border-b border-slate-200 bg-slate-50 overflow-x-auto scrollbar-none" style={{ scrollbarWidth: 'none' }}>
          {tabs.map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-4 text-[13px] font-normal transition-all border-b-2 whitespace-nowrap flex items-center gap-1.5 ${activeTab === tab.key ? 'bg-indigo-600 text-white border-indigo-600' : 'text-indigo-600 border-transparent hover:bg-indigo-50'}`}>
              {tab.label}
              {tab.count !== undefined && <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${activeTab === tab.key ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-500'}`}>{tab.count}</span>}
            </button>
          ))}
        </div>

        <div className="p-5 flex flex-col gap-4">
            {activeTab === 'summary' && <SummaryTab vehicle={vehicle} />}
            {activeTab === 'administration' && <AdministrationTab vehicle={vehicle} />}
            {activeTab === 'planning' && <PlanningTab vehicle={vehicle} maintSummary={maintSummary} setShow12Month={() => {}} />}
            {activeTab === 'maintenance' && <MaintenanceTab maintEvents={maintEvents} maintReportDate={maintReportDate} setMaintReportDate={setMaintReportDate} setShowAddMaint={setShowAddMaint} deleteMaintenance={deleteMaintenance} vehicle={vehicle} />}
            {activeTab === 'assignment' && <AssignmentTab filteredAssignments={filteredAssignments} setShowAddAssign={setShowAddAssign} deleteAssignment={deleteAssignment} vehicle={vehicle} />}
            {activeTab === 'insurance' && <InsuranceTab vehicle={vehicle} />}
            {activeTab === 'documents' && <DocumentsTab filteredDocs={filteredDocs} setShowAddDoc={setShowAddDoc} deleteDoc={deleteDoc} vehicle={vehicle} />}
            {activeTab === 'profile' && <ProfileTab vehicle={vehicle} />}
            {activeTab === 'history' && <HistoryTab filteredHistory={filteredHistory} setShowAddNominated={setShowAddNominated} deleteHistory={deleteHistory} vehicle={vehicle} />}
            {activeTab === 'status' && <StatusTab filteredStatusHistory={filteredStatusHistory} vehicle={vehicle} onReload={load} />}
        </div>
      </div>

      {showAddMaint && vehicle && (
        <AddMaintenanceModal vehicleId={vehicle._id} registration={vehicle.registrationNumber} onClose={() => setShowAddMaint(false)} onSaved={loadMaintenance} />
      )}

      {showAddAssign && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
           <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 animate-in zoom-in duration-200 overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                <h3 className="text-[15px] font-normal text-slate-800">Add Vehicle Assignment</h3>
                <button onClick={() => setShowAddAssign(false)} className="text-slate-400 hover:text-slate-700 transition-all"><X size={20} /></button>
              </div>

              <div className="p-8 flex flex-col gap-5">
                {/* Registration — read-only */}
                <div className="flex items-center gap-4">
                  <label className="w-[130px] shrink-0 text-[13px] text-slate-600 text-right">Registration:</label>
                  <div className="flex-1 h-[42px] px-3 bg-slate-100 border border-slate-200 rounded-lg text-[13px] text-slate-700 flex items-center font-medium">
                    {vehicle?.registrationNumber || '—'}
                  </div>
                </div>

                {/* Division */}
                <div className="flex items-center gap-4">
                  <label className="w-[130px] shrink-0 text-[13px] text-slate-600 text-right">Division*:</label>
                  <div className="flex-1 relative flex items-center border border-slate-200 rounded-lg overflow-hidden">
                    <input
                      value={assignForm.division}
                      onChange={e => setAssignForm(p => ({...p, division: e.target.value}))}
                      className="flex-1 h-[42px] px-3 text-[13px] text-slate-700 outline-none bg-white"
                      placeholder="Transport"
                    />
                    {assignForm.division && (
                      <button type="button" onClick={() => setAssignForm(p => ({...p, division: ''}))} className="px-2 text-slate-400 hover:text-slate-600">
                        <X size={13} />
                      </button>
                    )}
                    <AssignDropdown
                      opts={['Transport','Logistics','Operations','Maintenance','Fleet','Admin']}
                      value={assignForm.division}
                      onChange={v => setAssignForm(p => ({...p, division: v}))}
                    />
                  </div>
                </div>

                {/* Region */}
                <div className="flex items-center gap-4">
                  <label className="w-[130px] shrink-0 text-[13px] text-slate-600 text-right">Region*:</label>
                  <div className="flex-1 relative flex items-center border border-slate-200 rounded-lg overflow-hidden">
                    <input
                      value={assignForm.region}
                      onChange={e => setAssignForm(p => ({...p, region: e.target.value}))}
                      className="flex-1 h-[42px] px-3 text-[13px] text-slate-700 outline-none bg-white"
                      placeholder="Select region"
                    />
                    {assignForm.region && (
                      <button type="button" onClick={() => setAssignForm(p => ({...p, region: ''}))} className="px-2 text-slate-400 hover:text-slate-600">
                        <X size={13} />
                      </button>
                    )}
                    <AssignDropdown
                      opts={['North','South','Midlands','East','West','Selby','West Thurrock','Widnes','Hebburn','Newport']}
                      value={assignForm.region}
                      onChange={v => setAssignForm(p => ({...p, region: v}))}
                    />
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-center gap-4">
                  <label className="w-[130px] shrink-0 text-[13px] text-slate-600 text-right">Location:</label>
                  <div className="flex-1 relative flex items-center border border-slate-200 rounded-lg overflow-hidden">
                    <input
                      value={assignForm.location}
                      onChange={e => setAssignForm(p => ({...p, location: e.target.value}))}
                      className="flex-1 h-[42px] px-3 text-[13px] text-slate-700 outline-none bg-white"
                      placeholder="Select"
                    />
                    <AssignDropdown
                      opts={['Depot','Head Office','Site A','Site B','N/A']}
                      value={assignForm.location}
                      onChange={v => setAssignForm(p => ({...p, location: v}))}
                    />
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-8 pb-8 flex items-center justify-center gap-4">
                <button
                  onClick={() => { setShowAddAssign(false); setAssignForm({ division: 'Transport', region: 'North', location: 'Depot', fromDate: '', toDate: '' }); }}
                  className="px-12 py-3 border border-slate-200 rounded-lg text-[13px] font-normal text-slate-600 hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    if (!assignForm.division || !assignForm.region) { alert('Division and Region are required'); return; }
                    setSavingAssign(true);
                    try {
                      const newList = [...(vehicle.assignments || []), { ...assignForm, fromDate: new Date().toISOString() }];
                      await api.put(`/vehicle-search/update/${id}`, { assignments: newList });
                      await load();
                      setShowAddAssign(false);
                      setAssignForm({ division: 'Transport', region: 'North', location: 'Depot', fromDate: '', toDate: '' });
                    } catch (err) { console.error(err); }
                    finally { setSavingAssign(false); }
                  }}
                  disabled={savingAssign}
                  className="px-12 py-3 bg-indigo-600 text-white rounded-lg text-[13px] font-normal hover:bg-indigo-700 transition-all flex items-center gap-2 disabled:opacity-60"
                >
                  {savingAssign && <Loader2 size={14} className="animate-spin" />} Save
                </button>
              </div>
           </div>
        </div>
      )}

      {showAddDoc && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
           <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in duration-200">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                <h3 className="text-[14px] font-normal text-slate-800">Vehicle Documents</h3>
                <button onClick={() => setShowAddDoc(false)} className="text-slate-400 hover:text-slate-700 transition-all"><X size={20} /></button>
              </div>
              <div className="p-6 flex flex-col gap-4">
                {/* Drop zone */}
                <label className="flex flex-col items-center justify-center w-full h-40 bg-slate-50 border-2 border-dashed border-slate-200 rounded-lg cursor-pointer hover:bg-slate-100 transition-all">
                  <input type="file" className="hidden" accept=".gif,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx,.csv,.pdf" onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) setDocForm(p => ({ ...p, file, fileName: file.name }));
                  }} />
                  <p className="text-[22px] font-light text-slate-700 mb-1">+Add file</p>
                  <p className="text-[12px] text-slate-400">Click or drop your file here to upload</p>
                  {docForm.file && <p className="text-[12px] text-indigo-600 font-semibold mt-2">{docForm.fileName}</p>}
                  <p className="text-[11px] text-slate-400 mt-3">Note: Please add maintenance documents in the maintenance tab</p>
                </label>
                <p className="text-[11px] text-slate-400 text-center">(*gif, *jpg, *jpeg, *png, *.doc, *.docx, *.xls, *.xlsx, *.csv, *.pdf)</p>

                {/* Preview table */}
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>{['Preview','Document Name','Size','Uploaded By','Date Uploaded','Actions'].map(h => <th key={h} className="px-3 py-2.5 text-[13px] font-normal text-slate-600">{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {docForm.file ? (
                        <tr className="border-t border-slate-100">
                          <td className="px-3 py-2.5"><span className="text-slate-400">📄</span></td>
                          <td className="px-3 py-2.5 text-[12px] text-slate-700">{docForm.fileName}</td>
                          <td className="px-3 py-2.5 text-[12px] text-slate-500">{docForm.file ? `${(docForm.file.size / 1024).toFixed(2)} KB` : '-'}</td>
                          <td className="px-3 py-2.5 text-[12px] text-slate-500">System User</td>
                          <td className="px-3 py-2.5 text-[12px] text-slate-500">{new Date().toLocaleDateString('en-GB')}</td>
                          <td className="px-3 py-2.5"><button onClick={() => setDocForm(p => ({...p, file: null, fileName: ''}))} className="text-slate-300 hover:text-rose-600 transition-colors"><X size={14} /></button></td>
                        </tr>
                      ) : (
                        <tr><td colSpan={6} className="px-3 py-4 text-center text-[12px] text-slate-300">No file selected</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="p-5 bg-white border-t border-slate-200 flex justify-end font-sans gap-3">
                <button onClick={() => setShowAddDoc(false)} className="px-6 py-2.5 text-[13px] font-normal text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">Cancel</button>
                <button onClick={async () => {
                   setIsSavingDoc(true);
                   try {
                     const fd = new FormData();
                     fd.append('section', docForm.section);
                     fd.append('expiryDate', docForm.expiryDate);
                     if (docForm.file) fd.append('file', docForm.file);
                     await api.post(`/vehicle-search/upload-doc/${id}`, fd);
                     await load();
                     setShowAddDoc(false);
                     setDocForm({ section: 'General', expiryDate: '', file: null, fileName: '' });
                   } catch(e) { alert('Upload failed: ' + (e as any).message); }
                   finally { setIsSavingDoc(false); }
                }} disabled={isSavingDoc || !docForm.file} className="px-8 py-2.5 bg-indigo-600 text-white rounded-lg text-[13px] font-normal shadow-sm flex items-center gap-2 disabled:bg-indigo-400 disabled:cursor-not-allowed hover:bg-indigo-700 transition-all">
                  {isSavingDoc && <Loader2 size={13} className="animate-spin" />} Upload
                </button>
              </div>
           </div>
        </div>
      )}

      {showAddNominated && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
           <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in duration-200">
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                <h3 className="text-[15px] font-normal text-slate-800">Add Nominated Driver</h3>
                <button onClick={() => setShowAddNominated(false)} className="text-slate-400 hover:text-slate-700 transition-all"><X size={20} /></button>
              </div>

              <div className="p-8 flex flex-col gap-5">
                {/* Registration — read-only */}
                <div className="flex items-center gap-4">
                  <label className="w-[160px] shrink-0 text-[13px] text-slate-600 text-right">Registration:</label>
                  <div className="flex-1 h-[42px] px-3 bg-slate-100 border border-slate-200 rounded-lg text-[13px] text-slate-700 flex items-center font-medium">
                    {vehicle?.registrationNumber || '—'}
                  </div>
                </div>

                {/* Nominated driver — searchable dropdown */}
                <div className="flex items-center gap-4">
                  <label className="w-[160px] shrink-0 text-[13px] text-slate-600 text-right">Nominated driver*:</label>
                  <div className="flex-1 relative">
                    <NominatedDriverDropdown
                      value={nominatedForm.driverName}
                      onChange={v => setNominatedForm(p => ({ ...p, driverName: v }))}
                    />
                  </div>
                </div>

                {/* From date */}
                <div className="flex items-center gap-4">
                  <label className="w-[160px] shrink-0 text-[13px] text-slate-600 text-right">From date*:</label>
                  <div className="flex-1">
                    <SingleDatePicker
                      value={nominatedForm.fromDate}
                      onChange={v => setNominatedForm(p => ({ ...p, fromDate: v }))}
                      placeholder="mm/dd/yyyy"
                    />
                  </div>
                </div>

                {/* To date */}
                <div className="flex items-center gap-4">
                  <label className="w-[160px] shrink-0 text-[13px] text-slate-600 text-right">To date:</label>
                  <div className="flex-1">
                    <SingleDatePicker
                      value={nominatedForm.toDate}
                      onChange={v => setNominatedForm(p => ({ ...p, toDate: v }))}
                      placeholder="mm/dd/yyyy"
                    />
                  </div>
                </div>

                {/* Private use — searchable dropdown */}
                <div className="flex items-center gap-4">
                  <label className="w-[160px] shrink-0 text-[13px] text-slate-600 text-right">Private use*:</label>
                  <div className="flex-1">
                    <PrivateUseDropdown
                      value={nominatedForm.privateUse}
                      onChange={v => setNominatedForm(p => ({ ...p, privateUse: v }))}
                    />
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-8 pb-8 flex items-center justify-center gap-4">
                <button
                  onClick={() => { setShowAddNominated(false); setNominatedForm({ driverName: '', fromDate: '', toDate: '', privateUse: 'No' }); }}
                  className="px-12 py-3 border border-slate-200 rounded-lg text-[13px] font-normal text-slate-600 hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    if (!nominatedForm.driverName || !nominatedForm.fromDate) {
                      alert('Please fill in Nominated Driver and From Date');
                      return;
                    }
                    setSavingNominated(true);
                    try {
                      const newList = [...(vehicle.driverHistory || []), { ...nominatedForm }];
                      await api.put(`/vehicle-search/update/${id}`, { driverHistory: newList });
                      await load();
                      setShowAddNominated(false);
                      setNominatedForm({ driverName: '', fromDate: '', toDate: '', privateUse: 'No' });
                    } catch (err) { console.error(err); alert('Failed to save'); }
                    finally { setSavingNominated(false); }
                  }}
                  disabled={savingNominated}
                  className="px-12 py-3 bg-indigo-600 text-white rounded-lg text-[13px] font-normal hover:bg-indigo-700 transition-all flex items-center gap-2 disabled:opacity-60"
                >
                  {savingNominated && <Loader2 size={14} className="animate-spin" />} Save
                </button>
              </div>
           </div>
        </div>
      )}

    </div>
  );
};

export default VehicleSearchDetail;
