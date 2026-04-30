import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, RefreshCw, Eye, Calendar, ChevronDown, Check, Download } from 'lucide-react';
import { utils, writeFile } from 'xlsx';
import { api } from '../utils/api';

const REGIONS = ['All regions', 'Hebburn', 'Newport', 'Selby', 'West Thurrock', 'Widnes'];
const ALLOCATED_TO = ['', 'Company', 'Insurance company', 'Insurance broker', 'Commercial Motors - Man (Christine Kent)', 'Commercial Motors - Man (Robert Jones)', 'Commercial Motors - Man (Robin Clayton)', 'Fleet Manager', 'Safety Officer', 'Workshop'];
const STATUSES = ['All', 'Reported', 'Under investigation', 'Allocated', 'Closed'];
const PAGE_SIZES = [10, 20, 50, 100];

const statusColor = (s: string) => {
  const v = (s || '').toLowerCase();
  if (v === 'reported')            return 'bg-rose-50 text-rose-700 border-rose-200';
  if (v === 'under investigation') return 'bg-amber-50 text-amber-700 border-amber-200';
  if (v === 'allocated')           return 'bg-indigo-50 text-indigo-700 border-indigo-200';
  if (v === 'closed')              return 'bg-slate-100 text-slate-500 border-slate-200';
  return 'bg-slate-50 text-slate-600 border-slate-200';
};

