import React from 'react';
import { DayData } from './CalendarTypes';

interface DateCardProps {
  day: DayData;
  onClick?: (day: DayData) => void;
  isSelected?: boolean;
}

const DateCard: React.FC<DateCardProps> = ({ day, onClick, isSelected }) => {
  const { date, isCurrentMonth, isToday, events } = day;

  const hasEvents = events.length > 0 && isCurrentMonth;

  // Background and Text colors from screenshot
  const bgColor = hasEvents 
    ? 'bg-[#F0F7FF]' // Light blue for days with events
    : 'bg-white';
  
  const textColor = isToday ? 'text-[#3B82F6]' : 'text-blue-900';
  const eventLabelColor = 'text-blue-900'; 
  const eventTitleColor = 'text-[#3B82F6]';

  return (
    <div 
      onClick={() => onClick?.(day)}
      className={`
        relative h-full min-h-[100px] p-3 transition-all cursor-pointer border-r border-b border-blue-100
        ${bgColor}
        ${!isCurrentMonth ? 'opacity-20 pointer-events-none' : 'hover:bg-blue-50/50'}
      `}
    >
      {/* Date Number Top Right */}
      <div className="absolute top-3 right-3 flex flex-col items-center">
        <span className={`text-[16px] font-normal leading-none ${textColor}`}>
          {date}
        </span>
        {isToday && (
          <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6] mt-1.5 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
        )}
      </div>

      {/* Event Info Top Left */}
      {hasEvents && (
        <div className="flex flex-col gap-0.5 max-w-[70%]">
          <p className={`text-[11px] font-normal ${eventLabelColor}`}>
            {events.length} event{events.length > 1 ? 's' : ''}
          </p>
          <p className={`text-[10px] font-normal truncate opacity-80 ${eventTitleColor}`}>
            {events[0].title}
          </p>
        </div>
      )}

      {/* Selected Indicator Dot (Minimal) */}
      {isSelected && !isToday && (
        <div className="absolute bottom-3 left-3">
           <div className="w-1.5 h-1.5 rounded-full bg-blue-200" />
        </div>
      )}
    </div>
  );
};

export default DateCard;
