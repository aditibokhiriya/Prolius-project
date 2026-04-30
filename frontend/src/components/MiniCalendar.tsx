import React, { useState } from 'react';

interface MiniCalendarProps {
  value: string; // YYYY-MM-DD
  onChange: (date: string) => void;
  onClose: () => void;
}

const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const MiniCalendar: React.FC<MiniCalendarProps> = ({ value, onChange, onClose }) => {
  const today = new Date();
  const initDate = value ? new Date(value) : today;
  const [viewYear, setViewYear] = useState(initDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initDate.getMonth());

  const selected = value ? new Date(value) : null;

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrev = new Date(viewYear, viewMonth, 0).getDate();

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const cells: { day: number; month: 'prev' | 'cur' | 'next' }[] = [];
  for (let i = 0; i < firstDay; i++) cells.push({ day: daysInPrev - firstDay + 1 + i, month: 'prev' });
  for (let i = 1; i <= daysInMonth; i++) cells.push({ day: i, month: 'cur' });
  const remaining = 42 - cells.length;
  for (let i = 1; i <= remaining; i++) cells.push({ day: i, month: 'next' });

  const isToday = (day: number) => {
    return day === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();
  };
  const isSelected = (day: number) => {
    if (!selected) return false;
    return day === selected.getDate() && viewMonth === selected.getMonth() && viewYear === selected.getFullYear();
  };

  const handleSelect = (day: number) => {
    const mm = String(viewMonth + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    onChange(`${viewYear}-${mm}-${dd}`);
    onClose();
  };

  return (
    <div className="bg-white border border-slate-200 rounded shadow-xl p-3 w-[240px] select-none" onClick={e => e.stopPropagation()}>
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <button onClick={prevMonth} className="px-2 py-1 text-slate-500 hover:text-slate-800 text-[14px] font-bold transition-all">«</button>
        <span className="text-[13px] font-semibold text-slate-800">{MONTHS[viewMonth]} {viewYear}</span>
        <button onClick={nextMonth} className="px-2 py-1 text-slate-500 hover:text-slate-800 text-[14px] font-bold transition-all">»</button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAYS.map(d => (
          <div key={d} className="text-center text-[11px] font-semibold text-slate-500 py-1">{d}</div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7">
        {cells.map((cell, i) => {
          const isCur = cell.month === 'cur';
          const sel = isCur && isSelected(cell.day);
          const tod = isCur && isToday(cell.day);
          return (
            <button
              key={i}
              onClick={() => isCur && handleSelect(cell.day)}
              disabled={!isCur}
              className={`
                text-center text-[12px] py-1.5 rounded transition-all
                ${!isCur ? 'text-slate-300 cursor-default' : 'cursor-pointer hover:bg-blue-50'}
                ${sel ? 'bg-blue-500 text-white hover:bg-blue-600 font-semibold' : ''}
                ${tod && !sel ? 'text-blue-600 font-semibold' : ''}
                ${isCur && !sel && !tod ? 'text-slate-700' : ''}
              `}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      {/* Clear */}
      <div className="mt-2 text-center border-t border-slate-100 pt-2">
        <button
          onClick={() => { onChange(''); onClose(); }}
          className="text-[12px] font-semibold text-slate-600 hover:text-blue-600 transition-all"
        >
          Clear
        </button>
      </div>
    </div>
  );
};

export default MiniCalendar;
