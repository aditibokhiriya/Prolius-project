import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface CalendarEvent {
  id: string;
  title: string;
  time: string;
  color: string;
  data: any;
}

interface ModernCalendarProps {
  events: Record<number, { count: number; color: string; label: string }[]>;
  onDateSelect?: (day: number) => void;
  selectedDay?: number;
}

const ModernCalendar: React.FC<ModernCalendarProps> = ({ events, onDateSelect, selectedDay = 18 }) => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  // Hardcoded for March 2026 for this demo as per data
  const totalDays = 31;

  return (
    <div className="flex flex-col h-full">
      {/* Calendar Grid */}
      <div className="grid grid-cols-7 border-b border-slate-50">
        {days.map(day => (
          <div key={day} className="py-3 text-center text-[10px] font-medium text-slate-700 uppercase tracking-[0.2em]">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 flex-1">
        {Array.from({ length: 35 }).map((_, i) => {
          const day = i + 1;
          const isCurrentMonth = day <= totalDays;
          const displayDay = day > totalDays ? day - totalDays : day;
          const dayEvents = events[day] || [];
          const isSelected = selectedDay === day;
          
          return (
            <div 
              key={i} 
              onClick={() => isCurrentMonth && onDateSelect?.(day)}
              className={`
                relative h-full min-h-[100px] border-b border-r border-slate-50/50 p-2 transition-all cursor-pointer group
                ${!isCurrentMonth ? 'bg-slate-50/30 opacity-20' : 'hover:bg-indigo-50/30'}
                ${isSelected && isCurrentMonth ? 'bg-indigo-50/50' : ''}
              `}
            >
              <div className="flex justify-between items-start mb-2">
                <span className={`
                  text-xs font-medium w-6 h-6 rounded-lg flex items-center justify-center transition-all
                  ${isSelected && isCurrentMonth ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-600 group-hover:text-indigo-600'}
                `}>
                  {displayDay}
                </span>
                {dayEvents.length > 0 && isCurrentMonth && (
                  <div className="flex -space-x-1">
                    {dayEvents.slice(0, 3).map((ev, idx) => (
                      <div 
                        key={idx} 
                        className={`w-1.5 h-1.5 rounded-full ${ev.color} border border-white ring-1 ring-white/50 shadow-sm`} 
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Event Previews - Thicker & More Vibrant */}
              <div className="space-y-1">
                {dayEvents.map((ev, idx) => (
                  <div 
                    key={idx} 
                    className={`h-1.5 rounded-full ${ev.color} opacity-100 transition-all border border-white/20`}
                    title={ev.label}
                  />
                ))}
                {dayEvents.length > 0 && isCurrentMonth && (
                   <div className={`text-[8.5px] font-medium uppercase tracking-widest mt-1.5 ${dayEvents[0].color.replace('bg-', 'text-')}`}>
                    {dayEvents.length} Event{dayEvents.length > 1 ? 's' : ''}
                   </div>
                )}
              </div>

              {/* Unique Hover Effect: Glow */}
              <div className="absolute inset-0 bg-indigo-500/0 group-hover:bg-indigo-500/[0.02] transition-all rounded-xl pointer-events-none" />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ModernCalendar;
