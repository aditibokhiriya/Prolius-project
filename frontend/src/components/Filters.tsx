import React from 'react';
import { Search, Filter, X } from 'lucide-react';
import Button from './common/Button';

export interface FilterConfig {
  id: string;
  label: string;
  options: string[];
}

interface FiltersProps {
  onSearch: (value: string) => void;
  onFilterChange: (id: string, value: string) => void;
  filterConfigs: FilterConfig[];
  searchPlaceholder?: string;
  searchButtonText?: string;
}

const Filters: React.FC<FiltersProps> = ({ 
  onSearch, 
  onFilterChange, 
  filterConfigs,
  searchPlaceholder = "Search...",
  searchButtonText = "Search"
}) => {
  const [inputValue, setInputValue] = React.useState('');

  const handleTriggerSearch = () => {
    onSearch(inputValue);
  };

  return (
    <div className="bg-transparent mb-1 flex flex-row items-center w-full">
      <div className="flex items-center gap-0.5 w-full">
        
        {/* Dynamic Dropdowns */}
        {filterConfigs.map((config) => (
          <div key={config.id} className="flex flex-col justify-center bg-white border border-slate-200 rounded-sm px-3 h-[40px] w-48 transition-all shrink-0 relative group hover:bg-slate-50">
            <span className="text-[12px] text-black font-normal tracking-tight leading-none mb-0.5">{config.label}</span>
            <select 
              className="bg-transparent border-none outline-none text-[12px] font-normal text-black w-full cursor-pointer appearance-none leading-none pr-6"
              onChange={(e) => onFilterChange(config.id, e.target.value)}
            >
              <option value="">Select...</option>
              {config.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <div className="absolute right-0 top-0 h-full w-8 border-l border-slate-100 flex items-center justify-center pointer-events-none group-hover:bg-slate-100/50">
               <Filter size={12} className="text-slate-400" />
            </div>
          </div>
        ))}

        {/* Search Input */}
        <div className="flex-1 flex flex-col justify-center bg-white border border-slate-200 rounded-sm px-3 h-[40px] transition-all group hover:bg-slate-50">
          <span className="text-[12px] text-black font-normal uppercase tracking-tight leading-none mb-0.5">SEARCH</span>
          <input 
            type="text" 
            placeholder={searchPlaceholder} 
            className="bg-transparent border-none outline-none text-[12px] font-normal text-black w-full placeholder:text-slate-300"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              onSearch(e.target.value);
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleTriggerSearch()}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-0.5 shrink-0 ml-1">
          <button 
            onClick={handleTriggerSearch}
            className="h-[40px] px-6 bg-indigo-600 text-white text-[10px] font-normal uppercase tracking-widest rounded-sm hover:bg-indigo-700 transition-all shadow-sm flex items-center justify-center gap-2"
          >
            <Search size={14} />
            {searchButtonText}
          </button>

          <button 
            onClick={() => {
              setInputValue('');
              onSearch('');
            }}
            className="h-[40px] px-6 bg-white border border-slate-200 text-slate-700 text-[10px] font-normal uppercase tracking-widest rounded-sm hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
          >
            <X size={14} />
            RESET
          </button>
        </div>
      </div>
    </div>
  );
};

export default Filters;
