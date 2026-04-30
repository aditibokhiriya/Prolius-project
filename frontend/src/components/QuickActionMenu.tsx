import React from 'react';
import { CheckCircle2, Clock, AlertTriangle, X } from 'lucide-react';

interface QuickActionMenuProps {
  onStatusChange: (status: string) => void;
  onClose: () => void;
  currentStatus: string;
}

const QuickActionMenu: React.FC<QuickActionMenuProps> = ({ onStatusChange, onClose, currentStatus }) => {
  const actions = [
    { label: 'Acknowledge', value: 'Acknowledged', icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50' },
    { label: 'Resolve', value: 'Resolved', icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50' },
    { label: 'Reported', value: 'Reported', icon: AlertTriangle, color: 'text-blue-500', bg: 'bg-blue-50' },
  ];

  return (
    <div className="absolute z-50 bg-white/80 backdrop-blur-md border border-white/20 shadow-2xl rounded-2xl p-3 min-w-[180px] animate-in fade-in zoom-in duration-200">
      <div className="flex justify-between items-center mb-2 px-1">
        <span className="text-[10px] font-normal text-slate-700 uppercase tracking-wider">Quick Actions</span>
        <button onClick={onClose} className="text-slate-700 hover:text-gray-600">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="flex flex-col gap-1">
        {actions.map((action) => (
          <button
            key={action.value}
            onClick={() => onStatusChange(action.value)}
            disabled={currentStatus === action.value}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all duration-200 group ${
              currentStatus === action.value 
                ? 'opacity-50 cursor-not-allowed bg-gray-50' 
                : `${action.bg} hover:scale-[1.02] active:scale-95`
            }`}
          >
            <action.icon className={`w-4 h-4 ${action.color}`} />
            <span className={`text-sm font-semibold ${action.color}`}>{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickActionMenu;
