import React, { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';

interface DateRangeSelectProps {
  startDate: Date | null;
  endDate: Date | null;
  onChange: (dates: [Date | null, Date | null]) => void;
  onClear: () => void;
}

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];

function buildCalendarCells(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();
  const cells: { day: number; type: 'prev' | 'cur' | 'next' }[] = [];
  for (let i = firstDay - 1; i >= 0; i--) cells.push({ day: daysInPrev - i, type: 'prev' });
  for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, type: 'cur' });
  let next = 1;
  while (cells.length % 7 !== 0) cells.push({ day: next++, type: 'next' });
  return cells;
}

function toMidnight(d: Date) {
  const c = new Date(d); c.setHours(0,0,0,0); return c;
}

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

interface MonthPanelProps {
  year: number;
  month: number;
  startDate: Date | null;
  endDate: Date | null;
  hoverDate: Date | null;
  onSelectDay: (d: Date) => void;
  onHover: (d: Date | null) => void;
  onPrev?: () => void;
  onNext?: () => void;
}

function MonthPanel({ year, month, startDate, endDate, hoverDate, onSelectDay, onHover, onPrev, onNext }: MonthPanelProps) {
  const cells = buildCalendarCells(year, month);
  const today = toMidnight(new Date());

  const rangeEnd = endDate || hoverDate;

  return (
    <div style={{ width: 240, flexShrink: 0 }}>
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-slate-100">
        <button
          type="button"
          onClick={onPrev}
          disabled={!onPrev}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-all disabled:opacity-0 disabled:pointer-events-none"
        >
          <ChevronLeft size={15} />
        </button>
        <span className="text-[12px] font-bold text-slate-700 tracking-wide uppercase">
          {MONTHS[month]} {year}
        </span>
        <button
          type="button"
          onClick={onNext}
          disabled={!onNext}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-all disabled:opacity-0 disabled:pointer-events-none"
        >
          <ChevronRight size={15} />
        </button>
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 px-2 pt-2 pb-1">
        {DAYS.map(d => (
          <div key={d} className="text-center text-[10px] font-bold text-slate-400 py-0.5">
            {d}
          </div>
        ))}
      </div>

      {/* Day Cells */}
      <div className="grid grid-cols-7 px-2 pb-3">
        {cells.map((cell, i) => {
          if (cell.type !== 'cur') {
            return <div key={i} className="h-8" />;
          }
          const cellDate = toMidnight(new Date(year, month, cell.day));
          const isStart = startDate ? isSameDay(cellDate, toMidnight(startDate)) : false;
          const isEnd = endDate ? isSameDay(cellDate, toMidnight(endDate)) : false;
          const isToday = isSameDay(cellDate, today);

          let inRange = false;
          if (startDate && rangeEnd) {
            const s = toMidnight(startDate).getTime();
            const e = toMidnight(rangeEnd).getTime();
            const c = cellDate.getTime();
            inRange = c > Math.min(s, e) && c < Math.max(s, e);
          }

          const isSelected = isStart || isEnd;

          return (
            <button
              key={i}
              type="button"
              onClick={() => onSelectDay(cellDate)}
              onMouseEnter={() => onHover(cellDate)}
              onMouseLeave={() => onHover(null)}
              className={[
                'h-8 w-full flex items-center justify-center text-[12px] transition-all rounded-lg mx-0',
                isSelected
                  ? 'bg-blue-600 text-white font-bold shadow-sm shadow-blue-200 z-10 relative'
                  : inRange
                  ? 'bg-blue-50 text-blue-700 font-medium rounded-none'
                  : isToday
                  ? 'border border-blue-400 text-blue-600 font-semibold'
                  : 'text-slate-600 hover:bg-blue-50 hover:text-blue-600',
              ].join(' ')}
            >
              {cell.day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function DateRangeSelect({ startDate, endDate, onChange, onClear }: DateRangeSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activePreset, setActivePreset] = useState('Custom range');
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  const [pickStep, setPickStep] = useState<'start' | 'end'>('start');

  const today = new Date();
  const [leftYear, setLeftYear] = useState(today.getFullYear());
  const [leftMonth, setLeftMonth] = useState(today.getMonth());

  // Right panel is always one month ahead
  const rightMonth = leftMonth === 11 ? 0 : leftMonth + 1;
  const rightYear = leftMonth === 11 ? leftYear + 1 : leftYear;

  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handlePreset = (preset: string) => {
    setActivePreset(preset);
    const t = new Date(); t.setHours(0,0,0,0);
    if (preset === 'Today') {
      onChange([t, t]);
    } else if (preset === 'Yesterday') {
      const y = new Date(t); y.setDate(t.getDate() - 1);
      onChange([y, y]);
    } else if (preset === 'Last 7 days') {
      const s = new Date(t); s.setDate(t.getDate() - 6);
      onChange([s, t]);
    }
    if (preset !== 'Custom range') setIsOpen(false);
  };

  const handleSelectDay = (d: Date) => {
    setActivePreset('Custom range');
    if (pickStep === 'start') {
      onChange([d, null]);
      setPickStep('end');
    } else {
      if (startDate && d < startDate) {
        onChange([d, startDate]);
      } else {
        onChange([startDate, d]);
      }
      setPickStep('start');
    }
  };

  const prevMonth = () => {
    if (leftMonth === 0) { setLeftMonth(11); setLeftYear(y => y - 1); }
    else setLeftMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (leftMonth === 11) { setLeftMonth(0); setLeftYear(y => y + 1); }
    else setLeftMonth(m => m + 1);
  };

  const formatDisplay = () => {
    if (startDate && endDate) {
      if (startDate.getTime() === endDate.getTime()) return startDate.toLocaleDateString('en-GB');
      return `${startDate.toLocaleDateString('en-GB')} – ${endDate.toLocaleDateString('en-GB')}`;
    } else if (startDate) {
      return `${startDate.toLocaleDateString('en-GB')} – ...`;
    }
    return 'Select Date Range';
  };

  return (
    <div className="relative inline-block" ref={wrapperRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(v => !v)}
        className="flex items-center gap-2 px-4 py-[9px] border border-slate-200 rounded-lg text-[12px] text-slate-700 bg-white hover:bg-slate-50 transition-all font-medium min-w-[220px] justify-between outline-none focus:ring-2 focus:ring-blue-100"
      >
        <span className="truncate">{formatDisplay()}</span>
        <Calendar size={14} className="text-blue-500 shrink-0" />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 bg-white rounded-xl shadow-2xl border border-slate-100 z-[500] flex overflow-hidden animate-fade-in origin-top-left">
          
          {/* Left Sidebar Presets */}
          <div className="w-[130px] bg-slate-50 border-r border-slate-100 p-3 flex flex-col gap-1 shrink-0">
            {['Today', 'Yesterday', 'Last 7 days', 'Custom range'].map(preset => (
              <button
                key={preset}
                type="button"
                onClick={() => handlePreset(preset)}
                className={`px-3 py-2 text-left text-[11px] rounded-lg font-medium transition-all ${
                  activePreset === preset
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {preset}
              </button>
            ))}

            {/* From / To inputs */}
            <div className="mt-4 flex flex-col gap-1.5">
              <div>
                <div className="text-[9px] uppercase font-bold tracking-wider text-slate-400 mb-1">From:</div>
                <input
                  readOnly
                  value={startDate ? startDate.toLocaleDateString('en-GB') : ''}
                  placeholder="DD/MM/YY"
                  className="w-full text-center px-1.5 py-1 border border-slate-200 rounded-md text-[10px] bg-white text-slate-700 outline-none"
                />
              </div>
              <div>
                <div className="text-[9px] uppercase font-bold tracking-wider text-slate-400 mb-1">To:</div>
                <input
                  readOnly
                  value={endDate ? endDate.toLocaleDateString('en-GB') : ''}
                  placeholder="DD/MM/YY"
                  className="w-full text-center px-1.5 py-1 border border-slate-200 rounded-md text-[10px] bg-white text-slate-700 outline-none"
                />
              </div>
            </div>

            <div className="mt-3 flex gap-1.5">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex-1 py-1.5 bg-blue-600 text-white rounded-lg text-[11px] font-semibold hover:bg-blue-700 transition-all"
              >
                Ok
              </button>
              <button
                type="button"
                onClick={() => { onClear(); setPickStep('start'); setIsOpen(false); }}
                className="flex-1 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-[11px] font-semibold hover:bg-slate-50 transition-all"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Calendar Panels */}
          <div className="flex divide-x divide-slate-100 bg-white">
            <MonthPanel
              year={leftYear}
              month={leftMonth}
              startDate={startDate}
              endDate={endDate}
              hoverDate={hoverDate}
              onSelectDay={handleSelectDay}
              onHover={setHoverDate}
              onPrev={prevMonth}
            />
            <MonthPanel
              year={rightYear}
              month={rightMonth}
              startDate={startDate}
              endDate={endDate}
              hoverDate={hoverDate}
              onSelectDay={handleSelectDay}
              onHover={setHoverDate}
              onNext={nextMonth}
            />
          </div>
        </div>
      )}
    </div>
  );
}
