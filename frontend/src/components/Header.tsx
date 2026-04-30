import React from 'react';
import { Search, Bell, User, Sun } from 'lucide-react';
import { useSearch } from '../context/SearchContext';

interface HeaderProps {
  title: string;
  userName?: string;
}

const Header: React.FC<HeaderProps> = ({ title, userName = 'System Admin' }) => {
  const { searchTerm, setSearchTerm } = useSearch();

  return (
    <header className="flex items-center justify-between px-8 py-3 bg-white border-b border-slate-50 sticky top-0 z-40">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-medium bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-6">
        {/* Search Bar */}
        <div className="relative group hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-700 group-focus-within:text-indigo-500 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search everything..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 transition-all w-64 text-sm"
          />
        </div>

        {/* Action Icons */}
        <div className="flex items-center gap-3">
          <button className="p-2.5 text-black hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all relative">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
          </button>
          <button className="p-2.5 text-black hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
            <Sun size={20} />
          </button>
        </div>

        {/* User Profile */}
        <div className="flex items-center gap-3 pl-6 border-l border-slate-100 group cursor-pointer">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-slate-800 line-height-none">{userName}</p>
            <p className="text-[11px] font-medium text-black uppercase tracking-wider">Administrator</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-200 group-hover:scale-105 transition-transform">
            <User size={20} />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
