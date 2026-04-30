import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, X, Eye, RefreshCw, Edit, ClipboardList, AlertTriangle } from 'lucide-react';
import { api } from '../utils/api';

/* ─── types ──────────────────────────────────────────────── */
interface Filters {
  registration: string;
  vehicleStatus: string;
  lastName: string;
  region: string;
  manufacturer: string;
  model: string;
  type: string;
  fuelType: string;
  division: string;
  entity: string;
  category: string;
}

interface FilterOptions {
  regions: string[];
  manufacturers: string[];
  models: string[];
  types: string[];
  statuses: string[];
  fuelTypes: string[];
  divisions: string[];
  entities: string[];
  categories: string[];
  subCategories: string[];
}

const EMPTY_FILTERS: Filters = {
  registration: '', vehicleStatus: '', lastName: '',
  region: '', manufacturer: '', model: '', type: '',
  fuelType: '', division: '', entity: '', category: '',
};

const selectCls = 'flex-1 min-w-[140px] px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-100 transition-all appearance-none cursor-pointer';
const inputCls = 'flex-1 px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-100 transition-all placeholder:text-zinc-300';

/* ─── status badge ───────────────────────────────────────── */
const StatusBadge = ({ value }: { value: string }) => {
  const v = (value || '').toLowerCase();
  if (v === 'vor')
    return <span className="text-rose-600 font-normal text-[11px]">VOR</span>;
  if (v.includes('defect'))
    return <span className="text-amber-600 font-normal text-[11px]">{value}</span>;
  if (v === 'maintenance')
    return <span className="text-amber-600 font-normal text-[11px]">Maintenance</span>;
  if (v === 'roadworthy')
    return <span className="text-emerald-600 font-normal text-[11px]">Roadworthy</span>;
  return <span className="text-slate-600 font-normal text-[11px]">{value || '—'}</span>;
};

const CheckedBadge = ({ value }: { value: string }) => (
  value === 'Yes'
    ? <span className="text-emerald-600 font-normal text-[11px]">Yes</span>
    : <span className="text-slate-500 font-normal text-[11px]">No</span>
);

