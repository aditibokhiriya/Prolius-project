import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, X, Eye, RefreshCw, FileEdit, ClipboardList, AlertTriangle } from 'lucide-react';
import { api } from '../utils/api';

/* ─── types ──────────────────────────────────────────────── */
interface Filters {
  assetNumber: string;
  status: string;
  availability: string;
  region: string;
  type: string;
  category: string;
  subCategory: string;
}

interface FilterOptions {
  assetNumbers: string[];
  statuses: string[];
  availabilities: string[];
  regions: string[];
  types: string[];
  categories: string[];
  subCategories: string[];
}

const EMPTY: Filters = {
  assetNumber: '', status: '', availability: '',
  region: '', type: '', category: '', subCategory: '',
};

const selectCls = 'flex-1 min-w-[140px] px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all appearance-none cursor-pointer';
const inputCls = 'flex-1 px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all placeholder:text-zinc-300';

/* ─── badges ─────────────────────────────────────────────── */
const StatusBadge = ({ value }: { value: string }) => {
  const v = (value || '').toLowerCase();
  let colorClass = 'text-slate-700';
  if (v.startsWith('vor')) colorClass = 'text-red-600';
  else if (v.includes('roadworthy')) colorClass = 'text-green-600';
  else if (v.includes('defect')) colorClass = 'text-amber-600';
  return <span className={`font-normal text-[11px] ${colorClass}`}>{value}</span>;
};

const AvailBadge = ({ value }: { value: string }) => {
  const v = (value || '').toLowerCase();
  let colorClass = 'text-slate-700';
  if (v === 'available') colorClass = 'text-green-600';
  else if (v === 'out for repair') colorClass = 'text-red-600';
  else if (v === 'in use') colorClass = 'text-orange-500';
  return <span className={`font-normal text-[11px] ${colorClass}`}>{value}</span>;
};

const CheckedBadge = ({ value }: { value: string }) => {
  return <span className="font-normal text-[11px] text-slate-700">{value}</span>;
};