const Incidents: React.FC = () => {
  const navigate = useNavigate();
  const [searchMode, setSearchMode] = useState<'quick' | 'advanced'>('quick');
  const [incidents, setIncidents] = useState<any[]>([]);
  const [allIncidents, setAllIncidents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showArchived, setShowArchived] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [activeCard, setActiveCard] = useState<string | null>(null);
  const [showColumnMgmt, setShowColumnMgmt] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState<string[]>([
    'DATE', 'REGISTRATION', 'INCIDENT ID', 'INCIDENT DATE', 'INCIDENT TYPE', 'ALLOCATED TO', 'INCIDENT STATUS', 'CREATED BY', 'DETAILS'
  ]);
  const [tempVisibleColumns, setTempVisibleColumns] = useState<string[]>([]);

  const AVAILABLE_COLUMNS = [
    'DATE', 'REGISTRATION', 'INCIDENT ID', 'INCIDENT DATE', 'INCIDENT TYPE', 'ALLOCATED TO', 'INCIDENT STATUS', 'CREATED BY', 'CLASSIFICATION', 'INSURANCE INFORMED', 'DETAILS'
  ];

  const handleOpenColumnMgmt = () => {
    setTempVisibleColumns([...visibleColumns]);
    setShowColumnMgmt(true);
  };

  const toggleTempColumn = (col: string) => {
    setTempVisibleColumns(prev => prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]);
  };

  const handleApplyColumns = () => {
    setVisibleColumns([...tempVisibleColumns]);
    setShowColumnMgmt(false);
  };

  const handleResetColumns = () => {
    setShowResetConfirm(true);
  };

  const confirmReset = () => {
    setVisibleColumns([
      'DATE', 'REGISTRATION', 'INCIDENT ID', 'INCIDENT DATE', 'INCIDENT TYPE', 'ALLOCATED TO', 'INCIDENT STATUS', 'CREATED BY', 'DETAILS'
    ]);
    setShowResetConfirm(false);
  };

  const handleExportExcel = () => {
    const dataToExport = incidents.map(inc => ({
      'Date': (() => { try { const d = new Date(inc.createdAt || inc.date); return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB'); } catch { return ''; } })(),
      'Registration': inc.registration || inc.targetId?.registrationNumber || '',
      'Incident ID': inc.incidentNumber || inc._id?.toString().slice(-6).toUpperCase(),
      'Incident Date': (() => { try { const d = new Date(inc.date || inc.createdAt); return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB'); } catch { return ''; } })(),
      'Incident Type': inc.incidentType,
      'Allocated To': inc.allocatedTo || '',
      'Incident Status': inc.status,
      'Created By': inc.reportedBy?.username || 'System',
      'Classification': inc.classification || '-',
      'Insurance Informed': inc.insuranceInformed ? 'Yes' : 'No'
    }));

    const ws = utils.json_to_sheet(dataToExport);
    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, 'Incidents');
    writeFile(wb, `Incidents_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Quick search
  const [qReg, setQReg] = useState('');
  const [qId, setQId] = useState('');
  const [qCreatedBy, setQCreatedBy] = useState('');

  // Advanced search
  const [advRegion, setAdvRegion] = useState('All regions');
  const [advAllocated, setAdvAllocated] = useState('');
  const [advStatus, setAdvStatus] = useState('All');
  const [advDateLabel, setAdvDateLabel] = useState('');
  const [advDateFrom, setAdvDateFrom] = useState('');
  const [advDateTo, setAdvDateTo] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [calLeftYear, setCalLeftYear] = useState(new Date().getFullYear());
  const [calLeftMonth, setCalLeftMonth] = useState(new Date().getMonth());
  const [calRightYear, setCalRightYear] = useState(new Date().getFullYear());
  const [calRightMonth, setCalRightMonth] = useState(new Date().getMonth());
  const dateRef = useRef<HTMLDivElement>(null);

  const fetchIncidents = async () => {
    setIsLoading(true);
    try {
      const data = await api.get('/incidents');
      setIncidents(data || []);
      setAllIncidents(data || []);
    } catch (err) { console.error(err); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { fetchIncidents(); }, []);

  // Close date picker on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dateRef.current && !dateRef.current.contains(e.target as Node)) setShowDatePicker(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const applyDatePreset = (preset: string) => {
    const today = new Date();
    const toISO = (d: Date) => d.toISOString().split('T')[0];
    if (preset === 'Today') {
      setAdvDateFrom(toISO(today)); setAdvDateTo(toISO(today)); setAdvDateLabel('Today');
      setShowDatePicker(false);
    } else if (preset === 'Yesterday') {
      const y = new Date(today); y.setDate(y.getDate() - 1);
      setAdvDateFrom(toISO(y)); setAdvDateTo(toISO(y)); setAdvDateLabel('Yesterday');
      setShowDatePicker(false);
    } else if (preset === 'Last 7 days') {
      const w = new Date(today); w.setDate(w.getDate() - 7);
      setAdvDateFrom(toISO(w)); setAdvDateTo(toISO(today)); setAdvDateLabel('Last 7 days');
      setShowDatePicker(false);
    }
    // Custom range stays open
  };

  const handleOpenDatePicker = () => {
    if (!showDatePicker) {
      const today = new Date().toISOString().split('T')[0];
      if (!advDateFrom) setAdvDateFrom(today);
      if (!advDateTo) setAdvDateTo(today);
      const now = new Date();
      setCalLeftYear(now.getFullYear()); setCalLeftMonth(now.getMonth());
      setCalRightYear(now.getFullYear()); setCalRightMonth(now.getMonth());
    }
    setShowDatePicker(v => !v);
  };

  const handleSearch = () => {
    let filtered = allIncidents;
    if (searchMode === 'quick') {
      if (qReg) filtered = filtered.filter(i => (i.registration || i.targetId?.registrationNumber || '').toLowerCase().includes(qReg.toLowerCase()));
      if (qId) filtered = filtered.filter(i => (i.incidentNumber || i._id || '').toLowerCase().includes(qId.toLowerCase()));
      if (qCreatedBy) filtered = filtered.filter(i => (i.reportedBy?.username || '').toLowerCase().includes(qCreatedBy.toLowerCase()));
    } else {
      if (advRegion && advRegion !== 'All regions') {
        filtered = filtered.filter(i => {
          const reg = i.registration || i.targetId?.registrationNumber || '';
          return (i.region || '').toLowerCase().includes(advRegion.toLowerCase()) || reg.toLowerCase().includes(advRegion.toLowerCase());
        });
      }
      if (advAllocated) filtered = filtered.filter(i => (i.allocatedTo || '').toLowerCase().includes(advAllocated.toLowerCase()));
      if (advStatus && advStatus !== 'All') filtered = filtered.filter(i => (i.status || '').toLowerCase() === advStatus.toLowerCase());
      if (advDateFrom) {
        const from = new Date(advDateFrom); // YYYY-MM-DD format — parses correctly
        const to = advDateTo ? new Date(new Date(advDateTo).setHours(23, 59, 59, 999)) : new Date();
        filtered = filtered.filter(i => { const d = new Date(i.date || i.createdAt); return !isNaN(d.getTime()) && d >= from && d <= to; });
      }
    }
    setIncidents(filtered);
    setCurrentPage(1);
  };

  const handleReset = () => {
    setQReg(''); setQId(''); setQCreatedBy('');
    setAdvRegion('All regions'); setAdvAllocated(''); setAdvStatus('All');
    setAdvDateLabel(''); setAdvDateFrom(''); setAdvDateTo('');
    setIncidents(allIncidents); setCurrentPage(1);
  };

  // Auto-filter when advanced dropdowns change
  useEffect(() => {
    if (searchMode !== 'advanced') return;
    let filtered = allIncidents;
    if (advRegion && advRegion !== 'All regions') {
      filtered = filtered.filter(i => (i.location || '').toLowerCase().includes(advRegion.toLowerCase()) || (i.registration || '').toLowerCase().includes(advRegion.toLowerCase()));
    }
    if (advAllocated) filtered = filtered.filter(i => (i.allocatedTo || '') === advAllocated);
    if (advStatus && advStatus !== 'All') filtered = filtered.filter(i => (i.status || '') === advStatus);
    if (advDateFrom) {
      const from = new Date(advDateFrom);
      const to = advDateTo ? new Date(new Date(advDateTo).setHours(23, 59, 59, 999)) : new Date();
      filtered = filtered.filter(i => { const d = new Date(i.date || i.createdAt); return !isNaN(d.getTime()) && d >= from && d <= to; });
    }
    setIncidents(filtered);
    setCurrentPage(1);
  }, [advRegion, advAllocated, advStatus, advDateFrom, advDateTo, searchMode, allIncidents]);

  // Auto-filter quick search in real-time
  useEffect(() => {
    if (searchMode !== 'quick') return;
    let filtered = allIncidents;
    if (qReg) filtered = filtered.filter(i => (i.registration || i.targetId?.registrationNumber || '').toLowerCase().includes(qReg.toLowerCase()));
    if (qId) filtered = filtered.filter(i => (i.incidentNumber || i._id || '').toLowerCase().includes(qId.toLowerCase()));
    if (qCreatedBy) filtered = filtered.filter(i => (i.reportedBy?.username || '').toLowerCase().includes(qCreatedBy.toLowerCase()));
    setIncidents(filtered);
    setCurrentPage(1);
  }, [qReg, qId, qCreatedBy, searchMode, allIncidents]);

  const totalPages = Math.ceil(incidents.length / pageSize);
  const paged = incidents.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Card click — filter table dynamically
  const handleCardClick = (cardKey: string) => {
    if (activeCard === cardKey) {
      setActiveCard(null);
      setIncidents(allIncidents);
    } else {
      setActiveCard(cardKey);
      if (cardKey === 'total') setIncidents(allIncidents);
      else setIncidents(allIncidents.filter(i => (i.status || '').toLowerCase() === cardKey.toLowerCase()));
    }
    setCurrentPage(1);
  };

  const selCls = "flex-1 px-2.5 py-1.5 border border-slate-200 rounded-lg text-[11px] text-slate-700 outline-none focus:border-indigo-500 bg-white appearance-none cursor-pointer";
  const inpCls = "flex-1 px-2.5 py-1.5 border border-slate-200 rounded-lg text-[11px] text-slate-700 outline-none focus:border-indigo-500 bg-white placeholder:text-slate-400";

  return (
    <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">

      {/* Stat cards — clickable, filters table */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { key: 'total',               label: 'Total Incidents',     value: allIncidents.length,                                                                          color: 'from-indigo-500 to-indigo-600' },
          { key: 'reported',            label: 'Reported',            value: allIncidents.filter(i => (i.status||'').toLowerCase() === 'reported').length,                 color: 'from-rose-500 to-rose-600' },
          { key: 'under investigation', label: 'Under Investigation', value: allIncidents.filter(i => (i.status||'').toLowerCase() === 'under investigation').length,      color: 'from-amber-500 to-orange-500' },
          { key: 'closed',              label: 'Closed',              value: allIncidents.filter(i => (i.status||'').toLowerCase() === 'closed').length,                   color: 'from-slate-500 to-slate-600' },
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
            <button key={mode} onClick={() => {
              setSearchMode(mode);
              // Reset all filters when switching tabs so same data shows
              setQReg(''); setQId(''); setQCreatedBy('');
              setAdvRegion('All regions'); setAdvAllocated(''); setAdvStatus('All');
              setAdvDateLabel(''); setAdvDateFrom(''); setAdvDateTo('');
              setIncidents(allIncidents); setCurrentPage(1);
            }}
              className={`px-4 py-2 text-[10px] font-semibold uppercase tracking-widest transition-all border-b-2 outline-none focus:outline-none ${
                searchMode === mode ? 'bg-indigo-600 text-white border-indigo-600' : 'text-indigo-600 border-transparent hover:bg-indigo-50'
              }`}>
              {mode === 'quick' ? 'Quick Search' : 'Advanced Search'}
            </button>
          ))}
        </div>

        <div className="p-2.5">
          {searchMode === 'quick' ? (
            <div className="flex flex-wrap items-center gap-2">
              <input value={qReg} onChange={e => setQReg(e.target.value)} placeholder="Vehicle registration" className={inpCls} />
              <span className="text-[11px] text-slate-400 shrink-0">or</span>
              <input value={qId} onChange={e => setQId(e.target.value)} placeholder="Enter incident ID" className={inpCls} />
              <span className="text-[11px] text-slate-400 shrink-0">or</span>
              <input value={qCreatedBy} onChange={e => setQCreatedBy(e.target.value)} placeholder="Created by" className={inpCls} />
              <button onClick={handleSearch} className="h-7 w-7 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all flex items-center justify-center shadow-sm shadow-indigo-200 shrink-0">
                <Search size={12} />
              </button>
              <button onClick={handleReset} className="h-7 w-7 bg-white border border-slate-200 text-slate-500 rounded-lg hover:bg-slate-50 transition-all flex items-center justify-center shrink-0">
                <X size={12} />
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <select value={advRegion} onChange={e => setAdvRegion(e.target.value)} className={selCls}>
                {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              <select value={advAllocated} onChange={e => setAdvAllocated(e.target.value)} className={selCls}>
                <option value="">Allocated to</option>
                {ALLOCATED_TO.filter(Boolean).map(a => <option key={a} value={a}>{a}</option>)}
              </select>
              <select value={advStatus} onChange={e => setAdvStatus(e.target.value)} className={selCls}>
                {STATUSES.map(s => <option key={s} value={s}>{s === 'All' ? 'Incident status' : s}</option>)}
              </select>
              {/* Date picker — dual calendar with presets */}
              <div className="relative flex-1" ref={dateRef}>
                <button onClick={handleOpenDatePicker}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 border border-slate-200 rounded-lg text-[11px] text-slate-500 bg-white hover:border-blue-400 transition-all">
                  <span>
                    {advDateFrom
                      ? advDateFrom === advDateTo
                        ? new Date(advDateFrom).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                        : `${new Date(advDateFrom).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} – ${new Date(advDateTo).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`
                      : 'Date'}
                  </span>
                  <Calendar size={14} className="text-slate-400" />
                </button>
                {showDatePicker && (
                  <div className="fixed inset-0 z-[400]" onClick={() => setShowDatePicker(false)}>
                    <div
                      className="absolute bg-white border border-slate-200 rounded-xl shadow-2xl"
                      style={{
                        top: dateRef.current ? dateRef.current.getBoundingClientRect().bottom + 6 : 200,
                        left: dateRef.current ? Math.min(dateRef.current.getBoundingClientRect().left, window.innerWidth - 700) : 100,
                        width: advDateLabel === 'Custom range' ? 680 : 260,
                      }}
                      onClick={e => e.stopPropagation()}
                    >
                      {advDateLabel !== 'Custom range' ? (
                        <div className="p-3 flex flex-col gap-1">
                          {['Today', 'Yesterday', 'Last 7 days', 'Custom range'].map(p => (
                            <button key={p}
                              onClick={() => {
                                if (p === 'Custom range') {
                                  setAdvDateLabel('Custom range');
                                  const now = new Date();
                                  setCalLeftYear(now.getFullYear()); setCalLeftMonth(now.getMonth());
                                  setCalRightYear(now.getFullYear()); setCalRightMonth(now.getMonth());
                                } else { applyDatePreset(p); }
                              }}
                              className={`w-full text-left px-4 py-2.5 rounded-lg text-[13px] transition-all font-normal ${
                                advDateLabel === p ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-blue-50'
                              }`}>
                              {p}
                            </button>
                          ))}
                          <div className="mt-2 grid grid-cols-2 gap-2 px-1">
                            <div>
                              <label className="text-[11px] text-slate-500 mb-1 block">From:</label>
                              <div className="px-3 py-2 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">
                                {advDateFrom ? new Date(advDateFrom).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                              </div>
                            </div>
                            <div>
                              <label className="text-[11px] text-slate-500 mb-1 block">To:</label>
                              <div className="px-3 py-2 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">
                                {advDateTo ? new Date(advDateTo).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2 mt-2">
                            <button onClick={() => { handleSearch(); setShowDatePicker(false); }}
                              className="flex-1 py-2 bg-blue-600 text-white text-[12px] font-semibold rounded hover:bg-blue-700 transition-all">Ok</button>
                            <button onClick={() => { setAdvDateFrom(''); setAdvDateTo(''); setAdvDateLabel(''); setShowDatePicker(false); }}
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
                                  advDateLabel === p ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-blue-50'
                                }`}>
                                {p}
                              </button>
                            ))}
                            <div className="mt-2">
                              <label className="text-[11px] text-slate-500 mb-1 block">From:</label>
                              <div className="px-2 py-1.5 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">
                                {advDateFrom ? new Date(advDateFrom).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                              </div>
                            </div>
                            <div className="mt-1">
                              <label className="text-[11px] text-slate-500 mb-1 block">To:</label>
                              <div className="px-2 py-1.5 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">
                                {advDateTo ? new Date(advDateTo).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                              </div>
                            </div>
                            <div className="flex gap-2 mt-3">
                              <button onClick={() => { handleSearch(); setShowDatePicker(false); }}
                                className="flex-1 py-2 bg-blue-600 text-white text-[11px] font-semibold rounded hover:bg-blue-700 transition-all">Ok</button>
                              <button onClick={() => { setAdvDateFrom(''); setAdvDateTo(''); setAdvDateLabel(''); setShowDatePicker(false); }}
                                className="flex-1 py-2 bg-slate-200 text-slate-600 text-[11px] font-semibold rounded hover:bg-slate-300 transition-all">Cancel</button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              <button onClick={handleSearch} className="h-7 w-7 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all flex items-center justify-center shadow-sm shadow-indigo-200 shrink-0">
                <Search size={12} />
              </button>
              <button onClick={handleReset} className="h-7 w-7 bg-white border border-slate-200 text-slate-500 rounded-lg hover:bg-slate-50 transition-all flex items-center justify-center shrink-0">
                <X size={12} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <h2 className="text-[12px] font-normal text-slate-800">
            Incidents List {advRegion && advRegion !== 'All regions' ? `(${advRegion})` : '(All Regions)'}
          </h2>
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input type="checkbox" checked={showArchived} onChange={e => setShowArchived(e.target.checked)} className="w-3.5 h-3.5 accent-indigo-600" />
            <span className="text-[12px] text-zinc-500">Show archived vehicles</span>
          </label>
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
          <button onClick={fetchIncidents} className="p-1 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all" title="Refresh">
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          </button>
          <button onClick={handleExportExcel} className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all" title="Export to Excel">
            <Download size={14} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="standard-table-container">
        <div className="overflow-x-auto">
          <table className="standard-table">
            <thead>
              <tr>
                {AVAILABLE_COLUMNS.filter(h => visibleColumns.includes(h)).map(h => (
                  <th key={h} className="standard-table-header whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={9} className="px-6 py-16 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-indigo-300 border-t-indigo-600 rounded-full animate-spin" />
                    <span className="text-[12px] text-zinc-400 uppercase tracking-widest">Loading incidents...</span>
                  </div>
                </td></tr>
              ) : paged.length === 0 ? (
                <tr><td colSpan={visibleColumns.length} className="px-6 py-16 text-center">
                  <p className="text-[12px] text-zinc-400 uppercase tracking-widest">No information available</p>
                </td></tr>
              ) : paged.map((inc: any, idx: number) => (
                <tr key={inc._id} className={idx % 2 === 0 ? 'standard-table-row hover:bg-slate-50' : 'standard-table-row-alt hover:bg-slate-50'}>
                  {visibleColumns.includes('DATE') && (
                    <td className="standard-table-cell whitespace-nowrap">
                      {(() => { try { const d = new Date(inc.createdAt || inc.date); return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); } catch { return ''; } })()}
                    </td>
                  )}
                  {visibleColumns.includes('REGISTRATION') && (
                    <td className="standard-table-cell whitespace-nowrap text-indigo-600 font-normal">
                      {inc.registration || inc.targetId?.registrationNumber || ''}
                    </td>
                  )}
                  {visibleColumns.includes('INCIDENT ID') && (
                    <td className="standard-table-cell whitespace-nowrap">
                      {inc.incidentNumber || inc._id?.toString().slice(-6).toUpperCase()}
                    </td>
                  )}
                  {visibleColumns.includes('INCIDENT DATE') && (
                    <td className="standard-table-cell whitespace-nowrap">
                      {(() => { try { const d = new Date(inc.date || inc.createdAt); return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); } catch { return ''; } })()}
                    </td>
                  )}
                  {visibleColumns.includes('INCIDENT TYPE') && (
                    <td className="standard-table-cell whitespace-nowrap">{inc.incidentType}</td>
                  )}
                  {visibleColumns.includes('ALLOCATED TO') && (
                    <td className="standard-table-cell whitespace-nowrap">{inc.allocatedTo || ''}</td>
                  )}
                  {visibleColumns.includes('INCIDENT STATUS') && (
                    <td className="standard-table-cell whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded border text-[10px] font-normal uppercase tracking-wider ${statusColor(inc.status)}`}>
                        {inc.status}
                      </span>
                    </td>
                  )}
                  {visibleColumns.includes('CREATED BY') && (
                    <td className="standard-table-cell whitespace-nowrap">
                      {inc.reportedBy?.username || 'System'}
                    </td>
                  )}
                  {visibleColumns.includes('CLASSIFICATION') && (
                    <td className="standard-table-cell whitespace-nowrap">{inc.classification || '-'}</td>
                  )}
                  {visibleColumns.includes('INSURANCE INFORMED') && (
                    <td className="standard-table-cell whitespace-nowrap">{inc.insuranceInformed ? 'Yes' : 'No'}</td>
                  )}
                  {visibleColumns.includes('DETAILS') && (
                    <td className="standard-table-cell text-center">
                      <button onClick={() => navigate(`/incidents/${inc._id}`)} className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all" title="View">
                        <Eye size={14} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {incidents.length > 0 && (
          <div className="px-6 py-4 bg-white flex items-center justify-between gap-4 border-t border-slate-200 rounded-b-xl flex-wrap">
            <div className="flex items-center gap-2">
              <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                className="px-2 py-1 border border-slate-200 rounded text-[12px] outline-none focus:border-indigo-500 bg-white">
                {PAGE_SIZES.map(s => <option key={s} value={s}>{s} per page</option>)}
              </select>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1} className="p-1.5 rounded border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30 transition-all text-[11px]">«</button>
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-1.5 rounded border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30 transition-all text-[11px]">‹</button>
              <span className="px-3 py-1 text-[12px] text-slate-600">Page {currentPage} of {totalPages || 1}</span>
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages || totalPages === 0} className="p-1.5 rounded border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30 transition-all text-[11px]">›</button>
              <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages || totalPages === 0} className="p-1.5 rounded border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30 transition-all text-[11px]">»</button>
            </div>
          </div>
        )}
      </div>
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

export default Incidents;





