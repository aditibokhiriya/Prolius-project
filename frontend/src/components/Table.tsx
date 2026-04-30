import React from 'react';

interface Column<T> {
  header: string;
  accessor: keyof T | ((item: T) => React.ReactNode);
  className?: string;
}

interface TableProps<T> {
  data: T[];
  columns: Column<T>[];
  className?: string;
  bordered?: boolean;
}

const Table = <T,>({ data, columns, className = '', bordered = false }: TableProps<T>) => {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="standard-table" style={{ tableLayout: 'auto', whiteSpace: 'nowrap' }}>
        <thead>
          <tr>
            {columns.map((column, idx) => (
              <th 
                key={idx} 
                className={`standard-table-header whitespace-nowrap ${column.className || ''}`}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item, rowIdx) => (
            <tr key={rowIdx} className={rowIdx % 2 === 0 ? 'standard-table-row hover:bg-slate-50' : 'standard-table-row-alt hover:bg-slate-50'}>
              {columns.map((column, colIdx) => (
                <td 
                  key={colIdx} 
                  className={`standard-table-cell whitespace-nowrap ${column.className || ''}`}
                >
                  {typeof column.accessor === 'function' 
                    ? column.accessor(item) 
                    : (item[column.accessor] as React.ReactNode)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
