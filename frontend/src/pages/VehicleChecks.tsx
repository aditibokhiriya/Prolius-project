import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Users, CheckCircle2, AlertCircle, XCircle, ChevronDown, Check, Download, RefreshCw } from 'lucide-react';
import { utils, writeFile } from 'xlsx';
import DataTable from '../components/DataTable';
import DashboardStatsCards from '../components/common/DashboardStatsCards';
import ConfirmationModal from '../components/ConfirmationModal';
import AddVehicleCheckModal from '../components/AddVehicleCheckModal';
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

const VehicleChecks: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<any[]>([]);
  const [allData, setAllData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statsData, setStatsData] = useState<any>(null);
  const [selectedStat, setSelectedStat] = useState<string | null>(null);
  const [itemToDelete, setItemToDelete] = useState<any>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  // Map of normalised registrationNumber → vehicle _id, built from /vehicle-search
  const [vehicleIdMap, setVehicleIdMap] = useState<Record<string, string>>({});

  const AVAILABLE_COLUMNS = [
    'DATE', 'REGISTRATION', 'CHECK', 'TYPE', 'VEHICLE STATUS', 'CHECK RESULT', 'CREATED BY'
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
      'Check': d.check,
      'Type': d.type,
      'Vehicle Status': d.vehicleStatus,
      'Check Result': d.checkResult,
      'Created By': d.createdBy
    }));

    const ws = utils.json_to_sheet(dataToExport);
    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, 'Vehicle Checks');
    writeFile(wb, `Vehicle_Checks_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Search / filter state
  const [searchMode, setSearchMode] = useState<'quick' | 'advanced'>('quick');
  const [quickReg, setQuickReg] = useState('');
  const [quickCreatedBy, setQuickCreatedBy] = useState('');
  const [advRegion, setAdvRegion] = useState('');
  const [advCheckType, setAdvCheckType] = useState('');
  const [advCheckResult, setAdvCheckResult] = useState('');
  const [advDate, setAdvDate] = useState('');
  const [advDateFrom, setAdvDateFrom] = useState('');
  const [advDateTo, setAdvDateTo] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePreset, setDatePreset] = useState('');
  // Calendar navigation state for dual-calendar custom range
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

  const applyDatePreset = (preset: string) => {
    const now = new Date();
    const toISO = (d: Date) => d.toISOString().split('T')[0];
    const today = toISO(now);
    setDatePreset(preset);
    if (preset === 'Today') {
      setAdvDateFrom(today); setAdvDateTo(today);
      setShowDatePicker(false);
    } else if (preset === 'Yesterday') {
      const y = new Date(now); y.setDate(y.getDate()-1);
      const ys = toISO(y);
      setAdvDateFrom(ys); setAdvDateTo(ys);
      setShowDatePicker(false);
    } else if (preset === 'Last 7 days') {
      const w = new Date(now); w.setDate(w.getDate()-7);
      setAdvDateFrom(toISO(w)); setAdvDateTo(today);
      setShowDatePicker(false);
    }
    // Custom range stays open
  };

  const handleOpenDatePicker = () => {
    if (!showDatePicker) {
      const today = new Date().toISOString().split('T')[0];
      if (!advDateFrom) setAdvDateFrom(today);
      if (!advDateTo) setAdvDateTo(today);
    }
    setShowDatePicker(v => !v);
  };

  const fetchChecks = async () => {
    setIsLoading(true);
    try {
      const checksData = await api.get('/checks').catch(() => null);

      if (checksData) {
        const mappedData = checksData.map((item: any, idx: number) => {
          let checkResult = 'Roadworthy';
          const rawResult = (item.result || item.checkResult || '').toLowerCase();
          const rawStatus = (item.vehicleStatus || '').toLowerCase();
          if (rawResult.includes('safe') || rawStatus.includes('defect') || rawResult.includes('defect')) {
            checkResult = 'Safe to operate';
          } else if (rawResult.includes('fail') || rawStatus.includes('vor') || rawStatus.includes('unsafe')) {
            checkResult = 'Unsafe to operate';
          } else {
            checkResult = 'Roadworthy';
          }
          const createdBy = item.createdBy || item.reportedBy?.username || item.driver || 'System';
          return {
            id: item._id,
            displayId: item.checkId || item._id?.substring(0, 6) || `CHK-${idx + 1}`,
            dateTime: safeDate(item.createdAt || item.createdDate, true),
            registration: item.registration || item.vehicle?.registrationNumber || 'UNKNOWN',
            check: item.checkType || 'Vehicle take out',
            type: item.type || item.vehicle?.type || 'HGV',
            vehicleStatus: item.vehicleStatus || item.vehicle?.status || 'Roadworthy',
            checkResult,
            createdBy,
            vehicleId: item.vehicle?._id || '',
            _raw: item,
          };
        });
        setData(mappedData);
        setAllData(mappedData);
        const total = mappedData.length;
        const roadworthy = mappedData.filter((d: any) => d.vehicleStatus?.toLowerCase().includes('roadworthy')).length;
        const vor = mappedData.filter((d: any) => d.vehicleStatus?.toLowerCase().includes('vor')).length;
        const defects = mappedData.filter((d: any) => d.vehicleStatus?.toLowerCase().includes('defect')).length;
        setStatsData({ total, roadworthy, vor, defects });
      }
    } catch (error) {
      console.error('Failed to fetch checks', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchChecks();
    // Fetch all vehicles to build registration -> _id map for redirection fallback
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

  // Real-time quick search
  useEffect(() => {
    if (searchMode === 'quick') {
      let filtered = allData;
      if (quickReg) filtered = filtered.filter(d => d.registration.toLowerCase().includes(quickReg.toLowerCase()));
      if (quickCreatedBy) filtered = filtered.filter(d => d.createdBy.toLowerCase().includes(quickCreatedBy.toLowerCase()));
      setData(filtered);
    }
  }, [quickReg, quickCreatedBy, searchMode, allData]);

  // Auto-apply advanced filters
  useEffect(() => {
    if (searchMode === 'advanced') {
      let filtered = allData;
      if (advRegion && advRegion !== 'All regions') {
        filtered = filtered.filter(d => (d._raw?.region || '').toLowerCase().includes(advRegion.toLowerCase()));
      }
      if (advCheckType) {
        filtered = filtered.filter(d => d.check.toLowerCase() === advCheckType.toLowerCase());
      }
      if (advCheckResult) {
        filtered = filtered.filter(d => d.checkResult.toLowerCase() === advCheckResult.toLowerCase());
      }
      if (advDateFrom) {
        const from = new Date(advDateFrom);
        const to = advDateTo ? new Date(new Date(advDateTo).setHours(23,59,59,999)) : new Date();
        filtered = filtered.filter(d => { const dt = new Date(d._raw?.createdAt || ''); return !isNaN(dt.getTime()) && dt >= from && dt <= to; });
      }
      setData(filtered);
    }
  }, [advRegion, advCheckType, advCheckResult, advDateFrom, advDateTo, searchMode, allData]);

  const resetSearch = () => {
    setQuickReg(''); setQuickCreatedBy('');
    setAdvRegion(''); setAdvCheckType(''); setAdvCheckResult('');
    setAdvDateFrom(''); setAdvDateTo(''); setDatePreset('');
    setData(allData);
  };

  // Update stats dynamically whenever 'data' changes
  useEffect(() => {
    const total = data.length;
    const roadworthy = data.filter((d: any) => d.vehicleStatus?.toLowerCase().includes('roadworthy')).length;
    const vor = data.filter((d: any) => d.vehicleStatus?.toLowerCase().includes('vor')).length;
    const defects = data.filter((d: any) => d.vehicleStatus?.toLowerCase().includes('defect')).length;
    setStatsData({ total, roadworthy, vor, defects });
  }, [data]);

  const handleStatClick = (statTitle: string | null) => {
    setSelectedStat(statTitle);
    if (!statTitle || statTitle === 'TOTAL CHECKS') { 
      // When resetting from cards, show all data that matches current filters
      // (Simplified: for now just reset to allData or trigger a re-filter)
      setData(allData); 
      return; 
    }
    let filtered = allData;
    if (statTitle === 'ROADWORTHY') filtered = allData.filter(d => d.vehicleStatus?.toLowerCase().includes('roadworthy'));
    else if (statTitle === 'VOR') filtered = allData.filter(d => d.vehicleStatus?.toLowerCase().includes('vor'));
    else if (statTitle === 'DEFECTS') filtered = allData.filter(d => d.vehicleStatus?.toLowerCase().includes('defect'));
    setData(filtered);
  };

  const handleDelete = (item: any) => setItemToDelete(item);
  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await api.delete(`/checks/${itemToDelete._raw?._id || itemToDelete.id}`);
      await fetchChecks();
    } catch (err) { console.error('Delete failed:', err); }
    finally { setItemToDelete(null); }
  };

  const columns = [
    { key: 'dateTime',      label: 'DATE',           sortable: true },
    {
      key: 'registration',  label: 'REGISTRATION',   sortable: true,
      render: (row: any) => (
        <button
          className="text-[12px] font-normal text-indigo-600 hover:underline cursor-pointer whitespace-nowrap text-left"
          onClick={(e) => {
            e.stopPropagation();
            const normReg = (row.registration || '').toUpperCase().replace(/\s+/g, '');
            const vehicleId = row.vehicleId || vehicleIdMap[normReg];
            if (vehicleId) {
              navigate(`/vehicle-search/${vehicleId}`);
            } else {
              api.get(`/vehicle-search/by-registration/${encodeURIComponent(row.registration)}`)
                .then((v: any) => { if (v?._id) navigate(`/vehicle-search/${v._id}`); })
                .catch(() => {});
            }
          }}
        >
          {row.registration}
        </button>
      ),
    },
    { key: 'check',         label: 'CHECK',          sortable: true },
    { key: 'type',          label: 'TYPE',           sortable: true },
    { key: 'vehicleStatus', label: 'VEHICLE STATUS', sortable: true,
      render: (row: any) => {
        const s = (row.vehicleStatus || '').toLowerCase();
        const cls = s.includes('vor') ? 'text-rose-600' : s.includes('defect') ? 'text-amber-600' : 'text-emerald-600';
        return <span className={`text-[12px] font-normal whitespace-nowrap ${cls}`}>{row.vehicleStatus}</span>;
      }
    },
    { key: 'checkResult',   label: 'CHECK RESULT',   sortable: true,
      render: (row: any) => {
        const r = (row.checkResult || '').toLowerCase();
        const cls = r === 'roadworthy' ? 'text-emerald-600' : r === 'safe to operate' ? 'text-amber-500' : r === 'unsafe to operate' ? 'text-rose-600' : 'text-slate-600';
        return <span className={`text-[12px] font-normal whitespace-nowrap ${cls}`}>{row.checkResult}</span>;
      }
    },
    { key: 'createdBy',     label: 'CREATED BY',     sortable: true },
  ];

  const REGIONS = ['All regions', 'Hebburn', 'Newport', 'Selby', 'West Thurrock', 'Widnes'];
  const CHECK_TYPES = ['', 'Vehicle take out', 'Vehicle return', 'Weekly inspection', 'Pre-use check'];
  const CHECK_RESULTS = ['', 'Roadworthy', 'Safe to operate', 'Unsafe to operate'];
  const selectCls = "px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all appearance-none cursor-pointer";
  const inputCls  = "w-full px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all placeholder:text-zinc-300";

  return (
    <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">
      <DashboardStatsCards
        customStats={[
          { title: 'TOTAL CHECKS', value: statsData?.total ?? 0, icon: <Users size={20} />, gradient: 'indigo' },
          { title: 'ROADWORTHY', value: statsData?.roadworthy ?? 0, icon: <CheckCircle2 size={20} />, gradient: 'emerald' },
          { title: 'DEFECTS', value: statsData?.defects ?? 0, icon: <AlertCircle size={20} />, gradient: 'amber' },
          { title: 'VOR', value: statsData?.vor ?? 0, icon: <XCircle size={20} />, gradient: 'rose' },
        ]}
        onStatClick={handleStatClick}
        selectedStat={selectedStat}
      />

      {/* Search Panel */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50">
          {(['quick', 'advanced'] as const).map(mode => (
            <button key={mode} onClick={() => { setSearchMode(mode); setQuickReg(''); setQuickCreatedBy(''); setAdvRegion(''); setAdvCheckType(''); setAdvCheckResult(''); setAdvDateFrom(''); setAdvDateTo(''); setDatePreset(''); setData(allData); }}
              className={`px-4 py-2 text-[10px] font-semibold uppercase tracking-widest transition-all border-b-2 outline-none focus:outline-none ${
                searchMode === mode
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'text-indigo-600 border-transparent hover:bg-indigo-50'
              }`}>
              {mode === 'quick' ? 'Quick Search' : 'Advanced Search'}
            </button>
          ))}
        </div>

        <div className="p-2.5 flex flex-col gap-2">
          {searchMode === 'quick' ? (
            <div className="flex items-center gap-2 w-full">
              <input value={quickReg} onChange={e => setQuickReg(e.target.value)}
                placeholder="Vehicle registration"
                className="flex-1 px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all placeholder:text-zinc-300" />
              <span className="text-[11px] text-zinc-400 font-normal shrink-0">or</span>
              <input value={quickCreatedBy} onChange={e => setQuickCreatedBy(e.target.value)}
                placeholder="Created by"
                className="flex-1 px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all placeholder:text-zinc-300" />
              <button onClick={() => fetchChecks()}
                className="h-7 w-7 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all flex items-center justify-center shadow-sm shadow-indigo-200 shrink-0">
                <Search size={12} />
              </button>
              <button onClick={resetSearch}
                className="h-7 w-7 bg-white border border-zinc-200 text-zinc-500 rounded-lg hover:bg-zinc-50 transition-all flex items-center justify-center shrink-0">
                <X size={12} />
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <select value={advRegion} onChange={e => setAdvRegion(e.target.value)} className={`${selectCls} flex-1 min-w-[120px]`}>
                {REGIONS.map(r => <option key={r} value={r === 'All regions' ? '' : r}>{r}</option>)}
              </select>
              <select value={advCheckType} onChange={e => setAdvCheckType(e.target.value)} className={`${selectCls} flex-1 min-w-[140px]`}>
                <option value="">Select check type</option>
                {CHECK_TYPES.filter(Boolean).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <select value={advCheckResult} onChange={e => setAdvCheckResult(e.target.value)} className={`${selectCls} flex-1 min-w-[140px]`}>
                <option value="">Select check result</option>
                {CHECK_RESULTS.filter(Boolean).map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              {/* Date picker — dual calendar with presets */}
              <div className="relative flex-1 min-w-[120px]" ref={dateRef}>
                <button onClick={handleOpenDatePicker}
                  className={`${selectCls} w-full flex items-center justify-between py-1.5`}>
                  <span className="text-[11px] text-slate-700">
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
                        /* Simple preset list */
                        <div className="p-3 flex flex-col gap-1">
                          {['Today', 'Yesterday', 'Last 7 days', 'Custom range'].map(p => (
                            <button key={p}
                              onClick={() => {
                                if (p === 'Custom range') {
                                  setDatePreset('Custom range');
                                  // init calendars to current month
                                  const now = new Date();
                                  setCalLeftYear(now.getFullYear()); setCalLeftMonth(now.getMonth());
                                  setCalRightYear(now.getFullYear()); setCalRightMonth(now.getMonth());
                                } else {
                                  applyDatePreset(p);
                                }
                              }}
                              className={`w-full text-left px-4 py-2.5 rounded-lg text-[13px] transition-all font-normal ${
                                datePreset === p ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-blue-50'
                              }`}>
                              {p}
                            </button>
                          ))}
                          {/* From/To display */}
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
                        /* Dual calendar for Custom range */
                        <div className="flex">
                          {/* Left calendar + Right calendar */}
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
                                {/* Month/Year nav */}
                                <div className="flex items-center justify-between mb-2">
                                  <button onClick={() => { const d = new Date(year, month - 1); setYear(d.getFullYear()); setMonth(d.getMonth()); }}
                                    className="p-1 hover:bg-slate-100 rounded text-slate-500 text-[14px]">‹</button>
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
                                    className="p-1 hover:bg-slate-100 rounded text-slate-500 text-[14px]">›</button>
                                </div>
                                {/* Day headers */}
                                <div className="grid grid-cols-7 mb-1">
                                  {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
                                    <div key={d} className="text-center text-[10px] font-semibold text-slate-500 py-1">{d}</div>
                                  ))}
                                </div>
                                {/* Day cells */}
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
                          {/* Right panel: presets + From/To + Ok/Cancel */}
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
              <button onClick={() => fetchChecks()} className="h-7 w-7 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all flex items-center justify-center shadow-sm shadow-indigo-200 shrink-0">
                <Search size={12} />
              </button>
              <button onClick={resetSearch} className="h-7 w-7 bg-white border border-zinc-200 text-zinc-500 rounded-lg hover:bg-zinc-50 transition-all flex items-center justify-center shrink-0">
                <X size={12} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Standardized Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap mt-1">
        <div className="flex items-center gap-3">
          <h2 className="text-[12px] font-normal text-slate-800 tracking-tight">
            Vehicle Checks {advRegion ? `(${advRegion})` : '(All Regions)'}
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
          <button onClick={fetchChecks}
            className="p-1 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all" title="Refresh">
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          </button>
          <button onClick={handleExportExcel} className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all" title="Export to Excel">
            <Download size={14} />
          </button>
        </div>
      </div>

      {/* Table */}
      <DataTable
        variant="vehicle"
        columns={columns.filter(c => visibleColumns.includes(c.label))}
        data={data}
        isLoading={isLoading}
        onViewClick={(item) => {
          navigate(`/checks/${item.id}`, { state: { checkData: item } });
        }}
        onDeleteClick={handleDelete}
        emptyMessage="No data found"
      />

      <ConfirmationModal
        isOpen={!!itemToDelete}
        onClose={() => setItemToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Record?"
        message="Are you sure you want to permanently delete this record?"
        confirmText="Delete"
      />

      <AddVehicleCheckModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={fetchChecks}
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

export default VehicleChecks;
