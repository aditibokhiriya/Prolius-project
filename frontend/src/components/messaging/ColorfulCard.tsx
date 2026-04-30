import React from 'react';

interface ColorfulCardProps {
  title: string;
  value?: string | number;
  icon: React.ElementType;
  gradient: string;
  subtitle?: string;
  onClick?: () => void;
  isActive?: boolean;
}

const ColorfulCard: React.FC<ColorfulCardProps> = ({ 
  title, 
  value, 
  icon: Icon, 
  gradient, 
  subtitle, 
  onClick,
  isActive 
}) => {
  return (
    <div 
      onClick={onClick}
      className={`relative overflow-hidden rounded-xl p-4 transition-all duration-300 cursor-pointer min-h-[90px] flex flex-col justify-between ${gradient} ${isActive ? 'ring-2 ring-white/50 scale-105' : 'hover:scale-105 hover:shadow-lg'}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-white/80">{title}</span>
          {value !== undefined && (
            <span className="text-2xl font-bold leading-none text-white">{value}</span>
          )}
        </div>
        <div className="p-1.5 bg-white/25 rounded-lg">
          <Icon size={18} className="text-white" />
        </div>
      </div>
      
      {subtitle && (
        <div className="mt-2">
          <span className="text-[11px] font-normal text-white/75">{subtitle}</span>
        </div>
      )}
    </div>
  );
};

export default ColorfulCard;
