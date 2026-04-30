import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Eye, Edit, Trash2, FileText, Plus, X, Search, Calendar, Filter, Download, ChartBar, PieChart as PieChartIcon, ChevronDown, Copy, Settings } from 'lucide-react';
import { api } from '../utils/api';
import ConfirmationModal from '../components/ConfirmationModal';
import Button from '../components/common/Button';
import Table from '../components/common/Table';
import ReportActionModal, { ModalMode } from '../components/ReportActionModal';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

interface Report {
  _id: string;
  name: string;
  description: string;
  reportType: string;
  category: string;
  status: string;
  lastGenerated: string;
  createdAt: string;
}

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const ReportsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'reports';
  const setActiveTab = (tab: string) => setSearchParams({ tab });
  const [reports, setReports] = useState<Report[]>([]);
  const [downloads, setDownloads] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Calendar date picker (same as AssetChecks)
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePreset, setDatePreset] = useState('');
  const dateRef = useRef<HTMLDivElement>(null);
  // Dual-calendar state for custom range
  const [calLeftYear, setCalLeftYear] = useState(new Date().getFullYear());
  const [calLeftMonth, setCalLeftMonth] = useState(new Date().getMonth());
  const [calRightYear, setCalRightYear] = useState(new Date().getFullYear());
  const [calRightMonth, setCalRightMonth] = useState(new Date().getMonth());

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dateRef.current && !dateRef.current.contains(e.target as Node)) setShowDatePicker(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const applyDatePreset = (preset: string) => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    setDatePreset(preset);
    if (preset === 'Today') { setStartDate(today); setEndDate(today); }
    else if (preset === 'Yesterday') {
      const y = new Date(now); y.setDate(y.getDate() - 1);
      const ys = y.toISOString().split('T')[0];
      setStartDate(ys); setEndDate(ys);
    } else if (preset === 'Last 7 days') {
      const w = new Date(now); w.setDate(w.getDate() - 7);
      setStartDate(w.toISOString().split('T')[0]); setEndDate(today);
    }
    setShowDatePicker(false);
  };

  const dateLabel = datePreset || (startDate ? (endDate && endDate !== startDate ? `${startDate} → ${endDate}` : startDate) : 'Date');

  // Modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [reportToDelete, setReportToDelete] = useState<string | null>(null);
  const [criteriaReport, setCriteriaReport] = useState<any>(null);
  const [showCriteriaModal, setShowCriteriaModal] = useState(false);

  // Action modal (icons 1, 2, 4)
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [actionModalMode, setActionModalMode] = useState<ModalMode>('details');
  const [actionReportId, setActionReportId] = useState<string | null>(null);

  // Card filter — clicking a stat card filters the table
  const [cardFilter, setCardFilter] = useState<string>('All');

  const openActionModal = (id: string, mode: ModalMode) => {
    setActionReportId(id);
    setActionModalMode(mode);
    setActionModalOpen(true);
  };

  // Form State
  const [form, setForm] = useState({
    name: '',
    description: '',
    reportType: 'Standard',
    category: 'Fleet',
    status: 'Draft'
  });

  const fetchDownloads = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      const data = await api.get(`/reports/downloads${params.toString() ? `?${params.toString()}` : ''}`);
      setDownloads(data || []);
    } catch (error) {
      console.error('Error fetching downloads:', error);
      setDownloads([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'reports') fetchReports();
    else fetchDownloads();
  }, [activeTab, searchTerm, categoryFilter, statusFilter, startDate, endDate]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (categoryFilter !== 'All') params.append('category', categoryFilter);
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const data = await api.get(`/reports?${params.toString()}`);
      setReports(data || []);
    } catch (error) {
      console.error('Error fetching reports:', error);
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/reports', form);
      setIsAddModalOpen(false);
      resetForm();
      fetchReports();
    } catch (error) {
      console.error('Error creating report:', error);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport) return;
    try {
      await api.put(`/reports/${selectedReport._id}`, form);
      setIsEditModalOpen(false);
      resetForm();
      fetchReports();
    } catch (error) {
      console.error('Error updating report:', error);
    }
  };

  const handleDelete = async () => {
    if (!reportToDelete) return;
    try {
      await api.delete(`/reports/${reportToDelete}`);
      setIsDeleteModalOpen(false);
      setReportToDelete(null);
      if (activeTab === 'reports') fetchReports();
      else fetchDownloads();
    } catch (error) {
      console.error('Error deleting report:', error);
    }
  };

  const handleDownloadExcel = async (id: string, name: string) => {
    try {
      const blob = await api.download(`/reports/${id}/excel`);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const today = new Date().toISOString().split('T')[0].replace(/-/g, '');
      link.setAttribute('download', `${today}_${name.replace(/\s+/g, '_')}_report_Standard.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Excel Download Error:', error);
    }
  };

  const resetForm = () => {
    setForm({ name: '', description: '', reportType: 'Standard', category: 'Fleet', status: 'Draft' });
    setSelectedReport(null);
  };

  const openEdit = (report: Report) => {
    setSelectedReport(report);
    setForm({
      name: report.name || '',
      description: report.description || '',
      reportType: report.reportType || 'Standard',
      category: report.category || 'Fleet',
      status: report.status || 'Draft'
    });
    setIsEditModalOpen(true);
  };

  // Chart Data Calculation
  const categoryChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    reports.forEach(r => {
      const cat = r.category || 'Unknown';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [reports]);

  const statusChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    reports.forEach(r => {
      const stat = r.status || 'Unknown';
      counts[stat] = (counts[stat] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [reports]);

  // Filtered reports — applies card filter on top of API-filtered reports
  const filteredReports = useMemo(() => {
    if (cardFilter === 'All') return reports;
    if (cardFilter === 'Total') return reports;
    return reports.filter(r => r.status?.toLowerCase() === cardFilter.toLowerCase());
  }, [reports, cardFilter]);

  return (
    <div className="p-4 space-y-1 bg-slate-50 min-h-screen">
      {/* ── Tabs ── */}
      <div className="flex items-center justify-between border-b border-slate-200">
        <div className="flex bg-[#f1f5f9] p-0 overflow-hidden shadow-sm border border-slate-200" style={{ borderRadius: '4px' }}>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-12 py-2.5 text-[11px] font-bold uppercase tracking-widest transition-all outline-none focus:outline-none ${
              activeTab === 'reports' ? 'bg-[#4f46e5] text-white' : 'bg-[#e2e8f0] text-slate-500 hover:bg-[#cbd5e1]'
            }`}
          >
            Reports
          </button>
          <button
            onClick={() => setActiveTab('downloads')}
            className={`px-12 py-2.5 text-[11px] font-bold uppercase tracking-widest transition-all outline-none focus:outline-none ${
              activeTab === 'downloads' ? 'bg-[#4f46e5] text-white' : 'bg-[#e2e8f0] text-slate-500 hover:bg-[#cbd5e1]'
            }`}
          >
            Downloads
          </button>
        </div>
        {/* Right side info — removed */}
        <div className="flex items-center gap-4 pr-2 pb-1" />
      </div>

      {activeTab === 'reports' ? (
        <>
          {/* ── Stat Cards ── */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            {[
              { label: 'Total Reports', value: reports.length,                                                              color: 'from-violet-500 to-violet-600', filter: 'All' },
              { label: 'Draft',         value: reports.filter(r => r.status?.toLowerCase() === 'draft').length,            color: 'from-pink-500 to-pink-600',     filter: 'Draft' },
              { label: 'Approved',      value: reports.filter(r => r.status?.toLowerCase() === 'approved').length,         color: 'from-amber-400 to-yellow-500',  filter: 'Approved' },
              { label: 'Final',         value: reports.filter(r => r.status?.toLowerCase() === 'final').length,            color: 'from-emerald-500 to-emerald-600', filter: 'Final' },
            ].map((c) => (
              <div
                key={c.label}
                onClick={() => setCardFilter(cardFilter === c.filter ? 'All' : c.filter)}
                className={`bg-gradient-to-br ${c.color} rounded-xl px-4 py-3 text-white shadow-md cursor-pointer transition-all active:scale-95 hover:shadow-lg ${cardFilter === c.filter ? 'opacity-80' : ''}`}
              >
                <p className="text-[10px] font-normal uppercase tracking-widest text-white/70 mb-0.5">{c.label}</p>
                <p className="text-[22px] font-normal text-white leading-tight">{loading ? '...' : c.value}</p>
              </div>
            ))}
          </div>

          {/* ── Charts side by side ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-white px-4 pt-4 pb-2 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex items-center gap-2 mb-2">
                 <PieChartIcon size={15} className="text-indigo-500" />
                 <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-widest">Reports by Category</h3>
              </div>
              <PieChart width={340} height={150}>
                <Pie data={categoryChartData} cx="35%" cy="50%" innerRadius={38} outerRadius={62} paddingAngle={4} dataKey="value">
                  {categoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ fontSize: '10px', padding: '4px 8px', borderRadius: '6px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}
                  itemStyle={{ fontSize: '10px', color: '#1e293b', padding: '0' }}
                  labelStyle={{ fontSize: '10px', color: '#64748b', marginBottom: '2px' }}
                />
                <Legend verticalAlign="middle" align="right" layout="vertical" wrapperStyle={{ fontSize: '10px' }} />
              </PieChart>
            </div>
            <div className="bg-white px-4 pt-4 pb-2 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex items-center gap-2 mb-2">
                 <ChartBar size={15} className="text-indigo-500" />
                 <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-widest">Status Distribution</h3>
              </div>
              <ResponsiveContainer width="100%" height={150}>
                  <BarChart data={statusChartData} margin={{ top: 4, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                    <Tooltip
                      cursor={{ fill: '#f8fafc' }}
                      contentStyle={{ fontSize: '10px', padding: '4px 8px', borderRadius: '6px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}
                      itemStyle={{ fontSize: '10px', color: '#1e293b', padding: '0' }}
                      labelStyle={{ fontSize: '10px', color: '#64748b', marginBottom: '2px' }}
                    />
                    <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={32} />
                  </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ── Filters Bar ── */}
          <div className="bg-white p-2.5 rounded-lg shadow-sm border border-slate-200 flex flex-wrap items-center gap-2">
            <div className="relative w-full md:w-56">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" size={12} />
              <input
                type="text"
                placeholder="Search by name..."
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all placeholder:text-zinc-300"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* ── Calendar date picker — VehicleChecks dual-calendar style ── */}
            <div className="relative" ref={dateRef}>
              <button
                onClick={() => {
                  if (!showDatePicker) {
                    const today = new Date().toISOString().split('T')[0];
                    if (!startDate) { setStartDate(today); setEndDate(today); }
                  }
                  setShowDatePicker(v => !v);
                }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 hover:bg-slate-50 transition-all"
                style={{ minWidth: '120px' }}
              >
                <Calendar size={12} className="text-indigo-500 shrink-0" />
                <span>{dateLabel}</span>
              </button>
              {showDatePicker && (
                <div className="fixed inset-0 z-[9999]" onClick={() => setShowDatePicker(false)}>
                  <div
                    className="absolute bg-white border border-slate-200 rounded-xl shadow-2xl"
                    style={{
                      top: dateRef.current ? dateRef.current.getBoundingClientRect().bottom + 6 : 200,
                      left: dateRef.current ? Math.min(dateRef.current.getBoundingClientRect().left, window.innerWidth - (datePreset === 'Custom range' ? 700 : 260)) : 100,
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
                        <div className="mt-2 grid grid-cols-2 gap-2 px-1">
                          <div>
                            <label className="text-[11px] text-slate-500 mb-1 block">From:</label>
                            <div className="px-3 py-2 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">
                              {startDate ? new Date(startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                            </div>
                          </div>
                          <div>
                            <label className="text-[11px] text-slate-500 mb-1 block">To:</label>
                            <div className="px-3 py-2 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">
                              {endDate ? new Date(endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 mt-2">
                          <button onClick={() => setShowDatePicker(false)}
                            className="flex-1 py-2 bg-blue-600 text-white text-[12px] font-semibold rounded hover:bg-blue-700 transition-all">Ok</button>
                          <button onClick={() => { setStartDate(''); setEndDate(''); setDatePreset(''); setShowDatePicker(false); }}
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
                            if (!startDate || (startDate && endDate && startDate !== endDate)) {
                              setStartDate(dateStr); setEndDate(dateStr);
                            } else if (dateStr < startDate) {
                              setStartDate(dateStr);
                            } else {
                              setEndDate(dateStr);
                            }
                          };
                          const isSelected = (dateStr: string) => dateStr === startDate || dateStr === endDate;
                          const isInRange = (dateStr: string) => !!(startDate && endDate && dateStr > startDate && dateStr < endDate);
                          return (
                            <div key={side} className="p-3 w-[220px]">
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
                              {startDate ? new Date(startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                            </div>
                          </div>
                          <div className="mt-1">
                            <label className="text-[11px] text-slate-500 mb-1 block">To:</label>
                            <div className="px-2 py-1.5 border border-slate-200 rounded text-[12px] text-slate-700 bg-slate-50">
                              {endDate ? new Date(endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                            </div>
                          </div>
                          <div className="flex gap-2 mt-3">
                            <button onClick={() => setShowDatePicker(false)}
                              className="flex-1 py-2 bg-blue-600 text-white text-[11px] font-semibold rounded hover:bg-blue-700 transition-all">Ok</button>
                            <button onClick={() => { setStartDate(''); setEndDate(''); setDatePreset(''); setShowDatePicker(false); }}
                              className="flex-1 py-2 bg-slate-200 text-slate-600 text-[11px] font-semibold rounded hover:bg-slate-300 transition-all">Cancel</button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <select
              className="bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 text-[11px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all appearance-none cursor-pointer"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="Fleet">Fleet</option>
              <option value="Operations">Operations</option>
              <option value="Compliance">Compliance</option>
            </select>

            <select
              className="bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 text-[11px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all appearance-none cursor-pointer"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Approved">Approved</option>
              <option value="Final">Final</option>
            </select>

            <button
              onClick={() => { setActionReportId(null); setActionModalMode('add'); setActionModalOpen(true); }}
              className="h-7 px-3 bg-[#4f46e5] text-white flex items-center gap-1 transition-all active:scale-95 text-[10px] rounded-lg font-bold uppercase tracking-widest border-none ml-auto hover:bg-indigo-700"
            >
              <Plus size={12} />
              Add Report
            </button>
          </div>

          {/* ── Table Section ── */}
          <div className="standard-table-container">
            {cardFilter !== 'All' && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 border-b border-indigo-100">
                <span className="text-[11px] text-indigo-600 font-medium">
                  Showing: <strong>{cardFilter}</strong> reports ({filteredReports.length})
                </span>
                <button
                  onClick={() => setCardFilter('All')}
                  className="ml-auto text-[10px] text-indigo-500 hover:text-indigo-700 flex items-center gap-1"
                >
                  <X size={11} /> Clear filter
                </button>
              </div>
            )}
            <Table
              isLoading={loading}
              data={filteredReports}
              columns={[
                {
                  key: 'name',
                  label: 'Name',
                  render: (val) => (
                    <div className="text-[11px] font-normal text-slate-700 uppercase tracking-tight truncate max-w-[200px]" title={val || ''} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {val || ''}
                    </div>
                  )
                },
                {
                  key: 'description',
                  label: 'Description',
                  render: (val) => (
                    <div className="text-[10px] text-slate-500 font-normal truncate max-w-[300px]" title={val || ''} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {val || ''}
                    </div>
                  )
                },
                {
                  key: 'reportType',
                  label: 'Report Type',
                  render: (val) => {
                    const type = val?.toLowerCase();
                    const color =
                      type === 'safety'     ? 'text-indigo-600' :
                      type === 'compliance' ? 'text-rose-500'   :
                      type === 'custom'     ? 'text-amber-500'  :
                      type === 'automated'  ? 'text-violet-500' :
                                             'text-emerald-600';
                    return (
                      <span className={`text-[11px] font-normal uppercase tracking-wide ${color}`}>
                        {val || ''}
                      </span>
                    );
                  }
                },
                {
                  key: 'lastGenerated',
                  label: 'Last Generated',
                  render: (val) => {
                    if (!val) return <span className="text-[11px] text-slate-400">—</span>;
                    const d = new Date(val);
                    const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                    const date = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
                    return <span className="text-[11px] text-slate-700 font-normal whitespace-nowrap">{time} {date}</span>;
                  }
                },
                {
                  key: 'actions',
                  label: 'Actions',
                  render: (_, report) => (
                    <div className="flex items-center gap-2">
                       <button 
                         onClick={() => navigate(`/reports/${report._id}`)}
                         className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all"
                         title="Report Details"
                       >
                         <Copy size={14} />
                       </button>
                       <button 
                         onClick={() => openActionModal(report._id, 'download')}
                         className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all"
                         title="Download Report"
                       >
                         <Eye size={14} />
                       </button>
                       <button 
                         onClick={() => openActionModal(report._id, 'edit')}
                         className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all"
                         title="Edit"
                       >
                         <Edit size={14} />
                       </button>
                       <button 
                         onClick={() => openActionModal(report._id, 'automation')}
                         className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all"
                         title="Automated Report"
                       >
                         <Settings size={14} />
                       </button>
                    </div>
                  )
                }
              ]}
            />
          </div>
        </>
      ) : (
        <div className="bg-white rounded-md shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="relative">
                 <input
                   type="text"
                   placeholder="Search by name"
                   className="w-64 px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all placeholder:text-zinc-300"
                   value={searchTerm}
                   onChange={(e) => setSearchTerm(e.target.value)}
                 />
              </div>
              <button className="h-7 w-7 bg-indigo-600 text-white hover:bg-indigo-700 transition-all flex items-center justify-center rounded-lg shrink-0">
                <Search size={12} />
              </button>
              <button 
                onClick={() => setSearchTerm('')}
                className="h-7 w-7 bg-white border border-zinc-200 text-zinc-500 rounded-lg hover:bg-zinc-50 transition-all flex items-center justify-center shrink-0"
              >
                <X size={12} />
              </button>
            </div>
          </div>
          <div className="px-4 py-3 bg-white">
            <h3 className="text-[12px] font-normal text-slate-700 tracking-tight uppercase">Downloads</h3>
          </div>

          <Table
            isLoading={loading}
            data={downloads}
            emptyMessage="No records to view"
            columns={[
              { 
                key: 'name', 
                label: 'Name', 
                render: (val) => <div className="text-[11px] font-normal text-slate-700 truncate max-w-[220px]" title={val}>{val}</div> 
              },
              { 
                key: 'reportType', 
                label: 'Report Type', 
                render: (val) => {
                  const type = val?.toLowerCase();
                  const color =
                    type === 'custom'     ? 'text-amber-500'  :
                    type === 'automated'  ? 'text-violet-500' :
                                           'text-emerald-600';
                  return <span className={`text-[11px] font-normal uppercase tracking-wide ${color}`}>{val}</span>;
                }
              },
              { 
                key: 'dataSet', 
                label: 'Date Range', 
                render: (val) => <span className="text-[11px] text-slate-700 font-normal">{val?.dateRange || 'All Time'}</span> 
              },
              { 
                key: 'lastGenerated', 
                label: 'Generated On', 
                render: (val) => {
                  if (!val) return <span className="text-[11px] text-slate-400">—</span>;
                  const d = new Date(val);
                  return <span className="text-[11px] text-slate-700 font-normal whitespace-nowrap">{d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} {d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>;
                }
              },
              { 
                key: 'actions', 
                label: 'Actions', 
                render: (_, report) => (
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleDownloadExcel(report._id, report.name)}
                      className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all"
                      title="Download Excel"
                    >
                      <Download size={14} />
                    </button>
                    <button 
                      onClick={() => openActionModal(report._id, 'download')}
                      className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all"
                      title="View Report"
                    >
                      <Search size={14} />
                    </button>
                    <button 
                      onClick={() => { setReportToDelete(report._id); setIsDeleteModalOpen(true); }}
                      className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )
              }
            ]}
          />
        </div>
      )}

      {/* ── Form Modal (2-Column Indigo) ── */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-6 bg-[#4f46e5] text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  {isAddModalOpen ? <Plus size={20} /> : <Edit size={20} />}
                </div>
                <div>
                  <h2 className="text-[16px] font-bold uppercase tracking-[0.1em]">
                    {isAddModalOpen ? 'Add New Report' : 'Edit Report Profile'}
                  </h2>
                  <p className="text-[10px] text-white/60 font-medium uppercase tracking-widest">Configure report parameters and metadata</p>
                </div>
              </div>
              <button 
                onClick={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); resetForm(); }}
                className="p-2 hover:bg-white/20 rounded-full transition-all"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={isAddModalOpen ? handleCreate : handleUpdate} className="p-8 space-y-6">
               <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                  {/* Column 1 */}
                  <div className="space-y-6">
                     <div className="flex items-center gap-4">
                        <label className="w-32 text-right text-[11px] font-bold text-slate-400 uppercase tracking-widest">Report Name:</label>
                        <input 
                          type="text" 
                          required
                          value={form.name}
                          onChange={(e) => setForm({...form, name: e.target.value})}
                          className="flex-1 px-4 py-2.5 bg-slate-50 border border-transparent rounded-xl focus:bg-white focus:border-[#4f46e5] focus:ring-4 focus:ring-indigo-500/5 outline-none transition-all text-[12px] font-medium"
                        />
                     </div>
                     <div className="flex items-center gap-4">
                        <label className="w-32 text-right text-[11px] font-bold text-slate-400 uppercase tracking-widest">Type:</label>
                        <select 
                          value={form.reportType}
                          onChange={(e) => setForm({...form, reportType: e.target.value})}
                          className="flex-1 px-4 py-2.5 bg-slate-50 border border-transparent rounded-xl focus:bg-white focus:border-[#4f46e5] focus:ring-4 focus:ring-indigo-500/5 outline-none transition-all text-[12px] font-medium cursor-pointer"
                        >
                          <option value="Standard">Standard</option>
                          <option value="Custom">Custom</option>
                          <option value="Automated">Automated</option>
                        </select>
                     </div>
                     <div className="flex items-start gap-4">
                        <label className="w-32 text-right text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-3">Description:</label>
                        <textarea 
                          value={form.description}
                          onChange={(e) => setForm({...form, description: e.target.value})}
                          className="flex-1 px-4 py-2.5 bg-slate-50 border border-transparent rounded-xl focus:bg-white focus:border-[#4f46e5] focus:ring-4 focus:ring-indigo-500/5 outline-none transition-all text-[12px] font-medium h-24 resize-none"
                        />
                     </div>
                  </div>

                  {/* Column 2 */}
                  <div className="space-y-6">
                     <div className="flex items-center gap-4">
                        <label className="w-32 text-right text-[11px] font-bold text-slate-400 uppercase tracking-widest">Category:</label>
                        <select 
                          value={form.category}
                          onChange={(e) => setForm({...form, category: e.target.value})}
                          className="flex-1 px-4 py-2.5 bg-slate-50 border border-transparent rounded-xl focus:bg-white focus:border-[#4f46e5] focus:ring-4 focus:ring-indigo-500/5 outline-none transition-all text-[12px] font-medium cursor-pointer"
                        >
                          <option value="Fleet">Fleet</option>
                          <option value="Operations">Operations</option>
                          <option value="Compliance">Compliance</option>
                        </select>
                     </div>
                     <div className="flex items-center gap-4">
                        <label className="w-32 text-right text-[11px] font-bold text-slate-400 uppercase tracking-widest">Status:</label>
                        <select 
                          value={form.status}
                          onChange={(e) => setForm({...form, status: e.target.value})}
                          className="flex-1 px-4 py-2.5 bg-slate-50 border border-transparent rounded-xl focus:bg-white focus:border-[#4f46e5] focus:ring-4 focus:ring-indigo-500/5 outline-none transition-all text-[12px] font-medium cursor-pointer"
                        >
                          <option value="Draft">Draft</option>
                          <option value="Approved">Approved</option>
                          <option value="Final">Final</option>
                        </select>
                     </div>
                  </div>
               </div>

               <div className="flex items-center justify-end gap-3 mt-8 pt-6 border-t border-slate-100">
                  <Button 
                    variant="outline"
                    onClick={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); resetForm(); }}
                    className="h-10 px-8 text-[11px] font-bold uppercase tracking-widest text-slate-400 hover:text-slate-600 border-none bg-slate-50 rounded-full"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit"
                    className="h-10 px-10 bg-[#4f46e5] text-white text-[11px] font-bold uppercase tracking-widest rounded-full shadow-lg shadow-indigo-500/20 active:scale-95 transition-all border-none"
                  >
                    {isAddModalOpen ? 'Create Report' : 'Save Changes'}
                  </Button>
               </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmationModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Report"
        message="Are you sure you want to delete this report? This action cannot be undone."
      />

      {/* Report Criteria Modal — Downloads 2nd icon */}
      {showCriteriaModal && criteriaReport && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
              <h3 className="text-[15px] font-semibold text-slate-800">Report Criteria</h3>
              <button onClick={() => { setShowCriteriaModal(false); setCriteriaReport(null); }}
                className="text-slate-400 hover:text-slate-600 transition-colors"><X size={18} /></button>
            </div>
            <div className="border-b-2 border-blue-700 mx-5" />

            <div className="overflow-y-auto px-5 py-5 space-y-4" style={{ maxHeight: '70vh' }}>
              {/* Date range */}
              <div className="flex items-center gap-4">
                <label className="w-36 shrink-0 text-[13px] text-slate-600">Date range:</label>
                <span className="text-[13px] text-slate-800">
                  {criteriaReport.dataSet?.dateRange || 'All Time'}
                </span>
              </div>

              {/* Asset division/region */}
              <div className="flex items-start gap-4">
                <label className="w-36 shrink-0 text-[13px] text-slate-600 pt-2">Asset division/region:</label>
                <div className="flex-1">
                  <div className="flex items-center border border-slate-300 rounded overflow-hidden">
                    <span className="flex-1 px-3 py-2 text-[13px] text-slate-700">Regions</span>
                    <span className="px-3 py-2 bg-slate-500 text-white">
                      <ChevronDown size={14} />
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <input type="checkbox" checked readOnly className="w-4 h-4 accent-emerald-600" />
                    <span className="text-[13px] text-slate-700">All regions</span>
                  </div>
                  <div className="mt-2 border border-slate-200 rounded overflow-hidden">
                    <div className="flex items-center justify-between px-3 py-2 bg-slate-50">
                      <span className="text-[13px] text-slate-700">Select regions</span>
                      <span className="text-[18px] text-blue-700 font-light">+</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Data Set */}
              <div className="mt-4">
                <h3 className="text-[14px] font-semibold text-slate-800 mb-1">Data Set — {criteriaReport.name}</h3>
                <div className="border-b-2 border-blue-700 mb-3" />
                <p className="text-[13px] text-slate-600 mb-3">This report includes the following data:</p>
                <div className="border border-slate-200 rounded overflow-hidden">
                  {(() => {
                    const name = (criteriaReport.name || '').toLowerCase();
                    let fields: { field: string; source: string }[] = [];
                    if (name.includes('asset check')) {
                      fields = [
                        { field: 'Asset Number', source: 'Asset' }, { field: 'Asset Type', source: 'Asset' },
                        { field: 'Asset Category', source: 'Asset' }, { field: 'Check Type', source: 'Asset' },
                        { field: 'Check Result', source: 'Asset' }, { field: 'Check Duration', source: 'Asset' },
                        { field: 'Check Created By', source: 'Asset' }, { field: 'Check Created Date', source: 'Asset' },
                      ];
                    } else if (name.includes('asset maintenance')) {
                      fields = [
                        { field: 'Asset Number', source: 'Asset' }, { field: 'Asset Type', source: 'Asset' },
                        { field: 'Asset Category', source: 'Asset' }, { field: 'Asset Manufacturer', source: 'Asset' },
                        { field: 'Asset Model', source: 'Asset' }, { field: 'Asset Maintenance Event', source: 'Asset' },
                        { field: 'Asset Maintenance Event Due Date', source: 'Asset' }, { field: 'Asset Event Completion Date', source: 'Asset' },
                        { field: 'Asset Repair Location', source: 'Asset' }, { field: 'Asset Event Status', source: 'Asset' },
                      ];
                    } else if (name.includes('asset defect')) {
                      fields = [
                        { field: 'Asset Number', source: 'Asset' }, { field: 'Asset Type', source: 'Asset' },
                        { field: 'Asset Category', source: 'Asset' }, { field: 'Asset Defect ID', source: 'Asset' },
                        { field: 'Asset Defect Created Date', source: 'Asset' }, { field: 'Asset Defect Category', source: 'Asset' },
                        { field: 'Asset Defect Name', source: 'Asset' },
                      ];
                    } else if (name.includes('vehicle')) {
                      fields = [
                        { field: 'Registration', source: 'Vehicle' }, { field: 'Vehicle Type', source: 'Vehicle' },
                        { field: 'Vehicle Category', source: 'Vehicle' }, { field: 'Vehicle Status', source: 'Vehicle' },
                        { field: 'Vehicle Region', source: 'Vehicle' }, { field: 'Vehicle Division', source: 'Vehicle' },
                      ];
                    } else {
                      fields = [
                        { field: 'Asset Number', source: 'Asset' }, { field: 'Asset Type', source: 'Asset' },
                        { field: 'Asset Category', source: 'Asset' }, { field: 'Asset Manufacturer', source: 'Asset' },
                        { field: 'Asset Model', source: 'Asset' },
                      ];
                    }
                    return fields.map((f, i) => (
                      <div key={i} className="flex items-center px-4 py-2.5"
                        style={{ background: i % 2 === 0 ? '#fff' : '#f4f6fb', borderBottom: '1px solid #e2e8f0' }}>
                        <span className="flex-1 text-[13px] text-slate-700">{f.field}</span>
                        <span className="text-[13px] text-slate-500">{f.source}</span>
                      </div>
                    ));
                  })()}
                </div>
              </div>
            </div>

            {/* Ok button */}
            <div className="px-5 pb-5">
              <button onClick={() => { setShowCriteriaModal(false); setCriteriaReport(null); }}
                className="w-full py-3.5 bg-[#1e3a5f] text-white text-[14px] font-semibold hover:bg-[#162d4a] transition-all rounded">
                Ok
              </button>
            </div>
          </div>
        </div>
      )}

      <ReportActionModal
        isOpen={actionModalOpen}
        onClose={() => setActionModalOpen(false)}
        reportId={actionReportId}
        mode={actionModalMode}
        onSaved={() => {
          if (actionModalMode === 'download') {
            setActionModalOpen(false);
            setActiveTab('downloads');
            fetchDownloads();
          } else {
            fetchReports();
          }
        }}
      />
    </div>
  );
};

export default ReportsPage;
