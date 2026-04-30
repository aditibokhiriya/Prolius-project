import React, { useState, useRef, useEffect } from 'react';
import { Calendar } from 'lucide-react';
import ReactDOM from 'react-dom';

export type DateRange = { from: string; to: string };

const toISO = (d: Date) => d.toISOString().split('T')[0];
const fmt = (iso: string) => {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const YEARS = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 2 + i);

function buildCells(year: number, month: number) {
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
}

interface Props {
  value: DateRange;
  onChange: (r: DateRange) => void;
  onClear?: () => void;
}

export const DateRangePicker: React.FC<Props> = ({ value, onChange, onClear }) => {
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [showCustom, setShowCustom] = useState(false);
  const [lYear, setLYear] = useState(new Date().getFullYear());
  const [lMonth, setLMonth] = useState(new Date().getMonth());
  const [rYear, setRYear] = useState(new Date().getFullYear());
  const [rMonth, setRMonth] = useState(new Date().getMonth());
  const [panelPos, setPanelPos] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (triggerRef.current && !triggerRef.current.contains(e.target as Node) &&
          panelRef.current && !panelRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const handleOpen = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const panelW = showCustom ? 680 : 260;
      const left = Math.min(rect.left, window.innerWidth - panelW - 8);
      setPanelPos({ top: rect.bottom + 4, left });
    }
    if (!open) {
      const today = toISO(new Date());
      setFrom(value.from || today);
      setTo(value.to || today);
      const now = new Date();
      setLYear(now.getFullYear()); setLMonth(now.getMonth());
      setRYear(now.getFullYear()); setRMonth(now.getMonth());
    }
    setOpen(o => !o);
  };

  const applyPreset = (p: string) => {
    const now = new Date();
    const today = toISO(now);
    setPreset(p);
    if (p === 'Today') { onChange({ from: today, to: today }); setOpen(false); }
    else if (p === 'Yesterday') { const y = new Date(now); y.setDate(y.getDate()-1); const ys = toISO(y); onChange({ from: ys, to: ys }); setOpen(false); }
    else if (p === 'Last 7 days') { const w = new Date(now); w.setDate(w.getDate()-7); onChange({ from: toISO(w), to: today }); setOpen(false); }
    else if (p === 'Custom range') {
      setShowCustom(true);
      const now2 = new Date();
      setLYear(now2.getFullYear()); setLMonth(now2.getMonth());
      setRYear(now2.getFullYear()); setRMonth(now2.getMonth());
    }
  };

  const handleDayClick = (dateStr: string) => {
    if (!from || (from && to && from !== to)) { setFrom(dateStr); setTo(dateStr); }
    else if (dateStr < from) { setFrom(dateStr); }
    else { setTo(dateStr); }
  };

  const isSelected = (d: string) => d === from || d === to;
  const isInRange = (d: string) => from && to && d > from && d < to;

  const displayLabel = () => {
    if (!value.from) return '';
    if (value.from === value.to) return fmt(value.from);
    return `${fmt(value.from)} – ${fmt(value.to)}`;
  };

  const panel = open ? ReactDOM.createPortal(
    <div ref={panelRef} className="bg-white rounded-xl shadow-2xl border border-slate-200"
      style={{ position: 'fixed', top: panelPos.top, left: panelPos.left, zIndex: 99999, width: showCustom ? 680 : 260 }}
    >
      {!showCustom ? (
        <div className="p-3 flex flex-col gap-1">
          {['Today','Yesterday','Last 7 days','Custom range'].map(p => (
            <button key={p} type="button" onClick={() => applyPreset(p)}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-[13px] transition-all font-normal ${preset === p ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-blue-50'}`}>
              {p}
            </button>
          ))}
          <div className="mt-2 grid grid-cols-2 gap-2 px-1">
            <div>
              <label className="text-[11px] text-slate-500 mb-1 block">From:</label>
              <div className="px-3 py-2 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">{value.from ? fmt(value.from) : '—'}</div>
            </div>
            <div>
              <label className="text-[11px] text-slate-500 mb-1 block">To:</label>
              <div className="px-3 py-2 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">{value.to ? fmt(value.to) : '—'}</div>
            </div>
          </div>
          <div className="flex gap-2 mt-2">
            <button type="button" onClick={() => setOpen(false)} className="flex-1 py-2 bg-blue-600 text-white text-[12px] font-normal rounded hover:bg-blue-700 transition-all">Ok</button>
            <button type="button" onClick={() => { onChange({ from: '', to: '' }); setPreset(''); setOpen(false); if (onClear) onClear(); }} className="flex-1 py-2 bg-slate-200 text-slate-600 text-[12px] font-normal rounded hover:bg-slate-300 transition-all">Cancel</button>
          </div>
        </div>
      ) : (
        <div className="flex">
          {[{ year: lYear, month: lMonth, setYear: setLYear, setMonth: setLMonth, side: 'left' },
            { year: rYear, month: rMonth, setYear: setRYear, setMonth: setRMonth, side: 'right' }
          ].map(({ year, month, setYear, setMonth, side }) => {
            const cells = buildCells(year, month);
            return (
              <div key={side} className="p-3 w-[220px]">
                <div className="flex items-center justify-between mb-2">
                  <button type="button" onClick={() => { const d = new Date(year, month-1); setYear(d.getFullYear()); setMonth(d.getMonth()); }}
                    className="p-1 hover:bg-blue-50 rounded text-slate-500 text-[14px]">‹</button>
                  <div className="flex items-center gap-1">
                    <select value={month} onChange={e => setMonth(Number(e.target.value))} className="text-[12px] border border-slate-200 rounded px-1 py-0.5 outline-none">
                      {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
                    </select>
                    <select value={year} onChange={e => setYear(Number(e.target.value))} className="text-[12px] border border-slate-200 rounded px-1 py-0.5 outline-none">
                      {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                  <button type="button" onClick={() => { const d = new Date(year, month+1); setYear(d.getFullYear()); setMonth(d.getMonth()); }}
                    className="p-1 hover:bg-blue-50 rounded text-slate-500 text-[14px]">›</button>
                </div>
                <div className="grid grid-cols-7 mb-1">
                  {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
                    <div key={d} className="text-center text-[10px] font-normal text-slate-500 py-1">{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7">
                  {cells.map((cell, i) => {
                    const sel = isSelected(cell.date);
                    const inR = isInRange(cell.date);
                    return (
                      <button key={i} type="button" onClick={() => handleDayClick(cell.date)}
                        className={`text-center text-[12px] py-1 rounded transition-all
                          ${!cell.current ? 'text-slate-300' : 'text-slate-800 hover:bg-blue-50'}
                          ${sel ? 'bg-blue-600 !text-white rounded-full' : ''}
                          ${inR ? 'bg-blue-100' : ''}
                        `}>
                        {cell.day}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
          <div className="w-[180px] border-l border-slate-200 p-3 flex flex-col gap-1">
            {['Today','Yesterday','Last 7 days','Custom range'].map(p => (
              <button key={p} type="button" onClick={() => p !== 'Custom range' ? applyPreset(p) : undefined}
                className={`w-full text-left px-3 py-2 rounded text-[12px] transition-all font-normal ${preset === p ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-blue-50'}`}>
                {p}
              </button>
            ))}
            <div className="mt-2">
              <label className="text-[11px] text-slate-500 mb-1 block">From:</label>
              <div className="px-2 py-1.5 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">{from ? fmt(from) : '—'}</div>
            </div>
            <div className="mt-1">
              <label className="text-[11px] text-slate-500 mb-1 block">To:</label>
              <div className="px-2 py-1.5 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">{to ? fmt(to) : '—'}</div>
            </div>
            <div className="flex gap-2 mt-3">
              <button type="button" onClick={() => { onChange({ from, to }); setOpen(false); setShowCustom(false); }}
                className="flex-1 py-2 bg-blue-600 text-white text-[11px] font-normal rounded hover:bg-blue-700 transition-all">Ok</button>
              <button type="button" onClick={() => { onChange({ from: '', to: '' }); setPreset(''); setShowCustom(false); setOpen(false); if (onClear) onClear(); }}
                className="flex-1 py-2 bg-slate-200 text-slate-600 text-[11px] font-normal rounded hover:bg-slate-300 transition-all">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  ) : null;

  return (
    <div ref={triggerRef} className="relative inline-flex">
      <div className="flex items-center">
        <input readOnly value={displayLabel()} placeholder="Report date" onClick={handleOpen}
          className="h-[38px] pl-3 pr-2 border border-slate-200 rounded-l-lg text-[13px] text-slate-600 outline-none bg-white cursor-pointer w-[160px] placeholder:text-slate-400" />
        <button type="button" onClick={handleOpen}
          className="h-[38px] w-[38px] bg-indigo-600 text-white rounded-r-lg flex items-center justify-center hover:bg-indigo-700 transition-all shrink-0">
          <Calendar size={13} />
        </button>
      </div>
      {panel}
    </div>
  );
};

/* ── Single date picker with full calendar ───────────────────────────── */
interface SingleDateProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  compact?: boolean;
}

export const SingleDatePicker: React.FC<SingleDateProps> = ({ value, onChange, placeholder = 'Select date', compact = false }) => {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth());
  const [panelPos, setPanelPos] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (triggerRef.current && !triggerRef.current.contains(e.target as Node) &&
          panelRef.current && !panelRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const handleOpen = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const calH = 320; // approximate calendar height
      const left = Math.min(rect.left, window.innerWidth - 260 - 8);
      // Open upward if not enough space below
      const spaceBelow = window.innerHeight - rect.bottom;
      const top = spaceBelow < calH + 8 ? rect.top - calH - 4 : rect.bottom + 4;
      setPanelPos({ top: Math.max(8, top), left });
    }
    if (!open && value) {
      const d = new Date(value + 'T00:00:00');
      if (!isNaN(d.getTime())) { setYear(d.getFullYear()); setMonth(d.getMonth()); }
    }
    setOpen(o => !o);
  };

  const cells = buildCells(year, month);

  const panel = open ? ReactDOM.createPortal(
    <div ref={panelRef} className="bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-slate-100 p-4 animate-in fade-in zoom-in duration-200"
      style={{ position: 'fixed', top: panelPos.top, left: panelPos.left, zIndex: 999999, width: 260 }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button type="button" onClick={() => { const d = new Date(year, month-1); setYear(d.getFullYear()); setMonth(d.getMonth()); }}
          className="w-8 h-8 flex items-center justify-center hover:bg-slate-50 rounded-full text-slate-400 hover:text-indigo-600 transition-all">
          <span className="text-[18px]">‹</span>
        </button>
        <div className="flex items-center gap-1 font-medium text-slate-700 text-[13px]">
          <span>{MONTHS[month]}</span>
          <span>{year}</span>
        </div>
        <button type="button" onClick={() => { const d = new Date(year, month+1); setYear(d.getFullYear()); setMonth(d.getMonth()); }}
          className="w-8 h-8 flex items-center justify-center hover:bg-slate-50 rounded-full text-slate-400 hover:text-indigo-600 transition-all">
          <span className="text-[18px]">›</span>
        </button>
      </div>

      {/* Week days */}
      <div className="grid grid-cols-7 mb-2">
        {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
          <div key={d} className="text-center text-[11px] font-medium text-slate-400 py-1">{d}</div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, i) => {
          const isToday = cell.date === toISO(new Date());
          const isSel = cell.date === value;
          return (
            <button key={i} type="button" onClick={() => { onChange(cell.date); setOpen(false); }}
              className={`group relative text-center text-[12px] h-8 w-8 flex items-center justify-center rounded-lg transition-all
                ${!cell.current ? 'text-slate-300' : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-600'}
                ${isSel ? '!bg-indigo-600 !text-white !font-bold shadow-md' : ''}
                ${isToday && !isSel ? 'text-indigo-600 font-bold border border-indigo-100' : ''}
              `}>
              {cell.day}
              {isToday && !isSel && <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-indigo-600 rounded-full" />}
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div className="flex gap-2 mt-5 border-t border-slate-50 pt-3">
        <button type="button" onClick={() => { onChange(''); setOpen(false); }} 
          className="flex-1 py-2 text-[12px] font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-700 rounded-lg transition-all">
          Clear
        </button>
        <button type="button" onClick={() => setOpen(false)} 
          className="flex-1 py-2 bg-indigo-600 text-white text-[12px] font-medium rounded-lg hover:bg-indigo-700 transition-all shadow-sm">
          Apply
        </button>
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <div ref={triggerRef} className={`relative inline-flex ${compact ? '' : 'w-full'}`}>
      <div className={`flex items-center ${compact ? '' : 'w-full'}`}>
        <input readOnly value={value ? fmt(value) : ''} placeholder={placeholder} onClick={handleOpen}
          className={`${compact ? 'w-[140px]' : 'flex-1'} h-[38px] pl-3 pr-2 border border-slate-200 rounded-l-lg text-[13px] text-slate-700 outline-none bg-white cursor-pointer placeholder:text-slate-400`} />
        <button type="button" onClick={handleOpen}
          className="h-[38px] w-[38px] bg-indigo-600 text-white rounded-r-lg flex items-center justify-center hover:bg-indigo-700 transition-all shrink-0">
          <Calendar size={13} />
        </button>
      </div>
      {panel}
    </div>
  );
};
