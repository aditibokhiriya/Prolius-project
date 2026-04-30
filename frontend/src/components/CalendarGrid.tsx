import React from 'react';
import { DayData } from './CalendarTypes';
import DateCard from './DateCard';

interface CalendarGridProps {
  days: DayData[];
  onDateSelect: (day: DayData) => void;
  selectedDate: Date;
}

const CalendarGrid: React.FC<CalendarGridProps> = ({ days, onDateSelect, selectedDate }) => {
  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* Grid Content */}
      <div className="grid grid-cols-7 border-t border-l border-blue-50 flex-1">
        {days.map((day, idx) => (
          <DateCard 
            key={idx} 
            day={day} 
            onClick={onDateSelect}
            isSelected={
              day.date === selectedDate.getDate() && 
              day.month === selectedDate.getMonth() && 
              day.year === selectedDate.getFullYear()
            }
          />
        ))}
      </div>
    </div>
  );
};

export default CalendarGrid;
