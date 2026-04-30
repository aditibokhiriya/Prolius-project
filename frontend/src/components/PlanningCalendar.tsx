import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PlanningEvent } from '../data/planningData';

interface PlanningCalendarProps {
  events: PlanningEvent[];
  className?: string;
}

const PlanningCalendar: React.FC<PlanningCalendarProps> = ({ events, className = '' }) => {
  // This is now integrated directly into FleetPlanning for a more unique full-page experience,
  // but we can keep a simpler version here if needed elsewhere.
  return null;
};

export default PlanningCalendar;
