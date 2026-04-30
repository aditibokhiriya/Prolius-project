import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Award, TrendingUp, Filter, RefreshCw, Download, 
  ChevronRight, Calendar, ShieldCheck, AlertTriangle, 
  XOctagon, Clock, ArrowUpRight, Zap
} from 'lucide-react';
import { api } from '../utils/api';

const METRIC_DETAILS: Record<string, string> = {
  M1: 'Completed records',
  M2: 'Sign off',
  M3: 'Frequency',
  M4: 'Defects',
  M5: 'MOT'
};

const EarnedRecognition = () => {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(2026);
  const [hoveredCell, setHoveredCell] = useState<string | null>(null);
  const [stats, setStats] = useState({ lockedPeriods: 0, criticalAlerts: 0, pendingActions: 0, totalIssues: 0 });

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const [data, statsData] = await Promise.all([
          api.get(`/recognition/dashboard?year=${year}`),
          api.get(`/recognition/stats?year=${year}`).catch(() => ({ lockedPeriods: 0, criticalAlerts: 0, pendingActions: 0, totalIssues: 0 }))
        ]);
        setMetrics(data);
        setStats(statsData);
      } catch (err) {
        console.error('Failed to fetch dashboard', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [year]);

  const getColorClass = (score: number) => {
    if (score === 0) return 'bg-slate-50 text-slate-300';
    if (score > 99) return 'bg-emerald-500 text-white';
    if (score >= 95) return 'bg-amber-400 text-white';
    return 'bg-rose-500 text-white';
  };

  const getMetricByPeriod = (code: string, period: number) => {
    return metrics.find(m => m.code === code && m.period === period);
  };

  const currentPeriod = 4; // Mock logic for "current" period UI highlights

  if (loading && metrics.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw size={32} className="animate-spin text-blue-500" />
          <p className="text-slate-500 font-medium">Loading compliance data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 w-full animate-in fade-in duration-700 pb-10">
      
      {/* Header section - Premium & Normal Fonts */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 border-t-4 border-blue-600 shadow-lg shadow-slate-100/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-100">
            <Award size={20} />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-900 tracking-tight leading-none mb-1">Earned Recognition</h1>
            <p className="text-[10px] font-normal text-slate-900 flex items-center gap-1.5 uppercase tracking-widest opacity-70">
              <ShieldCheck size={12} className="text-blue-500" />
              DVSA Fleet Compliance Dashboard
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200/50">
            <Calendar size={12} className="text-slate-900" />
            <select 
              value={year} 
              onChange={(e) => setYear(Number(e.target.value))}
              className="bg-transparent text-[11px] font-semibold text-slate-900 outline-none cursor-pointer"
            >
              <option value={2026}>2026</option>
              <option value={2025}>2025</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tab Navigation - Blue Theme */}
      <div className="flex items-center gap-0 px-2">
        <button 
          className="px-8 py-2.5 text-[11px] font-semibold uppercase tracking-widest bg-blue-600 text-white rounded-t-lg shadow-lg"
        >
          Dashboard
        </button>
        <button 
          onClick={() => navigate('/recognition/issues')}
          className="px-8 py-2.5 text-[11px] font-semibold uppercase tracking-widest bg-slate-100 text-slate-900 hover:bg-slate-200 transition-all rounded-t-lg"
        >
          Reported Issues
        </button>
      </div>

      {/* Metric Cards - Blue Theme & Normal Fonts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-0">
        {[
          { id: 'M1', label: 'Completed records' },
          { id: 'M2', label: 'Sign off' },
          { id: 'M3', label: 'Frequency' },
          { id: 'M4', label: 'Defects' },
          { id: 'M5', label: 'MOT' },
        ].map(m => {
          const currentMetric = getMetricByPeriod(m.id, currentPeriod);
          const score = currentMetric?.score || 0;
          const statusCls = score > 99 ? 'text-emerald-600' : score >= 95 ? 'text-amber-600' : 'text-rose-600';
          return (
            <div key={m.id} className="bg-white p-3.5 rounded-xl border border-slate-200 border-t-4 border-blue-600 shadow-lg shadow-slate-100/60 transition-all hover:translate-y-[-2px]">
              <div className="flex justify-between items-start mb-2">
                <div className="text-[9px] font-semibold text-blue-600 uppercase tracking-widest">{m.id}</div>
                <div className={`text-[9px] font-semibold uppercase tracking-tighter ${statusCls}`}>
                  {score > 99 ? 'Optimal' : score >= 95 ? 'Warning' : 'Critical'}
                </div>
              </div>
              <h3 className="text-[10px] font-semibold text-slate-900 uppercase tracking-widest opacity-60 line-clamp-1">{METRIC_DETAILS[m.id]}</h3>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-xl font-normal text-slate-900 tracking-tighter">{score.toFixed(2)}</span>
                <span className="text-[10px] font-normal text-slate-900 opacity-40">%</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Performance Results Table - Matching VehicleChecks Design */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-lg shadow-slate-100/50 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 bg-white flex items-center justify-between">
          <h2 className="text-[11px] font-semibold text-slate-900 flex items-center gap-2 uppercase tracking-widest">
            <TrendingUp size={16} className="text-blue-600" />
            Performance Results
          </h2>
          <div className="flex items-center gap-4 text-[9px] font-semibold uppercase tracking-widest opacity-60">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-rose-500" /> <span>Critical</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-amber-500" /> <span>Warning</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500" /> <span>Optimal</span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-5 py-3 text-[12px] font-medium text-slate-800 uppercase tracking-widest border-r border-slate-200 border-b border-slate-200 min-w-[180px]">Metric / Period</th>
                {Array.from({ length: 13 }, (_, i) => (
                  <th key={i} className="px-2 py-3 text-[12px] font-medium text-slate-800 uppercase tracking-widest text-center border-r border-slate-200 border-b border-slate-200">
                    P{i + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {Object.entries(METRIC_DETAILS).map(([code, name]) => (
                <tr key={code} className="hover:bg-slate-50/50 transition-colors group border-b border-slate-200">
                  <td className="px-5 py-3 border-r border-slate-200 border-b border-slate-200">
                    <div className="text-[10px] font-semibold text-blue-600 leading-none mb-1 uppercase tracking-widest">{code}</div>
                    <div className="text-[11px] font-normal text-slate-700 leading-tight">{name}</div>
                  </td>
                  {Array.from({ length: 13 }, (_, i) => {
                    const period = i + 1;
                    const metric = getMetricByPeriod(code, period);
                    const score = metric?.score || 0;
                    const colorCls = score === 0 ? 'text-slate-300' : score > 99 ? 'text-emerald-600' : score >= 95 ? 'text-amber-600' : 'text-rose-600';
                    return (
                      <td key={i} className="px-1 py-3 text-center border-r border-slate-200 border-b border-slate-200">
                        <span 
                          onClick={() => score > 0 && navigate(`/recognition/issues?period=${period}&code=${code}`)}
                          className={`text-[11px] font-normal tracking-tight ${score > 0 ? 'cursor-pointer hover:underline underline-offset-4' : ''} ${colorCls}`}
                        >
                          {score > 0 ? `${score.toFixed(1)}%` : '-'}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stats Summary Panel - Blue Footer Accent */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 border-t-4 border-blue-600 shadow-lg shadow-slate-100/60 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg">
            <Zap size={24} />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">Reporting Overview</h3>
            <p className="text-[11px] font-normal text-slate-900 tracking-tight opacity-70">Real-time fleet compliance metrics aggregated from maintenance records.</p>
          </div>
        </div>

        <div className="flex items-center gap-8">
          {[
            { label: 'Periods Locked', val: `${stats.lockedPeriods} / 13`, color: 'text-slate-900' },
            { label: 'Critical Alerts', val: String(stats.criticalAlerts), color: 'text-rose-600', icon: XOctagon },
            { label: 'Pending Actions', val: String(stats.pendingActions), color: 'text-amber-600', icon: AlertTriangle }
          ].map((s, i) => (
            <div key={i} className="flex flex-col items-center md:items-start gap-1">
              <span className="text-[9px] font-semibold text-slate-500 uppercase tracking-widest leading-none">{s.label}</span>
              <div className={`flex items-center gap-1.5 text-sm font-semibold ${s.color}`}>
                {s.icon && <s.icon size={14} />}
                {s.val}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default EarnedRecognition;
