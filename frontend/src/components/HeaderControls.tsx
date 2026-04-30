import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { CalendarView } from './CalendarTypes';

interface HeaderControlsProps {
  currentDate: Date;
  view: CalendarView;
  setView: (view: CalendarView) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onDateChange?: (date: Date) => void;
}

const HeaderControls: React.FC<HeaderControlsProps> = ({ 
  currentDate, view, setView, onPrev, onNext, onToday 
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  const monthYearText = view === 'year'
    ? currentDate.getFullYear().toString()
    : `${months[currentDate.getMonth()]} ${currentDate.getFullYear()}`;

  // Close dropdown when outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="flex items-center justify-between w-full py-4 px-2 bg-white">
      {/* Left Area: Today Button */}
      <div className="w-[200px]">
        <button 
          onClick={onToday}
          className="px-8 py-1.5 border border-[#1e3a8a] text-[#1e3a8a] text-[14px] bg-white hover:bg-gray-50 flex items-center justify-center w-32"
        >
          Today
        </button>
      </div>

      {/* Center Area: Navigation */}
      <div className="flex items-center gap-6 justify-center flex-1">
        <button onClick={onPrev} className="text-gray-800 hover:text-black">
          <ChevronLeft size={20} strokeWidth={2.5} />
        </button>
        <button onClick={onNext} className="text-gray-800 hover:text-black">
          <ChevronRight size={20} strokeWidth={2.5} />
        </button>
        <span className="text-[18px] text-gray-700 min-w-[80px] text-center">
          {monthYearText}
        </span>
      </div>

      {/* Right Area: Dropdown */}
      <div className="w-[200px] flex justify-end">
        <div className="relative w-40" ref={dropdownRef}>
          {/* Selected Value Bar */}
          <div 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center border border-gray-300 h-[34px] cursor-pointer bg-white"
          >
            <div className="flex-1 px-3 text-[14px] text-gray-700">
              {view === 'month' ? 'Month' : 'Year'}
            </div>
            <div className={`w-[34px] h-[34px] flex items-center justify-center transition-colors ${dropdownOpen ? 'bg-[#5c5c5c]' : 'bg-[#9ca3af]'}`}>
              {/* White Triangle pointing down or up depending on state */}
              <div className={`w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent ${dropdownOpen ? 'border-b-[6px] border-b-white' : 'border-t-[6px] border-t-white'}`}></div>
            </div>
          </div>

          {/* Dropdown Options */}
          {dropdownOpen && (
            <div className="absolute top-[100%] right-0 w-[240px] bg-white border border-gray-300 shadow-lg z-50">
              <div className="p-1">
                {/* Search Input */}
                <div className="relative mb-1 p-1">
                  <input 
                    type="text" 
                    className="w-full border border-gray-300 h-8 pr-8 pl-2 outline-none text-[13px]"
                    onClick={(e) => e.stopPropagation()} // Prevent closing when clicking input
                  />
                  <div className="absolute right-3 top-2.5 text-gray-400">
                    <Search size={16} />
                  </div>
                </div>
                {/* Options */}
                <div 
                  className={`px-3 py-1.5 text-[14px] cursor-pointer hover:bg-gray-100 ${view === 'month' ? 'bg-gray-100' : ''}`}
                  onClick={() => { setView('month'); setDropdownOpen(false); }}
                >
                  Month
                </div>
                <div 
                  className={`px-3 py-1.5 text-[14px] cursor-pointer hover:bg-gray-100 ${view === 'year' ? 'bg-gray-100' : ''}`}
                  onClick={() => { setView('year'); setDropdownOpen(false); }}
                >
                  Year
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HeaderControls;
