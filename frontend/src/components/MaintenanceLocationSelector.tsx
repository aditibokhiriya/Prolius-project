import React, { useState, useEffect, useRef } from 'react';
import { X, ChevronDown, Plus, ClipboardList, Trash2, Search, Loader2 } from 'lucide-react';
import { createPortal } from 'react-dom';

interface MaintenanceLocationSelectorProps {
  value: string;
  onChange: (value: string) => void;
  options: { _id: string; name: string }[];
  onAddClick: () => void;
  onViewAllClick: () => void;
  label?: string;
}

export const MaintenanceLocationSelector: React.FC<MaintenanceLocationSelectorProps> = ({
  value,
  onChange,
  options,
  onAddClick,
  onViewAllClick,
  label = "Repair/Maintenance location:"
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0 });

  useEffect(() => {
    if (isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setCoords({
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width
      });
    }
  }, [isOpen]);

  const filtered = options.filter(o => o.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex items-center gap-4 w-full max-w-[800px]">
      <label className="text-[13px] text-slate-600 whitespace-nowrap min-w-[200px]">{label}</label>
      
      <div className="flex-1 flex items-stretch gap-2">
        <div ref={containerRef} className="flex-1 flex border border-slate-200 bg-white relative">
          <div className="flex-1 flex items-center px-3 py-1.5 focus-within:ring-1 focus-within:ring-blue-400">
            <input 
              type="text"
              value={isOpen ? search : value}
              onChange={e => {
                if (!isOpen) setIsOpen(true);
                setSearch(e.target.value);
              }}
              onFocus={() => {
                setIsOpen(true);
                setSearch('');
              }}
              placeholder="Search or Select"
              className="w-full text-[13px] outline-none placeholder:text-slate-400"
            />
            {value && !isOpen && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onChange('');
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button 
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="w-10 flex items-center justify-center bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
          >
            <ChevronDown size={16} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </button>

          {isOpen && createPortal(
            <>
              <div className="fixed inset-0 z-[9990]" onClick={() => setIsOpen(false)} />
              <div 
                className="fixed z-[10000] bg-white border border-slate-200 shadow-xl overflow-hidden mt-1"
                style={{ top: coords.top, left: coords.left, width: coords.width }}
              >
                <div className="max-h-[250px] overflow-y-auto">
                  {filtered.length > 0 ? (
                    filtered.map(o => (
                      <div 
                        key={o._id}
                        onClick={() => {
                          onChange(o.name);
                          setIsOpen(false);
                          setSearch('');
                        }}
                        className={`px-3 py-2 text-[13px] hover:bg-slate-100 cursor-pointer transition-colors ${value === o.name ? 'bg-slate-50 font-medium text-blue-600' : 'text-slate-700'}`}
                      >
                        {o.name}
                      </div>
                    ))
                  ) : (
                    <div className="px-3 py-2 text-[13px] text-slate-400 italic">No locations found</div>
                  )}
                </div>
              </div>
            </>,
            document.body
          )}
        </div>

        <div className="flex bg-indigo-600 rounded overflow-hidden shadow-sm">
          <button 
            type="button"
            onClick={onAddClick}
            className="w-10 h-9 flex items-center justify-center text-white hover:bg-indigo-700 border-r border-indigo-500 transition-colors"
            title="Add New Location"
          >
            <Plus size={18} />
          </button>
          <button 
            type="button"
            onClick={onViewAllClick}
            className="w-10 h-9 flex items-center justify-center text-white hover:bg-indigo-700 transition-colors"
            title="View All Locations"
          >
            <ClipboardList size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
