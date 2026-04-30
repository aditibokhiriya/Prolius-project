import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Save, X, User as UserIcon, Mail, Phone, Shield, Bell, BookOpen, Clock, Activity, Trash2, Plus, Download, Eye, FileText } from 'lucide-react';
import * as XLSX from 'xlsx';
import { api } from '../utils/api';
import DynamicSelect from '../components/DynamicSelect';
import DateRangeSelect from '../components/DateRangeSelect';

type EditTab = 'details' | 'permissions' | 'notifications' | 'training' | 'vehicle-history' | 'asset-history';

const inp = "w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-900 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all bg-white";

// Dynamic data will be extracted from existing users or added via UI
// Dynamic data will be extracted from existing users or added via UI

const FormRow = ({ label, required = false, children, extra }: any) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-[10px] font-semibold text-slate-800 uppercase tracking-widest">
      {label}{required && <span className="text-rose-500 ml-0.5">*</span>}
    </label>
    <div className="flex items-center gap-2">
      <div className="flex-1 relative">{children}</div>
      {extra}
    </div>
  </div>
);

const RadioGroup = ({ name, value, onChange, opts }: any) => (
  <div className="flex items-center gap-5">
    {opts.map((o: any) => (
      <label key={o.val} className="flex items-center gap-2 cursor-pointer group">
        <div className="relative flex items-center justify-center w-4 h-4">
          <input type="radio" name={name} value={o.val} checked={value === o.val}
            onChange={() => onChange(name, o.val)}
            className="appearance-none w-4 h-4 rounded-full border-2 border-slate-300 checked:border-blue-600 checked:bg-blue-600 transition-all cursor-pointer" />
          {value === o.val && <div className="absolute w-1.5 h-1.5 rounded-full bg-white pointer-events-none" />}
        </div>
        <span className="text-[12px] text-slate-800 group-hover:text-slate-900">{o.lab}</span>
      </label>
    ))}
  </div>
);

const SectionTitle = ({ title }: { title: string }) => (
  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mt-4 mb-0">
    <div className="px-5 py-2.5 bg-blue-50 border-b border-blue-100">
      <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">{title}</h3>
    </div>
  </div>
);

const TI = ({ name, value, onChange, type = 'text', placeholder = '' }: any) => (
  <input type={type} value={value ?? ''} onChange={e => onChange(name, e.target.value)}
    className={inp} placeholder={placeholder} spellCheck={false} />
);

const TS = ({ name, value, onChange, opts, placeholder = 'â€” Select â€”' }: any) => (
  <select value={value ?? ''} onChange={e => onChange(name, e.target.value)}
    className={inp + " appearance-none cursor-pointer focus:outline-none"}>
    <option value="">{placeholder}</option>
    {opts.map((o: string) => <option key={o} value={o}>{o}</option>)}
  </select>
);

const safeDate = (v: any) => {
  if (!v) return '';
  try {
    const d = new Date(v);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch { return ''; }
};
const dateVal = (v: any) => v ? new Date(v).toISOString().split('T')[0] : '';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];

// â”€â”€ Full Custom Calendar Picker â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const DatePicker = ({ name, value, onChange }: any) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const today = new Date();
  const [viewYear, setViewYear] = useState(value ? new Date(value).getFullYear() : today.getFullYear());
  const [viewMonth, setViewMonth] = useState(value ? new Date(value).getMonth() : today.getMonth());

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  // Sync view when value changes externally
  useEffect(() => {
    if (value) { setViewYear(new Date(value).getFullYear()); setViewMonth(new Date(value).getMonth()); }
  }, [value]);

  const prevMonth = () => { if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y-1); } else setViewMonth(m => m-1); };
  const nextMonth = () => { if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y+1); } else setViewMonth(m => m+1); };

  // Build calendar grid
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth+1, 0).getDate();
  const daysInPrev = new Date(viewYear, viewMonth, 0).getDate();
  const cells: { day: number; month: 'prev'|'cur'|'next' }[] = [];
  for (let i = firstDay-1; i >= 0; i--) cells.push({ day: daysInPrev-i, month: 'prev' });
  for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, month: 'cur' });
  let next = 1;
  while (cells.length % 7 !== 0) cells.push({ day: next++, month: 'next' });

  const selectedDate = value ? new Date(value) : null;
  const isSelected = (cell: any) => cell.month === 'cur' && selectedDate &&
    selectedDate.getFullYear() === viewYear && selectedDate.getMonth() === viewMonth && selectedDate.getDate() === cell.day;
  const isToday = (cell: any) => cell.month === 'cur' &&
    today.getFullYear() === viewYear && today.getMonth() === viewMonth && today.getDate() === cell.day;

  const selectDay = (cell: any) => {
    if (cell.month === 'prev') { prevMonth(); return; }
    if (cell.month === 'next') { nextMonth(); return; }
    const d = new Date(viewYear, viewMonth, cell.day);
    onChange(name, d.toISOString().split('T')[0]);
    setOpen(false);
  };

  return (
    <div className="relative w-full" ref={ref}>
      <button type="button" onClick={() => setOpen(v => !v)}
        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] text-left flex items-center justify-between bg-white hover:border-blue-400 transition-all outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100">
        <span className={value ? 'text-slate-900' : 'text-slate-400'}>{value ? safeDate(value) : 'Select date'}</span>
        <svg className="w-3.5 h-3.5 text-blue-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </button>

      {open && (
        <div className="fixed inset-0 z-[700]" onClick={() => setOpen(false)}>
          <div 
            className="fixed bg-white border border-slate-200 rounded-xl shadow-2xl w-[240px] overflow-hidden"
            style={{
              top: ref.current ? ref.current.getBoundingClientRect().bottom + 4 : 200,
              left: ref.current ? ref.current.getBoundingClientRect().left : 100,
            }}
            onClick={e => e.stopPropagation()}
          >
          {/* Header */}
          <div className="flex items-center justify-between px-3 py-2 bg-slate-50 border-b border-slate-100">
            <button type="button" onClick={prevMonth} className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-slate-200 text-slate-500 text-[13px] font-bold transition-all">«</button>
            <span className="text-[12px] font-semibold text-slate-700">{MONTHS[viewMonth]} {viewYear}</span>
            <button type="button" onClick={nextMonth} className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-slate-200 text-slate-500 text-[13px] font-bold transition-all">»</button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 px-2 pt-2 pb-0.5">
            {DAYS.map(d => <div key={d} className="text-center text-[10px] font-semibold text-slate-400 py-0.5">{d}</div>)}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 px-2 pb-1">
            {cells.map((cell, i) => (
              <button key={i} type="button" onClick={() => selectDay(cell)}
                className={`aspect-square flex items-center justify-center rounded-lg text-[11px] transition-all m-px
                  ${cell.month !== 'cur' ? 'text-slate-300' : ''}
                  ${isSelected(cell) ? 'bg-blue-500 text-white font-semibold shadow-sm shadow-blue-200' : ''}
                  ${isToday(cell) && !isSelected(cell) ? 'border border-blue-400 text-blue-600 font-semibold' : ''}
                  ${cell.month === 'cur' && !isSelected(cell) && !isToday(cell) ? 'text-slate-600 hover:bg-blue-50 hover:text-blue-600' : ''}
                `}>
                {cell.day}
              </button>
            ))}
          </div>

          {/* Clear */}
          <div className="px-2 pb-2">
            <button type="button" onClick={() => { onChange(name, null); setOpen(false); }}
              className="w-full py-1.5 text-[11px] font-semibold text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all">
              Clear
            </button>
          </div>
          </div>
        </div>
      )}
    </div>
  );
};

// â”€â”€ Add Company Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const AddCompanyModal = ({ onClose, onAdd }: any) => {
  const [name, setName] = useState('');
  return (
    <div className="fixed inset-0 z-[800] flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6 border border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[14px] font-semibold text-slate-800">Add Company</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400"><X size={16}/></button>
        </div>
        <input autoFocus value={name} onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key==='Enter' && name.trim() && onAdd(name.trim())}
          className={inp + " mb-4"} placeholder="Company name" />
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-600 hover:bg-slate-50">Cancel</button>
          <button onClick={() => name.trim() && onAdd(name.trim())} disabled={!name.trim()}
            className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-[12px] font-semibold hover:bg-blue-700 disabled:opacity-50">Add</button>
        </div>
      </div>
    </div>
  );
};

// â”€â”€ View All Companies Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const AllCompaniesModal = ({ companies, onClose, onDelete }: any) => (
  <div className="fixed inset-0 z-[800] flex items-center justify-center bg-black/30 backdrop-blur-sm">
    <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm border border-slate-200 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <h3 className="text-[14px] font-semibold text-slate-800">All Companies</h3>
        <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400"><X size={16}/></button>
      </div>
      <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
        {companies.length === 0 && <p className="text-center text-slate-400 text-[12px] py-8">No companies</p>}
        {companies.map((c: { _id: string; name: string }) => (
          <div key={c._id} className="flex items-center justify-between px-5 py-2.5 hover:bg-slate-50">
            <span className="text-[13px] text-slate-700">{c.name}</span>
            <button onClick={() => onDelete(c._id)} className="p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"><Trash2 size={14}/></button>
          </div>
        ))}
      </div>
      <div className="px-5 py-3 border-t border-slate-100">
        <button onClick={onClose} className="w-full py-2 bg-slate-100 text-slate-600 rounded-lg text-[12px] hover:bg-slate-200">Close</button>
      </div>
    </div>
  </div>
);

