import React, { useState, useRef, useEffect, useId } from 'react';
import ReactDOM from 'react-dom';
import { ChevronDown, Search, Plus, FileText } from 'lucide-react';

interface Option {
  id: string;
  label: string;
}

interface DynamicSelectProps {
  value: string;
  onChange: (value: string) => void;
  onAdd?: () => void;
  onViewAll?: () => void;
  options: Option[];
  placeholder?: string;
  className?: string;
  isLoading?: boolean;
}

const DynamicSelect: React.FC<DynamicSelectProps> = ({
  value,
  onChange,
  onAdd,
  onViewAll,
  options,
  placeholder = 'Select',
  className = '',
  isLoading = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const triggerRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, '-');
  const portalId = `ds-portal-${uid}`;

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target)) return;
      const portal = document.getElementById(portalId);
      if (portal?.contains(target)) return;
      setIsOpen(false);
      setSearchQuery('');
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  // Recalculate position on open / scroll / resize
  const calcPosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setDropdownStyle({
      position: 'fixed',
      left: rect.left,
      width: rect.width,
      zIndex: 9999,
      top: rect.bottom + 4,
    });
  };

  const handleOpen = () => {
    if (isOpen) { setIsOpen(false); return; }
    calcPosition();
    setIsOpen(true);
  };

  useEffect(() => {
    if (!isOpen) return;
    const onScroll = () => calcPosition();
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
    };
  }, [isOpen]);

  const filteredOptions = options.filter(opt =>
    opt.label.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const selectedOption = options.find(opt => opt.id === value || opt.label === value);

  const dropdown = isOpen
    ? ReactDOM.createPortal(
        <div
          id={portalId}
          style={dropdownStyle}
          className="bg-white border border-slate-300 shadow-xl overflow-hidden rounded-sm flex flex-col"
        >
          {/* Search */}
          <div className="p-1.5 border-b border-transparent">
            <div className="relative flex items-center">
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full text-[13px] border border-slate-200 rounded-sm px-2 py-1.5 outline-none focus:border-slate-300 pr-8"
              />
              <Search size={14} className="text-slate-400 absolute right-2.5 pointer-events-none" />
            </div>
          </div>
          {/* Options */}
          <div className="max-h-52 overflow-y-auto">
            {isLoading ? (
              <div className="px-3 py-2.5 text-[12px] text-slate-500 flex items-center gap-2">
                <div className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                Loading...
              </div>
            ) : filteredOptions.length > 0 ? (
              filteredOptions.map(opt => (
                <div
                  key={opt.id}
                  onMouseDown={e => {
                    e.preventDefault();
                    onChange(opt.label);
                    setIsOpen(false);
                    setSearchQuery('');
                  }}
                  className={`px-3 py-1.5 text-[13px] cursor-pointer transition-colors ${
                    value === opt.label || value === opt.id
                      ? 'bg-blue-600 text-white font-medium'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </div>
              ))
            ) : (
              <div className="px-3 py-2 text-[13px] text-slate-700 bg-slate-100 mx-1.5 mb-1.5 rounded-sm font-medium">No matches found</div>
            )}
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <div className={`flex items-center gap-1 w-full ${className}`}>
      {/* Trigger */}
      <div className="relative flex-1" ref={triggerRef}>
        <div
          onClick={handleOpen}
          className="flex items-center justify-between bg-white border border-slate-200 rounded-lg cursor-pointer hover:border-blue-400 transition-all h-[38px] select-none"
        >
          <div className="px-3 flex-1 min-w-0">
            <span className={`text-[12px] truncate block ${!selectedOption ? 'text-slate-400' : 'text-slate-700'}`}>
              {selectedOption ? selectedOption.label : placeholder}
            </span>
          </div>
          <div className="h-full px-2.5 flex items-center justify-center bg-slate-100 hover:bg-slate-200 border-l border-slate-200 rounded-r-lg transition-colors shrink-0">
            <ChevronDown size={14} className={`text-slate-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
          </div>
        </div>
        {dropdown}
      </div>

      {/* Add / ViewAll buttons */}
      {(onAdd || onViewAll) && (
        <div className="flex bg-blue-600 rounded-lg overflow-hidden shrink-0">
          {onAdd && (
            <button
              type="button"
              onMouseDown={e => { e.preventDefault(); onAdd(); }}
              className="p-2.5 text-white hover:bg-blue-700 transition-all border-r border-blue-500/30"
              title="Add New"
            >
              <Plus size={15} />
            </button>
          )}
          {onViewAll && (
            <button
              type="button"
              onMouseDown={e => { e.preventDefault(); onViewAll(); }}
              className="p-2.5 text-white hover:bg-blue-700 transition-all"
              title="View All"
            >
              <FileText size={15} />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default DynamicSelect;
