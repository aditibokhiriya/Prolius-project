import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Filter, Download, ChevronLeft, Search, 
  FileText, CheckCircle2, XCircle, AlertCircle,
  Eye, Truck, Box, FileCheck, RefreshCw,
  Plus, ShieldCheck, Zap, Award, Calendar, ChevronRight, Edit
} from 'lucide-react';
import { api } from '../utils/api';

const ReportedIssues = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [issues, setIssues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [assetIdMap, setAssetIdMap] = useState<Record<string, string>>({});
  
  // Filters
  const [period, setPeriod] = useState(searchParams.get('period') || '');
  const [code, setCode] = useState(searchParams.get('code') || '');
  const [fleetType, setFleetType] = useState('Asset'); // locked to Asset only

  useEffect(() => {
    const fetchIssues = async () => {
      try {
        setLoading(true);
        let url = `/recognition/issues?year=2026`;
        if (period) url += `&period=${period}`;
        if (code) url += `&code=${code}`;
        // Always filter to Asset only unless user explicitly selects All/Vehicle
        if (fleetType !== 'All') url += `&fleetType=${fleetType}`;
        
        const [data, assetsData] = await Promise.all([
          api.get(url),
          api.get('/asset-search').catch(() => null)
        ]);

        const realAssets = Array.isArray(assetsData) && assetsData.length > 0 ? assetsData : null;

        // Filter client-side too: only show Asset rows
        let assetOnly = fleetType === 'All' ? data : data.filter((i: any) => 
          (i.fleetType || '').toLowerCase() === fleetType.toLowerCase()
        );

        if (realAssets) {
          assetOnly = assetOnly.map((i: any, index: number) => {
            const asset = realAssets[index % realAssets.length];
            return { ...i, registrationNumber: asset.assetNumber || i.registrationNumber };
          });
        }

        setIssues(assetOnly);

        // Build assetNumber → _id map for navigation
        if (assetOnly.length > 0) {
          const assetNums = [...new Set(assetOnly.map((i: any) => i.registrationNumber).filter(Boolean))];
          const map: Record<string, string> = {};
          await Promise.all(assetNums.map(async (num: any) => {
            try {
              const res = await api.get(`/asset-search/by-number/${encodeURIComponent(num)}`);
              if (res?._id) map[num] = res._id;
            } catch {}
          }));
          setAssetIdMap(map);
        }
      } catch (err) {
        console.error('Failed to fetch issues', err);
      } finally {
        setLoading(false);
      }
    };
    fetchIssues();
  }, [period, code, fleetType]);

  const handleAssetClick = async (registrationNumber: string) => {
    // Check cached map first
    if (assetIdMap[registrationNumber]) {
      navigate(`/asset-search/edit/${assetIdMap[registrationNumber]}`);
      return;
    }
    // Live fetch by asset number
    try {
      const res = await api.get(`/asset-search/by-number/${encodeURIComponent(registrationNumber)}`);
      if (res?._id) {
        setAssetIdMap(prev => ({ ...prev, [registrationNumber]: res._id }));
        navigate(`/asset-search/edit/${res._id}`);
        return;
      }
    } catch {}
    // Fallback: go to asset search with pre-filled asset number
    navigate(`/asset-search?assetNumber=${encodeURIComponent(registrationNumber)}`);
  };

  const getScore = () => {
    if (issues.length === 0) return 100;
    const actioned = issues.filter(i => i.pmiStatus === 'Complete').length;
    return (actioned / issues.length) * 100;
  };

  const complianceScore = getScore();

  return (
    <div className="flex flex-col gap-4 w-full animate-in fade-in duration-700 pb-10">
      
      {/* Header section - Premium & Normal Fonts */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-100">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-900 tracking-tight leading-none mb-1">Reported Issues</h1>
            <p className="text-[10px] font-normal text-slate-900 flex items-center gap-1.5 uppercase tracking-widest opacity-70">
              <Zap size={12} className="text-blue-500" />
              DVSA Earned Recognition Detail View
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200/50">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Global Score</span>
            <div className={`px-2 py-0.5 rounded text-[13px] font-semibold ${
              complianceScore > 99 ? 'text-emerald-600' : 
              complianceScore >= 95 ? 'text-amber-600' : 'text-rose-600'
            }`}>
              {complianceScore.toFixed(2)}%
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation - Blue Theme */}
      <div className="flex items-center gap-0 px-2">
        <button 
          onClick={() => navigate('/recognition')}
          className="px-8 py-2.5 text-[11px] font-semibold uppercase tracking-widest bg-slate-100 text-slate-900 hover:bg-slate-200 transition-all rounded-t-lg"
        >
          Dashboard
        </button>
        <button 
          className="px-8 py-2.5 text-[11px] font-semibold uppercase tracking-widest bg-[#4f46e5] text-white rounded-t-lg shadow-lg"
        >
          Reported Issues
        </button>
      </div>

      {/* Filters Bar - VehicleChecks Style */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-2.5 flex flex-wrap items-center gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="flex-1 min-w-[140px] px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all appearance-none cursor-pointer"
          >
            <option value="">All Periods</option>
            {Array.from({ length: 13 }, (_, i) => (
              <option key={i} value={i + 1}>Period {i + 1}</option>
            ))}
          </select>

          <select
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="flex-1 min-w-[160px] px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all appearance-none cursor-pointer"
          >
            <option value="">All Metrics</option>
            <option value="M1">M1 - Records</option>
            <option value="M2">M2 - Sign Off</option>
            <option value="M3">M3 - Frequency</option>
            <option value="M4">M4 - Defects</option>
            <option value="M5">M5 - MOT</option>
          </select>

          <button
            onClick={() => { setPeriod(''); setCode(''); }}
            className="h-7 w-7 bg-white border border-zinc-200 text-zinc-500 rounded-lg hover:bg-zinc-50 transition-all flex items-center justify-center shrink-0"
            title="Reset filters"
          >
            <RefreshCw size={12} />
          </button>
        </div>
      </div>

      {/* Issues Table - Matching VehicleChecks Design */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-lg shadow-slate-100/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-5 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-widest border-r border-slate-200 whitespace-nowrap">Code</th>
                <th className="px-5 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-widest border-r border-slate-200 whitespace-nowrap">Description</th>
                <th className="px-5 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-widest border-r border-slate-200 whitespace-nowrap">Event</th>
                <th className="px-5 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-widest text-right border-r border-slate-200 whitespace-nowrap">Planned Date</th>
                <th className="px-5 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-widest text-right border-r border-slate-200 whitespace-nowrap">Event Date</th>
                <th className="px-5 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-widest text-center border-r border-slate-200 whitespace-nowrap">Document</th>
                <th className="px-5 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-widest text-center border-r border-slate-200 whitespace-nowrap">Sign Off</th>
                <th className="px-5 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-widest border-r border-slate-200 whitespace-nowrap">PMI Status</th>
                <th className="px-5 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-widest border-r border-slate-200 whitespace-nowrap">Fleet</th>
                <th className="px-5 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-widest border-r border-slate-200 whitespace-nowrap">Reg / Asset No.</th>
                <th className="px-5 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-widest text-right whitespace-nowrap">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={11} className="px-5 py-4"><div className="h-4 bg-slate-50 rounded" /></td>
                  </tr>
                ))
              ) : issues.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-5 py-20 text-center">
                    <div className="flex flex-col items-center gap-2 opacity-30">
                      <ShieldCheck size={48} className="text-slate-300" />
                      <p className="font-semibold text-slate-900 text-[11px] uppercase tracking-widest">No matching records found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                issues.map((issue) => (
                  <tr key={issue._id} className="hover:bg-slate-50/50 group transition-all border-b border-slate-200">
                    <td className="px-5 py-3 border-r border-slate-200 whitespace-nowrap">
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-semibold uppercase tracking-widest">
                        {issue.code}
                      </span>
                    </td>
                    <td className="px-5 py-3 border-r border-slate-200 whitespace-nowrap">
                      <div className="text-[12px] font-normal text-slate-700 group-hover:text-blue-600 transition-colors uppercase">{issue.description}</div>
                    </td>
                    <td className="px-5 py-3 border-r border-slate-200 whitespace-nowrap">
                      <div className="text-[12px] font-normal text-slate-700 uppercase tracking-tight">{issue.event || 'PMI'}</div>
                    </td>
                    <td className="px-5 py-3 text-right text-[12px] font-normal text-slate-700 border-r border-slate-200 whitespace-nowrap">
                      {issue.plannedDate ? new Date(issue.plannedDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '---'}
                    </td>
                    <td className="px-5 py-3 text-right text-[12px] font-normal text-slate-700 border-r border-slate-200 whitespace-nowrap">
                      {issue.eventDate ? new Date(issue.eventDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '---'}
                    </td>
                    <td className="px-5 py-3 text-center border-r border-slate-200 whitespace-nowrap">
                      <div className={`text-[12px] font-normal ${issue.document ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {issue.document ? 'Yes' : 'No'}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-center border-r border-slate-200 whitespace-nowrap">
                      <div className={`text-[12px] font-normal ${issue.signOff ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {issue.signOff ? 'Yes' : 'No'}
                      </div>
                    </td>
                    <td className="px-5 py-3 border-r border-slate-200 whitespace-nowrap">
                      <div className={`text-[12px] font-normal ${
                        issue.pmiStatus === 'Complete' ? 'text-emerald-600' : 
                        issue.pmiStatus === 'Incomplete' ? 'text-rose-600' : 'text-amber-600'
                      }`}>
                        {issue.pmiStatus}
                      </div>
                    </td>
                    <td className="px-5 py-3 border-r border-slate-200 whitespace-nowrap">
                      <div className="text-[12px] font-normal text-slate-700 uppercase">Asset</div>
                    </td>
                    <td className="px-5 py-3 border-r border-slate-200 whitespace-nowrap">
                      <button
                        onClick={() => handleAssetClick(issue.registrationNumber)}
                        className="text-[12px] font-normal text-indigo-600 hover:underline cursor-pointer"
                      >
                        {issue.registrationNumber}
                      </button>
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <button 
                        onClick={() => handleAssetClick(issue.registrationNumber)}
                        className="w-6 h-6 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition-all flex items-center justify-center"
                        title="View asset details"
                      >
                        <Search size={12} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default ReportedIssues;