/* ─── page ───────────────────────────────────────────────── */
const AssetSearch: React.FC = () => {
  const navigate = useNavigate();
  const [urlParams] = useSearchParams();
  const initType = urlParams.get('type') || '';
  const initCategory = urlParams.get('category') || '';
  const initSubCategory = urlParams.get('subCategory') || '';

  const isAdvancedMode = !!(initType || initCategory || initSubCategory);
  const [searchMode, setSearchMode] = useState<'quick' | 'advanced'>(isAdvancedMode ? 'advanced' : 'quick');

  const [filters, setFilters] = useState<Filters>({
    assetNumber: urlParams.get('assetNumber') || '',
    status: '',
    availability: '',
    region: '',
    type: initType,
    category: initCategory,
    subCategory: initSubCategory,
  });
  const [data, setData] = useState<any[]>([]);
  const [allData, setAllData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showArchived, setShowArchived] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'checked' | 'unchecked'>('all');
  const [activeCard, setActiveCard] = useState<string | null>(null);
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    assetNumbers: [], statuses: [], availabilities: [],
    regions: [], types: [], categories: [], subCategories: [],
  });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 16;

  /* fetch filter options */
  useEffect(() => {
    api.get('/asset-search/filters').then(opts => setFilterOptions(opts)).catch(() => { });
  }, []);

  const buildQuery = useCallback((f: Filters) => {
    const p = new URLSearchParams();
    if (f.assetNumber) p.set('assetNumber', f.assetNumber.trim());
    if (f.status) p.set('status', f.status);
    if (f.availability) p.set('availability', f.availability);
    if (f.region) p.set('region', f.region);
    if (f.type) p.set('type', f.type);
    if (f.category) p.set('category', f.category);
    if (f.subCategory) p.set('subCategory', f.subCategory);
    return p.toString();
  }, []);

  const fetchAssets = useCallback(async (f: Filters) => {
    setIsLoading(true);
    try {
      const qs = buildQuery(f);
      const result = await api.get(`/asset-search${qs ? `?${qs}` : ''}`);
      const mapped = (result || []).map((a: any) => ({
        id: a._id,
        assetNumber: a.assetNumber || '',
        region: a.region || '',
        type: a.type || a.name || '',
        category: a.category || '',
        subCategory: a.subCategory || '',
        ownership: a.ownership || '',
        status: (a.status || '').trim(),
        availability: (a.availability || '').trim(),
        checkedToday: (a.checkedToday || '').trim(),
        name: a.name || '',
        _raw: a,
      }));
      setData(mapped);
      setAllData(mapped);
      setCurrentPage(1);
    } catch (err) {
      console.error('Failed to fetch assets', err);
    } finally {
      setIsLoading(false);
    }
  }, [buildQuery]);

  useEffect(() => {
    fetchAssets(filters);  // `filters` is already initialized directly from `urlParams` in state
  }, []);

  /* quick search — client-side */
  useEffect(() => {
    if (searchMode !== 'quick') return;
    const n = filters.assetNumber.toLowerCase();
    const s = filters.status.toLowerCase();
    const av = filters.availability.toLowerCase();
    if (!n && !s && !av) { setData(allData); return; }
    setData(allData.filter(d => {
      const nMatch = !n || d.assetNumber.toLowerCase().includes(n);
      const sMatch = !s || d.status.toLowerCase().includes(s);
      const avMatch = !av || d.availability.toLowerCase().includes(av);
      return nMatch && sMatch && avMatch;
    }));
    setCurrentPage(1);
  }, [filters.assetNumber, filters.status, filters.availability, searchMode, allData]);

  /* advanced search — auto-trigger */
  useEffect(() => {
    if (searchMode !== 'advanced') return;
    const has = filters.region || filters.type || filters.category || filters.subCategory;
    if (has) fetchAssets(filters);
  }, [filters.region, filters.type, filters.category, filters.subCategory, searchMode]);

  const handleCardClick = (key: string) => {
    if (activeCard === key) { setActiveCard(null); setData(allData); return; }
    setActiveCard(key);
    if (key === 'total') setData(allData);
    else if (key === 'roadworthy') setData(allData.filter(d => d.status.toLowerCase().includes('roadworthy')));
    else if (key === 'vor') setData(allData.filter(d => d.status.toLowerCase().startsWith('vor')));
    else if (key === 'checked') setData(allData.filter(d => d.checkedToday === 'Yes'));
    setCurrentPage(1);
  };

  const set = (k: keyof Filters, v: string) => setFilters(p => ({ ...p, [k]: v }));
  const handleSearch = () => fetchAssets(filters);
  const handleReset = () => { setFilters({ ...EMPTY }); fetchAssets(EMPTY); setActiveFilter('all'); setActiveCard(null); };

  const displayData = activeFilter === 'checked'
    ? data.filter(d => d.checkedToday === 'Yes')
    : activeFilter === 'unchecked'
      ? data.filter(d => d.checkedToday === 'No')
      : data;

  const totalPages = Math.ceil(displayData.length / itemsPerPage);
  const paginatedData = displayData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const total = displayData.length;
  const roadworthy = displayData.filter(d => d.status.toLowerCase().includes('roadworthy')).length;
  const vor = displayData.filter(d => d.status.toLowerCase().startsWith('vor')).length;
  const checkedTdy = displayData.filter(d => d.checkedToday === 'Yes').length;

  const columns = [
    { key: 'assetNumber', label: 'ASSET NUMBER' },
    { key: 'region', label: 'REGION' },
    { key: 'type', label: 'TYPE' },
    { key: 'category', label: 'CATEGORY' },
    { key: 'subCategory', label: 'SUB CATEGORY' },
    { key: 'ownership', label: 'OWNERSHIP' },
    { key: 'status', label: 'ASSET STATUS' },
    { key: 'availability', label: 'AVAILABILITY' },
    { key: 'checkedToday', label: 'CHECKED TODAY' },
  ];

  return (
    <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { key: 'total', label: 'Total Assets', value: total, color: 'from-indigo-500 to-indigo-600' },
          { key: 'roadworthy', label: 'Roadworthy', value: roadworthy, color: 'from-emerald-500 to-emerald-600' },
          { key: 'vor', label: 'VOR', value: vor, color: 'from-rose-500 to-rose-600' },
          { key: 'checked', label: 'Checked Today', value: checkedTdy, color: 'from-amber-500 to-orange-500' },
        ].map(c => (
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
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'text-indigo-600 border-transparent hover:bg-indigo-50'
                }`}>
              {mode === 'quick' ? 'Quick Search' : 'Advanced Search'}
            </button>
          ))}
        </div>

        <div className="p-2.5">
          {searchMode === 'quick' ? (
            <div className="flex flex-wrap items-center gap-2">
              <select value={filters.assetNumber} onChange={e => set('assetNumber', e.target.value)} className={selectCls}>
                <option value="">Asset number</option>
                {filterOptions.assetNumbers.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              <span className="text-[11px] text-zinc-400 shrink-0">or</span>
              <select value={filters.status} onChange={e => set('status', e.target.value)} className={selectCls}>
                <option value="">Asset status</option>
                {filterOptions.statuses.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <span className="text-[11px] text-zinc-400 shrink-0">or</span>
              <select value={filters.availability} onChange={e => set('availability', e.target.value)} className={selectCls}>
                <option value="">Availability</option>
                {filterOptions.availabilities.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
              <button onClick={handleSearch}
                className="h-7 w-7 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all flex items-center justify-center shadow-sm shadow-indigo-200 shrink-0">
                <SearchIcon size={12} />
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
              <select value={filters.type} onChange={e => set('type', e.target.value)} className={selectCls}>
                <option value="">Type</option>
                {filterOptions.types.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <select value={filters.category} onChange={e => set('category', e.target.value)} className={selectCls}>
                <option value="">Category</option>
                {filterOptions.categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={filters.subCategory} onChange={e => set('subCategory', e.target.value)} className={selectCls}>
                <option value="">Sub category</option>
                {filterOptions.subCategories.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <button onClick={handleSearch}
                className="h-7 w-7 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all flex items-center justify-center shadow-sm shadow-indigo-200 shrink-0">
                <SearchIcon size={12} />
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
            Asset List {filters.region ? `(${filters.region})` : '(All Regions)'}
          </h2>
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input type="checkbox" checked={showArchived} onChange={e => setShowArchived(e.target.checked)}
              className="w-3.5 h-3.5 accent-indigo-600 cursor-pointer" />
            <span className="text-[12px] font-normal text-zinc-500">Show archived assets</span>
          </label>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => fetchAssets(filters)}
            className="p-1 rounded-lg bg-white border border-zinc-200 text-zinc-500 hover:bg-zinc-50 transition-all" title="Refresh">
            <RefreshCw size={14} />
          </button>
          {(['all', 'checked', 'unchecked'] as const).map(f => (
            <button key={f} onClick={() => { setActiveFilter(f); setCurrentPage(1); }}
              className={`px-2 py-1 text-[10px] font-normal rounded-lg transition-all uppercase tracking-widest border ${activeFilter === f
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-200'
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
                <th className="standard-table-header text-center">DETAILS</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={columns.length + 1} className="px-6 py-16 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-indigo-300 border-t-indigo-600 rounded-full animate-spin" />
                      <span className="text-[12px] text-zinc-400 uppercase tracking-widest">Loading assets...</span>
                    </div>
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="px-6 py-20 text-center">
                    <p className="text-[12px] font-normal text-zinc-400 uppercase tracking-widest">No assets found</p>
                  </td>
                </tr>
              ) : paginatedData.map((row, idx) => (
                <tr key={row.id} className={idx % 2 === 0 ? 'standard-table-row hover:bg-slate-50' : 'standard-table-row-alt hover:bg-slate-50'}>
                  <td className="standard-table-cell whitespace-nowrap">
                    <button onClick={() => navigate(`/asset-search/edit/${row.id}`)}
                      className="text-indigo-600 font-normal text-[11px] hover:underline">
                      {row.assetNumber}
                    </button>
                  </td>
                  <td className="standard-table-cell whitespace-nowrap">
                    <span className="font-normal text-slate-700 text-[11px]">{row.region}</span>
                  </td>
                  <td className="standard-table-cell whitespace-nowrap">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        const profileId = row._raw?.assetProfileId || row._raw?.profileId || row._raw?._id;
                        if (profileId) {
                          navigate(`/asset-profiles/${profileId}`);
                        }
                      }}
                      className="text-indigo-600 font-normal text-[11px] hover:underline"
                    >
                      {row.type}
                    </button>
                  </td>
                  <td className="standard-table-cell whitespace-nowrap">
                    <span className="font-normal text-slate-700 text-[11px]">{row.category}</span>
                  </td>
                  <td className="standard-table-cell whitespace-nowrap">
                    <span className="font-normal text-slate-700 text-[11px]">{row.subCategory}</span>
                  </td>
                  <td className="standard-table-cell whitespace-nowrap">
                    <span className="font-normal text-slate-700 text-[11px]">{row.ownership}</span>
                  </td>
                  <td className="standard-table-cell whitespace-nowrap">
                    <StatusBadge value={row.status} />
                  </td>
                  <td className="standard-table-cell whitespace-nowrap">
                    <AvailBadge value={row.availability} />
                  </td>
                  <td className="standard-table-cell whitespace-nowrap text-center">
                    <CheckedBadge value={row.checkedToday} />
                  </td>
                  <td className="standard-table-cell text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => navigate(`/asset-search/edit/${row.id}`)}
                        className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded transition-all" title="Edit">
                        <FileEdit size={14} />
                      </button>
                      <button onClick={() => navigate(`/assets/${row.id}`)}
                        className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded transition-all" title="View">
                        <SearchIcon size={14} />
                      </button>
                      <button onClick={() => navigate(`/asset-checks?assetId=${row.id}`)}
                        className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded transition-all" title="Checks">
                        <ClipboardList size={14} />
                      </button>
                      <button onClick={() => navigate(`/asset-defects?assetId=${row.id}`)}
                        className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded transition-all" title="Defects">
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
                  className={`w-8 h-8 rounded-lg text-xs font-normal transition-all ${currentPage === i + 1 ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-slate-600 hover:bg-slate-50 border border-transparent'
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

export default AssetSearch;