/* ─── page ───────────────────────────────────────────────── */
const VehicleSearch: React.FC = () => {
  const navigate = useNavigate();
  const [urlParams] = useSearchParams();

  // Read URL query params to pre-populate filters (e.g. from VehicleProfiles click)
  const initialFilters: Filters = {
    ...EMPTY_FILTERS,
    registration: urlParams.get('registration') || '',
    vehicleStatus: urlParams.get('vehicleStatus') || '',
    lastName: urlParams.get('lastName') || '',
    region: urlParams.get('region') || '',
    manufacturer: urlParams.get('manufacturer') || '',
    model: urlParams.get('model') || '',
    type: urlParams.get('type') || '',
    fuelType: urlParams.get('fuelType') || '',
    division: urlParams.get('division') || '',
    entity: urlParams.get('entity') || '',
    category: urlParams.get('category') || '',
  };

  // If advanced filter params are present, start in advanced mode
  const hasAdvancedParams = !!(
    urlParams.get('region') || urlParams.get('manufacturer') || urlParams.get('model') ||
    urlParams.get('type') || urlParams.get('fuelType') || urlParams.get('division') ||
    urlParams.get('entity') || urlParams.get('category')
  );

  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [searchMode, setSearchMode] = useState<'quick' | 'advanced'>(hasAdvancedParams ? 'advanced' : 'quick');
  const [data, setData] = useState<any[]>([]);
  const [allData, setAllData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showArchived, setShowArchived] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'checked' | 'unchecked'>('all');
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    regions: [], manufacturers: [], models: [], types: [],
    statuses: [], fuelTypes: [], divisions: [], entities: [],
    categories: [], subCategories: [],
  });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 16;
  const [activeCard, setActiveCard] = useState<string | null>(null);

  const handleCardClick = (cardKey: string) => {
    if (activeCard === cardKey) {
      setActiveCard(null);
      setData(allData);
    } else {
      setActiveCard(cardKey);
      if (cardKey === 'total') setData(allData);
      else if (cardKey === 'roadworthy') setData(allData.filter(d => d.vehicleStatus.toLowerCase() === 'roadworthy'));
      else if (cardKey === 'vor') setData(allData.filter(d => d.vehicleStatus.toLowerCase() === 'vor'));
      else if (cardKey === 'checked') setData(allData.filter(d => d.checkedToday === 'Yes'));
    }
    setCurrentPage(1);
  };

  /* fetch filter options once */
  useEffect(() => {
    api.get('/vehicle-search/filters').then(opts => setFilterOptions(opts)).catch(() => { });
  }, []);

  const buildQuery = useCallback((f: Filters) => {
    const params = new URLSearchParams();
    if (f.registration) params.set('registration', f.registration.trim());
    if (f.vehicleStatus) params.set('vehicleStatus', f.vehicleStatus);
    if (f.lastName) params.set('lastName', f.lastName.trim());
    if (f.region) params.set('region', f.region);
    if (f.manufacturer) params.set('manufacturer', f.manufacturer);
    if (f.model) params.set('model', f.model);
    if (f.type) params.set('type', f.type);
    if (f.fuelType) params.set('fuelType', f.fuelType);
    if (f.division) params.set('division', f.division);
    if (f.entity) params.set('entity', f.entity);
    if (f.category) params.set('category', f.category);
    return params.toString();
  }, []);

  const fetchVehicles = useCallback(async (f: Filters) => {
    setIsLoading(true);
    try {
      const qs = buildQuery(f);
      const result = await api.get(`/vehicle-search${qs ? `?${qs}` : ''}`);
      const mapped = (result || []).map((v: any) => ({
        id: v._id,
        registration: v.registrationNumber || '',
        region: v.region || '',
        type: v.profileType || v.type || '',
        category: v.category || '',
        subCategory: v.subCategory || '',
        manufacturer: v.make || '',
        model: v.model || '',
        vehicleStatus: v.vehicleStatus || v.status || '',
        checkedToday: v.checkedToday || 'No',
        nominatedDriver: v.nominatedDriverName || '',
        division: v.division || '',
        fuelType: v.fuelType || '',
        entity: v.entity || '',
        profileId: v.profileId || null,
        _raw: v,
      })).filter((v: any) => v.registration); // Ensure we have at least a registration to show a row
      setData(mapped);
      setAllData(mapped);
      setCurrentPage(1);
    } catch (err) {
      console.error('Failed to fetch vehicles', err);
    } finally {
      setIsLoading(false);
    }
  }, [buildQuery]);

  useEffect(() => { fetchVehicles(initialFilters); }, []);

  /* real-time quick search (client-side) */
  useEffect(() => {
    if (searchMode !== 'quick') return;
    const q = filters.registration.toLowerCase();
    const s = filters.vehicleStatus.toLowerCase();
    const l = filters.lastName.toLowerCase();
    if (!q && !s && !l) { setData(allData); return; }
    setData(allData.filter(d => {
      const regMatch = !q || d.registration.toLowerCase().includes(q);
      const statMatch = !s || d.vehicleStatus.toLowerCase().includes(s);
      const lastMatch = !l || (d.nominatedDriver || '').toLowerCase().includes(l);
      return regMatch && statMatch && lastMatch;
    }));
    setCurrentPage(1);
  }, [filters.registration, filters.vehicleStatus, filters.lastName, searchMode, allData]);

  useEffect(() => {
    if (searchMode !== 'advanced') return;
    const hasFilters = filters.region || filters.manufacturer || filters.model ||
      filters.type || filters.fuelType || filters.division || filters.entity || filters.category;
    if (hasFilters) {
      fetchVehicles(filters);
    }
  }, [filters.region, filters.manufacturer, filters.model, filters.type,
  filters.fuelType, filters.division, filters.entity, filters.category, searchMode]);

  /* checked today filter */
  const displayData = activeFilter === 'checked'
    ? data.filter(d => d.checkedToday === 'Yes')
    : activeFilter === 'unchecked'
      ? data.filter(d => d.checkedToday === 'No')
      : data;

  const totalPages = Math.ceil(displayData.length / itemsPerPage);
  const paginatedData = displayData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const set = (k: keyof Filters, v: string) => setFilters(p => ({ ...p, [k]: v }));
  const handleSearch = () => { fetchVehicles(filters); };
  const handleReset = () => { setFilters({ ...EMPTY_FILTERS }); fetchVehicles(EMPTY_FILTERS); setActiveFilter('all'); };

  /* stats */
  const total = allData.length;
  const roadworthy = allData.filter(d => d.vehicleStatus.toLowerCase() === 'roadworthy').length;
  const vor = allData.filter(d => d.vehicleStatus.toLowerCase() === 'vor').length;
  const checkedTdy = allData.filter(d => d.checkedToday === 'Yes').length;

  const columns = [
    { key: 'registration', label: 'REGISTRATION' },
    { key: 'region', label: 'REGION' },
    { key: 'type', label: 'TYPE' },
    { key: 'category', label: 'CATEGORY' },
    { key: 'subCategory', label: 'SUB CATEGORY' },
    { key: 'manufacturer', label: 'MANUFACTURER' },
    { key: 'model', label: 'MODEL' },
    { key: 'vehicleStatus', label: 'VEHICLE STATUS' },
    { key: 'checkedToday', label: 'CHECKED TODAY' },
  ];

  return (
    <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">

      {/* Stats — clickable, filters table */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { key: 'total', label: 'Total Vehicles', value: total, color: 'from-blue-500 to-blue-600' },
          { key: 'roadworthy', label: 'Roadworthy', value: roadworthy, color: 'from-emerald-500 to-emerald-600' },
          { key: 'vor', label: 'VOR', value: vor, color: 'from-rose-500 to-rose-600' },
          { key: 'checked', label: 'Checked Today', value: checkedTdy, color: 'from-amber-500 to-orange-500' },
        ].map((c) => (
          <div key={c.key} onClick={() => handleCardClick(c.key)}
            className={`bg-gradient-to-br ${c.color} rounded-xl px-4 py-3 text-white shadow-md cursor-pointer transition-all hover:opacity-90 ${activeCard === c.key ? 'ring-2 ring-white/50 ring-offset-1 scale-[1.02]' : ''}`}>
            <p className="text-[10px] font-normal uppercase tracking-widest text-white/70 mb-0.5">{c.label}</p>
            <p className="text-[20px] font-normal text-white leading-tight">{isLoading ? '...' : c.value}</p>
          </div>
        ))}
      </div>

      {/* Search Panel */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex border-b border-slate-200 bg-slate-50">
          {(['quick', 'advanced'] as const).map(mode => (
            <button key={mode} onClick={() => setSearchMode(mode)}
              className={`px-4 py-2 text-[10px] font-semibold uppercase tracking-widest transition-all border-b-2 outline-none focus:outline-none ${searchMode === mode
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'text-blue-600 border-transparent hover:bg-blue-50'
                }`}>
              {mode === 'quick' ? 'Quick Search' : 'Advanced Search'}
            </button>
          ))}
        </div>

        <div className="p-2.5">
          {searchMode === 'quick' ? (
            <div className="flex flex-wrap items-center gap-2">
              <input value={filters.registration} onChange={e => set('registration', e.target.value)}
                placeholder="Vehicle registration" className={inputCls} />
              <span className="text-[11px] text-zinc-400 shrink-0">or</span>
              <select value={filters.vehicleStatus} onChange={e => set('vehicleStatus', e.target.value)} className={selectCls}>
                <option value="">Vehicle status</option>
                <option value="Roadworthy">Roadworthy</option>
                <option value="VOR">VOR</option>
                <option value="Maintenance">Maintenance</option>
              </select>
              <span className="text-[11px] text-zinc-400 shrink-0">or</span>
              <input value={filters.lastName} onChange={e => set('lastName', e.target.value)}
                placeholder="Driver last name" className={inputCls} />
              <button onClick={handleSearch}
                className="h-7 w-7 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all flex items-center justify-center shadow-sm shadow-blue-200 shrink-0">
                <Search size={12} />
              </button>
              <button onClick={handleReset}
                className="h-7 w-7 bg-white border border-zinc-200 text-zinc-500 rounded-lg hover:bg-zinc-50 transition-all flex items-center justify-center shrink-0">
                <X size={12} />
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <select value={filters.region} onChange={e => set('region', e.target.value)} className={selectCls}>
                <option value="">All regions</option>
                {filterOptions.regions.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              <select value={filters.manufacturer} onChange={e => set('manufacturer', e.target.value)} className={selectCls}>
                <option value="">All manufacturers</option>
                {filterOptions.manufacturers.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <select value={filters.model} onChange={e => set('model', e.target.value)} className={selectCls}>
                <option value="">All models</option>
                {filterOptions.models.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <select value={filters.category} onChange={e => set('category', e.target.value)} className={selectCls}>
                <option value="">All categories</option>
                {filterOptions.categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={filters.type} onChange={e => set('type', e.target.value)} className={selectCls}>
                <option value="">All types</option>
                {filterOptions.types.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <select value={filters.fuelType} onChange={e => set('fuelType', e.target.value)} className={selectCls}>
                <option value="">All fuel types</option>
                {filterOptions.fuelTypes.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
              <select value={filters.division} onChange={e => set('division', e.target.value)} className={selectCls}>
                <option value="">All divisions</option>
                {filterOptions.divisions.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              {filterOptions.entities.length > 0 && (
                <select value={filters.entity} onChange={e => set('entity', e.target.value)} className={selectCls}>
                  <option value="">All entities</option>
                  {filterOptions.entities.map(e => <option key={e} value={e}>{e}</option>)}
                </select>
              )}
              <button onClick={handleSearch}
                className="h-7 w-7 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all flex items-center justify-center shadow-sm shadow-blue-200 shrink-0">
                <Search size={12} />
              </button>
              <button onClick={handleReset}
                className="h-7 w-7 bg-white border border-zinc-200 text-zinc-500 rounded-lg hover:bg-zinc-50 transition-all flex items-center justify-center shrink-0">
                <X size={12} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <h2 className="text-[12px] font-normal text-slate-800 tracking-tight">
            Vehicle List {filters.region ? `(${filters.region})` : '(All Regions)'}
          </h2>
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input type="checkbox" checked={showArchived} onChange={e => setShowArchived(e.target.checked)}
              className="w-3.5 h-3.5 accent-blue-600 cursor-pointer" />
            <span className="text-[12px] font-normal text-zinc-500">Show archived vehicles</span>
          </label>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => fetchVehicles(filters)}
            className="p-1 rounded-lg bg-white border border-zinc-200 text-zinc-500 hover:bg-zinc-50 transition-all" title="Refresh">
            <RefreshCw size={14} />
          </button>
          {(['all', 'checked', 'unchecked'] as const).map(f => (
            <button key={f} onClick={() => { setActiveFilter(f); setCurrentPage(1); }}
              className={`px-2 py-1 text-[10px] font-normal rounded-lg transition-all uppercase tracking-widest border ${activeFilter === f
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-200'
                  : 'text-slate-600 border-zinc-200 hover:bg-zinc-50'
                }`}>
              {f === 'all' ? 'All' : f === 'checked' ? 'Checked today' : 'Not checked today'}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="standard-table-container">
        <div className="overflow-x-auto">
          <table className="standard-table">
            <thead>
              <tr>
                {columns.map(col => (
                  <th key={col.key} className="standard-table-header whitespace-nowrap">{col.label}</th>
                ))}
                <th className="standard-table-header text-center">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={columns.length + 1} className="px-6 py-16 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin" />
                      <span className="text-[12px] text-zinc-400 uppercase tracking-widest">Loading vehicles...</span>
                    </div>
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="px-6 py-20 text-center">
                    <p className="text-[12px] font-normal text-zinc-400 uppercase tracking-widest">No vehicles found</p>
                  </td>
                </tr>
              ) : paginatedData.map((row, idx) => (
                <tr key={row.id} className={idx % 2 === 0 ? 'standard-table-row hover:bg-slate-50' : 'standard-table-row-alt hover:bg-slate-50'}>
                  <td className="standard-table-cell whitespace-nowrap">
                    <button onClick={() => navigate(`/vehicle-search/edit/${row.id}`)}
                      className="text-blue-600 font-normal text-[11px] hover:underline">
                      {row.registration}
                    </button>
                  </td>
                  <td className="standard-table-cell whitespace-nowrap">
                    <span className="font-normal text-slate-700 text-[11px]">{row.region}</span>
                  </td>
                  <td className="standard-table-cell whitespace-nowrap">
                    <button 
                      onClick={() => row.profileId ? navigate(`/vehicle-profiles/${row.profileId}`) : alert('No profile linked')}
                      className="text-blue-600 font-normal text-[11px] hover:underline"
                    >
                      {row.type}
                    </button>
                  </td>
                  <td className="standard-table-cell whitespace-nowrap">
                    <span className="font-normal text-slate-700 text-[11px]">{row.category}</span>
                  </td>
                  <td className="standard-table-cell whitespace-nowrap">
                    <span className="font-normal text-slate-700 text-[11px]">{row.subCategory || 'N/A'}</span>
                  </td>
                  <td className="standard-table-cell whitespace-nowrap">
                    <span className="font-normal text-slate-700 text-[11px]">{row.manufacturer}</span>
                  </td>
                  <td className="standard-table-cell whitespace-nowrap">
                    <span className="font-normal text-slate-700 text-[11px]">{row.model}</span>
                  </td>
                  <td className="standard-table-cell whitespace-nowrap">
                    <StatusBadge value={row.vehicleStatus} />
                  </td>
                  <td className="standard-table-cell whitespace-nowrap text-center">
                    <CheckedBadge value={row.checkedToday} />
                  </td>
                  <td className="standard-table-cell text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => navigate(`/vehicle-search/${row.id}`)}
                        className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all" title="View Details">
                        <Eye size={14} />
                      </button>
                      <button onClick={() => navigate(`/vehicle-search/edit/${row.id}`)}
                        className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all" title="Edit">
                        <Edit size={14} />
                      </button>
                      <button onClick={() => navigate(`/checks?registration=${row.registration}`)}
                        className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all" title="Vehicle Checks">
                        <ClipboardList size={14} />
                      </button>
                      <button onClick={() => navigate(`/defects?registration=${row.registration}`)}
                        className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all" title="Vehicle Defects">
                        <AlertTriangle size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {displayData.length > 0 && (
          <div className="px-6 py-4 bg-white flex items-center justify-between gap-4 border-t border-slate-200 rounded-b-xl">
            <p className="text-[12px] font-normal text-slate-500">
              Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
              {Math.min(currentPage * itemsPerPage, displayData.length)} of {displayData.length} results
            </p>
            <div className="flex items-center gap-1">
              <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}
                className="p-1.5 rounded-lg bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-30 transition-all border border-slate-200">
                ‹
              </button>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => (
                <button key={i} onClick={() => setCurrentPage(i + 1)}
                  className={`w-8 h-8 rounded-lg text-xs font-normal transition-all ${currentPage === i + 1 ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-slate-600 hover:bg-slate-50 border border-transparent'
                    }`}>
                  {i + 1}
                </button>
              ))}
              <button disabled={currentPage === totalPages || totalPages === 0} onClick={() => setCurrentPage(p => p + 1)}
                className="p-1.5 rounded-lg bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-30 transition-all border border-slate-200">
                ›
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VehicleSearch;
