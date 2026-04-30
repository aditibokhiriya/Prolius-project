import React from 'react';

export type CalendarView = 'month' | 'year' | 'day';

export interface CalendarEvent {
  id: string;
  title: string;
  type: 'event' | 'holiday' | 'task' | 'alert';
  time?: string;
  icon?: React.ReactNode;
  label?: string;
  color?: string; // Optional custom color override
}

export interface DayData {
  date: number;
  month: number;
  year: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  events: CalendarEvent[];
}