// â”€â”€ Password Reset Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const PasswordResetModal = ({ userId, userEmail, onClose }: any) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleReset = async () => {
    setError('');
    if (!newPassword || newPassword.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (newPassword !== confirm) { setError('Passwords do not match.'); return; }
    setIsLoading(true);
    try {
      await api.put(`/users/${userId}`, { password: newPassword });
      setDone(true);
    } catch {
      setError('Failed to reset password. Please try again.');
    } finally { setIsLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-[900] flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm border border-slate-200 overflow-hidden">
        <div className="bg-[#2563EB] px-4 py-2.5 flex items-center justify-between">
          <div className="flex flex-col">
            <h3 className="text-[13px] font-semibold text-white leading-tight">Password Reset</h3>
            <p className="text-blue-100 text-[11px] mt-0.5 leading-tight tracking-wide">{userEmail}</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded text-white transition-all"><X size={15} strokeWidth={2}/></button>
        </div>

        {done ? (
          <div className="p-6 text-center">
            <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-7 h-7 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-[14px] font-semibold text-slate-800 mb-1">Password Updated</p>
            <p className="text-[12px] text-slate-500 mb-4">The password has been reset successfully.</p>
            <button onClick={onClose} className="w-full py-2.5 bg-blue-600 text-white rounded-xl text-[12px] font-semibold hover:bg-blue-700 transition-all">Close</button>
          </div>
        ) : (
          <div className="p-5 flex flex-col gap-4">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest mb-1.5 block">New Password</label>
              <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-[13px] text-slate-700 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all"
                placeholder="Min. 6 characters" />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest mb-1.5 block">Confirm Password</label>
              <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleReset()}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-[13px] text-slate-700 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all"
                placeholder="Repeat password" />
            </div>
            {error && <p className="text-[12px] text-rose-500 bg-rose-50 px-3 py-2 rounded-lg">{error}</p>}
            <div className="flex gap-2 pt-1">
              <button onClick={onClose} className="flex-1 py-2.5 border border-slate-200 rounded-xl text-[12px] text-slate-600 hover:bg-slate-50 transition-all">Cancel</button>
              <button onClick={handleReset} disabled={isLoading}
                className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-[12px] font-semibold hover:bg-blue-700 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
                {isLoading && <Loader2 size={13} className="animate-spin" />}
                Reset Password
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// â”€â”€ Checkbox Helper UI â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const Checkbox = ({ label, checked, onChange }: any) => (
  <label className="flex items-center gap-2.5 cursor-pointer group w-full py-0.5">
    <input type="checkbox" className="hidden" checked={checked} onChange={e => onChange(e.target.checked)} />
    <div className={`w-4 h-4 min-w-[16px] rounded-[4px] border flex items-center justify-center transition-all ${checked ? 'bg-blue-600 border-blue-600' : 'border-slate-300 group-hover:border-blue-400 bg-white'}`}>
      {checked && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
    </div>
    <span className="text-[12px] text-slate-800 select-none group-hover:text-blue-700 transition-colors flex-1">{label}</span>
  </label>
);

const PermCard = ({ title, defaultOpen = false, children }: any) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-slate-200 rounded-xl bg-white shadow-sm overflow-hidden text-left">
      <button type="button" onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-5 py-3.5 bg-slate-50 hover:bg-slate-100 transition-colors border-b border-transparent font-semibold text-[13px] text-slate-800 outline-none focus:outline-none">
        {title}
        <span className={`transition-transform duration-200 ${open ? 'rotate-180 text-blue-600' : 'text-slate-400'}`}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
        </span>
      </button>
      {open && <div className="p-5 border-t border-slate-100 flex flex-col gap-3.5 bg-white">{children}</div>}
    </div>
  );
};

const PermLocationCard = ({ title, section, form, setPerm, setLocationPerm, getPerm, getLoc, ALL_LOCS }: any) => {
  return (
    <PermCard title={title}>
      <Checkbox label="All" checked={getPerm(section, 'all')} onChange={v => setPerm(section, 'all', v)} />
      <div className="h-px bg-slate-100 w-full my-1" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-y-3.5 gap-x-6">
        {ALL_LOCS.map((loc: string) => (
          <Checkbox key={loc} label={loc} checked={getLoc(section, loc)} onChange={v => setLocationPerm(section, loc, v)} />
        ))}
      </div>
    </PermCard>
  );
};

// â”€â”€ Role presets: auto-apply when role is selected â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const ALL_LOCS = ['Hebburn','Newport','Port Clarence','Selby','West Thurrock','Widnes'];
const allDesktop = { assetChecks:true, assetDefects:true, assetProfiles:true, assetSearch:true, contactList:true, dashboardStatistics:true, earnedRecognition:true, fleetPlanning:true, messaging:true, reportedIncidents:true, settings:true, userManagement:true, vehicleChecks:true, vehicleDefects:true, vehicleProfiles:true, vehicleSearch:true, workshops:true };
const noDesktop  = { assetChecks:false, assetDefects:false, assetProfiles:false, assetSearch:false, contactList:false, dashboardStatistics:false, earnedRecognition:false, fleetPlanning:false, messaging:false, reportedIncidents:false, settings:false, userManagement:false, vehicleChecks:false, vehicleDefects:false, vehicleProfiles:false, vehicleSearch:false, workshops:false };

const allNotifs = {
  defectAndStatusUpdates: { newDefectVehicles:true, newDefectAssets:true, vehicleUnsafe:true, newIncident:true, dailyDefectSummary:true },
  maintenanceSummary: { weeklyVehicle:true, weeklyAsset:true },
  maintenanceAndPlanning: { adrTest:true, annualService:true, cambeltChange:true, compressorService:true, invertorService:true, ladenBrakeTest:true, lolerTest:true, motExpiry:true, serviceDistance:true, serviceTime:true, pmiReminder:true, ptoService:true, tachoCalibration:true, tankTest:true, taxExpiry:true },
};

const noNotifs = {
  defectAndStatusUpdates: { newDefectVehicles:false, newDefectAssets:false, vehicleUnsafe:false, newIncident:false, dailyDefectSummary:false },
  maintenanceSummary: { weeklyVehicle:false, weeklyAsset:false },
  maintenanceAndPlanning: { adrTest:false, annualService:false, cambeltChange:false, compressorService:false, invertorService:false, ladenBrakeTest:false, lolerTest:false, motExpiry:false, serviceDistance:false, serviceTime:false, pmiReminder:false, ptoService:false, tachoCalibration:false, tankTest:false, taxExpiry:false },
};

const ROLE_PRESETS: Record<string, any> = {
  'Super admin': {
    permissions: {
      desktopAccess: allDesktop,
      reportsAccess: { all:true, reports:true, downloads:true, automatedReportSettings:true },
      mobileAccess: { appAccess:true },
      messagingPermissions: { all:true, locations: ALL_LOCS },
      workshopsPermission: true,
      vehiclePermissions: { all:true, locations: ALL_LOCS },
      assetPermissions: { all:true, locations: ALL_LOCS },
    },
    notifications: allNotifs
  },
  'Line manager access': {
    permissions: {
      desktopAccess: { ...noDesktop, assetProfiles:true, assetSearch:true, contactList:true, dashboardStatistics:true, messaging:true, reportedIncidents:true, userManagement:true, vehicleProfiles:true, vehicleSearch:true },
      reportsAccess: { all:false, reports:true, downloads:true, automatedReportSettings:false },
      mobileAccess: { appAccess:true },
      messagingPermissions: { all:false, locations: [] },
      workshopsPermission: false,
      vehiclePermissions: { all:false, locations: [] },
      assetPermissions: { all:false, locations: [] },
    },
    notifications: {
      ...noNotifs,
      defectAndStatusUpdates: { ...noNotifs.defectAndStatusUpdates, dailyDefectSummary:true },
      maintenanceSummary: { weeklyVehicle:true, weeklyAsset:true }
    }
  },
  'General user': {
    permissions: {
      desktopAccess: { ...noDesktop, assetSearch:true, contactList:true, dashboardStatistics:true, vehicleSearch:true },
      reportsAccess: { all:false, reports:false, downloads:false, automatedReportSettings:false },
      mobileAccess: { appAccess:true },
      messagingPermissions: { all:false, locations: [] },
      workshopsPermission: false,
      vehiclePermissions: { all:false, locations: [] },
      assetPermissions: { all:false, locations: [] },
    },
    notifications: noNotifs
  },
  'App access only': {
    permissions: {
      desktopAccess: noDesktop,
      reportsAccess: { all:false, reports:false, downloads:false, automatedReportSettings:false },
      mobileAccess: { appAccess:true },
      messagingPermissions: { all:false, locations: [] },
      workshopsPermission: false,
      vehiclePermissions: { all:false, locations: [] },
      assetPermissions: { all:false, locations: [] },
    },
    notifications: {
      ...noNotifs,
      defectAndStatusUpdates: { ...noNotifs.defectAndStatusUpdates, newDefectVehicles:true, newDefectAssets:true },
      maintenanceSummary: { weeklyVehicle:true, weeklyAsset:true },
      maintenanceAndPlanning: { 
        ...noNotifs.maintenanceAndPlanning,
        adrTest:true, annualService:true, compressorService:true, motExpiry:true, pmiReminder:true, ptoService:true, tachoCalibration:true, tankTest:true, taxExpiry:true
      },
      dvsaEarnedRecognition: { maintenanceAndSafety:true }
    }
  },
  'User information only': {
    permissions: {
      desktopAccess: { ...noDesktop, userManagement:true },
      reportsAccess: { all:false, reports:false, downloads:false, automatedReportSettings:false },
      mobileAccess: { appAccess:false },
      messagingPermissions: { all:false, locations: [] },
      workshopsPermission: false,
      vehiclePermissions: { all:false, locations: [] },
      assetPermissions: { all:false, locations: [] },
    },
    notifications: noNotifs
  },
  'Bespoke access': null,
};

const RoleSelection = ({ role, onRoleChange }: any) => (
  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-4">
    <div className="px-5 py-2.5 border-b border-blue-100 bg-blue-50">
      <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Role Selection</h3>
    </div>
    <div className="p-4 max-w-sm">
      <DynamicSelect 
        value={role} 
        onChange={onRoleChange}
        options={[
          'App access only', 'Bespoke access', 'General user', 'Line manager access', 'Super admin', 'User information only'
        ].map(r => ({ id: r, label: r }))}
        placeholder="Select Role"
      />
    </div>
  </div>
);

// â”€â”€ Permissions Content Component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const PermissionsContent = ({ form, setForm, set, handleSaveWrapper }: any) => {
  const setPerm = (section: string, field: string, val: any) => {
    setForm((p: any) => ({
      ...p,
      permissions: {
        ...(p.permissions || {}),
        [section]: {
          ...(p.permissions?.[section] || {}),
          [field]: val
        }
      }
    }));
  };

  const setLocationPerm = (section: string, location: string, isChecked: boolean) => {
    setForm((p: any) => {
      const current = p.permissions?.[section]?.locations || [];
      const newLocs = isChecked ? [...current, location] : current.filter((l: string) => l !== location);
      return {
        ...p,
        permissions: {
          ...(p.permissions || {}),
          [section]: {
            ...(p.permissions?.[section] || {}),
            locations: newLocs
          }
        }
      };
    });
  };

  const getPerm = (section: string, field: string) => form.permissions?.[section]?.[field] || false;
  const getLoc = (section: string, location: string) => (form.permissions?.[section]?.locations || []).includes(location);

  const handleRoleChange = (v: string) => {
    const preset = ROLE_PRESETS[v];
    if (preset) {
      setForm((p: any) => ({ 
        ...p, 
        role: v, 
        permissions: preset.permissions,
        notifications: preset.notifications
      }));
    } else {
      setForm((p:any) => ({ ...p, role: v }));
    }
  };

  return (
    <div className="pb-12 text-left">
      <RoleSelection role={form.role} onRoleChange={handleRoleChange} />

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-4">
        <div className="px-5 py-2.5 border-b border-blue-100 bg-blue-50">
          <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Desktop Access</h3>
        </div>
        <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-y-3 gap-x-6">
          <Checkbox label="Asset checks" checked={getPerm('desktopAccess', 'assetChecks')} onChange={v => setPerm('desktopAccess', 'assetChecks', v)} />
          <Checkbox label="Asset defects" checked={getPerm('desktopAccess', 'assetDefects')} onChange={v => setPerm('desktopAccess', 'assetDefects', v)} />
          <Checkbox label="Asset profiles" checked={getPerm('desktopAccess', 'assetProfiles')} onChange={v => setPerm('desktopAccess', 'assetProfiles', v)} />
          <Checkbox label="Asset search" checked={getPerm('desktopAccess', 'assetSearch')} onChange={v => setPerm('desktopAccess', 'assetSearch', v)} />
          <Checkbox label="Contact list" checked={getPerm('desktopAccess', 'contactList')} onChange={v => setPerm('desktopAccess', 'contactList', v)} />
          <Checkbox label="Dashboard (statistics)" checked={getPerm('desktopAccess', 'dashboardStatistics')} onChange={v => setPerm('desktopAccess', 'dashboardStatistics', v)} />
          <Checkbox label="Earned recognition" checked={getPerm('desktopAccess', 'earnedRecognition')} onChange={v => setPerm('desktopAccess', 'earnedRecognition', v)} />
          <Checkbox label="Fleet planning" checked={getPerm('desktopAccess', 'fleetPlanning')} onChange={v => setPerm('desktopAccess', 'fleetPlanning', v)} />
          <Checkbox label="Messaging" checked={getPerm('desktopAccess', 'messaging')} onChange={v => setPerm('desktopAccess', 'messaging', v)} />
          <Checkbox label="Reported incidents" checked={getPerm('desktopAccess', 'reportedIncidents')} onChange={v => setPerm('desktopAccess', 'reportedIncidents', v)} />
          <Checkbox label="Settings" checked={getPerm('desktopAccess', 'settings')} onChange={v => setPerm('desktopAccess', 'settings', v)} />
          <Checkbox label="User management" checked={getPerm('desktopAccess', 'userManagement')} onChange={v => setPerm('desktopAccess', 'userManagement', v)} />
          <Checkbox label="Vehicle checks" checked={getPerm('desktopAccess', 'vehicleChecks')} onChange={v => setPerm('desktopAccess', 'vehicleChecks', v)} />
          <Checkbox label="Vehicle defects" checked={getPerm('desktopAccess', 'vehicleDefects')} onChange={v => setPerm('desktopAccess', 'vehicleDefects', v)} />
          <Checkbox label="Vehicle profiles" checked={getPerm('desktopAccess', 'vehicleProfiles')} onChange={v => setPerm('desktopAccess', 'vehicleProfiles', v)} />
          <Checkbox label="Vehicle search" checked={getPerm('desktopAccess', 'vehicleSearch')} onChange={v => setPerm('desktopAccess', 'vehicleSearch', v)} />
          <Checkbox label="Workshops" checked={getPerm('desktopAccess', 'workshops')} onChange={v => setPerm('desktopAccess', 'workshops', v)} />
        </div>
      </div>

      <div className="space-y-4 pt-4">
        <PermCard title="Reports">
          <Checkbox label="All" checked={getPerm('reportsAccess', 'all')} onChange={v => setPerm('reportsAccess', 'all', v)} />
          <Checkbox label="Reports" checked={getPerm('reportsAccess', 'reports')} onChange={v => setPerm('reportsAccess', 'reports', v)} />
          <Checkbox label="Downloads" checked={getPerm('reportsAccess', 'downloads')} onChange={v => setPerm('reportsAccess', 'downloads', v)} />
          <Checkbox label="Automated report settings (select 'Reports' to activate)" checked={getPerm('reportsAccess', 'automatedReportSettings')} onChange={v => setPerm('reportsAccess', 'automatedReportSettings', v)} />
        </PermCard>

        <PermCard title="Mobile access" defaultOpen>
          <Checkbox label="App access" checked={getPerm('mobileAccess', 'appAccess')} onChange={v => setPerm('mobileAccess', 'appAccess', v)} />
        </PermCard>

        <PermLocationCard title="Messaging permissions" section="messagingPermissions" form={form} setPerm={setPerm} setLocationPerm={setLocationPerm} getPerm={getPerm} getLoc={getLoc} ALL_LOCS={ALL_LOCS} />
        
        <PermCard title="Workshops permission">
          <Checkbox label="Check the box to add this user to the Workshops section" checked={form.permissions?.workshopsPermission || false} onChange={v => setForm((p:any) => ({...p, permissions: {...p.permissions, workshopsPermission: v}}))} />
        </PermCard>

        <PermLocationCard title="Vehicle permissions" section="vehiclePermissions" form={form} setPerm={setPerm} setLocationPerm={setLocationPerm} getPerm={getPerm} getLoc={getLoc} ALL_LOCS={ALL_LOCS} />
        <PermLocationCard title="Asset permissions" section="assetPermissions" form={form} setPerm={setPerm} setLocationPerm={setLocationPerm} getPerm={getPerm} getLoc={getLoc} ALL_LOCS={ALL_LOCS} />
      </div>
      
      {handleSaveWrapper}
    </div>
  );
};

