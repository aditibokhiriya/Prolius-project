import React from 'react';

type BadgeType = 'success' | 'warning' | 'error' | 'info' | 'neutral';

interface StatusBadgeProps {
  label: string;
  type: BadgeType;
  dot?: boolean;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ label, type, dot = true }) => {
  const styles = {
    success: 'bg-green-50 text-green-800 border-green-200',
    warning: 'bg-orange-50 text-orange-800 border-orange-200',
    error: 'bg-red-50 text-red-800 border-red-200',
    info: 'bg-blue-50 text-blue-800 border-indigo-200',
    neutral: 'bg-slate-50 text-black border-indigo-200',
  };

  const dotColors = {
    success: 'bg-green-600',
    warning: 'bg-orange-600',
    error: 'bg-red-600',
    info: 'bg-blue-600',
    neutral: 'bg-slate-600',
  };

  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded-lg text-[9px] font-medium uppercase tracking-wider border ${styles[type]}`}>
      {dot && <span className={`w-1 h-1 rounded-full mr-1 ${dotColors[type]}`} />}
      {label}
    </span>
  );
};

export default StatusBadge;
