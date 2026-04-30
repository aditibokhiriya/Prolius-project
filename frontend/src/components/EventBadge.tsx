import { CalendarEvent } from './CalendarTypes';

interface EventBadgeProps {
  type: CalendarEvent['type'];
  label?: string;
  className?: string;
}

const getGradient = (type: CalendarEvent['type']) => {
  switch (type) {
    case 'holiday': return 'bg-grad-holiday';
    case 'task': return 'bg-grad-task';
    case 'alert': return 'bg-grad-alert';
    default: return 'bg-grad-event';
  }
};

const EventBadge: React.FC<EventBadgeProps> = ({ type, label, className = '' }) => {
  return (
    <div className={`
      px-1.5 py-0.5 rounded-md text-[8px] font-medium uppercase text-white shadow-sm 
      ${getGradient(type)} ${className} animate-in fade-in zoom-in duration-300
    `}>
      {label || type}
    </div>
  );
};

export default EventBadge;