// â”€â”€ Notifications Content Component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const NotificationsContent = ({ form, setForm, handleSaveWrapper }: any) => {
  const setNotif = (section: string, field: string, val: any) => {
    setForm((p: any) => ({
      ...p,
      notifications: {
        ...(p.notifications || {}),
        [section]: {
          ...(p.notifications?.[section] || {}),
          [field]: val
        }
      }
    }));
  };

  const getNotif = (section: string, field: string) => form.notifications?.[section]?.[field] || false;

  const handleRoleChange = (v: string) => {
    const preset = ROLE_PRESETS[v];
    if (preset) {
      setForm((p: any) => ({ 
        ...p, 
        role: v, 
        permissions: preset.permissions,
        notifications: preset.notifications
      }));
    } else {
      setForm((p:any) => ({ ...p, role: v }));
    }
  };

  return (
    <div className="pb-12 text-left space-y-4 pt-4">
      <PermCard title="Defect and status updates" defaultOpen>
        <Checkbox label="New defect and status updates for vehicles" checked={getNotif('defectAndStatusUpdates', 'newDefectVehicles')} onChange={v => setNotif('defectAndStatusUpdates', 'newDefectVehicles', v)} />
        <Checkbox label="New defect and status updates for assets" checked={getNotif('defectAndStatusUpdates', 'newDefectAssets')} onChange={v => setNotif('defectAndStatusUpdates', 'newDefectAssets', v)} />
        <Checkbox label="Vehicle unsafe to operate (reported via a vehicle check or defect report)" checked={getNotif('defectAndStatusUpdates', 'vehicleUnsafe')} onChange={v => setNotif('defectAndStatusUpdates', 'vehicleUnsafe', v)} />
        <Checkbox label="New reported incident" checked={getNotif('defectAndStatusUpdates', 'newIncident')} onChange={v => setNotif('defectAndStatusUpdates', 'newIncident', v)} />
        <Checkbox label="Daily defect summary (in 'reported' status; sent every day @ 09:00am)" checked={getNotif('defectAndStatusUpdates', 'dailyDefectSummary')} onChange={v => setNotif('defectAndStatusUpdates', 'dailyDefectSummary', v)} />
      </PermCard>

      <PermCard title="Maintenance summary (based on vehicle and asset permissions):" defaultOpen>
        <Checkbox label="Weekly vehicle maintenance summary (sent every Thursday @ 09:00am)" checked={getNotif('maintenanceSummary', 'weeklyVehicle')} onChange={v => setNotif('maintenanceSummary', 'weeklyVehicle', v)} />
        <Checkbox label="Weekly asset maintenance summary (sent every Thursday @ 09:00am)" checked={getNotif('maintenanceSummary', 'weeklyAsset')} onChange={v => setNotif('maintenanceSummary', 'weeklyAsset', v)} />
      </PermCard>

      <PermCard title="Maintenance and planning notifications (nominated driver):">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-y-3.5 gap-x-6">
          <Checkbox label="ADR test reminder" checked={getNotif('maintenanceAndPlanning', 'adrTest')} onChange={v => setNotif('maintenanceAndPlanning', 'adrTest', v)} />
          <Checkbox label="Annual service reminder" checked={getNotif('maintenanceAndPlanning', 'annualService')} onChange={v => setNotif('maintenanceAndPlanning', 'annualService', v)} />
          <Checkbox label="Cambelt change reminder" checked={getNotif('maintenanceAndPlanning', 'cambeltChange')} onChange={v => setNotif('maintenanceAndPlanning', 'cambeltChange', v)} />
          <Checkbox label="Compressor service reminder" checked={getNotif('maintenanceAndPlanning', 'compressorService')} onChange={v => setNotif('maintenanceAndPlanning', 'compressorService', v)} />
          <Checkbox label="Invertor service reminder" checked={getNotif('maintenanceAndPlanning', 'invertorService')} onChange={v => setNotif('maintenanceAndPlanning', 'invertorService', v)} />
          <Checkbox label="Laden brake test reminder" checked={getNotif('maintenanceAndPlanning', 'ladenBrakeTest')} onChange={v => setNotif('maintenanceAndPlanning', 'ladenBrakeTest', v)} />
          <Checkbox label="LOLER test reminder" checked={getNotif('maintenanceAndPlanning', 'lolerTest')} onChange={v => setNotif('maintenanceAndPlanning', 'lolerTest', v)} />
          <Checkbox label="MOT expiry reminder" checked={getNotif('maintenanceAndPlanning', 'motExpiry')} onChange={v => setNotif('maintenanceAndPlanning', 'motExpiry', v)} />
          <Checkbox label="Service reminder (distance)" checked={getNotif('maintenanceAndPlanning', 'serviceDistance')} onChange={v => setNotif('maintenanceAndPlanning', 'serviceDistance', v)} />
          <Checkbox label="Service reminder (time)" checked={getNotif('maintenanceAndPlanning', 'serviceTime')} onChange={v => setNotif('maintenanceAndPlanning', 'serviceTime', v)} />
          <Checkbox label="PMI reminder" checked={getNotif('maintenanceAndPlanning', 'pmiReminder')} onChange={v => setNotif('maintenanceAndPlanning', 'pmiReminder', v)} />
          <Checkbox label="PTO service reminder" checked={getNotif('maintenanceAndPlanning', 'ptoService')} onChange={v => setNotif('maintenanceAndPlanning', 'ptoService', v)} />
          <Checkbox label="Tacho calibration reminder" checked={getNotif('maintenanceAndPlanning', 'tachoCalibration')} onChange={v => setNotif('maintenanceAndPlanning', 'tachoCalibration', v)} />
          <Checkbox label="Tank test reminder" checked={getNotif('maintenanceAndPlanning', 'tankTest')} onChange={v => setNotif('maintenanceAndPlanning', 'tankTest', v)} />
          <Checkbox label="Tax expiry reminder" checked={getNotif('maintenanceAndPlanning', 'taxExpiry')} onChange={v => setNotif('maintenanceAndPlanning', 'taxExpiry', v)} />
        </div>
      </PermCard>

      <PermCard title="New trailer added notifications:">
        <Checkbox label="New trailer notifications" checked={getNotif('newTrailerAdded', 'newTrailer')} onChange={v => setNotif('newTrailerAdded', 'newTrailer', v)} />
      </PermCard>

      <PermCard title="DVSA earned recognition:">
        <Checkbox label="DVSA maintenance and safety report" checked={getNotif('dvsaEarnedRecognition', 'maintenanceAndSafety')} onChange={v => setNotif('dvsaEarnedRecognition', 'maintenanceAndSafety', v)} />
      </PermCard>

      {handleSaveWrapper}
    </div>
  );
};

