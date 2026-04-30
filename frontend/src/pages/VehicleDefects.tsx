import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Edit, Save, ChevronDown, Check, Download, RefreshCw } from 'lucide-react';
import { utils, writeFile } from 'xlsx';
import DataTable from '../components/DataTable';
import DashboardStatsCards from '../components/common/DashboardStatsCards';
import { api } from '../utils/api';

const safeDate = (v: any, withTime = false): string => {
  if (!v) return '';
  try {
    const d = new Date(v);
    if (isNaN(d.getTime())) return '';
    return withTime
      ? d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
      : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch { return ''; }
};

// Defect status color mapping from image
const defectStatusColor = (status: string) => {
  const s = status?.toLowerCase() || '';
  if (s === 'reported')        return 'text-rose-600';
  if (s === 'acknowledged')    return 'text-amber-500';
  if (s === 'resolved')        return 'text-emerald-600';
  if (s === 'allocated')       return 'text-blue-600';
  if (s === 'under repair')    return 'text-indigo-600';
  if (s === 'repair rejected') return 'text-orange-600';
  if (s === 'discharged')      return 'text-teal-600';
  if (s === 'duplicate')       return 'text-purple-600';
  return 'text-slate-600';
};

const VehicleDefects: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<any[]>([]);
  const [allData, setAllData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statsData, setStatsData] = useState<any>(null);
  const [selectedStat, setSelectedStat] = useState<string | null>(null);
  const [activeCard, setActiveCard] = useState<string | null>(null);
  const [vehicleIdMap, setVehicleIdMap] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  const AVAILABLE_COLUMNS = [
    'DATE', 'REGISTRATION', 'DEFECT ID', 'CATEGORY', 'DEFECT', 'ALLOCATED TO', 'DEFECT STATUS', 'LAST MODIFIED', 'CREATED BY'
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
      'Date': d.dateTime,
      'Registration': d.registration,
      'Defect ID': d.defectId,
      'Category': d.category,
      'Defect': d.defect,
      'Allocated To': d.allocatedTo,
      'Status': d.defectStatus,
      'Last Modified': d.lastModified,
      'Created By': d.createdBy
    }));

    const ws = utils.json_to_sheet(dataToExport);
    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, 'Defects');
    writeFile(wb, `Vehicle_Defects_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleCardClick = (cardKey: string) => {
    if (activeCard === cardKey) { setActiveCard(null); setData(allData); return; }
    setActiveCard(cardKey);
    if (cardKey === 'total') setData(allData);
    else if (cardKey === 'reported') setData(allData.filter(d => d.defectStatus?.toLowerCase() === 'reported'));
    else if (cardKey === 'underrepair') setData(allData.filter(d => d.defectStatus?.toLowerCase() === 'under repair'));
    else if (cardKey === 'resolved') setData(allData.filter(d => d.defectStatus?.toLowerCase() === 'resolved'));
  };

  // Search state
  const [searchMode, setSearchMode] = useState<'quick' | 'advanced'>('quick');
  const [quickReg, setQuickReg] = useState('');
  const [quickDefectId, setQuickDefectId] = useState('');
  const [quickCreatedBy, setQuickCreatedBy] = useState('');
  const [advRegion, setAdvRegion] = useState('');
  const [advAllocatedTo, setAdvAllocatedTo] = useState('');
  const [advStatus, setAdvStatus] = useState('');
  const [advDateFrom, setAdvDateFrom] = useState('');
  const [advDateTo, setAdvDateTo] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePreset, setDatePreset] = useState('');
  const [calLeftYear, setCalLeftYear] = useState(new Date().getFullYear());
  const [calLeftMonth, setCalLeftMonth] = useState(new Date().getMonth());
  const [calRightYear, setCalRightYear] = useState(new Date().getFullYear());
  const [calRightMonth, setCalRightMonth] = useState(new Date().getMonth());
  const dateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dateRef.current && !dateRef.current.contains(e.target as Node)) setShowDatePicker(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchDefects = async (params?: Record<string, string>) => {
    try {
      const qs = params ? '?' + new URLSearchParams(params).toString() : '';
      const [defectsData, sData] = await Promise.all([
        api.get(`/defects${qs}`).catch(() => null),
        api.get('/reports/stats').catch(() => null),
      ]);
      if (sData) setStatsData(sData);

      if (defectsData) {
        const mapped = defectsData.map((d: any, idx: number) => ({
          id: d._id,
          dateTime: safeDate(d.createdAt, true),
          dateRaw: d.createdAt ? new Date(d.createdAt).getTime() : 0,
          registration: d.registration || d.vehicle?.registrationNumber || `VEH-${idx + 1}`,
          defectId: d.defectId || d.dfId || `DF-${String(idx + 1).padStart(4, '0')}`,
          category: d.defectCategory || d.category || 'General',
          defect: d.description || '—',
          allocatedTo: d.allocatedTo || '',
          defectStatus: d.status || 'Reported',
          lastModified: d.updatedAt
            ? (() => {
                const diff = Date.now() - new Date(d.updatedAt).getTime();
                const days = Math.floor(diff / 86400000);
                if (days === 0) return 'Today';
                if (days === 1) return '1 day ago';
                return `${days} days ago`;
              })()
            : '—',
          createdBy: d.createdBy || d.reportedBy?.username || d.reportedBy?.email || '',
          region: d.region || d.vehicle?.region || '',
          vehicleId: d.vehicle?._id || '',
          _raw: d,
        }));
        setData(mapped);
        if (!params) setAllData(mapped);
      }
    } catch (err) {
      console.error('Failed to fetch defects', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDefects();
    // Build vehicleIdMap for robust redirection
    api.get('/vehicle-search').then((vehicles: any[]) => {
      if (Array.isArray(vehicles)) {
        const map: Record<string, string> = {};
        vehicles.forEach(v => {
          if (v.registrationNumber && v._id) {
            const norm = v.registrationNumber.toUpperCase().replace(/\s+/g, '');
            map[norm] = v._id;
          }
        });
        setVehicleIdMap(map);
      }
    }).catch(err => console.error('Failed to build vehicle ID map', err));
  }, []);

  // Real-time quick search against allData
  useEffect(() => {
    if (searchMode !== 'quick') return;
    let filtered = allData;
    if (quickReg) filtered = filtered.filter(d => d.registration.toLowerCase().includes(quickReg.toLowerCase()));
    if (quickDefectId) filtered = filtered.filter(d => d.defectId.toLowerCase().includes(quickDefectId.toLowerCase()));
    if (quickCreatedBy) filtered = filtered.filter(d => d.createdBy.toLowerCase().includes(quickCreatedBy.toLowerCase()));
    setData(filtered);
  }, [quickReg, quickDefectId, quickCreatedBy, searchMode, allData]);

  // Advanced filter — fetch from backend with query params
  useEffect(() => {
    if (searchMode !== 'advanced') return;
    const params: Record<string, string> = {};
    if (advRegion) params.region = advRegion;
    if (advAllocatedTo) params.allocatedTo = advAllocatedTo;
    if (advStatus && advStatus !== 'All') params.status = advStatus;
    if (advDateFrom) params.dateFrom = advDateFrom;
    if (advDateTo) params.dateTo = advDateTo;
    fetchDefects(Object.keys(params).length > 0 ? params : undefined);
  }, [advRegion, advAllocatedTo, advStatus, advDateFrom, advDateTo, searchMode]);

  const applyDatePreset = (preset: string) => {
    const now = new Date();
    const toISO = (d: Date) => d.toISOString().split('T')[0];
    const today = toISO(now);
    setDatePreset(preset);
    if (preset === 'Today') {
      setAdvDateFrom(today);
      setAdvDateTo(today);
      // Immediately close and filter
      setShowDatePicker(false);
    } else if (preset === 'Yesterday') {
      const y = new Date(now); y.setDate(y.getDate() - 1);
      const ys = toISO(y);
      setAdvDateFrom(ys);
      setAdvDateTo(ys);
      setShowDatePicker(false);
    } else if (preset === 'Last 7 days') {
      const w = new Date(now); w.setDate(w.getDate() - 7);
      setAdvDateFrom(toISO(w));
      setAdvDateTo(today);
      setShowDatePicker(false);
    }
    // 'Custom range' stays open so user can pick dates
  };

  // Initialise From/To to today when date picker opens
  const handleOpenDatePicker = () => {
    if (!showDatePicker) {
      const today = new Date().toISOString().split('T')[0];
      if (!advDateFrom) setAdvDateFrom(today);
      if (!advDateTo) setAdvDateTo(today);
    }
    setShowDatePicker(p => !p);
  };

  const resetSearch = () => {
    setQuickReg(''); setQuickDefectId(''); setQuickCreatedBy('');
    setAdvRegion(''); setAdvAllocatedTo(''); setAdvStatus('');
    setAdvDateFrom(''); setAdvDateTo(''); setDatePreset('');
    fetchDefects(); // refetch all from backend
  };

  const handleStatClick = (statTitle: string | null) => {
    setSelectedStat(statTitle);
    if (!statTitle || statTitle === 'TOTAL VEHICLES') { setData(allData); return; }
    let filtered = allData;
    if (statTitle === 'ROADWORTHY') filtered = allData.filter(d => d.defectStatus?.toLowerCase() === 'resolved');
    else if (statTitle === 'VOR') filtered = allData.filter(d => d.defectStatus?.toLowerCase() === 'reported');
    else if (statTitle === 'DEFECTS') filtered = allData.filter(d => d.defectStatus?.toLowerCase() === 'acknowledged');
    setData(filtered);
  };

  const REGIONS = ['All regions', 'Hebburn', 'Newport', 'Selby', 'West Thurrock', 'Widnes'];
  const DEFECT_STATUSES = ['All', 'Reported', 'Acknowledged', 'Allocated', 'Under repair', 'Repair rejected', 'Discharged', 'Resolved', 'Duplicate'];
  const ALLOCATED_TO_OPTIONS = [
    'Industrial Chemicals (Michelle Gower)', 'ICL - West Thurrock (Vehicle Workshop)',
    'Industrial Chemicals (Devan Archer)', 'Renault - West Thurrock (James Patten)',
    'Commercial Motors - Man (Christine Kent)', 'Commercial Motors - Man (Robert Jones)',
    'Commercial Motors - Man (Robin Clayton)', 'Cruselys (Richard Ely)',
    'Cruselys (Lewis Biddle)', 'Ebor Trucks (Sue Ebor)',
    'GCA (Kris Wilsher)', 'Lynch Transport (Mark Owen)',
    'MAN - Gateshead (Melissa Dixon)', 'Pelican (Daniel Thompson)',
    'Pelican (Mick Sutton)', 'Pullman - Ellesmere Port (Cerys Hughes)',
    'Rema Tip Top (Lisa Moore)',
  ];

  const selectCls = "flex-1 min-w-[120px] px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all appearance-none cursor-pointer";

  const showInfoToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  };

  const columns = [
    { key: 'dateTime',     label: 'DATE',          sortable: true, className: 'whitespace-nowrap' },
    { key: 'registration', label: 'REGISTRATION',  sortable: true, className: 'whitespace-nowrap',
      render: (row: any) => (
        <button
          className="text-indigo-600 font-normal hover:underline cursor-pointer whitespace-nowrap text-left"
          onClick={(e) => {
            e.stopPropagation();
            const normReg = (row.registration || '').toUpperCase().replace(/\s+/g, '');
            const vehicleId = row.vehicleId || vehicleIdMap[normReg];
            if (vehicleId) {
              navigate(`/vehicle-search/edit/${vehicleId}`);
            } else {
              // Final fallback: attempt API lookup by registration
              api.get(`/vehicle-search/by-registration/${encodeURIComponent(row.registration)}`)
                .then((v: any) => { if (v?._id) navigate(`/vehicle-search/edit/${v._id}`); })
                .catch(() => {});
            }
          }}
        >
          {row.registration || '—'}
        </button>
      )
    },
    { key: 'defectId',     label: 'DEFECT ID',     sortable: true, className: 'whitespace-nowrap',
      render: (row: any) => (
        <button
          className="text-indigo-600 font-normal hover:underline cursor-pointer whitespace-nowrap text-left"
          onClick={(e) => { e.stopPropagation(); navigate(`/defects/${row.id}`); }}
        >
          {row.defectId || '—'}
        </button>
      )
    },
    { key: 'category',     label: 'CATEGORY',      sortable: true, className: 'whitespace-nowrap max-w-[160px] overflow-hidden text-ellipsis',
      render: (row: any) => <span className="whitespace-nowrap">{row.category || ''}</span> },
    { key: 'defect',       label: 'DEFECT',        sortable: true, className: 'whitespace-nowrap max-w-[200px] overflow-hidden text-ellipsis',
      render: (row: any) => <span className="whitespace-nowrap">{row.defect || ''}</span> },
    { key: 'allocatedTo',  label: 'ALLOCATED TO',  sortable: true, className: 'whitespace-nowrap max-w-[160px] overflow-hidden text-ellipsis',
      render: (row: any) => <span className="whitespace-nowrap">{row.allocatedTo || ''}</span> },
    { key: 'defectStatus', label: 'DEFECT STATUS', sortable: true, className: 'whitespace-nowrap',
      render: (row: any) => {
        const s = row.defectStatus || '';
        const cls = s.toLowerCase() === 'reported' ? 'text-rose-600'
          : s.toLowerCase() === 'acknowledged' ? 'text-amber-500'
          : s.toLowerCase() === 'resolved' ? 'text-emerald-600'
          : s.toLowerCase() === 'allocated' ? 'text-blue-600'
          : s.toLowerCase() === 'under repair' ? 'text-indigo-600'
          : s.toLowerCase() === 'repair rejected' ? 'text-orange-600'
          : s.toLowerCase() === 'discharged' ? 'text-teal-600'
          : s.toLowerCase() === 'duplicate' ? 'text-purple-600'
          : 'text-slate-600';
        return <span className={`font-normal text-[12px] whitespace-nowrap ${cls}`}>{s}</span>;
      } },
    { key: 'lastModified', label: 'LAST MODIFIED', sortable: true, className: 'whitespace-nowrap',
      render: (row: any) => <span className="whitespace-nowrap">{row.lastModified || ''}</span> },
    { key: 'createdBy',    label: 'CREATED BY',    sortable: true, className: 'whitespace-nowrap',
      render: (row: any) => <span className="whitespace-nowrap">{row.createdBy || ''}</span> },
  ];

  return (
    <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">

      {/* Stats — dark gradient cards same as VehicleSearch */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { key: 'total',       label: 'Total Defects', value: allData.length,                                                                  color: 'from-indigo-500 to-indigo-600' },
          { key: 'reported',    label: 'Reported',      value: allData.filter(d => d.defectStatus?.toLowerCase() === 'reported').length,        color: 'from-rose-500 to-rose-600' },
          { key: 'underrepair', label: 'Under Repair',  value: allData.filter(d => d.defectStatus?.toLowerCase() === 'under repair').length,    color: 'from-amber-500 to-orange-500' },
          { key: 'resolved',    label: 'Resolved',      value: allData.filter(d => d.defectStatus?.toLowerCase() === 'resolved').length,        color: 'from-emerald-500 to-emerald-600' },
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
              className={`px-4 py-2 text-[10px] font-semibold uppercase tracking-widest transition-all border-b-2 outline-none focus:outline-none ${
                searchMode === mode ? 'bg-indigo-600 text-white border-indigo-600' : 'text-indigo-600 border-transparent hover:bg-indigo-50'
              }`}>
              {mode === 'quick' ? 'Quick Search' : 'Advanced Search'}
            </button>
          ))}
        </div>

        <div className="p-2.5">
          {searchMode === 'quick' ? (
            <div className="flex items-center gap-2 w-full">
              <input value={quickReg} onChange={e => setQuickReg(e.target.value)}
                placeholder="Vehicle registration"
                className="flex-1 px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all placeholder:text-zinc-300" />
              <span className="text-[11px] text-zinc-400 shrink-0">or</span>
              <input value={quickDefectId} onChange={e => setQuickDefectId(e.target.value)}
                placeholder="Enter defect ID"
                className="flex-1 px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all placeholder:text-zinc-300" />
              <span className="text-[11px] text-zinc-400 shrink-0">or</span>
              <input value={quickCreatedBy} onChange={e => setQuickCreatedBy(e.target.value)}
                placeholder="Created by"
                className="flex-1 px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all placeholder:text-zinc-300" />
              <button className="h-7 w-7 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all flex items-center justify-center shadow-sm shadow-indigo-200 shrink-0">
                <Search size={12} />
              </button>
              <button onClick={resetSearch} className="h-7 w-7 bg-white border border-zinc-200 text-zinc-500 rounded-lg hover:bg-zinc-50 transition-all flex items-center justify-center shrink-0">
                <X size={12} />
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <select value={advRegion} onChange={e => setAdvRegion(e.target.value)} className={selectCls}>
                {REGIONS.map(r => <option key={r} value={r === 'All regions' ? '' : r}>{r}</option>)}
              </select>
              <select value={advAllocatedTo} onChange={e => setAdvAllocatedTo(e.target.value)} className={selectCls}>
                <option value="">Allocated to</option>
                {ALLOCATED_TO_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
              <select value={advStatus} onChange={e => setAdvStatus(e.target.value)} className={selectCls}>
                <option value="">Defect status</option>
                {DEFECT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              {/* Date picker — dual calendar with presets */}
              <div className="relative flex-1 min-w-[140px]" ref={dateRef}>
                <button onClick={handleOpenDatePicker}
                  className="w-full px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 outline-none cursor-pointer flex items-center justify-between">
                  <span>
                    {advDateFrom
                      ? advDateFrom === advDateTo
                        ? safeDate(advDateFrom)
                        : `${safeDate(advDateFrom)} – ${safeDate(advDateTo)}`
                      : 'Date'}
                  </span>
                </button>
                {showDatePicker && (
                  <div className="fixed inset-0 z-[400]" onClick={() => setShowDatePicker(false)}>
                    <div
                      className="absolute bg-white border border-slate-200 rounded-xl shadow-2xl"
                      style={{
                        top: dateRef.current ? dateRef.current.getBoundingClientRect().bottom + 6 : 200,
                        left: dateRef.current ? Math.min(dateRef.current.getBoundingClientRect().left, window.innerWidth - 700) : 100,
                        width: datePreset === 'Custom range' ? 680 : 260,
                      }}
                      onClick={e => e.stopPropagation()}
                    >
                      {datePreset !== 'Custom range' ? (
                        <div className="p-3 flex flex-col gap-1">
                          {['Today', 'Yesterday', 'Last 7 days', 'Custom range'].map(p => (
                            <button key={p}
                              onClick={() => {
                                if (p === 'Custom range') {
                                  setDatePreset('Custom range');
                                  const now = new Date();
                                  setCalLeftYear(now.getFullYear()); setCalLeftMonth(now.getMonth());
                                  setCalRightYear(now.getFullYear()); setCalRightMonth(now.getMonth());
                                } else { applyDatePreset(p); }
                              }}
                              className={`w-full text-left px-4 py-2.5 rounded-lg text-[13px] transition-all font-normal ${
                                datePreset === p ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-blue-50'
                              }`}>
                              {p}
                            </button>
                          ))}
                          <div className="mt-2 grid grid-cols-2 gap-2 px-1">
                            <div>
                              <label className="text-[11px] text-slate-500 mb-1 block">From:</label>
                              <div className="px-3 py-2 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">
                                {advDateFrom ? safeDate(advDateFrom) : '—'}
                              </div>
                            </div>
                            <div>
                              <label className="text-[11px] text-slate-500 mb-1 block">To:</label>
                              <div className="px-3 py-2 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">
                                {advDateTo ? safeDate(advDateTo) : '—'}
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2 mt-2">
                            <button onClick={() => setShowDatePicker(false)}
                              className="flex-1 py-2 bg-blue-600 text-white text-[12px] font-semibold rounded hover:bg-blue-700 transition-all">Ok</button>
                            <button onClick={() => { setAdvDateFrom(''); setAdvDateTo(''); setDatePreset(''); setShowDatePicker(false); }}
                              className="flex-1 py-2 bg-slate-200 text-slate-600 text-[12px] font-semibold rounded hover:bg-slate-300 transition-all">Cancel</button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex">
                          {[
                            { year: calLeftYear, month: calLeftMonth, setYear: setCalLeftYear, setMonth: setCalLeftMonth, side: 'left' },
                            { year: calRightYear, month: calRightMonth, setYear: setCalRightYear, setMonth: setCalRightMonth, side: 'right' },
                          ].map(({ year, month, setYear, setMonth, side }) => {
                            const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
                            const YEARS = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 2 + i);
                            const firstDay = new Date(year, month, 1).getDay();
                            const daysInMonth = new Date(year, month + 1, 0).getDate();
                            const prevMonthDays = new Date(year, month, 0).getDate();
                            const cells: { date: string; current: boolean; day: number }[] = [];
                            for (let i = firstDay - 1; i >= 0; i--) {
                              const d = prevMonthDays - i;
                              const m = month === 0 ? 12 : month;
                              const y = month === 0 ? year - 1 : year;
                              cells.push({ date: `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`, current: false, day: d });
                            }
                            for (let d = 1; d <= daysInMonth; d++) {
                              cells.push({ date: `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`, current: true, day: d });
                            }
                            const remaining = 42 - cells.length;
                            for (let d = 1; d <= remaining; d++) {
                              const m = month === 11 ? 1 : month + 2;
                              const y = month === 11 ? year + 1 : year;
                              cells.push({ date: `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`, current: false, day: d });
                            }
                            const handleDayClick = (dateStr: string) => {
                              if (!advDateFrom || (advDateFrom && advDateTo && advDateFrom !== advDateTo)) {
                                setAdvDateFrom(dateStr); setAdvDateTo(dateStr);
                              } else if (dateStr < advDateFrom) {
                                setAdvDateFrom(dateStr);
                              } else {
                                setAdvDateTo(dateStr);
                              }
                            };
                            const isSelected = (dateStr: string) => dateStr === advDateFrom || dateStr === advDateTo;
                            const isInRange = (dateStr: string) => advDateFrom && advDateTo && dateStr > advDateFrom && dateStr < advDateTo;
                            return (
                              <div key={side} className="p-3 w-[220px]">
                                <div className="flex items-center justify-between mb-2">
                                  <button onClick={() => { const d = new Date(year, month - 1); setYear(d.getFullYear()); setMonth(d.getMonth()); }}
                                    className="p-1 hover:bg-blue-50 rounded text-slate-500 text-[14px]">‹</button>
                                  <div className="flex items-center gap-1">
                                    <select value={month} onChange={e => setMonth(Number(e.target.value))}
                                      className="text-[12px] border border-slate-200 rounded px-1 py-0.5 outline-none">
                                      {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
                                    </select>
                                    <select value={year} onChange={e => setYear(Number(e.target.value))}
                                      className="text-[12px] border border-slate-200 rounded px-1 py-0.5 outline-none">
                                      {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                                    </select>
                                  </div>
                                  <button onClick={() => { const d = new Date(year, month + 1); setYear(d.getFullYear()); setMonth(d.getMonth()); }}
                                    className="p-1 hover:bg-blue-50 rounded text-slate-500 text-[14px]">›</button>
                                </div>
                                <div className="grid grid-cols-7 mb-1">
                                  {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
                                    <div key={d} className="text-center text-[10px] font-semibold text-slate-500 py-1">{d}</div>
                                  ))}
                                </div>
                                <div className="grid grid-cols-7">
                                  {cells.map((cell, i) => {
                                    const sel = isSelected(cell.date);
                                    const inRange = isInRange(cell.date);
                                    return (
                                      <button key={i} onClick={() => handleDayClick(cell.date)}
                                        className={`text-center text-[12px] py-1 rounded transition-all
                                          ${!cell.current ? 'text-slate-300' : 'text-slate-800 hover:bg-blue-50'}
                                          ${sel ? 'bg-blue-600 !text-white rounded-full' : ''}
                                          ${inRange ? 'bg-blue-100' : ''}
                                        `}>
                                        {cell.day}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                          <div className="w-[180px] border-l border-slate-200 p-3 flex flex-col gap-1">
                            {['Today', 'Yesterday', 'Last 7 days', 'Custom range'].map(p => (
                              <button key={p}
                                onClick={() => p !== 'Custom range' ? applyDatePreset(p) : undefined}
                                className={`w-full text-left px-3 py-2 rounded text-[12px] transition-all font-normal ${
                                  datePreset === p ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-blue-50'
                                }`}>
                                {p}
                              </button>
                            ))}
                            <div className="mt-2">
                              <label className="text-[11px] text-slate-500 mb-1 block">From:</label>
                              <div className="px-2 py-1.5 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">
                                {advDateFrom ? safeDate(advDateFrom) : '—'}
                              </div>
                            </div>
                            <div className="mt-1">
                              <label className="text-[11px] text-slate-500 mb-1 block">To:</label>
                              <div className="px-2 py-1.5 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">
                                {advDateTo ? safeDate(advDateTo) : '—'}
                              </div>
                            </div>
                            <div className="flex gap-2 mt-3">
                              <button onClick={() => setShowDatePicker(false)}
                                className="flex-1 py-2 bg-blue-600 text-white text-[11px] font-semibold rounded hover:bg-blue-700 transition-all">Ok</button>
                              <button onClick={() => { setAdvDateFrom(''); setAdvDateTo(''); setDatePreset(''); setShowDatePicker(false); }}
                                className="flex-1 py-2 bg-slate-200 text-slate-600 text-[11px] font-semibold rounded hover:bg-slate-300 transition-all">Cancel</button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              <button onClick={() => fetchDefects()} className="h-7 w-7 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all flex items-center justify-center shadow-sm shadow-indigo-200 shrink-0">
                <Search size={12} />
              </button>
              <button onClick={resetSearch} className="h-7 w-7 bg-white border border-zinc-200 text-zinc-500 rounded-lg hover:bg-zinc-50 transition-all flex items-center justify-center shrink-0">
                <X size={12} />
              </button>
            </div>
          )}
        </div>

        {/* Table title row — removed per requirement */}
      </div>

      {/* Standardized Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap mt-1">
        <div className="flex items-center gap-3">
          <h2 className="text-[12px] font-normal text-slate-800 tracking-tight">
            Vehicle Defects {advRegion ? `(${advRegion})` : '(All Regions)'}
          </h2>
        </div>
        <div className="flex items-center gap-1.5">
          <button 
            onClick={handleResetColumns}
            className="px-4 py-1.5 bg-blue-600 text-white text-[11px] font-semibold rounded-md hover:bg-blue-700 shadow-sm transition-all whitespace-nowrap"
          >
            Reset columns
          </button>
          <button onClick={handleOpenColumnMgmt} className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all" title="Column Management">
            <ChevronDown size={14} />
          </button>
          <button onClick={() => fetchDefects()}
            className="p-1 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all" title="Refresh">
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          </button>
          <button onClick={handleExportExcel} className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all" title="Export to Excel">
            <Download size={14} />
          </button>
        </div>
      </div>

      {/* Table — view + edit only, no delete */}
      <DataTable
        variant="vehicle"
        columns={columns.filter(c => visibleColumns.includes(c.label))}
        data={data}
        isLoading={isLoading}
        onViewClick={(item) => navigate(`/defects/${item.id}`, { state: { defectData: item } })}
        onEditClick={(item) => navigate(`/defects/${item.id}/edit`)}
        emptyMessage="No defects found"
      />

      {toast && (
        <div className="fixed top-5 right-5 z-[1200] bg-indigo-600 text-white px-4 py-2.5 rounded-lg shadow-lg text-[12px] font-normal">
          {toast}
        </div>
      )}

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
                    className={`w-[18px] h-[18px] rounded border flex items-center justify-center transition-all ${
                      tempVisibleColumns.includes(col) ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300 bg-white group-hover:border-slate-400'
                    }`}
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

export default VehicleDefects;





