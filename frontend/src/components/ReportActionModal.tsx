import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { X, Calendar, ChevronDown, Plus, Trash2, Download, Settings, FileText, Loader2, Edit, Search } from 'lucide-react';
import { api } from '../utils/api';

export type ModalMode = 'details' | 'download' | 'automation' | 'edit' | 'add';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  reportId: string | null;
  mode: ModalMode;
  onSaved?: () => void;
}

// ── shared input style ────────────────────────────────────────────────────────
const inp = 'w-full px-3 py-1.5 bg-[#f1f3f9] rounded-lg text-[11px] text-[#0f172a] transition-all appearance-none';

// ── Reusable calendar date picker — VehicleChecks advanced search style ──────
const DatePickerField: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
}> = ({ label, value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [calLeftYear, setCalLeftYear] = useState(new Date().getFullYear());
  const [calLeftMonth, setCalLeftMonth] = useState(new Date().getMonth());
  const [calRightYear, setCalRightYear] = useState(new Date().getFullYear());
  const [calRightMonth, setCalRightMonth] = useState(new Date().getMonth());
  const btnRef = useRef<HTMLButtonElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  const safeDate = (v: string) => {
    if (!v) return '';
    try {
      const d = new Date(v);
      if (isNaN(d.getTime())) return v;
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch { return v; }
  };

  // Sync from external value
  useEffect(() => {
    if (value && value.includes(' – ')) {
      const [f, t] = value.split(' – ');
      setDateFrom(f); setDateTo(t);
    } else if (value) {
      setDateFrom(value); setDateTo(value);
    }
  }, [value]);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (
        btnRef.current && !btnRef.current.contains(e.target as Node) &&
        dropRef.current && !dropRef.current.contains(e.target as Node)
      ) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const handleOpen = () => {
    if (btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      setPos({ top: r.bottom + 4, left: r.left });
    }
    if (!open) {
      const today = new Date().toISOString().split('T')[0];
      if (!dateFrom) { setDateFrom(today); setDateTo(today); }
    }
    setOpen(v => !v);
  };

  const applyPreset = (p: string) => {
    const now = new Date();
    const toISO = (d: Date) => d.toISOString().split('T')[0];
    const today = toISO(now);
    setPreset(p);
    if (p === 'Today') {
      setDateFrom(today); setDateTo(today);
      onChange(today);
      setOpen(false);
    } else if (p === 'Yesterday') {
      const y = new Date(now); y.setDate(y.getDate() - 1);
      const ys = toISO(y);
      setDateFrom(ys); setDateTo(ys);
      onChange(ys);
      setOpen(false);
    } else if (p === 'Last 7 days') {
      const w = new Date(now); w.setDate(w.getDate() - 7);
      setDateFrom(toISO(w)); setDateTo(today);
      onChange(`${toISO(w)} – ${today}`);
      setOpen(false);
    }
    // Custom range stays open
  };

  const handleDayClick = (dateStr: string) => {
    if (!dateFrom || (dateFrom && dateTo && dateFrom !== dateTo)) {
      setDateFrom(dateStr); setDateTo(dateStr);
    } else if (dateStr < dateFrom) {
      setDateFrom(dateStr);
    } else {
      setDateTo(dateStr);
    }
  };

  const isSelected = (dateStr: string) => dateStr === dateFrom || dateStr === dateTo;
  const isInRange = (dateStr: string) => dateFrom && dateTo && dateStr > dateFrom && dateStr < dateTo;

  const displayLabel = dateFrom
    ? dateFrom === dateTo
      ? safeDate(dateFrom)
      : `${safeDate(dateFrom)} – ${safeDate(dateTo)}`
    : label;

  const buildCells = (year: number, month: number) => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();
    const cells: { date: string; current: boolean; day: number }[] = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const m = month === 0 ? 12 : month;
      const y = month === 0 ? year - 1 : year;
      cells.push({ date: `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`, current: false, day: d });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ date: `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`, current: true, day: d });
    }
    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d++) {
      const m = month === 11 ? 1 : month + 2;
      const y = month === 11 ? year + 1 : year;
      cells.push({ date: `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`, current: false, day: d });
    }
    return cells;
  };

  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const YEARS = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 2 + i);

  const dropdown = open ? ReactDOM.createPortal(
    <div
      ref={dropRef}
      style={{
        position: 'fixed',
        top: pos.top,
        left: Math.min(pos.left, window.innerWidth - (preset === 'Custom range' ? 700 : 270)),
        zIndex: 99999,
        background: '#fff',
        border: '1px solid #e2e8f0',
        borderRadius: '12px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.16)',
        width: preset === 'Custom range' ? 680 : 260,
      }}
      onClick={e => e.stopPropagation()}
    >
      {preset !== 'Custom range' ? (
        /* Simple preset list */
        <div className="p-3 flex flex-col gap-1">
          {['Today', 'Yesterday', 'Last 7 days', 'Custom range'].map(p => (
            <button key={p}
              onClick={() => {
                if (p === 'Custom range') {
                  setPreset('Custom range');
                  const now = new Date();
                  setCalLeftYear(now.getFullYear()); setCalLeftMonth(now.getMonth());
                  setCalRightYear(now.getFullYear()); setCalRightMonth(now.getMonth());
                } else {
                  applyPreset(p);
                }
              }}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-[13px] transition-all font-normal ${
                preset === p ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-blue-50'
              }`}>
              {p}
            </button>
          ))}
          <div className="mt-2 grid grid-cols-2 gap-2 px-1">
            <div>
              <label className="text-[11px] text-slate-500 mb-1 block">From:</label>
              <div className="px-3 py-2 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">
                {dateFrom ? safeDate(dateFrom) : '—'}
              </div>
            </div>
            <div>
              <label className="text-[11px] text-slate-500 mb-1 block">To:</label>
              <div className="px-3 py-2 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">
                {dateTo ? safeDate(dateTo) : '—'}
              </div>
            </div>
          </div>
          <div className="flex gap-2 mt-2">
            <button onClick={() => { onChange(dateFrom === dateTo ? dateFrom : `${dateFrom} – ${dateTo}`); setOpen(false); }}
              className="flex-1 py-2 bg-blue-600 text-white text-[12px] font-semibold rounded hover:bg-blue-700 transition-all">Ok</button>
            <button onClick={() => { setDateFrom(''); setDateTo(''); setPreset(''); onChange(''); setOpen(false); }}
              className="flex-1 py-2 bg-slate-200 text-slate-600 text-[12px] font-semibold rounded hover:bg-slate-300 transition-all">Cancel</button>
          </div>
        </div>
      ) : (
        /* Dual calendar for Custom range */
        <div className="flex">
          {[
            { year: calLeftYear, month: calLeftMonth, setYear: setCalLeftYear, setMonth: setCalLeftMonth, side: 'left' },
            { year: calRightYear, month: calRightMonth, setYear: setCalRightYear, setMonth: setCalRightMonth, side: 'right' },
          ].map(({ year, month, setYear, setMonth, side }) => {
            const cells = buildCells(year, month);
            return (
              <div key={side} className="p-3 w-[220px]">
                <div className="flex items-center justify-between mb-2">
                  <button onClick={() => { const d = new Date(year, month - 1); setYear(d.getFullYear()); setMonth(d.getMonth()); }}
                    className="p-1 hover:bg-slate-100 rounded text-slate-500 text-[14px]">‹</button>
                  <div className="flex items-center gap-1">
                    <select value={month} onChange={e => setMonth(Number(e.target.value))}
                      className="text-[12px] border border-slate-200 rounded px-1 py-0.5 outline-none">
                      {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
                    </select>
                    <select value={year} onChange={e => setYear(Number(e.target.value))}
                      className="text-[12px] border border-slate-200 rounded px-1 py-0.5 outline-none">
                      {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                  <button onClick={() => { const d = new Date(year, month + 1); setYear(d.getFullYear()); setMonth(d.getMonth()); }}
                    className="p-1 hover:bg-slate-100 rounded text-slate-500 text-[14px]">›</button>
                </div>
                <div className="grid grid-cols-7 mb-1">
                  {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
                    <div key={d} className="text-center text-[10px] font-semibold text-slate-500 py-1">{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7">
                  {cells.map((cell, i) => {
                    const sel = isSelected(cell.date);
                    const inRange = isInRange(cell.date);
                    return (
                      <button key={i} onClick={() => handleDayClick(cell.date)}
                        className={`text-center text-[12px] py-1 rounded transition-all
                          ${!cell.current ? 'text-slate-300' : 'text-slate-800 hover:bg-blue-50'}
                          ${sel ? 'bg-blue-600 !text-white rounded-full' : ''}
                          ${inRange ? 'bg-blue-100' : ''}
                        `}>
                        {cell.day}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {/* Right panel: presets + From/To + Ok/Cancel */}
          <div className="w-[180px] border-l border-slate-200 p-3 flex flex-col gap-1">
            {['Today', 'Yesterday', 'Last 7 days', 'Custom range'].map(p => (
              <button key={p}
                onClick={() => p !== 'Custom range' ? applyPreset(p) : undefined}
                className={`w-full text-left px-3 py-2 rounded text-[12px] transition-all font-normal ${
                  preset === p ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-blue-50'
                }`}>
                {p}
              </button>
            ))}
            <div className="mt-2">
              <label className="text-[11px] text-slate-500 mb-1 block">From:</label>
              <div className="px-2 py-1.5 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">
                {dateFrom ? safeDate(dateFrom) : '—'}
              </div>
            </div>
            <div className="mt-1">
              <label className="text-[11px] text-slate-500 mb-1 block">To:</label>
              <div className="px-2 py-1.5 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">
                {dateTo ? safeDate(dateTo) : '—'}
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <button onClick={() => { onChange(dateFrom === dateTo ? dateFrom : `${dateFrom} – ${dateTo}`); setOpen(false); }}
                className="flex-1 py-2 bg-blue-600 text-white text-[11px] font-semibold rounded hover:bg-blue-700 transition-all">Ok</button>
              <button onClick={() => { setDateFrom(''); setDateTo(''); setPreset(''); onChange(''); setOpen(false); }}
                className="flex-1 py-2 bg-slate-200 text-slate-600 text-[11px] font-semibold rounded hover:bg-slate-300 transition-all">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  ) : null;

  return (
    <div className="relative">
      <button
        ref={btnRef}
        onClick={handleOpen}
        className="w-full flex items-center gap-2 px-3 py-1.5 bg-[#f1f3f9] rounded-lg text-[11px] text-[#0f172a] hover:bg-slate-200 transition-all"
        style={{ border: 'none' }}
      >
        <Calendar size={11} className="shrink-0 text-slate-400" />
        <span className="flex-1 text-left">{displayLabel}</span>
        <ChevronDown size={10} className="text-slate-400" />
      </button>
      {dropdown}
    </div>
  );
};

// ── detail row: LABEL | value, no colored text, no bold ──────────────────────
const DR = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex items-center px-4 py-2" style={{ borderBottom: '1px solid #f1f5f9' }}>
    <span className="w-44 shrink-0 text-[11px] text-[#0f172a] uppercase tracking-wide">{label}</span>
    <span className="flex-1 text-[11px] text-[#0f172a]">{String(value ?? '—')}</span>
  </div>
);

// ── section card ──────────────────────────────────────────────────────────────
const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="rounded-lg" style={{ border: '1px solid #e2e8f0' }}>
    <div className="px-4 py-2 bg-[#eef0f8] rounded-t-lg">
      <span className="text-[11px] text-[#0f172a] uppercase tracking-wide">{title}</span>
    </div>
    <div>{children}</div>
  </div>
);

// ── edit row ──────────────────────────────────────────────────────────────────
const ER = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-center px-4 py-2 overflow-visible" style={{ borderBottom: '1px solid #f1f5f9' }}>
    <span className="w-44 shrink-0 text-[11px] text-[#0f172a] uppercase tracking-wide">{label}</span>
    <div className="flex-1 overflow-visible">{children}</div>
  </div>
);

const ERT = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-start px-4 py-2 overflow-visible" style={{ borderBottom: '1px solid #f1f5f9' }}>
    <span className="w-44 shrink-0 text-[11px] text-[#0f172a] uppercase tracking-wide pt-1.5">{label}</span>
    <div className="flex-1 overflow-visible">{children}</div>
  </div>
);

// ── modal header ──────────────────────────────────────────────────────────────
const MH = ({ icon, title, sub, onClose }: { icon: React.ReactNode; title: string; sub: string; onClose: () => void }) => (
  <div className="flex items-center justify-between px-5 py-3 bg-blue-700 text-white" style={{ border: 'none', outline: 'none', boxShadow: 'none' }}>
    <div className="flex items-center gap-2.5">
      <div className="w-6 h-6 rounded-md bg-white/20 flex items-center justify-center shrink-0">{icon}</div>
      <div>
        <p className="text-[13px] text-white uppercase tracking-wide">{title}</p>
        <p className="text-[10px] text-white/60 uppercase tracking-wide">{sub}</p>
      </div>
    </div>
    <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-all"><X size={16} /></button>
  </div>
);

// ── footer buttons ────────────────────────────────────────────────────────────
const Footer = ({ onCancel, onSave, saving, saved, cancelLabel = 'Cancel', saveLabel = 'Save Changes', hideCancel = false }: {
  onCancel: () => void; onSave?: () => void; saving?: boolean; saved?: boolean; cancelLabel?: string; saveLabel?: string; hideCancel?: boolean;
}) => (
  <div className="flex items-center justify-end gap-2 px-5 py-3 bg-[#f8fafc]" style={{ borderTop: '1px solid #e2e8f0' }}>
    {!hideCancel && <button onClick={onCancel} className="px-5 py-1.5 text-[11px] text-[#0f172a] bg-[#f1f3f9] rounded-full hover:bg-slate-200 transition-all">{cancelLabel}</button>}
    {onSave && (
      <button onClick={onSave} disabled={saving} className="px-5 py-1.5 text-[11px] text-white bg-blue-700 rounded-full hover:bg-blue-800 active:scale-95 transition-all disabled:opacity-60 flex items-center gap-1.5">
        {saving && <Loader2 size={11} className="animate-spin" />}
        {saved ? 'Saved!' : saveLabel}
      </button>
    )}
  </div>
);

// ════════════════════════════════════════════════════════════════════════════════
// ICON 1 — Report Details (2-column: left form + right live summary)
// ════════════════════════════════════════════════════════════════════════════════

// Dataset field definitions per source type
const DATASET_FIELDS: Record<string, { key: string; label: string; description: string }[]> = {
  Asset: [
    { key: 'assetNumber',      label: 'Asset Number',             description: 'Display the asset number' },
    { key: 'assetType',        label: 'Asset Type',               description: 'Display the asset type' },
    { key: 'assetCategory',    label: 'Asset Category',           description: 'Display the asset category' },
    { key: 'assetDefectId',    label: 'Asset Defect ID',          description: 'Display the asset defect id' },
    { key: 'assetDefectDate',  label: 'Asset Defect Created Date',description: 'Display the asset defect created date' },
    { key: 'assetDefectCat',   label: 'Asset Defect Category',    description: 'Display the asset defect category' },
    { key: 'assetDefectName',  label: 'Asset Defect Name',        description: 'Display the asset defect name' },
  ],
  Vehicle: [
    { key: 'registration',     label: 'Registration',             description: 'Display the vehicle registration' },
    { key: 'vehicleType',      label: 'Vehicle Type',             description: 'Display the vehicle type' },
    { key: 'vehicleCategory',  label: 'Vehicle Category',         description: 'Display the vehicle category' },
    { key: 'vehicleDefectId',  label: 'Vehicle Defect ID',        description: 'Display the vehicle defect id' },
    { key: 'vehicleDefectDate',label: 'Vehicle Defect Created Date',description: 'Display the vehicle defect created date' },
    { key: 'vehicleDefectCat', label: 'Vehicle Defect Category',  description: 'Display the vehicle defect category' },
    { key: 'vehicleDefectName',label: 'Vehicle Defect Name',      description: 'Display the vehicle defect name' },
  ],
  User: [
    { key: 'email',            label: 'Email',                    description: "Display the user's email address" },
    { key: 'firstName',        label: 'First Name',               description: "Display the user's first name" },
    { key: 'lastName',         label: 'Last Name',                description: "Display the user's last name" },
    { key: 'engineerId',       label: 'Engineer ID',              description: "Display the user's engineer ID" },
    { key: 'mobile',           label: 'Mobile',                   description: "Display the user's mobile number" },
    { key: 'company',          label: 'Company',                  description: 'Display company associated with the user' },
    { key: 'userDivision',     label: 'User Division',            description: "Display the user's division" },
  ],
};

const ALL_SOURCES = ['Asset', 'Vehicle', 'User'] as const;
type DataSource = typeof ALL_SOURCES[number];

const ReportDetailsPanel: React.FC<{ reportId: string; onClose: () => void; onSaved?: () => void }> = ({ reportId, onClose, onSaved }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [dateRange, setDateRange] = useState('');
  const [allRegions, setAllRegions] = useState(true);
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [showRegionPicker, setShowRegionPicker] = useState(false);

  // Dataset: which sources are expanded, which fields are checked
  const [expandedSources, setExpandedSources] = useState<Record<string, boolean>>({ Asset: false, Vehicle: false, User: false });
  const [checkedFields, setCheckedFields] = useState<Record<string, boolean>>({});

  const REGIONS = ['Hebburn', 'Newport', 'Selby', 'West Thurrock', 'Widnes'];

  const load = () => {
    setLoading(true);
    api.get(`/reports/${reportId}/details`)
      .then((d: any) => {
        setData(d);
        setName(d.name || '');
        setDescription(d.description || '');
        setDateRange(d.dataSet?.dateRange || '');
        setAllRegions(d.dataSet?.allRegions ?? true);
        setSelectedRegions(d.dataSet?.regions || []);
        // Init checked fields - default all true, override from saved config
        const savedFields = d.dataSet?.fields || {};
        const init: Record<string, boolean> = {};
        ALL_SOURCES.forEach(src => {
          DATASET_FIELDS[src].forEach(f => {
            const k = `${src}.${f.key}`;
            // If saved config exists use it, otherwise default true
            init[k] = Object.keys(savedFields).length > 0 ? (savedFields[k] ?? true) : true;
          });
        });
        setCheckedFields(init);
      }).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [reportId]);

  const toggleSource = (src: string) =>
    setExpandedSources(p => ({ ...p, [src]: !p[src] }));

  const toggleField = (src: string, key: string) => {
    const k = `${src}.${key}`;
    setCheckedFields(p => ({ ...p, [k]: !p[k] }));
  };

  const toggleRegion = (r: string) =>
    setSelectedRegions(p => p.includes(r) ? p.filter(x => x !== r) : [...p, r]);

  // Live summary: all checked fields
  const summaryFields = ALL_SOURCES.flatMap(src =>
    DATASET_FIELDS[src]
      .filter(f => checkedFields[`${src}.${f.key}`])
      .map(f => ({ label: f.label, source: src }))
  );

  const handleSave = async () => {
    setSaving(true);
    const fields: Record<string, boolean> = {};
    Object.entries(checkedFields).forEach(([k, v]) => { fields[k] = v; });
    try {
      await api.put(`/reports/${reportId}`, {
        name, description,
        dataSet: { dateRange, allRegions, regions: selectedRegions, fields },
      });
      setSaved(true);
      if (onSaved) onSaved();
      setTimeout(() => setSaved(false), 2000);
    } catch (e) { console.error(e); } finally { setSaving(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-48"><Loader2 size={20} className="animate-spin text-indigo-500" /></div>;

  return (
    <div className="flex flex-col overflow-hidden" style={{ maxHeight: '92vh', width: '900px', maxWidth: '95vw' }}>
      <MH icon={<FileText size={13} />} title="Report Details" sub="View and configure report parameters" onClose={onClose} />

      <div className="flex flex-1 overflow-hidden">
        {/* ── LEFT: form ── */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-white" style={{ borderRight: '1px solid #e2e8f0' }}>

          {/* Report Details */}
          <div>
            <h3 className="text-[13px] font-semibold text-[#0f172a] mb-3">Report Details</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <label className="w-36 shrink-0 text-right text-[11px] text-[#0f172a]">Name of report*:</label>
                <input value={name} onChange={e => setName(e.target.value)}
                  className="flex-1 px-3 py-1.5 border border-slate-200 rounded text-[11px] text-[#0f172a] outline-none focus:border-indigo-400" />
              </div>
              <div className="flex items-start gap-3">
                <label className="w-36 shrink-0 text-right text-[11px] text-[#0f172a] pt-1.5">Report description*:</label>
                <div className="flex-1">
                  <textarea value={description} onChange={e => setDescription(e.target.value.slice(0, 200))}
                    rows={4} className="w-full px-3 py-1.5 border border-slate-200 rounded text-[11px] text-[#0f172a] outline-none focus:border-indigo-400 resize-none" />
                  <p className="text-[10px] text-slate-400 text-right">{200 - description.length}/200 remaining characters</p>
                </div>
              </div>
            </div>
          </div>

          {/* Data Set */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[13px] font-semibold text-[#0f172a]">Data Set</h3>
              <button onClick={() => {
                const allChecked: Record<string, boolean> = {};
                ALL_SOURCES.forEach(src => DATASET_FIELDS[src].forEach(f => { allChecked[`${src}.${f.key}`] = false; }));
                setCheckedFields(allChecked);
                setExpandedSources({ Asset: false, Vehicle: false, User: false });
              }} className="px-3 py-1 text-[11px] text-white bg-blue-700 rounded hover:bg-blue-800 transition-all">
                Reset dataset
              </button>
            </div>

            {/* Add data row */}
            <div className="flex items-center gap-3 mb-2">
              <label className="w-20 shrink-0 text-right text-[11px] text-[#0f172a]">Add data:</label>
              <div className="flex-1 space-y-1">
                {ALL_SOURCES.map(src => (
                  <div key={src} className="border border-slate-200 rounded overflow-hidden">
                    {/* Source header */}
                    <div
                      className="flex items-center justify-between px-3 py-2 cursor-pointer select-none"
                      style={{ background: expandedSources[src] ? '#f1f3f9' : '#fff' }}
                      onClick={() => toggleSource(src)}
                    >
                      <span className="text-[12px] text-[#0f172a]" style={{ textDecoration: expandedSources[src] ? 'underline' : 'none' }}>{src}</span>
                      <button className="w-5 h-5 flex items-center justify-center text-[#0f172a] font-bold text-[14px]">
                        {expandedSources[src] ? '−' : '+'}
                      </button>
                    </div>
                    {/* Fields */}
                    {expandedSources[src] && (
                      <div className="border-t border-slate-200">
                        {DATASET_FIELDS[src].map((f, i) => (
                          <div key={f.key} className="flex items-center gap-3 px-4 py-2" style={{ background: i % 2 === 0 ? '#fff' : '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                            <input type="checkbox" checked={!!checkedFields[`${src}.${f.key}`]}
                              onChange={() => toggleField(src, f.key)}
                              className="w-3.5 h-3.5 accent-emerald-600 cursor-pointer" />
                            <span className="w-40 text-[11px] text-[#0f172a]">{f.label}</span>
                            <span className="text-[11px] text-slate-500">{f.description}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Date range */}
            <div className="flex items-center gap-3 mt-3">
              <label className="w-20 shrink-0 text-right text-[11px] text-[#0f172a]">Date range*:</label>
              <div className="flex-1">
                <DatePickerField label="Report date" value={dateRange} onChange={setDateRange} />
              </div>
            </div>

            {/* Select division/region */}
            <div className="flex items-start gap-3 mt-3">
              <label className="w-20 shrink-0 text-right text-[11px] text-[#0f172a] pt-1.5">Select division/region:</label>
              <div className="flex-1 space-y-2">
                {/* Regions dropdown header */}
                <div className="flex items-center justify-between px-3 py-2 border border-slate-200 rounded cursor-pointer" onClick={() => setShowRegionPicker(p => !p)}>
                  <span className="text-[11px] text-[#0f172a]">Regions</span>
                  <ChevronDown size={13} className="text-slate-400" />
                </div>
                {showRegionPicker && (
                  <div className="border border-slate-200 rounded overflow-hidden">
                    {/* All regions checkbox */}
                    <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-100">
                      <input type="checkbox" checked={allRegions} onChange={e => { setAllRegions(e.target.checked); if (e.target.checked) setSelectedRegions(REGIONS); }}
                        className="w-3.5 h-3.5 accent-emerald-600 cursor-pointer" />
                      <span className="text-[11px] text-[#0f172a]">All regions</span>
                    </div>
                    {/* Select regions sub-section */}
                    <div className="border border-slate-200 rounded m-2 overflow-hidden">
                      <div className="flex items-center justify-between px-3 py-2 bg-slate-50">
                        <span className="text-[11px] text-[#0f172a]">Select regions</span>
                        <span className="text-[14px] text-[#0f172a] font-bold cursor-pointer" onClick={() => setShowRegionPicker(false)}>−</span>
                      </div>
                      {REGIONS.map((r, i) => (
                        <div key={r} className="flex items-center gap-2 px-4 py-2" style={{ background: i % 2 === 0 ? '#fff' : '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                          <input type="checkbox" checked={selectedRegions.includes(r) || allRegions}
                            onChange={() => { setAllRegions(false); toggleRegion(r); }}
                            className="w-3.5 h-3.5 accent-emerald-600 cursor-pointer" />
                          <span className="text-[11px] text-[#0f172a]">{r}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Cancel / Next */}
          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className="flex-1 py-2.5 border border-slate-300 rounded text-[12px] text-[#0f172a] hover:bg-slate-50 transition-all">Cancel</button>
            <button onClick={handleSave} disabled={saving}
              className="flex-1 py-2.5 bg-blue-700 text-white rounded text-[12px] hover:bg-blue-800 transition-all disabled:opacity-60 flex items-center justify-center gap-1.5">
              {saving && <Loader2 size={12} className="animate-spin" />}
              {saved ? 'Saved!' : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* ── RIGHT: live summary ── */}
        <div className="w-[280px] shrink-0 overflow-y-auto p-4 bg-[#f8fafc]">
          <h3 className="text-[13px] font-semibold text-[#0f172a] mb-1">Report Summary</h3>
          <div className="border-b border-slate-300 mb-3" />
          <p className="text-[11px] text-[#0f172a] mb-3">This report includes the following data:</p>
          {summaryFields.length === 0 ? (
            <p className="text-[11px] text-slate-400 italic">No fields selected</p>
          ) : (
            <div className="space-y-0">
              {summaryFields.map((f, i) => (
                <div key={i} className="flex items-center py-1.5 px-2" style={{ background: i % 2 === 0 ? '#fff' : '#f1f3f9', borderBottom: '1px solid #f1f5f9' }}>
                  <span className="flex-1 text-[11px] text-[#0f172a]">{f.label}</span>
                  <span className="text-[11px] text-[#0f172a] ml-2">{f.source}</span>
                  {i === 0 && <span className="ml-2 text-[10px] text-blue-600 cursor-pointer hover:underline">(primary index)</span>}
                </div>
              ))}
            </div>
          )}

          {/* Date range summary */}
          {dateRange && (
            <div className="mt-3">
              <p className="text-[11px] font-semibold text-[#0f172a] mb-1">Date range:</p>
              <p className="text-[11px] text-[#0f172a]">{dateRange}</p>
            </div>
          )}

          {/* Regions summary */}
          {(allRegions || selectedRegions.length > 0) && (
            <div className="mt-3">
              <p className="text-[11px] font-semibold text-[#0f172a] mb-1">Selected division/region:</p>
              {(allRegions ? REGIONS : selectedRegions).map(r => (
                <p key={r} className="text-[11px] text-[#0f172a]">{r}</p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════════════════════════
// ICON 2 — Report Download
// ════════════════════════════════════════════════════════════════════════════════
const ReportDownloadPanel: React.FC<{ reportId: string; onClose: () => void; onSaved?: () => void }> = ({ reportId, onClose, onSaved }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [done, setDone] = useState(false);
  const [dateRange, setDateRange] = useState('');
  const [allRegions, setAllRegions] = useState(true);
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [showRegionPicker, setShowRegionPicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const dateRef = useRef<HTMLDivElement>(null);

  const ALL_REGIONS = ['Hebburn', 'Newport', 'Selby', 'West Thurrock', 'Widnes'];

  useEffect(() => {
    const h = (e: MouseEvent) => { if (dateRef.current && !dateRef.current.contains(e.target as Node)) setShowDatePicker(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  useEffect(() => {
    setLoading(true);
    api.get(`/reports/${reportId}/download-config`)
      .then((d: any) => {
        setData(d);
        setDateRange(d.dataSet?.dateRange || '');
        setAllRegions(d.dataSet?.allRegions ?? true);
        setSelectedRegions(d.dataSet?.regions || []);
      }).catch(console.error).finally(() => setLoading(false));
  }, [reportId]);

  const toggleRegion = (r: string) =>
    setSelectedRegions(prev => prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await api.post(`/reports/${reportId}/download`, {
        dateRange,
        allRegions,
        regions: allRegions ? ALL_REGIONS : selectedRegions,
      });
      setDone(true);
      setTimeout(() => onClose(), 800);
    } catch (e) { console.error(e); } finally { setDownloading(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-48">
      <Loader2 className="animate-spin text-slate-400" size={24} />
    </div>
  );

  return (
    <div className="flex flex-col overflow-hidden max-h-[88vh]">
      <MH icon={<Download size={13} />} title="Report Download" sub="Configure and generate your report" onClose={onClose} />
      <div className="overflow-y-auto bg-[#f8fafc] p-4 space-y-3">

        <Section title="Date Range">
          <ER label="Date Range">
            <DatePickerField label="Report date" value={dateRange} onChange={setDateRange} />
          </ER>
        </Section>

        <Section title="Division / Region">
          <ER label="All Regions">
            <div className="flex items-center gap-2">
              <input type="checkbox" checked={allRegions}
                onChange={e => { setAllRegions(e.target.checked); if (e.target.checked) setSelectedRegions([]); }}
                className="w-3.5 h-3.5 accent-emerald-600 cursor-pointer" />
              <span className="text-[11px] text-[#0f172a]">Include all regions</span>
            </div>
          </ER>
          <ER label="Select Regions">
            <div className="border border-slate-200 rounded overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 bg-[#eef0f8] cursor-pointer"
                onClick={() => setShowRegionPicker(p => !p)}>
                <span className="text-[11px] text-[#0f172a] uppercase tracking-wide">Regions</span>
                <ChevronDown size={12} className={`text-slate-400 transition-transform ${showRegionPicker ? 'rotate-180' : ''}`} />
              </div>
              {showRegionPicker && (
                <div>
                  {ALL_REGIONS.map((r, i) => (
                    <div key={r} className="flex items-center gap-2 px-4 py-2"
                      style={{ background: i % 2 === 0 ? '#fff' : '#f8fafc', borderTop: '1px solid #f1f5f9' }}>
                      <input type="checkbox" checked={selectedRegions.includes(r) || allRegions}
                        onChange={() => { setAllRegions(false); toggleRegion(r); }}
                        className="w-3.5 h-3.5 accent-emerald-600 cursor-pointer" />
                      <span className="text-[11px] text-[#0f172a]">{r}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </ER>
        </Section>

        <Section title={`Data Set — ${data?.name || ''}`}>
          <div className="px-4 py-2">
            <p className="text-[11px] text-[#0f172a] mb-2">This report includes the following data:</p>
            {(data?.dataFields || []).length === 0 ? (
              <p className="text-[11px] text-slate-400 italic">No fields configured</p>
            ) : (
              <div className="border border-slate-200 rounded overflow-hidden">
                {(data?.dataFields || []).map((row: any, i: number) => (
                  <div key={i} className="flex items-center px-3 py-2"
                    style={{ background: i % 2 === 0 ? '#fff' : '#f4f6fb', borderBottom: '1px solid #e2e8f0' }}>
                    <span className="flex-1 text-[11px] text-[#0f172a]">{row.field}</span>
                    <span className="text-[11px] text-slate-500">{row.source}</span>
                  </div>
                ))}
              </div>
            )}
            <p className="text-[10px] text-slate-400 text-center mt-3 leading-relaxed">
              Your report may take a few minutes to process. An email will be sent once your report is ready. It will be available on the Downloads tab.
            </p>
          </div>
        </Section>

      </div>
      <Footer
        onCancel={onClose}
        onSave={handleDownload}
        saving={downloading}
        saved={done}
        saveLabel="Ok"
        hideCancel={true}
      />
    </div>
  );
};

// ════════════════════════════════════════════════════════════════════════════════
// ICON 3 — Edit Report
// ════════════════════════════════════════════════════════════════════════════════
const ReportEditPanel: React.FC<{ reportId: string; onClose: () => void; onSaved?: () => void }> = ({ reportId, onClose, onSaved }) => {
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<any>({ name: '', description: '', reportType: 'Standard', category: 'Fleet', status: 'Draft' });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const TYPES = ['Standard', 'Custom', 'Automated', 'Safety', 'Compliance'];
  const CATS = ['Fleet', 'Operations', 'Compliance'];
  const STATS = ['Draft', 'Approved', 'Final', 'Generated'];

  useEffect(() => {
    setLoading(true);
    api.get(`/reports/${reportId}`)
      .then((d: any) => setForm({ name: d.name || '', description: d.description || '', reportType: d.reportType || 'Standard', category: d.category || 'Fleet', status: d.status || 'Draft' }))
      .catch(console.error).finally(() => setLoading(false));
  }, [reportId]);

  const set = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(`/reports/${reportId}`, form);
      setSaved(true); onSaved?.();
      setTimeout(() => { setSaved(false); onClose(); }, 1200);
    } catch (e) { console.error(e); } finally { setSaving(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-48"><Loader2 size={20} className="animate-spin text-indigo-500" /></div>;

  return (
    <div className="flex flex-col overflow-hidden max-h-[88vh]">
      <MH icon={<Edit size={13} />} title="Edit Report Profile" sub="Configure report parameters and metadata" onClose={onClose} />
      <div className="overflow-y-auto bg-[#f8fafc] p-4 space-y-3">
        <Section title="Report Details">
          <ER label="Report Name"><input value={form.name} onChange={e => set('name', e.target.value)} className={inp} /></ER>
          <ER label="Report Type">
            <select value={form.reportType} onChange={e => set('reportType', e.target.value)} className={inp + ' cursor-pointer'}>
              {TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </ER>
          <ER label="Category">
            <select value={form.category} onChange={e => set('category', e.target.value)} className={inp + ' cursor-pointer'}>
              {CATS.map(c => <option key={c}>{c}</option>)}
            </select>
          </ER>
          <ER label="Status">
            <select value={form.status} onChange={e => set('status', e.target.value)} className={inp + ' cursor-pointer'}>
              {STATS.map(s => <option key={s}>{s}</option>)}
            </select>
          </ER>
          <ERT label="Description">
            <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={4} className={inp + ' resize-none'} />
            <p className="text-[10px] text-[#0f172a] text-right mt-0.5">{200 - (form.description?.length || 0)}/200 remaining</p>
          </ERT>
        </Section>
      </div>
      <Footer onCancel={onClose} onSave={handleSave} saving={saving} saved={saved} />
    </div>
  );
};

// ════════════════════════════════════════════════════════════════════════════════
// ICON 4 — Automated Report
// ════════════════════════════════════════════════════════════════════════════════
const ReportAutomationPanel: React.FC<{ reportId: string; onClose: () => void; onSaved?: () => void }> = ({ reportId, onClose, onSaved }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [automation, setAutomation] = useState<any>({ enabled: false, frequency: 'Daily', sendTime: '06:00', recipients: [] });
  const [users, setUsers] = useState<any[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  const FREQS = ['Daily', 'Weekly', 'Monthly'];
  const TIMES = ['06:00', '07:00', '08:00', '09:00', '12:00', '18:00'];

  useEffect(() => {
    const h = (e: MouseEvent) => { if (dropRef.current && !dropRef.current.contains(e.target as Node)) setShowUserDropdown(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get(`/reports/${reportId}/automation`),
      api.get('/users'),
    ]).then(([d, u]: any[]) => {
      setData(d);
      setAutomation(d.automation || { enabled: false, frequency: 'Daily', sendTime: '06:00', recipients: [] });
      setUsers(Array.isArray(u) ? u : []);
    }).catch(console.error).finally(() => setLoading(false));
  }, [reportId]);

  const setA = (k: string, v: any) => setAutomation((p: any) => ({ ...p, [k]: v }));

  const filteredUsers = users.filter(u => {
    const q = userSearch.toLowerCase();
    const name = `${u.firstName || ''} ${u.lastName || ''} ${u.username || ''}`.toLowerCase();
    const email = (u.email || '').toLowerCase();
    return !q || name.includes(q) || email.includes(q);
  });

  const addRecipient = (user: any) => {
    const name = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || user.email;
    const email = user.email || '';
    const already = (automation.recipients || []).some((r: any) => r.email === email);
    if (!already) setA('recipients', [...(automation.recipients || []), { name, email }]);
    setUserSearch('');
    setShowUserDropdown(false);
  };

  const removeRecipient = (i: number) =>
    setA('recipients', automation.recipients.filter((_: any, idx: number) => idx !== i));

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(`/reports/${reportId}/automation`, { automation });
      setSaved(true); onSaved?.();
      setTimeout(() => setSaved(false), 2000);
    } catch (e) { console.error(e); } finally { setSaving(false); }
  };

  const freqNote: Record<string, string> = {
    Daily: "Sent each day with previous day's data.",
    Weekly: "Sent each week with previous week's data.",
    Monthly: "Sent each month with previous month's data.",
  };

  if (loading) return <div className="flex items-center justify-center h-48"><Loader2 size={20} className="animate-spin text-indigo-500" /></div>;

  return (
    <div className="flex flex-col overflow-hidden max-h-[88vh]">
      <MH
        icon={<Settings size={13} />}
        title="Automated Report"
        sub={data?.updatedAt ? `Last modified: ${new Date(data.updatedAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}` : 'Configure automated report settings'}
        onClose={onClose}
      />
      <div className="overflow-y-auto bg-[#f8fafc] p-4 space-y-3">

        <Section title="Automation Settings">
          <ER label="Automated Report">
            <div className="flex gap-0">
              <select value={automation.enabled ? 'On' : 'Off'} onChange={e => setA('enabled', e.target.value === 'On')}
                className={inp + ' rounded-r-none cursor-pointer'}>
                <option>On</option><option>Off</option>
              </select>
              <button className="px-2 py-1.5 bg-[#4f46e5] text-white rounded-r-lg"><ChevronDown size={11} /></button>
            </div>
          </ER>
          <ER label="Frequency">
            <div className="flex flex-col gap-1">
              <div className="flex gap-0">
                <select value={automation.frequency} onChange={e => setA('frequency', e.target.value)}
                  className={inp + ' rounded-r-none cursor-pointer'}>
                  {FREQS.map(f => <option key={f}>{f}</option>)}
                </select>
                <button className="px-2 py-1.5 bg-[#4f46e5] text-white rounded-r-lg"><ChevronDown size={11} /></button>
              </div>
              {freqNote[automation.frequency] && <p className="text-[10px] text-[#0f172a]">{freqNote[automation.frequency]}</p>}
            </div>
          </ER>
          <ER label="Send Time">
            <div className="flex gap-0">
              <select value={automation.sendTime} onChange={e => setA('sendTime', e.target.value)}
                className={inp + ' rounded-r-none cursor-pointer'}>
                {TIMES.map(t => <option key={t}>{t}</option>)}
              </select>
              <button className="px-2 py-1.5 bg-[#4f46e5] text-white rounded-r-lg"><ChevronDown size={11} /></button>
            </div>
          </ER>
          <ER label="Recipients*:">
            <div ref={dropRef} className="relative">
              <div className="flex items-center border border-slate-200 rounded overflow-hidden bg-white">
                <input
                  value={userSearch}
                  onChange={e => { setUserSearch(e.target.value); setShowUserDropdown(true); }}
                  onFocus={() => setShowUserDropdown(true)}
                  placeholder="Select"
                  className="flex-1 px-3 py-1.5 text-[11px] text-[#0f172a] outline-none bg-transparent"
                />
                <button onClick={() => setShowUserDropdown(p => !p)} className="px-2 py-1.5 bg-[#4f46e5] text-white">
                  <ChevronDown size={11} className={showUserDropdown ? 'rotate-180' : ''} />
                </button>
              </div>
              {showUserDropdown && (
                <div className="absolute top-full left-0 right-0 bg-white border border-slate-200 rounded shadow-xl z-50 max-h-52 overflow-y-auto">
                  <div className="flex items-center border-b border-slate-100 px-3 py-1.5">
                    <input autoFocus value={userSearch} onChange={e => setUserSearch(e.target.value)}
                      placeholder="Search..." className="flex-1 text-[11px] outline-none" />
                    <Search size={12} className="text-slate-400" />
                  </div>
                  {filteredUsers.length === 0 ? (
                    <p className="px-3 py-2 text-[11px] text-slate-400">No users found</p>
                  ) : filteredUsers.map((u, i) => {
                    const name = `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.username || '';
                    const email = u.email || '';
                    return (
                      <div key={i} onClick={() => addRecipient(u)}
                        className="px-3 py-2 text-[11px] text-[#0f172a] hover:bg-slate-50 cursor-pointer"
                        style={{ background: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                        {name} ({email})
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </ER>
        </Section>

        <Section title="Recipients">
          <div className="px-4 py-2">
            <p className="text-[11px] text-[#0f172a]">The following recipient(s) will receive an automated report via email.</p>
          </div>
          <div className="grid grid-cols-[1fr_1fr_60px] px-4 py-2 bg-[#e2e8f0]">
            <span className="text-[11px] font-semibold text-[#0f172a]">Name</span>
            <span className="text-[11px] font-semibold text-[#0f172a]">Email</span>
            <span className="text-[11px] font-semibold text-[#0f172a]">Action</span>
          </div>
          {(automation.recipients || []).length === 0 ? (
            <div className="px-4 py-4 text-[11px] text-slate-400 text-center">No recipients added yet</div>
          ) : (
            (automation.recipients || []).map((r: any, i: number) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_60px] px-4 py-2 items-center" style={{ borderTop: '1px solid #f1f5f9', background: i % 2 === 1 ? '#f8fafc' : '#fff' }}>
                <span className="text-[11px] text-[#0f172a]">{r.name}</span>
                <span className="text-[11px] text-[#0f172a]">{r.email}</span>
                <button onClick={() => removeRecipient(i)} className="p-1 hover:bg-red-50 rounded transition-all text-left">
                  <Trash2 size={12} className="text-rose-500" />
                </button>
              </div>
            ))
          )}
        </Section>
      </div>
      <Footer onCancel={onClose} onSave={handleSave} saving={saving} saved={saved} />
    </div>
  );
};

// ════════════════════════════════════════════════════════════════════════════════
// ADD — Create new report (same style as Edit)
// ════════════════════════════════════════════════════════════════════════════════
const ReportAddPanel: React.FC<{ onClose: () => void; onSaved?: () => void }> = ({ onClose, onSaved }) => {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<any>({ 
    name: '', 
    description: '', 
    reportType: 'Standard', 
    category: 'Fleet', 
    status: 'Draft',
    dataSet: {
      dateRange: '',
      allRegions: true,
      regions: [],
      fields: {}
    }
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const TYPES = ['Standard', 'Custom', 'Automated', 'Safety', 'Compliance'];
  const CATS = ['Fleet', 'Operations', 'Compliance'];
  const STATS = ['Draft', 'Approved', 'Final'];

  const set = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }));
  const setDS = (k: string, v: any) => setForm((p: any) => ({ ...p, dataSet: { ...p.dataSet, [k]: v } }));

  const handleSave = async () => {
    if (!form.name.trim()) { setError('Report name is required'); return; }
    setSaving(true); setError('');
    try {
      await api.post('/reports', form);
      onSaved?.();
      onClose();
    } catch (e: any) {
      setError(e.message || 'Failed to create report');
    } finally { setSaving(false); }
  };

  const [expandedSources, setExpandedSources] = useState<Record<string, boolean>>({ Asset: false, Vehicle: false, User: false });
  const [showRegionPicker, setShowRegionPicker] = useState(false);
  const REGIONS = ['Hebburn', 'Newport', 'Selby', 'West Thurrock', 'Widnes'];

  const toggleSource = (src: string) => setExpandedSources(p => ({ ...p, [src]: !p[src] }));
  const toggleField = (src: string, key: string) => {
    const k = `${src}.${key}`;
    const newFields = { ...(form.dataSet.fields || {}) };
    newFields[k] = !newFields[k];
    setDS('fields', newFields);
  };
  const toggleRegion = (r: string) => {
    const prev = form.dataSet.regions || [];
    const next = prev.includes(r) ? prev.filter((x: string) => x !== r) : [...prev, r];
    setDS('regions', next);
    setDS('allRegions', false);
  };

  useEffect(() => {
    // Default checked fields if empty
    if (Object.keys(form.dataSet.fields || {}).length === 0) {
      const init: Record<string, boolean> = {};
      ALL_SOURCES.forEach(src => {
        DATASET_FIELDS[src].forEach(f => {
          init[`${src}.${f.key}`] = true;
        });
      });
      setDS('fields', init);
    }
  }, []);

  const handleCreateAndGenerate = async () => {
    if (!form.name.trim()) { setError('Report name is required'); return; }
    setSaving(true); setError('');
    try {
      // First create, then update status to Generated
      const created: any = await api.post('/reports', { ...form, status: 'Draft' });
      await api.post(`/reports/${created._id}/download`, { 
        dateRange: form.dataSet.dateRange, 
        regions: form.dataSet.regions, 
        allRegions: form.dataSet.allRegions 
      });
      onSaved?.();
      onClose();
    } catch (e: any) {
      setError(e.message || 'Failed to create report');
    } finally { setSaving(false); }
  };

  const handleNext = () => {
    if (step === 1 && !form.name.trim()) { setError('Report name is required'); return; }
    setError('');
    setStep(step + 1);
  };

  const handleBack = () => {
    if (step === 4) setStep(3);
    else setStep(step - 1);
  };

  return (
    <div className="flex flex-col overflow-hidden max-h-[88vh]">
      <MH 
        icon={step === 1 ? <Plus size={13} /> : step === 2 ? <Calendar size={13} /> : <Settings size={13} />} 
        title={step === 1 ? "Add New Report" : step === 2 ? "Select Date Range" : step === 3 ? "Generate Report" : "Customise Dataset"} 
        sub={step === 1 ? "Step 1: Basic Details" : step === 2 ? "Step 2: Configure Date Range" : step === 3 ? "Step 3: Final Actions" : "Step 4: Customise Fields & Regions"} 
        onClose={onClose} 
      />
      
      <div className="overflow-y-auto bg-[#f8fafc] p-4 space-y-3">
        {step === 1 && (
          <Section title="Report Details">
            <ER label="Report Name">
              <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Enter report name" className={inp} />
            </ER>
            <ER label="Report Type">
              <select value={form.reportType} onChange={e => set('reportType', e.target.value)} className={inp + ' cursor-pointer'}>
                {TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </ER>
            <ER label="Category">
              <select value={form.category} onChange={e => set('category', e.target.value)} className={inp + ' cursor-pointer'}>
                {CATS.map(c => <option key={c}>{c}</option>)}
              </select>
            </ER>
            <ER label="Status">
              <select value={form.status} onChange={e => set('status', e.target.value)} className={inp + ' cursor-pointer'}>
                {STATS.map(s => <option key={s}>{s}</option>)}
              </select>
            </ER>
            <ERT label="Description">
              <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={4} placeholder="Enter report description" className={inp + ' resize-none'} />
              <p className="text-[10px] text-[#0f172a] text-right mt-0.5">{200 - (form.description?.length || 0)}/200 remaining</p>
            </ERT>
          </Section>
        )}

        {step === 2 && (
          <Section title="Date Range Configuration">
            <ER label="Date Range">
              <DatePickerField 
                label="Select date" 
                value={form.dataSet.dateRange} 
                onChange={v => setDS('dateRange', v)} 
              />
            </ER>
          </Section>
        )}

        {step === 3 && (
          <div className="flex flex-col items-center justify-center py-10 space-y-6">
            <div className="flex w-full max-w-md bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
              <button 
                onClick={() => setStep(4)}
                className="flex-1 py-4 text-[13px] font-semibold text-slate-700 bg-white hover:bg-slate-50 transition-all border-r border-slate-200"
              >
                Customise
              </button>
              <button 
                onClick={handleCreateAndGenerate}
                disabled={saving}
                className="flex-[1.5] py-4 text-[13px] font-semibold text-white bg-[#1e3a5f] hover:bg-[#152a46] transition-all flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : null}
                Save & Generate Report
              </button>
            </div>
            {error && <p className="text-[11px] text-rose-500">{error}</p>}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <Section title="Data Set Fields">
              <div className="px-4 py-2 space-y-2">
                {ALL_SOURCES.map(src => (
                  <div key={src} className="border border-slate-200 rounded overflow-hidden">
                    <div 
                      className="flex items-center justify-between px-3 py-2 cursor-pointer select-none bg-slate-50"
                      onClick={() => toggleSource(src)}
                    >
                      <span className="text-[11px] font-semibold text-[#0f172a]">{src}</span>
                      <Plus size={11} className={expandedSources[src] ? 'rotate-45' : ''} />
                    </div>
                    {expandedSources[src] && (
                      <div className="border-t border-slate-200 divide-y divide-slate-100">
                        {DATASET_FIELDS[src].map((f) => (
                          <div key={f.key} className="flex items-center gap-3 px-4 py-2 hover:bg-slate-50">
                            <input 
                              type="checkbox" 
                              checked={!!form.dataSet.fields[`${src}.${f.key}`]}
                              onChange={() => toggleField(src, f.key)}
                              className="w-3.5 h-3.5 accent-emerald-600 cursor-pointer" 
                            />
                            <span className="text-[11px] text-[#0f172a] flex-1">{f.label}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Section>

            <Section title="Regions">
              <div className="px-4 py-2 space-y-2">
                <div 
                  className="flex items-center justify-between px-3 py-2 border border-slate-200 rounded cursor-pointer bg-slate-50" 
                  onClick={() => setShowRegionPicker(p => !p)}
                >
                  <span className="text-[11px] text-[#0f172a]">Select Regions</span>
                  <ChevronDown size={13} className={showRegionPicker ? 'rotate-180' : ''} />
                </div>
                {showRegionPicker && (
                  <div className="border border-slate-200 rounded overflow-hidden divide-y divide-slate-100">
                    <label className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={form.dataSet.allRegions} 
                        onChange={e => {
                          setDS('allRegions', e.target.checked);
                          if (e.target.checked) setDS('regions', []);
                        }}
                        className="w-3.5 h-3.5 accent-emerald-600" 
                      />
                      <span className="text-[11px] text-[#0f172a]">All regions</span>
                    </label>
                    {REGIONS.map(r => (
                      <label key={r} className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={form.dataSet.regions.includes(r) || form.dataSet.allRegions}
                          onChange={() => toggleRegion(r)}
                          className="w-3.5 h-3.5 accent-emerald-600" 
                        />
                        <span className="text-[11px] text-[#0f172a]">{r}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </Section>

            <div className="flex gap-2 p-2">
               <button 
                 onClick={handleCreateAndGenerate}
                 disabled={saving}
                 className="flex-1 py-2.5 bg-blue-700 text-white rounded text-[12px] font-bold hover:bg-blue-800 transition-all flex items-center justify-center gap-2 shadow-lg"
               >
                 {saving && <Loader2 size={14} className="animate-spin" />}
                 Save & Generate Report
               </button>
            </div>
          </div>
        )}

        {error && step < 3 && <p className="text-[11px] text-rose-500 px-1">{error}</p>}
      </div>

      <div className="flex items-center justify-end gap-2 px-5 py-3 bg-[#f8fafc]" style={{ borderTop: '1px solid #e2e8f0' }}>
        <button onClick={onClose} className="px-5 py-1.5 text-[11px] text-[#0f172a] bg-[#f1f3f9] rounded-full hover:bg-slate-200 transition-all">Cancel</button>
        {step > 1 && (
          <button onClick={handleBack} className="px-5 py-1.5 text-[11px] text-[#0f172a] bg-white border border-slate-200 rounded-full hover:bg-slate-50 transition-all">Back</button>
        )}
        {step < 3 && (
          <button 
            onClick={handleNext} 
            className="px-5 py-1.5 text-[11px] text-white bg-blue-700 rounded-full hover:bg-blue-800 transition-all"
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════════════════════════
// Main wrapper
// ════════════════════════════════════════════════════════════════════════════════
const ReportActionModal: React.FC<Props> = ({ isOpen, onClose, reportId, mode, onSaved }) => {
  if (!isOpen) return null;
  if (mode !== 'add' && !reportId) return null;
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-[#f8fafc] overflow-hidden" style={{ borderRadius: '12px', border: 'none', outline: 'none', boxShadow: '0 20px 60px rgba(0,0,0,0.18)', width: mode === 'details' ? '900px' : '560px', maxWidth: '95vw' }}>
        {mode === 'details'    && <ReportDetailsPanel    reportId={reportId!} onClose={onClose} onSaved={onSaved} />}
        {mode === 'download'   && <ReportDownloadPanel   reportId={reportId!} onClose={onClose} onSaved={onSaved} />}
        {mode === 'edit'       && <ReportEditPanel       reportId={reportId!} onClose={onClose} onSaved={onSaved} />}
        {mode === 'automation' && <ReportAutomationPanel reportId={reportId!} onClose={onClose} onSaved={onSaved} />}
        {mode === 'add'        && <ReportAddPanel        onClose={onClose} onSaved={onSaved} />}
      </div>
    </div>
  );
};

export default ReportActionModal;