// â”€â”€ Training Modal Component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const AddTrainingModal = ({ onClose, onSave }: any) => {
  const [course, setCourse] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async () => {
    const finalCourse = course.trim() || (file ? file.name.replace(/\.[^/.]+$/, "") : '');
    if (!finalCourse) return alert("Course name or file is required");

    setIsUploading(true);
    try {
      let attachmentUrl = '';
      if (file) {
        console.log('--- STARTING FILE UPLOAD ---', file.name);
        const fd = new FormData();
        fd.append('file', file);
        const res = await api.post('/upload/file', fd);
        console.log('--- UPLOAD RESPONSE ---', res);
        attachmentUrl = res.url || res.data?.url || '';
        if (!attachmentUrl) throw new Error("Backend did not return a file URL");
      }
      
      const record = { 
        date: new Date().toISOString(), 
        course: finalCourse, 
        attachment: attachmentUrl,
        fileName: file ? file.name : ''
      };
      
      console.log('--- SAVING TRAINING RECORD ---', record);
      onSave(record);
      onClose();
    } catch (err: any) {
      console.error('Training Save Failed:', err);
      alert(err.message || "Failed to save training. Please check your connection.");
    } finally { setIsUploading(false); }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in shadow-2xl">
      <div className="bg-[#f8fafc] rounded-xl shadow-2xl w-full max-w-[650px] overflow-hidden flex flex-col text-left" style={{ border: 'none', outline: 'none', boxShadow: '0 20px 60px rgba(0,0,0,0.18)' }}>
        
        {/* Header - ReportActionModal style */}
        <div className="flex items-center justify-between px-5 py-3 bg-blue-700 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center">
              <BookOpen size={13} className="text-white" />
            </div>
            <div>
              <p className="text-[13px] font-semibold text-white leading-tight">Create New Training</p>
              <p className="text-[10px] text-blue-200 leading-tight">Add training record and attachment</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-white/20 rounded-lg text-white transition-all">
            <X size={15} strokeWidth={2} />
          </button>
        </div>
        
        {/* Content */}
        <div className="p-6 space-y-5 flex-1 overflow-y-auto max-h-[70vh] bg-[#f8fafc]">
          {/* Row 1: Course */}
          <div className="rounded-lg overflow-hidden" style={{ border: '1px solid #e2e8f0' }}>
            <div className="px-4 py-2 bg-[#eef0f8] rounded-t-lg">
              <span className="text-[11px] text-[#0f172a] uppercase tracking-wide font-semibold">Course Details</span>
            </div>
            <div className="p-4 bg-white">
              <div className="flex items-center gap-4">
                <label className="text-[12px] font-medium text-slate-700 w-[90px] shrink-0">Course*:</label>
                <input 
                  type="text" 
                  value={course} 
                  onChange={e => setCourse(e.target.value)}
                  placeholder="Enter course name"
                  className="flex-1 px-3 py-1.5 bg-[#f1f3f9] rounded-lg text-[11px] text-[#0f172a] outline-none focus:ring-1 focus:ring-blue-300 transition-all" 
                />
              </div>
            </div>
          </div>
          
          {/* Row 2: Attachment Area */}
          <div className="rounded-lg overflow-hidden" style={{ border: '1px solid #e2e8f0' }}>
            <div className="px-4 py-2 bg-[#eef0f8] rounded-t-lg">
              <span className="text-[11px] text-[#0f172a] uppercase tracking-wide font-semibold">Attachment</span>
            </div>
            <div className="p-4 bg-white space-y-4">
              <div 
                onClick={() => fileInputRef.current?.click()} 
                className="w-full h-[160px] border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-all hover:border-blue-300 group"
              >
                 <input type="file" className="hidden" ref={fileInputRef} onChange={e => {
                   if (e.target.files && e.target.files[0]) {
                     const f = e.target.files[0];
                     setFile(f);
                     if (!course.trim()) setCourse(f.name.replace(/\.[^/.]+$/, ""));
                   }
                 }} />
                 <span className="text-[32px] font-light text-slate-600 mb-1 group-hover:scale-110 transition-transform">+Add file</span>
                 <span className="text-[12px] text-slate-400">Click or drop your file here to upload</span>
              </div>

              <div className="w-full border-t border-slate-100 pt-3">
                 <table className="w-full text-left">
                   <thead>
                     <tr className="bg-[#eef0f8]">
                       <th className="py-2 px-3 text-[11px] font-semibold text-[#0f172a] w-[100px]">Preview</th>
                       <th className="py-2 px-3 text-[11px] font-semibold text-[#0f172a]">Document Name</th>
                       <th className="py-2 px-3 text-[11px] font-semibold text-[#0f172a] text-right">Actions</th>
                     </tr>
                   </thead>
                   <tbody>
                     {!file ? (
                       <tr>
                         <td colSpan={3} className="py-8 text-center text-slate-400 italic text-[11px]">No file selected</td>
                       </tr>
                     ) : (
                       <tr className="animate-fade-in border-b border-slate-50 last:border-0">
                         <td className="py-3 px-3">
                           <div className="w-8 h-8 bg-blue-50 rounded flex items-center justify-center text-blue-500">
                             <FileText size={16} />
                           </div>
                         </td>
                         <td className="py-3 px-3 text-[11px] font-medium text-[#0f172a] break-all pr-4">{file.name}</td>
                         <td className="py-3 px-3 text-right">
                           <button onClick={() => setFile(null)} className="p-1.5 text-slate-400 hover:text-rose-600 transition-all"><Trash2 size={14} /></button>
                         </td>
                       </tr>
                     )}
                   </tbody>
                 </table>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Buttons - ReportActionModal style */}
        <div className="flex items-center justify-end gap-2 px-5 py-3 bg-[#f8fafc]" style={{ borderTop: '1px solid #e2e8f0' }}>
          <button 
            onClick={onClose} 
            className="px-5 py-1.5 text-[11px] text-[#0f172a] bg-[#f1f3f9] rounded-full hover:bg-slate-200 transition-all"
          >
            Cancel
          </button>
          <button 
            onClick={handleUpload} 
            disabled={isUploading || (!file && !course.trim())}
            className="px-5 py-1.5 text-[11px] text-white bg-blue-700 rounded-full hover:bg-blue-800 active:scale-95 transition-all disabled:opacity-60 flex items-center gap-1.5"
          >
            {isUploading && <Loader2 size={11} className="animate-spin" />}
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

