import React from 'react';
import { Search } from 'lucide-react';

interface SearchBarProps {
  placeholder?: string;
  className?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({ placeholder = 'Search...', className = '' }) => {
  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Search size={14} className="text-slate-700" />
      </div>
      <input
        type="text"
        className="block w-full pl-10 pr-3 py-1.5 bg-gray-50 border-none rounded-lg text-xs placeholder-gray-400 focus:ring-2 focus:ring-indigo-100 transition-all outline-none"
        placeholder={placeholder}
      />
    </div>
  );
};

export default SearchBar;
