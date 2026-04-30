import React, { useState } from 'react';
import { Eye, ExternalLink, ChevronLeft, ChevronRight, ArrowUpDown, Edit, Trash2 } from 'lucide-react';

interface DataTableProps {
  columns: { 
    key: string; 
    label: string; 
    sortable?: boolean;
    render?: (item: any) => React.ReactNode;
    className?: string;
  }[];
  data: any[];
  isLoading?: boolean;
  onViewClick?: (item: any) => void;
  onEditClick?: (item: any) => void;
  onDeleteClick?: (item: any) => void;
  showSearch?: boolean;
  showPagination?: boolean;
  variant?: 'default' | 'report' | 'vehicle' | 'asset' | 'compliance';
  emptyMessage?: string;
}

const DataTable: React.FC<DataTableProps> = ({ 
  columns, 
  data, 
  isLoading, 
  onViewClick, 
  onEditClick,
  onDeleteClick,
  showSearch = true, 
  showPagination = true,
  variant = 'default',
  emptyMessage = 'No data found'
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 16;
  
  const totalPages = Math.ceil(data.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = showPagination ? data.slice(startIndex, currentPage * itemsPerPage) : data;

  const getStatusInfo = (status: string) => {
    if (!status) return { type: 'capsule', bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-500', label: '—' };
    const s = status.toLowerCase();
    
    if (s === 'warning') {
      return { type: 'capsule', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', label: 'WARNING' };
    }
    if (s === 'vor' || s === 'high' || s === 'fail') {
      return { type: 'capsule', bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700', label: 'VOR' };
    }
    if (s === 'roadworthy' || s === 'passed' || s === 'resolved' || s === 'active') {
      const label = s.toUpperCase();
      return { type: 'capsule', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', label };
    }
    if (s === 'reported') {
      return { type: 'capsule', bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', label: 'REPORTED' };
    }
    if (s === 'draft') {
      return { type: 'capsule', bg: 'bg-slate-100', border: 'border-slate-300', text: 'text-slate-700', label: 'DRAFT' };
    }
    if (s === 'final') {
      return { type: 'capsule', bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-700', label: 'FINAL' };
    }
    if (s === 'generated') {
      return { type: 'capsule', bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', label: 'GENERATED' };
    }
    if (s === 'approved') {
      return { type: 'capsule', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', label: 'APPROVED' };
    }
    if (s === 'acknowledged' || s === 'medium') {
      return { type: 'capsule', bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-700', label: s.toUpperCase() };
    }
    if (s === 'pending') {
      return { type: 'dot', dotBg: 'bg-amber-500', text: 'text-amber-700', label: 'PENDING' };
    }
    if (s === 'complete' || s === 'yes') {
      return { type: 'dot', dotBg: 'bg-emerald-500', text: 'text-emerald-700', label: 'COMPLETE' };
    }
    if (s === 'no') {
      return { type: 'dot', dotBg: 'bg-slate-400', text: 'text-slate-600', label: 'NO' };
    }

    return { 
      type: 'capsule',
      bg: 'bg-slate-50', 
      border: 'border-slate-200', 
      text: 'text-slate-600', 
      label: s.toUpperCase() 
    };
  };

  const getVariantStyles = () => {
    return { header: '', rowHover: 'hover:bg-slate-50' };
  };

  const vStyles = getVariantStyles();

  return (
    <div className="standard-table-container">
      <div className="overflow-x-auto">
        <table className="standard-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} className={`standard-table-header ${vStyles.header} ${col.className || ''}`}>
                  <div className="flex items-center gap-2 cursor-pointer hover:text-blue-600 transition-colors">
                    {col.label}
                    {col.sortable && <ArrowUpDown size={8} className="text-slate-400" />}
                  </div>
                </th>
              ))}
              {(onViewClick || onEditClick || onDeleteClick) && (
                <th className={`standard-table-header ${vStyles.header} text-center`}>
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length > 0 ? (
              paginatedData.map((row, idx) => (
                <tr key={idx} className={`${idx % 2 === 0 ? 'standard-table-row' : 'standard-table-row-alt'} ${vStyles.rowHover}`}>
                  {columns.map((col) => (
                    <td key={col.key} className={`standard-table-cell ${col.className || ''}`}>
                      {col.render ? (
                        col.render(row)
                      ) : (col.key === 'registration' || col.key === 'registrationNumber' || col.key === 'assetNumber' || col.key === 'defectId' || col.key === 'checkId' || col.key === 'asset' || col.key === 'name' || col.key === 'dfId') ? (
                        <a href="#" className="font-normal text-slate-800 hover:text-blue-600 hover:underline tracking-tight transition-all">{row[col.key]}</a>
                      ) : (col.key === 'status' || col.key === 'checkResult' || col.key === 'vehicleStatus' || col.key === 'checkedToday') ? (
                        (() => {
                          const info: any = getStatusInfo(row[col.key]);
                          if (info.type === 'dot') {
                            return (
                              <div className={`flex items-center gap-2`}>
                                <div className={`w-2 h-2 rounded-full ${info.dotBg}`} />
                                <span className={`text-[10px] font-normal uppercase tracking-widest ${info.text}`}>
                                  {info.label}
                                </span>
                              </div>
                            );
                          }
                          return (
                            <div className={`inline-flex items-center px-2 py-0.5 rounded ${info.bg} ${info.text} text-[10px] font-normal uppercase tracking-wider shadow-none`}>
                              {info.label}
                            </div>
                          );
                        })()
                      ) : (
                        <span className="font-normal text-slate-700 tracking-normal">{row[col.key] ?? ''}</span>
                      )}
                    </td>
                  ))}
                  {(onViewClick || onEditClick || onDeleteClick) && (
                    <td className="standard-table-cell text-center">
                      <div className="flex items-center justify-center gap-2">
                        {onViewClick && (
                          <button
                            onClick={(e) => { e.stopPropagation(); onViewClick(row); }}
                            className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all"
                            title="View"
                          >
                            <Eye size={14} />
                          </button>
                        )}
                        {onEditClick && (
                          <button
                            onClick={(e) => { e.stopPropagation(); onEditClick(row); }}
                            className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all"
                            title="Edit"
                          >
                            <Edit size={14} />
                          </button>
                        )}
                        {onDeleteClick && (
                          <button
                            onClick={(e) => { e.stopPropagation(); onDeleteClick(row); }}
                            className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length + ((onViewClick || onEditClick || onDeleteClick) ? 1 : 0)} className="px-6 py-20 text-center">
                  {isLoading ? (
                    null
                  ) : (
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
                        <ArrowUpDown size={28} className="text-slate-200" />
                      </div>
                      <p className="text-sm font-normal text-indigo-950 uppercase tracking-widest">{emptyMessage}</p>
                    </div>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {showPagination && data.length > 0 && (
        <div className="px-6 py-4 bg-white flex items-center justify-between gap-4 border-t border-slate-200 rounded-b-xl">
          <p className="text-[12px] font-normal text-slate-500">
            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, data.length)} of {data.length} results
          </p>
          
          <div className="flex items-center gap-1">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => prev - 1)}
              className="p-1.5 rounded-lg bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-30 transition-all border border-slate-200"
            >
              <ChevronLeft size={16} />
            </button>
            
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`
                  w-8 h-8 rounded-lg text-xs font-normal transition-all
                  ${currentPage === i + 1 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'bg-white text-slate-600 hover:bg-slate-50 border border-transparent'}
                `}
              >
                {i + 1}
              </button>
            ))}

            <button 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => prev + 1)}
              className="p-1.5 rounded-lg bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-30 transition-all border border-slate-200"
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