// â”€â”€ Training Content Component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const TrainingContent = ({ form, setForm, handleSaveWrapper }: any) => {
  const [showAdd, setShowAdd] = useState(false);
  const history = form.trainingHistory || [];

  const handleAdd = (record: any) => {
    setForm((p: any) => ({ ...p, trainingHistory: [...(p.trainingHistory || []), record] }));
  };

  const handleDelete = (index: number) => {
    setForm((p: any) => ({ ...p, trainingHistory: p.trainingHistory.filter((_:any, i:number) => i !== index) }));
  };

  return (
    <div className="pb-12 text-left animate-fade-in shadow-sm rounded-xl overflow-hidden border border-slate-200 bg-white mt-4">
      <div className="flex justify-between items-center bg-white border-b border-slate-200 px-6 py-4">
         <h3 className="font-semibold text-slate-800 text-[15px]">Training</h3>
         <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-[12px] font-semibold text-slate-600 shadow-sm hover:bg-slate-50 transition-all">
           <Plus size={14} /> Add new training
         </button>
      </div>
      <div className="overflow-x-auto min-h-[300px]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50">
              <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-700 uppercase tracking-widest border border-slate-200">Date</th>
              <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-700 uppercase tracking-widest border border-slate-200">Course</th>
              <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-700 uppercase tracking-widest border border-slate-200">Attachment</th>
              <th className="px-5 py-3 text-right text-[11px] font-semibold text-slate-700 uppercase tracking-widest border border-slate-200">Actions</th>
            </tr>
          </thead>
          <tbody>
            {history.length === 0 ? (
              <tr><td colSpan={4} className="py-16 text-center text-slate-400 font-medium border border-slate-200">No information available</td></tr>
            ) : history.map((item: any, i: number) => (
              <tr key={i} className="hover:bg-slate-50/60 transition-colors">
                <td className="px-5 py-3 text-[12px] text-slate-700 border border-slate-200">{new Date(item.date).toLocaleDateString('en-GB')}</td>
                <td className="px-5 py-3 text-[12px] text-slate-800 font-medium border border-slate-200">{item.course}</td>
                <td className="px-5 py-3 text-[12px] text-slate-600 border border-slate-200">
                  {item.attachment ? (
                     <a href={item.attachment} target="_blank" rel="noreferrer" className="text-blue-600 hover:text-blue-700 font-medium underline underline-offset-2">View Document</a>
                  ) : <span className="text-slate-400 italic">None</span>}
                </td>
                <td className="px-5 py-3 text-[12px] text-slate-600 text-right border border-slate-200">
                  <button onClick={() => handleDelete(i)} className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded transition-all"><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="px-6">{handleSaveWrapper}</div>
      {showAdd && <AddTrainingModal onClose={() => setShowAdd(false)} onSave={handleAdd} />}
    </div>
  );
};

// â”€â”€ Vehicle History Content Component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const VehicleHistoryContent = ({ form }: any) => {
  const [filterPrivateUse, setFilterPrivateUse] = useState<string>('All');
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([null, null]);
  const [startDate, endDate] = dateRange;
  const [filteredData, setFilteredData] = useState<any[]>([]);

  const history = form.vehicleHistory || [];

  useEffect(() => {
    let result = [...history];

    if (filterPrivateUse !== 'All') {
      result = result.filter(item => item.privateUse === filterPrivateUse);
    }

    if (startDate) {
      result = result.filter(item => {
        const itemDate = new Date(item.fromDate || item.date);
        itemDate.setHours(0,0,0,0);
        const filterStart = new Date(startDate);
        filterStart.setHours(0,0,0,0);
        return itemDate >= filterStart;
      });
    }
    if (endDate) {
      result = result.filter(item => {
        const itemDate = new Date(item.toDate || item.date);
        itemDate.setHours(0,0,0,0);
        const filterEnd = new Date(endDate);
        filterEnd.setHours(23,59,59,999);
        return itemDate <= filterEnd;
      });
    }

    setFilteredData(result);
  }, [history, filterPrivateUse, startDate, endDate]);

  const handleExport = () => {
    const headers = ["Registration", "P11D Value", "Trade Up", "From Date", "To Date", "Duration", "Private Use"];
    
    const dataMatrix = [
      headers,
      ...filteredData.map(row => [
        row.registration || '',
        row.p11dValue || '',
        row.tradeUp || '',
        row.fromDate ? new Date(row.fromDate).toLocaleDateString('en-GB') : '',
        row.toDate ? new Date(row.toDate).toLocaleDateString('en-GB') : '',
        row.duration || '',
        row.privateUse || ''
      ])
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(dataMatrix);
    
    // Auto size columns
    worksheet['!cols'] = [
      { wch: 15 }, { wch: 12 }, { wch: 12 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 12 }
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Vehicle History");
    
    XLSX.writeFile(workbook, "Vehicle_History.xlsx");
  };

  return (
    <div className="pb-12 text-left animate-fade-in mt-4">
      {/* Filters Toolbar */}
      <div className="flex flex-wrap items-center gap-4 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div className="min-w-[200px]">
           <DynamicSelect 
              value={filterPrivateUse} 
              onChange={(v) => setFilterPrivateUse(v)} 
              options={[{id: 'All', label: 'Private use (All)'}, {id: 'Yes', label: 'Yes'}, {id: 'No', label: 'No'}]} 
           />
        </div>
        <div className="flex gap-2 items-center">
           <DateRangeSelect 
              startDate={startDate}
              endDate={endDate}
              onChange={setDateRange}
              onClear={() => setDateRange([null, null])}
           />
           <button onClick={() => { setFilterPrivateUse('All'); setDateRange([null, null]); }} title="Clear Filters" className="p-2 border border-slate-200 bg-white rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all"><X size={16} /></button>
        </div>
      </div>

      <div className="shadow-sm rounded-xl overflow-hidden border border-slate-200 bg-white">
        <div className="flex justify-between items-center bg-white border-b border-slate-200 px-6 py-4">
           <h3 className="font-semibold text-slate-800 text-[15px]">Vehicle History</h3>
           <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 border border-slate-200 bg-white rounded-lg text-[12px] font-semibold text-slate-600 shadow-sm hover:bg-slate-50 transition-all">
             <Download size={14} /> Export
           </button>
        </div>
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-700 uppercase tracking-widest border border-slate-200">Registration</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-700 uppercase tracking-widest border border-slate-200">P11D Value</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-700 uppercase tracking-widest border border-slate-200">Trade Up</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-700 uppercase tracking-widest border border-slate-200">From Date</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-700 uppercase tracking-widest border border-slate-200">To Date</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-700 uppercase tracking-widest border border-slate-200">Duration</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-700 uppercase tracking-widest border border-slate-200">Private Use</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length === 0 ? (
                <tr><td colSpan={7} className="py-16 text-center text-slate-400 font-medium border border-slate-200">No information available</td></tr>
              ) : filteredData.map((item: any, i: number) => (
                <tr key={i} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-3 text-[12px] text-slate-800 font-medium border border-slate-200">{item.registration || '-'}</td>
                  <td className="px-5 py-3 text-[12px] text-slate-700 border border-slate-200">{item.p11dValue ? `£${item.p11dValue}` : '-'}</td>
                  <td className="px-5 py-3 text-[12px] text-slate-700 border border-slate-200">{item.tradeUp ? `£${item.tradeUp}` : '-'}</td>
                  <td className="px-5 py-3 text-[12px] text-slate-700 border border-slate-200">{item.fromDate ? new Date(item.fromDate).toLocaleDateString('en-GB') : '-'}</td>
                  <td className="px-5 py-3 text-[12px] text-slate-700 border border-slate-200">{item.toDate ? new Date(item.toDate).toLocaleDateString('en-GB') : '-'}</td>
                  <td className="px-5 py-3 text-[12px] text-slate-700 border border-slate-200">{item.duration || '-'}</td>
                  <td className="px-5 py-3 text-[12px] text-slate-700 border border-slate-200">{item.privateUse || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// â”€â”€ Asset History Content Component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const AssetHistoryContent = ({ form }: any) => {
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([null, null]);
  const [startDate, endDate] = dateRange;
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 20;

  const history: any[] = form.assetHistory || [];

  const filteredData = history.filter(item => {
    if (startDate) {
      const d = new Date(item.fromDate || item.date); d.setHours(0,0,0,0);
      const s = new Date(startDate); s.setHours(0,0,0,0);
      if (d < s) return false;
    }
    if (endDate) {
      const d = new Date(item.toDate || item.date); d.setHours(0,0,0,0);
      const e = new Date(endDate); e.setHours(23,59,59,999);
      if (d > e) return false;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
  const pageData = filteredData.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleExport = () => {
    const headers = ['Asset Number', 'From Date', 'To Date', 'Duration'];
    const rows = filteredData.map(row => [
      row.assetNumber || '',
      row.fromDate ? new Date(row.fromDate).toLocaleDateString('en-GB') : '',
      row.toDate ? new Date(row.toDate).toLocaleDateString('en-GB') : '',
      row.duration || '',
    ]);
    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    worksheet['!cols'] = [{ wch: 18 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Asset History');
    XLSX.writeFile(workbook, 'Asset_History.xlsx');
  };

  return (
    <div className="pb-12 text-left animate-fade-in mt-4">
      {/* Date filter */}
      <div className="flex flex-wrap items-center gap-4 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div className="flex gap-2 items-center">
          <DateRangeSelect
            startDate={startDate}
            endDate={endDate}
            onChange={(d) => { setDateRange(d); setPage(1); }}
            onClear={() => { setDateRange([null, null]); setPage(1); }}
          />
          <button
            onClick={() => { setDateRange([null, null]); setPage(1); }}
            title="Clear Filters"
            className="p-2 border border-slate-200 bg-white rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Table card */}
      <div className="shadow-sm rounded-xl overflow-hidden border border-slate-200 bg-white">
        <div className="flex justify-between items-center bg-white border-b border-slate-200 px-6 py-4">
          <h3 className="font-semibold text-slate-800 text-[15px]">Asset History</h3>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 bg-white rounded-lg text-[12px] font-semibold text-slate-600 shadow-sm hover:bg-slate-50 transition-all"
          >
            <Download size={14} /> Export history
          </button>
        </div>

        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-700 uppercase tracking-widest border border-slate-200">Asset Number</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-700 uppercase tracking-widest border border-slate-200">From Date</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-700 uppercase tracking-widest border border-slate-200">To Date</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-700 uppercase tracking-widest border border-slate-200">Duration</th>
              </tr>
            </thead>
            <tbody>
              {pageData.length === 0 ? (
                <tr><td colSpan={4} className="py-16 text-center text-slate-400 font-medium border border-slate-200">No information available</td></tr>
              ) : pageData.map((item: any, i: number) => (
                <tr key={i} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-3 text-[12px] text-slate-800 font-medium border border-slate-200">{item.assetNumber || item.assetId || '-'}</td>
                  <td className="px-5 py-3 text-[12px] text-slate-700 border border-slate-200">{item.fromDate ? new Date(item.fromDate).toLocaleDateString('en-GB') : '-'}</td>
                  <td className="px-5 py-3 text-[12px] text-slate-700 border border-slate-200">{item.toDate ? new Date(item.toDate).toLocaleDateString('en-GB') : '-'}</td>
                  <td className="px-5 py-3 text-[12px] text-slate-700 border border-slate-200">{item.duration || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-end gap-2 px-6 py-3 border-t border-slate-100 bg-slate-50 text-[12px] text-slate-500">
          <span>Page</span>
          <span className="font-bold text-slate-700">{filteredData.length === 0 ? 0 : page}</span>
          <span>of {filteredData.length === 0 ? 0 : totalPages}</span>
          <button onClick={() => setPage(1)} disabled={page <= 1} className="p-1 rounded hover:bg-slate-200 disabled:opacity-30 transition-all">«</button>
          <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page <= 1} className="p-1 rounded hover:bg-slate-200 disabled:opacity-30 transition-all">‹</button>
          <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page >= totalPages} className="p-1 rounded hover:bg-slate-200 disabled:opacity-30 transition-all">›</button>
          <button onClick={() => setPage(totalPages)} disabled={page >= totalPages} className="p-1 rounded hover:bg-slate-200 disabled:opacity-30 transition-all">»</button>
          <span className="ml-2 text-slate-400">{PAGE_SIZE} / page</span>
        </div>
      </div>
    </div>
  );
};

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
const UserEdit: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'details';
  const setActiveTab = (tab: string) => setSearchParams({ tab });
  const [form, setForm] = useState<any>({});
  const [originalForm, setOriginalForm] = useState<any>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [companies, setCompanies] = useState<{ _id: string; name: string }[]>([]);
  const [costCentres, setCostCentres] = useState<{ _id: string; name: string }[]>([]);
  const [lookupData, setLookupData] = useState<any>({ 
    regions: [], 
    divisions: [], 
    locations: [], 
    costCentres: [], 
    lineManagers: [] 
  });
  const [showAddCompany, setShowAddCompany] = useState(false);
  const [showAllCompanies, setShowAllCompanies] = useState(false);
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [showAddCostCentre, setShowAddCostCentre] = useState(false);
  const [showAllCostCentres, setShowAllCostCentres] = useState(false);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    Promise.all([
      api.get(`/users/${id}`),
      api.get('/users').catch(() => []),
      api.get('/workshop-companies').catch(() => []),
      api.get('/cost-centres').catch(() => [])
    ]).then(([userData, usersData, companiesData, ccData]) => {
      setForm(userData);
      setOriginalForm(userData);
      setCompanies(companiesData);
      setCostCentres(ccData);
      const extract = (key: string) => Array.from(new Set(usersData.map((u: any) => u[key]).filter(Boolean))).sort() as string[];
      setLookupData({
        regions: extract('region'),
        divisions: extract('division'),
        locations: extract('location'),
        costCentres: ccData,
        lineManagers: usersData.map((u: any) => ({ id: u._id, label: `${u.firstName} ${u.lastName} (${u.email})` }))
      });
    }).catch(console.error).finally(() => setIsLoading(false));
  }, [id]);

  const set = (name: string, value: any) => setForm((p: any) => ({ ...p, [name]: value }));

  const handleUpdate = async () => {
    setIsSaving(true);
    try {
      const { _id, __v, createdAt, updatedAt, password, ...dataToSave } = form;
      console.log('Sending update to backend:', JSON.stringify(dataToSave, null, 2));
      await api.put(`/users/${id}`, dataToSave);
      alert('User updated successfully! ✅');
      navigate('/user-management');
    } catch (err: any) {
      console.error('Update failed', err);
      const msg = err.response?.data?.message || err.message || 'Failed to update. Please check the backend connection.';
      alert(msg);
    } finally { setIsSaving(false); }
  };

  const handleClear = () => {
    setForm(originalForm);
  };

  const handleAddCompany = async (name: string) => {
    try {
      const existing = companies.find(c => c.name.toLowerCase() === name.toLowerCase());
      if (existing) {
        set('company', existing.name);
        setShowAddCompany(false);
        return;
      }
      const created = await api.post('/workshop-companies', { name });
      setCompanies(prev => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      set('company', created.name);
      setShowAddCompany(false);
    } catch (err: any) {
      alert(err.message || 'Failed to add company');
    }
  };

  const handleDeleteCompany = async (id: string) => {
    if (!confirm('Delete this company?')) return;
    try {
      await api.delete(`/workshop-companies/${id}`);
      setCompanies(prev => prev.filter(c => c._id !== id));
      if (form.company === companies.find(c => c._id === id)?.name) set('company', '');
    } catch (err) {
      console.error('Delete company failed', err);
    }
  };

  const handleAddCostCentre = async (name: string) => {
    try {
      const existing = costCentres.find(c => c.name.toLowerCase() === name.toLowerCase());
      if (existing) {
        set('costCentre', existing.name);
        setShowAddCostCentre(false);
        return;
      }
      const created = await api.post('/cost-centres', { name });
      const newList = [...costCentres, created].sort((a, b) => a.name.localeCompare(b.name));
      setCostCentres(newList);
      setLookupData((p: any) => ({ ...p, costCentres: newList }));
      set('costCentre', created.name);
      setShowAddCostCentre(false);
    } catch (err: any) {
      alert(err.message || 'Failed to add cost centre');
    }
  };

  const handleDeleteCostCentre = async (id: string) => {
    if (!confirm('Delete this cost centre?')) return;
    try {
      const nameToDelete = costCentres.find(c => c._id === id)?.name;
      await api.delete(`/cost-centres/${id}`);
      const newList = costCentres.filter(c => c._id !== id);
      setCostCentres(newList);
      setLookupData((p: any) => ({ ...p, costCentres: newList }));
      if (form.costCentre === nameToDelete) set('costCentre', '');
    } catch (err) {
      console.error('Delete cost centre failed', err);
    }
  };

  const tabs: { key: EditTab; label: string; icon: any; text: string; border: string; bg: string }[] = [
    { key: 'details',         label: 'User Details',       icon: UserIcon, text: 'text-blue-600',    border: 'border-blue-500',    bg: 'bg-blue-50' },
    { key: 'permissions',     label: 'User Permissions',   icon: Shield,   text: 'text-violet-600',  border: 'border-violet-500',  bg: 'bg-violet-50' },
    { key: 'notifications',   label: 'User Notifications', icon: Bell,     text: 'text-amber-500',   border: 'border-amber-400',   bg: 'bg-amber-50' },
    { key: 'training',        label: 'Training',           icon: BookOpen, text: 'text-emerald-600', border: 'border-emerald-500', bg: 'bg-emerald-50' },
    { key: 'vehicle-history', label: 'Vehicle History',    icon: Clock,    text: 'text-sky-600',     border: 'border-sky-500',     bg: 'bg-sky-50' },
    { key: 'asset-history',   label: 'Asset History',      icon: Activity, text: 'text-rose-500',    border: 'border-rose-500',    bg: 'bg-rose-50' },
  ];

  if (isLoading) return (
    <div className="flex-1 flex items-center justify-center min-h-[400px]">
      <Loader2 size={28} className="animate-spin text-blue-400" />
    </div>
  );

  return (
    <>
      <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">

        {/* Breadcrumb toolbar */}
        <div className="flex items-center justify-between bg-white px-5 py-3 rounded-xl border border-slate-200 shadow-sm flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-all mr-1">
              <ArrowLeft size={16} />
            </button>
            <div className="flex items-center gap-1.5 text-[11px] font-normal text-slate-400 flex items-center gap-1.5">
              <button onClick={() => navigate('/')} className="hover:text-indigo-500 transition-colors">Home</button>
              <span className="text-slate-300">›</span>
              <button onClick={() => navigate('/user-management')} className="hover:text-indigo-500 transition-colors">User Management</button>
              <span className="text-slate-300">›</span>
              <button onClick={() => navigate(`/user-management/${id}`)} className="hover:text-indigo-500 transition-colors">Details</button>
              <span className="text-slate-300">›</span>
              <span className="text-slate-600">Edit</span>
            </div>
          </div>

        </div>

        {/* Main layout */}
        <div className="flex gap-3 items-start w-full">

          {/* â”€â”€ Sticky Profile Card â”€â”€ */}
          <div className="w-[220px] shrink-0 sticky top-4 self-start bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 px-4 pt-6 pb-10 flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center text-white text-2xl font-semibold shadow-lg">
                {form.firstName?.[0]?.toUpperCase()}{form.lastName?.[0]?.toUpperCase()}
              </div>
              <div className="mt-3 text-center">
                <p className="text-white font-semibold text-[14px] leading-tight">{form.firstName} {form.lastName}</p>
                <p className="text-blue-200 text-[11px] mt-0.5">{form.jobTitle || 'No job title'}</p>
              </div>
            </div>
            <div className="-mt-5 mx-3">
              <div className={`text-center py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest shadow-sm ${
                form.status === 'Active' ? 'bg-emerald-500 text-white' :
                form.status === 'Inactive' ? 'bg-rose-500 text-white' : 'bg-amber-400 text-white'
              }`}>{form.status || 'Active'}</div>
            </div>
            <div className="px-4 py-4 flex flex-col gap-3 mt-1">
              <div className="flex items-start gap-2">
                <Mail size={12} className="text-blue-400 mt-0.5 shrink-0" />
                <span className="text-[11px] text-slate-600 break-all leading-tight">{form.email || 'â€”'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={12} className="text-emerald-400 shrink-0" />
                <span className="text-[11px] text-slate-600">{form.mobileNumber || 'â€”'}</span>
              </div>
              <div className="flex items-center gap-2">
                <UserIcon size={12} className="text-violet-400 shrink-0" />
                <span className="text-[11px] text-slate-600">{form.company || 'â€”'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield size={12} className="text-amber-400 shrink-0" />
                <span className="text-[11px] text-slate-600">{form.role || 'App access only'}</span>
              </div>
            </div>
            <div className="border-t border-slate-100 px-4 py-3">
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold mb-2">Assignment</p>
              <div className="flex flex-col gap-1.5">
                {form.region && <div className="flex justify-between"><span className="text-[11px] text-slate-500">Region</span><span className="text-[11px] text-blue-600 font-medium">{form.region}</span></div>}
                {form.division && <div className="flex justify-between"><span className="text-[11px] text-slate-500">Division</span><span className="text-[11px] text-violet-600 font-medium">{form.division}</span></div>}
                {form.workLocation && <div className="flex justify-between"><span className="text-[11px] text-slate-500">Location</span><span className="text-[11px] text-emerald-600 font-medium">{form.workLocation}</span></div>}
                {!form.region && !form.division && !form.workLocation && <span className="text-[11px] text-slate-400 italic">Not assigned</span>}
              </div>
            </div>
            <div className="border-t border-slate-100 px-4 py-3">
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold mb-1">Last Login</p>
              <p className="text-[11px] text-slate-600">{form.lastLoginWeb ? new Date(form.lastLoginWeb).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) : 'Never'}</p>
            </div>
          </div>

          {/* â”€â”€ Main Form Panel â”€â”€ */}
          <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm min-w-0 overflow-visible">

            {/* Tabs */}
            <div className="flex flex-wrap border-b border-slate-200 bg-slate-50 rounded-t-xl">
              {tabs.map(tab => (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-2.5 text-[11px] font-semibold uppercase tracking-widest transition-all whitespace-nowrap outline-none focus:outline-none border-b-2 flex items-center gap-2 ${
                    activeTab === tab.key
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'text-indigo-600 border-transparent hover:bg-indigo-50'
                  }`}>
                  <tab.icon size={13} className={activeTab === tab.key ? 'text-white' : 'text-slate-400'} />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Form content */}
            <div className="p-4">
              {activeTab === 'details' && (
                <div className="flex flex-col gap-3">
                  <div className="flex justify-end items-center pb-1">
                    <span className="text-[11px] text-slate-400">Last login: <span className="text-slate-600">{form.lastLoginWeb ? new Date(form.lastLoginWeb).toLocaleString('en-GB') : 'Never'}</span></span>
                  </div>

                  {/* Personal Info section */}
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-5 py-2.5 border-b border-blue-100 bg-blue-50">
                      <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Personal Information</h3>
                    </div>
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <FormRow label="First name" required><TI name="firstName" value={form.firstName} onChange={set} /></FormRow>
                      <FormRow label="Last name" required><TI name="lastName" value={form.lastName} onChange={set} /></FormRow>
                      <FormRow label="Company" required>
                        <DynamicSelect value={form.company} onChange={(v) => set('company', v)}
                          options={companies.map(c => ({ id: c.name, label: c.name }))} placeholder="Select Company"
                          onAdd={() => setShowAddCompany(true)} onViewAll={() => setShowAllCompanies(true)} />
                      </FormRow>
                      <FormRow label="Email"><TI name="email" value={form.email} onChange={set} /></FormRow>
                      <FormRow label="Job title"><TI name="jobTitle" value={form.jobTitle} onChange={set} /></FormRow>
                      <FormRow label="Mobile number">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={10}
                          value={form.mobileNumber ?? ''}
                          onChange={e => {
                            const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                            set('mobileNumber', digits);
                          }}
                          className={inp}
                          placeholder="10-digit mobile number"
                        />
                      </FormRow>
                      <FormRow label="Landline number">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={10}
                          value={form.landlineNumber ?? ''}
                          onChange={e => {
                            const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                            set('landlineNumber', digits);
                          }}
                          className={inp}
                          placeholder="10-digit landline number"
                        />
                      </FormRow>
                      <FormRow label="Work location">
                        <TI name="workLocation" value={form.workLocation} onChange={set} />
                      </FormRow>
                    </div>
                  </div>

                  {/* Administration section */}
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-5 py-2.5 border-b border-blue-100 bg-blue-50">
                      <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Administration</h3>
                    </div>
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <FormRow label="ID"><TI name="userId" value={form.userId} onChange={set} /></FormRow>
                      <FormRow label="Username" required><TI name="username" value={form.username} onChange={set} /></FormRow>
                      <FormRow label="Enable account login">
                        <DynamicSelect
                          value={form.enableLogin ? 'Yes' : 'No'}
                          onChange={(v) => set('enableLogin', v === 'Yes')}
                          options={[{id: 'Yes', label: 'Yes'}, {id: 'No', label: 'No'}]}
                          placeholder="Select"
                        />
                      </FormRow>
                      <FormRow label="Created" extra={<button type="button" onClick={() => setShowPasswordReset(true)} className="text-blue-600 text-[11px] hover:underline whitespace-nowrap">Password reset</button>}>
                        <div className="text-[12px] text-slate-700 py-2">
                          {form.createdAt ? new Date(form.createdAt).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) : 'â€”'}
                        </div>
                      </FormRow>
                      <FormRow label="IMEI number"><TI name="imei" value={form.imei} onChange={set} /></FormRow>
                      <FormRow label="Line manager">
                        <DynamicSelect value={form.lineManager} onChange={(v) => set('lineManager', v)}
                          options={lookupData.lineManagers} placeholder="Select Manager" />
                      </FormRow>
                      <FormRow label="Business vehicle">
                        <DynamicSelect
                          value={form.businessVehicle}
                          onChange={(v) => set('businessVehicle', v)}
                          options={['None','Company Car','Hired','Private'].map(o => ({ id: o, label: o }))}
                          placeholder="None"
                        />
                      </FormRow>
                      <FormRow label="Company vehicle user">
                        <DynamicSelect
                          value={form.companyVehicleUser || 'No'}
                          onChange={(v) => set('companyVehicleUser', v)}
                          options={[{id: 'Yes', label: 'Yes'}, {id: 'No', label: 'No'}]}
                          placeholder="No"
                        />
                      </FormRow>
                      <FormRow label="Fuel card issued">
                        <div className="flex bg-slate-100 rounded-lg p-0.5 w-fit border border-slate-200">
                          <button onClick={() => set('fuelCardIssued', true)} className={`px-5 py-1.5 text-[12px] rounded-md transition-all font-medium ${form.fuelCardIssued ? 'bg-white shadow-sm text-slate-900 border border-slate-200' : 'text-slate-500 hover:text-slate-700'}`}>Yes</button>
                          <button onClick={() => set('fuelCardIssued', false)} className={`px-5 py-1.5 text-[12px] rounded-md transition-all font-medium ${!form.fuelCardIssued ? 'bg-white shadow-sm text-slate-900 border border-slate-200' : 'text-slate-500 hover:text-slate-700'}`}>No</button>
                        </div>
                      </FormRow>
                      <FormRow label="Trade up" extra={<span className="text-slate-400 text-[12px] font-medium">£</span>}>
                        <TI name="tradeUp" value={form.tradeUp} onChange={set} type="number" />
                      </FormRow>
                      <div className="col-span-1 sm:col-span-2 lg:col-span-2">
                        <FormRow label="Driver tag">
                          <RadioGroup name="driverTag" value={form.driverTag || 'None'} onChange={set}
                            opts={[{val:'None',lab:'None'},{val:'Dallas key',lab:'Dallas key'},{val:'RFID card',lab:'RFID card'}]} />
                        </FormRow>
                      </div>
                    </div>
                  </div>

                  {/* Employment Status section */}
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-visible">
                    <div className="px-5 py-2.5 border-b border-blue-100 bg-blue-50 rounded-t-xl">
                      <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Employment Status</h3>
                    </div>
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <FormRow label="Employee start date">
                        <DateRangeSelect
                          startDate={form.startDate ? new Date(form.startDate) : null}
                          endDate={form.startDate ? new Date(form.startDate) : null}
                          onChange={([d]) => set('startDate', d ? d.toISOString().split('T')[0] : null)}
                          onClear={() => set('startDate', null)}
                        />
                      </FormRow>
                      <FormRow label="Employee end date">
                        <DateRangeSelect
                          startDate={form.endDate ? new Date(form.endDate) : null}
                          endDate={form.endDate ? new Date(form.endDate) : null}
                          onChange={([d]) => set('endDate', d ? d.toISOString().split('T')[0] : null)}
                          onClear={() => set('endDate', null)}
                        />
                      </FormRow>
                      <FormRow label="Leaver status">
                        <TS name="leaverStatus" value={form.leaverStatus} onChange={set}
                          opts={['Internal Transfer','Resigned','Terminated','Retired','Redundant']} placeholder="Select" />
                      </FormRow>
                    </div>
                  </div>

                  {/* Assignment section */}
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-5 py-2.5 border-b border-blue-100 bg-blue-50">
                      <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Assignment</h3>
                    </div>
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <FormRow label="Division">
                        <DynamicSelect value={form.division} onChange={(v) => set('division', v)}
                          options={lookupData.divisions.map((d: string) => ({ id: d, label: d }))} placeholder="Select Division" />
                      </FormRow>
                      <FormRow label="Region">
                        <DynamicSelect value={form.region} onChange={(v) => set('region', v)}
                          options={lookupData.regions.map((r: string) => ({ id: r, label: r }))} placeholder="Select Region" />
                      </FormRow>
                      <FormRow label="Location">
                        <DynamicSelect value={form.location} onChange={(v) => set('location', v)}
                          options={lookupData.locations.map((l: string) => ({ id: l, label: l }))} placeholder="Select Location" />
                      </FormRow>
                      <FormRow label="Cost centre">
                        <DynamicSelect value={form.costCentre} onChange={(v) => set('costCentre', v)}
                          options={costCentres.map(c => ({ id: c.name, label: c.name }))} placeholder="Select Cost Centre"
                          onAdd={() => setShowAddCostCentre(true)}
                          onViewAll={() => setShowAllCostCentres(true)} />
                      </FormRow>
                    </div>
                  </div>

                  {/* Bottom Action Buttons - VehicleEdit style */}
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-5 py-3 flex items-center justify-center gap-4">
                    <button onClick={handleClear}
                      className="flex items-center gap-2 px-8 py-2.5 bg-white border border-slate-200 text-slate-600 text-[13px] font-normal rounded-lg hover:bg-slate-50 transition-all">
                      <X size={13} /> Cancel
                    </button>
                    <button onClick={handleUpdate} disabled={isSaving}
                      className="flex items-center gap-2 px-8 py-2.5 bg-indigo-600 text-white text-[13px] font-normal rounded-lg hover:bg-indigo-700 transition-all disabled:opacity-60 shadow-sm">
                      {isSaving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save Changes
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'permissions' && (
                <PermissionsContent 
                  form={form} 
                  setForm={setForm} 
                  set={set} 
                  handleSaveWrapper={
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-5 py-3 flex items-center justify-center gap-4 mt-4">
                      <button onClick={handleClear}
                        className="flex items-center gap-2 px-8 py-2.5 bg-white border border-slate-200 text-slate-600 text-[13px] font-normal rounded-lg hover:bg-slate-50 transition-all">
                        <X size={13} /> Cancel
                      </button>
                      <button onClick={handleUpdate} disabled={isSaving}
                        className="flex items-center gap-2 px-8 py-2.5 bg-indigo-600 text-white text-[13px] font-normal rounded-lg hover:bg-indigo-700 transition-all disabled:opacity-60 shadow-sm">
                        {isSaving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save Changes
                      </button>
                    </div>
                  } 
                />
              )}
              {activeTab === 'notifications' && (
                <NotificationsContent 
                  form={form} 
                  setForm={setForm} 
                  handleSaveWrapper={
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-5 py-3 flex items-center justify-center gap-4 mt-4">
                      <button onClick={handleClear}
                        className="flex items-center gap-2 px-8 py-2.5 bg-white border border-slate-200 text-slate-600 text-[13px] font-normal rounded-lg hover:bg-slate-50 transition-all">
                        <X size={13} /> Cancel
                      </button>
                      <button onClick={handleUpdate} disabled={isSaving}
                        className="flex items-center gap-2 px-8 py-2.5 bg-indigo-600 text-white text-[13px] font-normal rounded-lg hover:bg-indigo-700 transition-all disabled:opacity-60 shadow-sm">
                        {isSaving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save Changes
                      </button>
                    </div>
                  } 
                />
              )}
              {activeTab === 'training' && (
                <TrainingContent 
                  form={form} 
                  setForm={setForm} 
                  handleSaveWrapper={
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-5 py-3 flex items-center justify-center gap-4 mt-4">
                      <button onClick={handleClear}
                        className="flex items-center gap-2 px-8 py-2.5 bg-white border border-slate-200 text-slate-600 text-[13px] font-normal rounded-lg hover:bg-slate-50 transition-all">
                        <X size={13} /> Cancel
                      </button>
                      <button onClick={handleUpdate} disabled={isSaving}
                        className="flex items-center gap-2 px-8 py-2.5 bg-indigo-600 text-white text-[13px] font-normal rounded-lg hover:bg-indigo-700 transition-all disabled:opacity-60 shadow-sm">
                        {isSaving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save Changes
                      </button>
                    </div>
                  } 
                />
              )}
              {activeTab === 'vehicle-history' && <VehicleHistoryContent form={form} />}
              {activeTab === 'asset-history' && <AssetHistoryContent form={form} />}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showAddCompany && <AddCompanyModal onClose={() => setShowAddCompany(false)} onAdd={handleAddCompany} />}
      {showAllCompanies && <AllCompaniesModal companies={companies} onClose={() => setShowAllCompanies(false)} onDelete={handleDeleteCompany} />}
      {showPasswordReset && <PasswordResetModal userId={id} userEmail={form.email || form.username} onClose={() => setShowPasswordReset(false)} />}
      {showAddCostCentre && (
        <div className="fixed inset-0 z-[800] flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[14px] font-semibold text-slate-800">Add Cost Centre</h3>
              <button onClick={() => setShowAddCostCentre(false)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400"><X size={16}/></button>
            </div>
            <input autoFocus id="cc-input" className={inp + " mb-4"} placeholder="Cost centre name"
              onKeyDown={e => { if (e.key === 'Enter') { const v = (e.target as HTMLInputElement).value.trim(); if (v) { handleAddCostCentre(v); } } }} />
            <div className="flex gap-2">
              <button onClick={() => setShowAddCostCentre(false)} className="flex-1 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-600 hover:bg-slate-50">Cancel</button>
              <button onClick={() => { const el = document.getElementById('cc-input') as HTMLInputElement; const v = el?.value.trim(); if (v) { handleAddCostCentre(v); } }}
                className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-[12px] font-semibold hover:bg-blue-700">Add</button>
            </div>
          </div>
        </div>
      )}
      {showAllCostCentres && (
        <div className="fixed inset-0 z-[800] flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <h3 className="text-[14px] font-semibold text-slate-800">Cost Centres</h3>
              <button onClick={() => setShowAllCostCentres(false)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400"><X size={16}/></button>
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
              {costCentres.length === 0 && <p className="text-center text-slate-400 text-[12px] py-8">No cost centres</p>}
              {costCentres.map((c: any) => (
                <div key={c._id} className="flex items-center justify-between px-5 py-2.5 hover:bg-slate-50 group">
                  <span className="text-[13px] text-slate-700 cursor-pointer flex-1" onClick={() => { set('costCentre', c.name); setShowAllCostCentres(false); }}>{c.name}</span>
                  <button onClick={() => handleDeleteCostCentre(c._id)} className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-500 transition-all">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            <div className="px-5 py-3 border-t border-slate-100">
              <button onClick={() => setShowAllCostCentres(false)} className="w-full py-2 bg-slate-100 text-slate-600 rounded-lg text-[12px] hover:bg-slate-200">Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UserEdit;

