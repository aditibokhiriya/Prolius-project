import React from 'react';
import { ChevronDown } from 'lucide-react';

interface FilterDropdownProps {
  label: string;
  options: string[];
  placeholder?: string;
  className?: string;
}

const FilterDropdown: React.FC<FilterDropdownProps> = ({ label, options, placeholder, className = '' }) => {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <span className="text-[10px] font-medium text-black uppercase tracking-tight ml-1">{label}</span>
      <div className="relative">
        <select className="appearance-none w-full bg-white border border-gray-200 text-xs text-gray-700 py-1.5 pl-3 pr-8 rounded-lg outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-100 transition-all cursor-pointer">
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt, i) => (
            <option key={i} value={opt}>{opt}</option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-700">
          <ChevronDown size={14} />
        </div>
      </div>
    </div>
  );
};

export default FilterDropdown;
