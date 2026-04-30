import { useState } from 'react';
import { DayData, CalendarEvent, CalendarView } from './CalendarTypes';
import HeaderControls from './HeaderControls';
import CalendarGrid from './CalendarGrid';

interface PremiumCalendarProps {
  onDateSelect?: (day: DayData) => void;
  view: CalendarView;
  setView: (view: CalendarView) => void;
  currentDate: Date;
  onDateChange: (date: Date) => void;
  onAddEvent?: () => void;
  events?: any[]; 
}

const PremiumCalendar: React.FC<PremiumCalendarProps> = ({ 
  onDateSelect, 
  view, 
  setView, 
  currentDate,
  onDateChange,
  onAddEvent, 
  events = [] 
}) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Helper to generate calendar days
  const generateDays = (date: Date): DayData[] => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startOffset = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const days: DayData[] = [];

    // Previous month padding
    for (let i = startOffset - 1; i >= 0; i--) {
      const prevDate = new Date(year, month, -i);
      days.push({
        date: prevDate.getDate(),
        month: prevDate.getMonth(),
        year: prevDate.getFullYear(),
        isCurrentMonth: false,
        isToday: false,
        events: []
      });
    }

    // Current month
    const today = new Date();
    for (let i = 1; i <= daysInMonth; i++) {
      const isToday = today.getDate() === i && today.getMonth() === month && today.getFullYear() === year;

      // Filter events for this day
      const dayEvents: CalendarEvent[] = events
        .filter(e => {
          const eDate = new Date(e.eventDate);
          return eDate.getDate() === i && eDate.getMonth() === month && eDate.getFullYear() === year;
        })
        .map(e => ({
          id: e._id || e.id,
          title: `${e.vehicleRef} - ${e.type}`,
          type: 'event', // Mapping backend events to 'event' type
          label: e.type,
          time: e.time
        }));

      days.push({
        date: i,
        month,
        year,
        isCurrentMonth: true,
        isToday,
        events: dayEvents
      });
    }

    // Next month padding
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const nextDate = new Date(year, month + 1, i);
      days.push({
        date: nextDate.getDate(),
        month: nextDate.getMonth(),
        year: nextDate.getFullYear(),
        isCurrentMonth: false,
        isToday: false,
        events: []
      });
    }

    return days;
  };

  const days = generateDays(currentDate);

  const handlePrev = () => {
    if (view === 'year') {
      const newDate = new Date(currentDate.getFullYear() - 1, currentDate.getMonth(), 1);
      onDateChange(newDate);
    } else {
      const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
      onDateChange(newDate);
    }
  };

  const handleNext = () => {
    if (view === 'year') {
      const newDate = new Date(currentDate.getFullYear() + 1, currentDate.getMonth(), 1);
      onDateChange(newDate);
    } else {
      const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
      onDateChange(newDate);
    }
  };

  const handleToday = () => {
    const now = new Date();
    onDateChange(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(now);
    setView('day');
  };

  const handleDateSelect = (day: DayData) => {
    const clickedDate = new Date(day.year, day.month, day.date);
    setSelectedDate(clickedDate);
    onDateSelect?.(day);
  };

  return (
    <div className="flex flex-col h-full rounded-2xl shadow-xl shadow-slate-200/50 bg-white overflow-hidden animate-in fade-in zoom-in duration-1000">
      <div className="px-5 py-1.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-blue-100 bg-blue-50/20">
        <HeaderControls
          currentDate={currentDate}
          view={view}
          setView={setView}
          onPrev={handlePrev}
          onNext={handleNext}
          onToday={handleToday}
          onDateChange={onDateChange}
        />
      </div>
      {/* Weekday Labels - Minimal Padding - Hide in year view */}
      {view !== 'year' && (
        <div className="grid grid-cols-7 bg-white/80 backdrop-blur-sm sticky top-0 z-10 border-b border-blue-100">
          {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => (
            <div key={day} className="py-4 text-center">
              <span className="text-[12px] font-normal text-blue-900 tracking-[0.2em]">{day}</span>
            </div>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        {view === 'year' ? (
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-10 animate-in fade-in duration-500 overflow-y-auto w-full max-w-[1200px] mx-auto bg-white">
            {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((month, idx) => {
              const year = currentDate.getFullYear();
              const firstDay = new Date(year, idx, 1);
              const lastDay = new Date(year, idx + 1, 0);
              const startDay = firstDay.getDay(); // 0 is Sunday
              const totalDays = lastDay.getDate();

              const blanks = Array.from({ length: startDay }, (_, i) => null);
              const days = Array.from({ length: totalDays }, (_, i) => i + 1);

              return (
                <div key={month} className="flex flex-col">
                  {/* Month Label */}
                  <div 
                    className="text-[16px] font-semibold text-gray-700 mb-3 cursor-pointer hover:text-[#1e3a8a] transition-colors inline-block"
                    onClick={() => {
                      const newDate = new Date(year, idx, 1);
                      onDateChange(newDate);
                      setView('month');
                    }}
                  >
                    {month}
                  </div>
                  
                  {/* Weekday headers */}
                  <div className="grid grid-cols-7 mb-2">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                      <div key={i} className="text-center text-[13px] font-medium text-gray-500">
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Days Grid */}
                  <div className="grid grid-cols-7 gap-y-1 gap-x-1">
                    {blanks.map((_, i) => (
                      <div key={`blank-${i}`} className="text-center" />
                    ))}
                    {days.map(day => {
                      const dateObj = new Date(year, idx, day);
                      const isToday = new Date().toDateString() === dateObj.toDateString();
                      
                      const hasEvent = events.some(e => {
                        const eDate = new Date(e.eventDate);
                        return eDate.getDate() === day && eDate.getMonth() === idx && eDate.getFullYear() === year;
                      });

                      return (
                        <div 
                          key={day} 
                          className="flex items-center justify-center py-0.5"
                        >
                          <div
                            onClick={(e) => {
                              e.stopPropagation();
                              const newDate = new Date(year, idx, 1);
                              onDateChange(newDate);
                              setSelectedDate(dateObj);
                              
                              const dayEvents = events.filter(e => {
                                const eDate = new Date(e.eventDate);
                                return eDate.getDate() === day && eDate.getMonth() === idx && eDate.getFullYear() === year;
                              }).map(ev => ({
                                id: ev._id || ev.id,
                                title: `${ev.vehicleRef} - ${ev.type}`,
                                type: 'event' as const,
                                label: ev.type,
                                time: ev.time
                              }));

                              onDateSelect?.({
                                date: day,
                                month: idx,
                                year,
                                isCurrentMonth: true,
                                isToday,
                                events: dayEvents
                              });
                            }}
                            className={`
                              w-7 h-7 flex items-center justify-center rounded-full text-[13px] transition-all cursor-pointer
                              ${isToday ? 'bg-[#1e3a8a] text-white font-medium shadow-sm' : 
                                hasEvent ? 'bg-[#e2e8f0] text-[#1e293b] font-medium hover:bg-slate-300' : 
                                'text-gray-600 hover:bg-gray-100'}
                            `}
                          >
                            {day}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <CalendarGrid
            days={days}
            onDateSelect={handleDateSelect}
            selectedDate={selectedDate || new Date(0)}
          />
        )}
      </div>
    </div>
  );
};

export default PremiumCalendar;
