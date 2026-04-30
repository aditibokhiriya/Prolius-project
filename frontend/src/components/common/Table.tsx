import React from 'react';

interface TableColumn {
  key: string;
  label: string;
  render?: (value: any, item: any) => React.ReactNode;
  headerClassName?: string;
  cellClassName?: string;
}

interface TableProps {
  columns: TableColumn[];
  data: any[];
  isLoading?: boolean;
  emptyMessage?: string;
  onRowClick?: (item: any) => void;
  className?: string;
  variant?: 'default' | 'report' | 'vehicle' | 'asset' | 'compliance';
}

const Table: React.FC<TableProps> = ({ 
  columns, 
  data, 
  isLoading, 
  emptyMessage = "No data found",
  onRowClick,
  className = "",
  variant = 'default'
}) => {
  const getVariantStyles = () => {
    switch(variant) {
      case 'report': return { header: 'bg-white text-indigo-600', rowHover: 'hover:bg-blue-50/20' };
      case 'vehicle': return { header: 'bg-white text-indigo-600', rowHover: 'hover:bg-blue-100/10' };
      case 'asset': return { header: 'bg-white text-indigo-600', rowHover: 'hover:bg-slate-50' };
      case 'compliance': return { header: 'bg-white text-indigo-600', rowHover: 'hover:bg-blue-50/30' };
      default: return { header: '', rowHover: '' };
    }
  };

  const vStyles = getVariantStyles();

  return (
    <div className={`standard-table-container ${className}`}>
      <table className="standard-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th 
                key={col.key} 
                className={`standard-table-header ${vStyles.header} ${col.headerClassName || ''}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((item, idx) => (
              <tr 
                key={item._id || idx} 
                className={`${idx % 2 === 0 ? 'standard-table-row' : 'standard-table-row-alt'} ${vStyles.rowHover} ${onRowClick ? 'cursor-pointer' : ''}`}
                onClick={() => onRowClick && onRowClick(item)}
              >
                {columns.map((col) => (
                  <td key={col.key} className={`standard-table-cell ${col.cellClassName || ''}`}>
                    {col.render ? col.render(item[col.key], item) : item[col.key] || '—'}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="px-6 py-32 text-center bg-white">
                <p className="text-sm font-normal text-slate-700 uppercase tracking-widest">{emptyMessage}</p>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
