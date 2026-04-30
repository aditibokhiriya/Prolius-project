import React, { useState } from 'react';
import { Eye, ExternalLink, ChevronLeft, ChevronRight, ArrowUpDown, Activity, FileText } from 'lucide-react';

interface DataTableProps {
  columns: { key: string; label: string; sortable?: boolean }[];
  data: any[];
  isLoading?: boolean;
}

const DataTable: React.FC<DataTableProps> = ({ columns, data, isLoading }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15; // Increased to fill more space
  
  const totalPages = Math.ceil(data.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = data.slice((currentPage - 1) * 15, currentPage * 15);

  const getStatusInfo = (status: string) => {
    const s = status.toLowerCase();
    
    if (s === 'warning') {
      return { type: 'capsule', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-600', label: 'WARNING' };
    }
    if (s === 'vor' || s === 'high') {
      return { type: 'capsule', bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-600', label: 'VOR' };
    }
    if (s === 'roadworthy' || s === 'passed' || s === 'resolved') {
      const label = s.toUpperCase();
      return { type: 'capsule', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-600', label };
    }
    if (s === 'reported') {
      return { type: 'capsule', bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-600', label: 'REPORTED' };
    }
    if (s === 'acknowledged' || s === 'medium') {
      return { type: 'capsule', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-600', label: s.toUpperCase() };
    }
    if (s === 'pending') {
      return { type: 'dot', dotBg: 'bg-slate-300', text: 'text-slate-700', label: 'PENDING' };
    }
    if (s === 'complete' || s === 'yes') {
      return { type: 'dot', dotBg: 'bg-emerald-500', text: 'text-emerald-700', label: 'COMPLETE' };
    }
    if (s === 'no') {
      return { type: 'dot', dotBg: 'bg-slate-300', text: 'text-slate-700', label: 'PENDING' };
    }

    return { 
      type: 'capsule',
      bg: 'bg-slate-50', 
      border: 'border-slate-400', 
      text: 'text-slate-600', 
      label: s.toUpperCase() 
    };
  };

  if (isLoading) return <div className="min-h-[400px] bg-white rounded-xl" />;

  return (
    <div className="w-full">
      <div className="overflow-x-auto min-h-[400px]">
        <table className="standard-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} className="standard-table-header whitespace-nowrap">
                  <div className="flex items-center gap-2 cursor-pointer hover:text-indigo-600 transition-colors uppercase tracking-[0.1em]">
                    {col.label}
                    {col.sortable && <ArrowUpDown size={10} className="text-indigo-300" />}
                  </div>
                </th>
              ))}
              <th className="standard-table-header uppercase tracking-[0.1em]">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.length > 0 ? (
              paginatedData.map((row, idx) => {
                const statusInfo = row.status || row.checkResult || row.vehicleStatus || '';
                const info: any = getStatusInfo(statusInfo);
                const borderLeftColor = info.text.replace('text-', 'border-');

                return (
                  <tr key={idx} className={idx % 2 === 0 ? 'standard-table-row' : 'standard-table-row-alt'}>
                    {columns.map((col) => (
                      <td key={col.key} className={`standard-table-cell whitespace-nowrap ${col.key === 'status' ? `border-l-4 ${borderLeftColor}` : ''} border-slate-50`}>
                        {(col.key === 'registration' || col.key === 'assetNumber' || col.key === 'defectId') ? (
                          <div className="flex items-center gap-2">
                            <div className={`p-1 rounded-md ${col.key === 'registration' ? 'bg-indigo-50 text-indigo-600' : 'bg-amber-50 text-amber-600'}`}>
                              {col.key === 'registration' ? <Activity size={10} /> : <FileText size={10} />}
                            </div>
                            <a href="#" className="font-normal text-indigo-600 hover:text-indigo-800 tracking-tight transition-all">{row[col.key]}</a>
                          </div>
                        ) : (col.key === 'status' || col.key === 'checkResult' || col.key === 'vehicleStatus' || col.key === 'checkedToday') ? (
                          (() => {
                            if (info.type === 'dot') {
                              return (
                                <div className="flex items-center gap-2">
                                  <div className={`w-2 h-2 rounded-full ${info.dotBg} shadow-[0_0_8px_rgba(0,0,0,0.1)]`} />
                                  <span className={`text-[9px] font-normal uppercase tracking-widest ${info.text}`}>
                                    {info.label}
                                  </span>
                                </div>
                              );
                            }
                            return (
                               <div className={`inline-flex items-center px-2 py-1 rounded-lg ${info.bg} border ${info.border} ${info.text} text-[8px] font-normal tracking-widest shadow-sm`}>
                                {info.label}
                              </div>
                            );
                          })()
                        ) : (
                          <span className="opacity-90">{row[col.key]}</span>
                        )}
                      </td>
                    ))}
                    <td className="standard-table-cell">
                      <div className="flex items-center gap-1.5 transition-all duration-300">
                         <button className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-all">
                           <Eye size={14} />
                         </button>
                         <button className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-all">
                           <ExternalLink size={14} />
                         </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={columns.length + 1} className="px-6 py-20 text-center">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 bg-slate-50 rounded-[2rem] flex items-center justify-center border border-indigo-100">
                      <ArrowUpDown size={28} className="text-slate-200" />
                    </div>
                    <p className="text-[10px] font-semibold text-slate-300 uppercase tracking-[0.2em]">No results found</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {data.length > 0 && (
        <div className="px-6 py-3 bg-white border-t border-slate-50 flex items-center justify-between gap-4">
          <p className="text-[12px] font-normal text-black">
            Showing <span className="text-slate-900">{startIndex + 1}</span> to <span className="text-slate-900">{Math.min(startIndex + itemsPerPage, data.length)}</span> of <span className="text-slate-900">{data.length}</span> results
          </p>
          
          <div className="flex items-center gap-1">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => prev - 1)}
              className="p-1.5 rounded-lg bg-white border border-slate-400 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-slate-600 transition-all shadow-sm"
            >
              <ChevronLeft size={16} />
            </button>
            
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`
                  w-8 h-8 rounded-lg text-xs font-normal transition-all shadow-none
                  ${currentPage === i + 1 
                    ? 'bg-indigo-600 text-white shadow-none' 
                    : 'bg-white border border-indigo-100 text-black hover:bg-slate-50'}
                `}
              >
                {i + 1}
              </button>
            ))}

            <button 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => prev + 1)}
              className="p-1.5 rounded-lg bg-white border border-slate-400 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-slate-600 transition-all shadow-sm"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;
