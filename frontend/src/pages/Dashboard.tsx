import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  AlertTriangle, 
  RotateCcw, 
  Car, 
  ShieldCheck, 
  Search, 
  Check, 
  Settings as SettingsIcon,
  Users,
  Database,
  Triangle
} from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { api } from '../utils/api';

/* ─── Custom Dropdown (Matching Image Style) ───────────────────────────── */
const CustomSelect = ({ value, onChange, options, placeholder }: { 
  value: string; 
  onChange: (v: string) => void; 
  options: string[];
  placeholder: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = options.filter(o => o.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="relative inline-block" ref={ref}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="h-10 bg-white border border-slate-300 rounded-none text-[13px] font-normal text-black flex items-center justify-between w-[160px] shadow-sm outline-none overflow-hidden"
      >
        <span className="px-3 truncate">{value || placeholder}</span>
        <div className="bg-[#4f46e5] h-full w-10 flex items-center justify-center">
          <Triangle size={10} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="white" stroke="white" />
        </div>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-[-1px] bg-white border border-slate-300 rounded-none shadow-xl z-[100] overflow-hidden">
          <div className="p-2 border-b border-slate-100">
            <div className="relative">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-black" />
              <input 
                autoFocus
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search..."
                className="w-full pl-8 pr-2 py-1 bg-slate-50 border border-slate-200 rounded-none text-[12px] outline-none text-black font-normal"
              />
            </div>
          </div>
          <div className="max-h-60 overflow-y-auto">
            {filtered.length > 0 ? (
              filtered.map(o => (
                <button 
                  key={o}
                  onClick={() => { onChange(o); setIsOpen(false); setSearch(''); }}
                  className={`w-full px-4 py-2 text-left text-[13px] text-black hover:bg-slate-100 flex items-center justify-between transition-colors font-normal ${value === o ? 'bg-slate-50' : ''}`}
                >
                  {o}
                  {value === o && <Check size={12} className="text-blue-500" />}
                </button>
              ))
            ) : (
              <div className="px-4 py-2 text-[12px] text-black text-center font-normal">No results</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ─── UI Components ──────────────────────────────────────────────────────── */
const OverviewCard = ({ subtitle, value, label, icon: Icon, color, bgClass }: { 
  subtitle: string; 
  value: any; 
  label: string; 
  icon: any; 
  color: string;
  bgClass: string;
}) => (
  <div className={`relative overflow-hidden rounded-xl border border-slate-100 px-4 py-3 shadow-sm ${bgClass} h-[100px]`}>
    <div className="absolute bottom-[-15px] right-[-15px] opacity-[0.03] scale-[1.5]">
      <Icon size={80} />
    </div>
    <div className="flex items-center justify-between mb-2">
      <div className={`p-1.5 rounded-lg bg-white shadow-xs ${color}`}>
        <Icon size={14} />
      </div>
      <span className="text-[9px] font-normal text-black uppercase tracking-widest">{subtitle}</span>
    </div>
    <div>
      <p className="text-xl font-normal text-black leading-tight">{value}</p>
      <p className="text-[9px] font-normal text-black uppercase tracking-widest mt-1">{label}</p>
    </div>
  </div>
);

/* ─── Page ───────────────────────────────────────────────────────────────── */
const Dashboard: React.FC = () => {
  const [fleet, setFleet] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  
  const [entityType, setEntityType] = useState('Vehicles');
  const [region, setRegion] = useState('All regions');
  const [category, setCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');

  const fetchFleet = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const p = new URLSearchParams({ entityType, region });
      if (category) p.append('category', category);
      if (subCategory) p.append('subCategory', subCategory);
      const data = await api.get(`/dashboard/fleet?${p}`);
      setFleet(data);
    } catch { setError(true); }
    finally { setLoading(false); }
  }, [entityType, region, category, subCategory]);

  useEffect(() => { fetchFleet(); }, [fetchFleet]);

  if (loading) return (
    <div className="flex-1 flex items-center justify-center min-h-screen bg-[#fcfdfe]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-6 h-6 border-2 border-blue-100 border-t-blue-500 rounded-full animate-spin" />
        <span className="text-[10px] font-normal text-black uppercase tracking-widest">Updating...</span>
      </div>
    </div>
  );

  if (error || !fleet) return (
    <div className="flex-1 flex items-center justify-center min-h-screen bg-[#fcfdfe] p-8">
      <div className="max-w-md w-full bg-white p-6 rounded-xl border border-slate-100 text-center shadow-lg">
        <AlertTriangle size={32} className="text-rose-500 mx-auto mb-4" />
        <button onClick={fetchFleet} className="px-4 py-1.5 bg-blue-600 text-white rounded-md text-xs font-normal">Retry</button>
      </div>
    </div>
  );

  const { vehicleStats, todayChecks, filters } = fleet;

  return (
    <div className="flex-1 bg-[#fcfdfe] p-4 flex flex-col gap-4 min-h-screen">
      
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-normal text-black tracking-tight">System Overview</h1>
          <p className="text-xs text-black mt-1 font-normal opacity-70">Real-time intelligence across your fleet operations.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          <CustomSelect value={entityType} onChange={setEntityType} options={['Vehicles', 'Assets (trailers only)']} placeholder="Vehicles" />
          <CustomSelect value={region} onChange={setRegion} options={filters.regions} placeholder="All regions" />
          <CustomSelect value={category || ''} onChange={setCategory} options={['HGV', 'Non-HGV']} placeholder="Category" />
          <CustomSelect value={subCategory} onChange={setSubCategory} options={[]} placeholder="Sub Category" />
          <button 
            onClick={fetchFleet} 
            className="h-10 px-3 bg-[#4f46e5] text-white text-xs font-normal hover:bg-[#4338ca] transition-all shadow-sm flex items-center gap-1.5"
          >
            <RotateCcw size={12} /> Sync
          </button>
        </div>
      </div>

      {/* Top Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        <OverviewCard subtitle="FLEET" value={vehicleStats.total} label="VEHICLES" icon={Car} color="text-blue-500" bgClass="bg-[#f0f7ff]" />
        <OverviewCard subtitle="STOCK" value={vehicleStats.assets || 25} label="ASSETS" icon={Database} color="text-indigo-500" bgClass="bg-[#f5f3ff]" />
        <OverviewCard subtitle="SAFETY" value={vehicleStats.incidents || 4} label="INCIDENTS" icon={AlertTriangle} color="text-rose-500" bgClass="bg-[#fff1f2]" />
        <OverviewCard subtitle="WORKS" value={vehicleStats.other} label="MAINTENANCE" icon={SettingsIcon} color="text-amber-500" bgClass="bg-[#fffbeb]" />
        <OverviewCard subtitle="HEALTH" value={`${Math.round(parseFloat(todayChecks.checkedPct))}%`} label="EFFICIENCY" icon={ShieldCheck} color="text-emerald-500" bgClass="bg-[#f0fdf4]" />
        <OverviewCard subtitle="ACTIVE" value={vehicleStats.staff || 24} label="STAFF" icon={Users} color="text-purple-500" bgClass="bg-[#faf5ff]" />
      </div>

      {/* Charts Area */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-normal text-black">Activity Trends</h3>
              <p className="text-[9px] font-normal text-black uppercase tracking-widest mt-0.5">INSPECTIONS & MAINTENANCE LOG</p>
            </div>
          </div>
          <div className="h-[250px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <BarChart 
                data={[
                  { day: 'Wed', inspections: 40, incidents: 0, maintenance: 0 },
                  { day: 'Thu', inspections: 40, incidents: 0, maintenance: 0 },
                  { day: 'Fri', inspections: 0, incidents: 0, maintenance: 0 },
                  { day: 'Sat', inspections: 0, incidents: 0, maintenance: 3 },
                  { day: 'Sun', inspections: 0, incidents: 0, maintenance: 0 },
                  { day: 'Mon', inspections: 0, incidents: 0, maintenance: 0 },
                  { day: 'Tue', inspections: 0, incidents: 0, maintenance: 0 },
                ]} 
                margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                barGap={4}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 'normal', fill: '#000000' }}
                  padding={{ left: 20, right: 20 }}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'normal', fill: '#000000' }} />
                <Tooltip />
                <Bar dataKey="inspections" fill="#4f46e5" radius={[2, 2, 0, 0]} barSize={10} />
                <Bar dataKey="incidents" fill="#f43f5e" radius={[2, 2, 0, 0]} barSize={10} />
                <Bar dataKey="maintenance" fill="#f59e0b" radius={[2, 2, 0, 0]} barSize={10} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col">
          <h3 className="text-base font-normal text-black mb-4">Fleet Status</h3>
          <div className="flex-1 flex items-center justify-center relative min-h-[200px] min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <PieChart>
                <Pie 
                  data={vehicleStats.pieData} 
                  dataKey="value" 
                  innerRadius={50} 
                  outerRadius={75} 
                  paddingAngle={5}
                  stroke="none"
                >
                  {vehicleStats.pieData.map((e: any, i: number) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-around mt-2 pt-2 border-t border-slate-50">
            {vehicleStats.pieData.map((item: any) => (
              <div key={item.name} className="flex flex-col items-center gap-0.5">
                <span className="text-[9px] font-normal text-black uppercase">{item.name}</span>
                <span className="text-base font-normal text-black">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Compliance Tables */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 pb-4">
        
        <div className="bg-white rounded-none border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h3 className="text-[10px] font-normal text-black uppercase tracking-widest">Upcoming Inspections</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-white h-10">
                  <th className="px-4 py-2 text-left text-[10px] font-normal text-black uppercase border border-slate-200">Type</th>
                  <th className="px-3 py-2 text-center text-[10px] font-normal text-black uppercase border border-slate-200">Passed</th>
                  <th className="px-3 py-2 text-center text-[10px] font-normal text-black uppercase border border-slate-200">Next 7D</th>
                  <th className="px-3 py-2 text-center text-[10px] font-normal text-black uppercase border border-slate-200">8-14D</th>
                </tr>
              </thead>
              <tbody>
                {(fleet.upcomingInspections || []).map((row: any) => (
                  <tr key={row.label} className="hover:bg-slate-50 h-7">
                    <td className="px-4 py-1 text-[10px] font-normal text-black border border-slate-200">{row.label}</td>
                    <td className="px-3 py-1 text-center text-[10px] font-normal text-black border border-slate-200">{row.passed}</td>
                    <td className="px-3 py-1 text-center text-[10px] font-normal text-black border border-slate-200">{row.next7}</td>
                    <td className="px-3 py-1 text-center text-[10px] font-normal text-black border border-slate-200">{row.next8_14}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-none border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
            <h3 className="text-[10px] font-normal text-black uppercase tracking-widest">Compliance Expiries</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-white h-10">
                  <th className="px-4 py-2 text-left text-[10px] font-normal text-black uppercase border border-slate-200">Type</th>
                  <th className="px-3 py-2 text-center text-[10px] font-normal text-black uppercase border border-slate-200">Passed</th>
                  <th className="px-3 py-2 text-center text-[10px] font-normal text-black uppercase border border-slate-200">Next 7D</th>
                  <th className="px-3 py-2 text-center text-[10px] font-normal text-black uppercase border border-slate-200">8-14D</th>
                </tr>
              </thead>
              <tbody>
                {(fleet.upcomingExpiries || []).map((row: any) => (
                  <tr key={row.label} className="hover:bg-slate-50 h-7">
                    <td className="px-4 py-1 text-[10px] font-normal text-black border border-slate-200">{row.label}</td>
                    <td className="px-3 py-1 text-center text-[10px] font-normal text-black border border-slate-200">{row.passed}</td>
                    <td className="px-3 py-1 text-center text-[10px] font-normal text-black border border-slate-200">{row.next7}</td>
                    <td className="px-3 py-1 text-center text-[10px] font-normal text-black border border-slate-200">{row.next8_14}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
