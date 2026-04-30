import React, { useState, useEffect, useRef } from 'react';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];

const safeDate = (v: any) => {
  if (!v) return '';
  try {
    const d = new Date(v);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch { return ''; }
};

interface DatePickerProps {
  name?: string;
  value: string | null;
  onChange: (name: string, value: string | null) => void;
  placeholder?: string;
  className?: string;
}

const DatePicker: React.FC<DatePickerProps> = ({ name = '', value, onChange, placeholder = 'Select date', className = '' }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const today = new Date();
  
  // Initialize with the value or current date
  const initialDate = value ? new Date(value) : today;
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  useEffect(() => {
    if (value) { setViewYear(new Date(value).getFullYear()); setViewMonth(new Date(value).getMonth()); }
  }, [value]);

  const prevMonth = () => { if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y-1); } else setViewMonth(m => m-1); };
  const nextMonth = () => { if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y+1); } else setViewMonth(m => m+1); };

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth+1, 0).getDate();
  const daysInPrev = new Date(viewYear, viewMonth, 0).getDate();
  const cells: { day: number; month: 'prev'|'cur'|'next' }[] = [];
  for (let i = firstDay-1; i >= 0; i--) cells.push({ day: daysInPrev-i, month: 'prev' });
  for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, month: 'cur' });
  let next = 1;
  while (cells.length % 7 !== 0) cells.push({ day: next++, month: 'next' });

  const selectedDate = value ? new Date(value) : null;
  const isSelected = (cell: any) => cell.month === 'cur' && selectedDate &&
    selectedDate.getFullYear() === viewYear && selectedDate.getMonth() === viewMonth && selectedDate.getDate() === cell.day;
  const isToday = (cell: any) => cell.month === 'cur' &&
    today.getFullYear() === viewYear && today.getMonth() === viewMonth && today.getDate() === cell.day;

  const selectDay = (cell: any) => {
    if (cell.month === 'prev') { prevMonth(); return; }
    if (cell.month === 'next') { nextMonth(); return; }
    const d = new Date(viewYear, viewMonth, cell.day);
    // Correct timezone issues to format as YYYY-MM-DD local time
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    onChange(name, `${yyyy}-${mm}-${dd}`);
    setOpen(false);
  };

  const YEARS = Array.from({ length: 20 }, (_, i) => today.getFullYear() - 10 + i);

  return (
    <div className={`relative w-full ${className}`} ref={ref}>
      <button type="button" onClick={() => setOpen(v => !v)}
        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[13px] text-left flex items-center justify-between bg-white hover:border-indigo-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none">
        <span className={value ? 'text-slate-700 font-medium' : 'text-slate-400 font-normal'}>{value ? safeDate(value) : placeholder}</span>
        <svg className="w-4 h-4 text-blue-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-2xl z-[700] w-[260px] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between px-3 py-2.5 bg-slate-50 border-b border-slate-100">
            <button type="button" onClick={prevMonth} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-slate-200 text-slate-500 text-[14px] font-bold transition-all">‹</button>
            <div className="flex items-center gap-1">
              <select value={viewMonth} onChange={e => setViewMonth(Number(e.target.value))}
                className="text-[12px] font-semibold text-slate-700 bg-transparent border border-transparent hover:border-slate-300 rounded px-1.5 py-1 outline-none cursor-pointer focus:border-indigo-500">
                {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
              </select>
              <select value={viewYear} onChange={e => setViewYear(Number(e.target.value))}
                className="text-[12px] font-semibold text-slate-700 bg-transparent border border-transparent hover:border-slate-300 rounded px-1.5 py-1 outline-none cursor-pointer focus:border-indigo-500">
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <button type="button" onClick={nextMonth} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-slate-200 text-slate-500 text-[14px] font-bold transition-all">›</button>
          </div>

          <div className="grid grid-cols-7 px-3 pt-3 pb-1">
            {DAYS.map(d => <div key={d} className="text-center text-[10px] font-bold text-slate-400 py-0.5">{d}</div>)}
          </div>

          <div className="grid grid-cols-7 px-3 pb-2 gap-y-1">
            {cells.map((cell, i) => (
              <button key={i} type="button" onClick={() => selectDay(cell)}
                className={`aspect-square flex items-center justify-center rounded-lg text-[12px] transition-all m-[1px]
                  ${cell.month !== 'cur' ? 'text-slate-300' : ''}
                  ${isSelected(cell) ? 'bg-[#1e3a5f] text-white font-semibold shadow-sm' : ''}
                  ${isToday(cell) && !isSelected(cell) ? 'border border-[#1e3a5f] text-[#1e3a5f] font-semibold' : ''}
                  ${cell.month === 'cur' && !isSelected(cell) && !isToday(cell) ? 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-600' : ''}
                `}>
                {cell.day}
              </button>
            ))}
          </div>

          <div className="px-3 pb-3 pt-1 border-t border-slate-100 flex gap-2 w-full">
            <button type="button" onClick={() => { 
                const yyyy = today.getFullYear();
                const mm = String(today.getMonth() + 1).padStart(2, '0');
                const dd = String(today.getDate()).padStart(2, '0');
                onChange(name, `${yyyy}-${mm}-${dd}`);
                setOpen(false); 
              }}
              className="flex-1 py-1.5 text-[11px] font-semibold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg border border-slate-200 transition-all">
              Today
            </button>
            <button type="button" onClick={() => { onChange(name, null); setOpen(false); }}
              className="flex-1 py-1.5 text-[11px] font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-slate-200 transition-all">
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DatePicker;
