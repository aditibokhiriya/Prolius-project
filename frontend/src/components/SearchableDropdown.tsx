import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown, X } from 'lucide-react';
import ReactDOM from 'react-dom';

interface SearchableDropdownProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  required?: boolean;
}

export const SearchableDropdown: React.FC<SearchableDropdownProps> = ({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select',
  required = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current && !containerRef.current.contains(event.target as Node) &&
        dropdownRef.current && !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggle = () => {
    if (!isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setDropdownPos({
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width
      });
      setSearch('');
    }
    setIsOpen(!isOpen);
  };

  const filteredOptions = options.filter(option =>
    option?.toLowerCase().includes(search.toLowerCase())
  );

  const dropdownContent = isOpen ? ReactDOM.createPortal(
    <div
      ref={dropdownRef}
      className="fixed z-[9999] bg-white border border-slate-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-100 origin-top"
      style={{
        top: dropdownPos.top + 2, // force dropdown below trigger
        left: dropdownPos.left,
        width: dropdownPos.width,
        maxHeight: '300px',
      }}
    >
      <div className="p-2 border-b border-slate-100 relative bg-white">
        <input
          autoFocus
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-3 pr-10 py-2 text-[13px] border border-slate-200 outline-none focus:border-slate-300 transition-all font-sans"
          placeholder=""
        />
        <Search size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
      </div>
      <div className="overflow-y-auto max-h-[200px] font-sans">
        {filteredOptions.length > 0 ? (
          filteredOptions.map((option, index) => (
            <div
              key={index}
              onClick={() => {
                onChange(option);
                setIsOpen(false);
              }}
              className={`px-4 py-2.5 text-[13px] cursor-pointer hover:bg-slate-50 transition-colors ${
                value === option ? 'bg-slate-100 font-semibold text-slate-900' : 'text-slate-700'
              }`}
            >
              {option}
            </div>
          ))
        ) : (
          <div className="px-4 py-6 text-center text-[13px] text-slate-400 italic bg-slate-50/50">
            No matches found
          </div>
        )}
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <div className="flex items-center gap-4 w-full">
      <label className="w-[140px] shrink-0 text-[13px] font-normal text-slate-600 text-right">
        {label}{required && '*'}:
      </label>
      <div ref={containerRef} className="flex-1 relative flex items-center border border-slate-200 bg-white overflow-hidden h-[42px]">
        <div 
          onClick={handleToggle}
          className="flex-1 px-3 text-[13px] text-slate-700 cursor-pointer h-full flex items-center font-sans overflow-hidden whitespace-nowrap"
        >
          {value || <span className="text-slate-400 font-normal">{placeholder}</span>}
        </div>
        
        {value && (
          <button 
            type="button" 
            onClick={() => onChange('')}
            className="px-2 text-slate-300 hover:text-slate-500 transition-colors"
          >
            <X size={14} />
          </button>
        )}
        
        <button
          type="button"
          onClick={handleToggle}
          className="w-10 h-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 transition-all border-l border-slate-200"
        >
          <ChevronDown size={14} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
        
        {dropdownContent}
      </div>
    </div>
  );
};
