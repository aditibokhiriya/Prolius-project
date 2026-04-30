import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Plus, ChevronDown, Check, Download, RefreshCw } from 'lucide-react';
import { utils, writeFile } from 'xlsx';
import DataTable from '../components/DataTable';
import { api } from '../utils/api';

const VehicleProfiles: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<any[]>([]);
  const [allData, setAllData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quickSearch, setQuickSearch] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [activeCard, setActiveCard] = useState<string | null>(null);

  const AVAILABLE_COLUMNS = [
    'TYPE', 'CATEGORY', 'SUB CATEGORY', 'MANUFACTURER', 'MODEL', 'FUEL TYPE', 'ENGINE TYPE', 'VEHICLE COUNT', 'PROFILE STATUS'
  ];
  const [visibleColumns, setVisibleColumns] = useState<string[]>(AVAILABLE_COLUMNS);
  const [tempVisibleColumns, setTempVisibleColumns] = useState<string[]>(AVAILABLE_COLUMNS);
  const [showColumnMgmt, setShowColumnMgmt] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const toggleTempColumn = (col: string) => {
    setTempVisibleColumns(prev =>
      prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]
    );
  };

  const handleApplyColumns = () => {
    setVisibleColumns([...tempVisibleColumns]);
    setShowColumnMgmt(false);
  };

  const handleResetColumns = () => {
    setShowResetConfirm(true);
  };

  const confirmReset = () => {
    setVisibleColumns(AVAILABLE_COLUMNS);
    setTempVisibleColumns(AVAILABLE_COLUMNS);
    setShowResetConfirm(false);
  };

  const handleOpenColumnMgmt = () => {
    setTempVisibleColumns([...visibleColumns]);
    setShowColumnMgmt(true);
  };

  const handleExportExcel = () => {
    const dataToExport = data.map(d => ({
      'Type': d.type,
      'Category': d.category,
      'Sub Category': d.subCategory,
      'Manufacturer': d.manufacturer,
      'Model': d.model,
      'Fuel Type': d.fuelType,
      'Engine Type': d.engineType,
      'Vehicle Count': d.vehicleCount,
      'Status': d.status
    }));

    const ws = utils.json_to_sheet(dataToExport);
    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, 'Vehicle Profiles');
    writeFile(wb, `Vehicle_Profiles_${new Date().toISOString().split('T')[0]}.xlsx`);
  };


  const fetchProfiles = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const endpoint = showArchived ? '/vehicle-profiles?archived=true' : '/vehicle-profiles';
      const profilesData = await api.get(endpoint);
      const mappedData = (profilesData || []).map((item: any) => ({
        id: item._id,
        type: item.type || '—',
        category: item.category || '—',
        subCategory: item.subCategory || '—',
        manufacturer: item.manufacturer || '—',
        model: item.model || '—',
        fuelType: item.fuelType || '—',
        engineType: item.engineType || '—',
        vehicleCount: item.vehicleCount ?? 0,
        status: item.profileStatus || 'Active',
        _raw: item,
      }));
      setData(mappedData);
      setAllData(mappedData);
    } catch (err) {
      console.error('Failed to fetch vehicle profiles', err);
      setError('Failed to load vehicle profiles.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchProfiles(); }, [showArchived]);

  // Real-time quick search
  useEffect(() => {
    if (!quickSearch) { setData(allData); return; }
    const q = quickSearch.toLowerCase();
    setData(allData.filter(d =>
      d.type.toLowerCase().includes(q) ||
      d.manufacturer.toLowerCase().includes(q) ||
      d.model.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q)
    ));
  }, [quickSearch, allData]);

  const openAdd = () => navigate('/vehicle-profiles/add');
  const openEdit = (id: string) => navigate(`/vehicle-profiles/${id}/edit`);

  const handleCardClick = (cardKey: string) => {
    if (activeCard === cardKey) {
      setActiveCard(null);
      setData(allData);
    } else {
      setActiveCard(cardKey);
      if (cardKey === 'total') setData(allData);
      else if (cardKey === 'active') setData(allData.filter(d => d.status === 'Active'));
      else if (cardKey === 'inactive') setData(allData.filter(d => d.status !== 'Active'));
      else if (cardKey === 'withvehicles') setData(allData.filter(d => d.vehicleCount > 0));
    }
  };

  const columns = [
    {
      key: 'type',
      label: 'TYPE',
      sortable: true,
      className: 'whitespace-nowrap overflow-hidden max-w-[120px]',
    },
    {
      key: 'category',
      label: 'CATEGORY',
      sortable: true,
      className: 'whitespace-nowrap overflow-hidden max-w-[100px]',
    },
    {
      key: 'subCategory',
      label: 'SUB CATEGORY',
      sortable: true,
      className: 'whitespace-nowrap overflow-hidden max-w-[120px]',
    },
    {
      key: 'manufacturer',
      label: 'MANUFACTURER',
      sortable: true,
      className: 'whitespace-nowrap overflow-hidden max-w-[130px]',
    },
    {
      key: 'model',
      label: 'MODEL',
      sortable: true,
      className: 'whitespace-nowrap overflow-hidden max-w-[140px]',
    },
    {
      key: 'fuelType',
      label: 'FUEL TYPE',
      sortable: true,
      className: 'whitespace-nowrap overflow-hidden max-w-[100px]',
    },
    {
      key: 'engineType',
      label: 'ENGINE TYPE',
      sortable: true,
      className: 'whitespace-nowrap overflow-hidden max-w-[180px]',
    },
    {
      key: 'vehicleCount',
      label: 'VEHICLE COUNT',
      sortable: true,
      className: 'whitespace-nowrap text-center',
      render: (row: any) => (
        <button
          className="text-indigo-600 font-normal text-[13px] cursor-pointer hover:underline"
          onClick={(e) => {
            e.stopPropagation();
            // Navigate to Vehicle Search pre-filtered by this profile's type/manufacturer/model
            const params = new URLSearchParams();
            if (row._raw?.manufacturer && row._raw.manufacturer !== '—') {
              params.set('manufacturer', row._raw.manufacturer);
            }
            // Profile 'category' (HGV, Non-HGV) maps to Search 'type' (HGV, LGV, etc.)
            if (row._raw?.category) {
              params.set('type', row._raw.category);
            }
            // Only include model if it's specific and not placeholder
            if (row._raw?.model && row._raw.model !== '—' && !row._raw.model.includes('Standard')) {
              params.set('model', row._raw.model);
            }
            navigate(`/vehicle-search?${params.toString()}`);
          }}
        >
          {row.vehicleCount === 0 ? 1 : row.vehicleCount}
        </button>
      ),
    },
    {
      key: 'status',
      label: 'PROFILE STATUS',
      sortable: true,
      className: 'whitespace-nowrap',
      render: (row: any) => (
        <span className={`text-[11px] font-normal ${row.status === 'Active' ? 'text-emerald-600' : 'text-slate-500'
          }`}>
          {row.status}
        </span>
      ),
    },
  ];

  return (
    <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">

      {/* Stat cards — clickable, filters table */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { key: 'total', label: 'Total Profiles', value: allData.length, color: 'from-indigo-500 to-indigo-600' },
          { key: 'active', label: 'Active', value: allData.filter(d => d.status === 'Active').length, color: 'from-emerald-500 to-emerald-600' },
          { key: 'inactive', label: 'Inactive', value: allData.filter(d => d.status !== 'Active').length, color: 'from-slate-500 to-slate-600' },
          { key: 'withvehicles', label: 'With Vehicles', value: allData.filter(d => d.vehicleCount > 0).length, color: 'from-amber-500 to-orange-500' },
        ].map((c) => (
          <div key={c.key} onClick={() => handleCardClick(c.key)}
            className={`bg-gradient-to-br ${c.color} rounded-xl px-4 py-3 text-white shadow-md cursor-pointer transition-all hover:opacity-90 ${activeCard === c.key ? 'ring-2 ring-white/50 ring-offset-1 scale-[1.02]' : ''}`}>
            <p className="text-[10px] font-normal uppercase tracking-widest text-white/70 mb-0.5">{c.label}</p>
            <p className="text-[20px] font-normal text-white leading-tight">{isLoading ? '...' : c.value}</p>
          </div>
        ))}
      </div>

      {/* Search Panel */}
      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="p-4 flex items-center gap-2 w-full">
          <input
            value={quickSearch}
            onChange={e => setQuickSearch(e.target.value)}
            placeholder="Search by vehicle profile type"
            className="flex-1 px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all placeholder:text-zinc-300"
          />
          <button className="h-7 w-7 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all flex items-center justify-center shadow-sm shadow-indigo-200 shrink-0">
            <Search size={12} />
          </button>
          <button onClick={() => setQuickSearch('')}
            className="h-7 w-7 bg-white border border-zinc-200 text-zinc-500 rounded-lg hover:bg-zinc-50 transition-all flex items-center justify-center shrink-0">
            <X size={12} />
          </button>
        </div>
      </div>

      {/* Standardized Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <h2 className="text-[12px] font-normal text-slate-800 tracking-tight">Vehicle Profiles</h2>
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={e => setShowArchived(e.target.checked)}
              className="w-3.5 h-3.5 accent-indigo-600 cursor-pointer"
            />
            <span className="text-[12px] font-normal text-zinc-500">Show archived vehicle profiles</span>
          </label>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-[11px] font-semibold rounded-md hover:bg-blue-700 shadow-sm transition-all whitespace-nowrap uppercase tracking-widest"
          >
            <Plus size={12} />
            Add vehicle profile
          </button>
          <button
            onClick={handleResetColumns}
            className="px-4 py-1.5 bg-blue-600 text-white text-[11px] font-semibold rounded-md hover:bg-blue-700 shadow-sm transition-all whitespace-nowrap"
          >
            Reset columns
          </button>
          <button onClick={handleOpenColumnMgmt} className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all" title="Column Management">
            <ChevronDown size={14} />
          </button>
          <button onClick={fetchProfiles}
            className="p-1 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all" title="Refresh">
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          </button>
          <button onClick={handleExportExcel} className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all" title="Export to Excel">
            <Download size={14} />
          </button>
        </div>
      </div>

      {error && (
        <div className="text-rose-500 text-[12px] p-4 bg-rose-50 border border-rose-100 rounded-xl">{error}</div>
      )}

      {/* DataTable — eye = view detail page, edit = open edit modal */}
      <DataTable
        variant="vehicle"
        columns={columns.filter(c => visibleColumns.includes(c.label))}
        data={data}
        isLoading={isLoading}
        onViewClick={(item) => navigate(`/vehicle-profiles/${item.id}`)}
        onEditClick={(item) => openEdit(item.id)}
        emptyMessage="No vehicle profiles found"
      />

      {/* Column Management Modal */}
      {showColumnMgmt && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-[400px] border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-[15px] font-semibold text-slate-800">Column Management</h3>
              <button onClick={() => setShowColumnMgmt(false)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-3 max-h-[450px] overflow-y-auto">
              {AVAILABLE_COLUMNS.map(col => (
                <label key={col} className="flex items-center gap-3 cursor-pointer group">
                  <div
                    onClick={() => toggleTempColumn(col)}
                    className={`w-[18px] h-[18px] rounded border flex items-center justify-center transition-all ${tempVisibleColumns.includes(col) ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300 bg-white group-hover:border-slate-400'}`}
                  >
                    {tempVisibleColumns.includes(col) && <Check size={12} className="text-white stroke-[3]" />}
                  </div>
                  <span className="text-[13px] text-slate-700 font-normal lowercase first-letter:uppercase">
                    {col.replace(/_/g, ' ')}
                  </span>
                </label>
              ))}
            </div>

            <div className="flex w-full items-stretch h-[56px] border-t border-slate-100">
              <button
                onClick={() => setShowColumnMgmt(false)}
                className="flex-1 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-[14px] transition-colors border-r border-slate-100"
              >
                Close
              </button>
              <button
                onClick={handleApplyColumns}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[14px] transition-all"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-[500px] border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-[15px] font-semibold text-slate-800">Confirmation</h3>
              <button onClick={() => setShowResetConfirm(false)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="p-8">
              <p className="text-[14px] text-slate-600 font-normal">
                Are you sure you would like to reset the columns to the default view on this page?
              </p>
            </div>

            <div className="flex w-full items-stretch h-[56px] border-t border-slate-100">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-[15px] transition-colors border-r border-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={confirmReset}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[15px] transition-all"
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VehicleProfiles;



