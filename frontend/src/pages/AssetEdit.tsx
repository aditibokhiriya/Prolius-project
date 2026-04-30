import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, Calendar, ChevronDown, X, Trash2, Search, Save as SaveIcon, ArrowLeft, Plus, Upload, ClipboardList } from 'lucide-react';
import { api } from '../utils/api';
import { SearchableDropdown } from '../components/SearchableDropdown';
import { MaintenanceLocationSelector } from '../components/MaintenanceLocationSelector';

type EditTab = 'summary' | 'administration' | 'assignment' | 'planning' | 'costs';

const inp = "w-full px-3 py-2.5 border border-slate-200 rounded-lg text-[13px] text-slate-700 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-100 transition-all bg-white";

const F = ({ label, required = false, children }: { label: string; required?: boolean; children: React.ReactNode }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-[13px] font-normal text-slate-600">
      {label}{required && <span className="text-rose-500 ml-0.5">*</span>}
    </label>
    {children}
  </div>
);

const TI = ({ value, onChange, name, type = 'text' }: { value: string; onChange: (n: string, v: string) => void; name?: string; type?: string }) => (
  <input type={type} value={value} onChange={e => onChange(name || '', e.target.value)} className={inp} />
);

const TS = ({ value, onChange, opts, name }: { value: string; onChange: (n: string, v: string) => void; opts: string[]; name?: string }) => (
  <select value={value} onChange={e => onChange(name || '', e.target.value)} className={inp}>
    <option value="">Select</option>
    {opts.map(o => <option key={o} value={o}>{o}</option>)}
  </select>
);

const DateField = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => {
  const ref = useRef<HTMLInputElement>(null);
  const display = value ? (() => {
    try { return new Date(value + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); }
    catch { return value; }
  })() : '';
  return (
    <div className="flex">
      <input readOnly value={display} placeholder="DD Mon YYYY"
        onClick={() => ref.current?.showPicker?.()}
        className={inp + ' rounded-r-none flex-1 cursor-pointer'} />
      <input ref={ref} type="date" value={value} onChange={e => onChange(e.target.value)} className="sr-only" />
      <button type="button" onClick={() => ref.current?.showPicker?.()}
        className="px-3 bg-indigo-600 text-white rounded-r-lg hover:bg-indigo-700 transition-all border border-l-0 border-indigo-600 flex items-center">
        <Calendar size={14} />
      </button>
    </div>
  );
};

const DateRow = ({ label, value, onChange }: { label: string, value: string, onChange: (v: string) => void }) => {
  const ref = useRef<HTMLInputElement>(null);
  const display = value ? (() => {
    try { return new Date(value + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); }
    catch { return value; }
  })() : '';
  return (
    <div className="flex items-center gap-4 w-full">
      <label className="text-[13px] text-slate-600 whitespace-nowrap min-w-[200px] text-right">{label}</label>
      <div className="flex-1 flex max-w-[580px]">
        <input readOnly value={display} placeholder=""
          onClick={() => ref.current?.showPicker?.()}
          className="flex-1 px-3 py-2 border border-slate-200 border-r-0 rounded-l cursor-pointer text-[13px] text-slate-700 outline-none focus:border-blue-400 bg-white" />
        <input ref={ref} type="date" value={value} onChange={e => onChange(e.target.value)} className="sr-only" />
        <button type="button" onClick={() => ref.current?.showPicker?.()}
          className="w-[42px] flex items-center justify-center bg-indigo-600 text-white hover:bg-indigo-700 rounded-r transition-colors">
          <Calendar size={16} />
        </button>
      </div>
    </div>
  );
};

const ClearableSelect = ({ value, onChange, opts, placeholder = '— Select —' }: {
  value: string; onChange: (v: string) => void; opts: string[]; placeholder?: string;
}) => {
  const ref = useRef<HTMLSelectElement>(null);
  return (
    <div className="flex">
      <div className="flex-1 relative flex items-center border border-slate-200 rounded-l-lg bg-white overflow-hidden">
        <select ref={ref} value={value ?? ''} onChange={e => onChange(e.target.value)}
          className="w-full px-3 py-2.5 text-[13px] text-slate-700 outline-none bg-transparent appearance-none cursor-pointer pr-8">
          <option value="">{placeholder}</option>
          {opts.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
        {value && (
          <button type="button" onClick={() => onChange('')}
            className="absolute right-2 text-slate-400 hover:text-slate-600 transition-colors">
            <X size={12} />
          </button>
        )}
      </div>
      <button type="button" onClick={() => ref.current?.focus()}
        className="px-3 bg-indigo-600 text-white rounded-r-lg hover:bg-indigo-700 transition-all border border-l-0 border-indigo-600 flex items-center">
        <ChevronDown size={13} />
      </button>
    </div>
  );
};

const SearchableUserSelect = ({ value, onChange, users }: { value: string; onChange: (v: string) => void; users: any[] }) => {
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

  const filteredUsers = users.filter(u => 
    `${u.firstName} ${u.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative w-full" ref={ref}>
      <div className="flex border border-slate-300 rounded-lg overflow-hidden bg-white cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
        <div className="flex-1 px-3 py-2.5 text-[13px] text-slate-700 min-h-[40px]">
          {value || <span className="text-slate-400">Select</span>}
        </div>
        <div className="w-10 bg-indigo-600 flex items-center justify-center border-l border-slate-300">
          <ChevronDown size={14} className={`text-white transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-xl z-[150] overflow-hidden">
          <div className="p-2 border-b border-slate-100 relative bg-slate-50">
            <input 
              autoFocus
              className="w-full pl-3 pr-8 py-2 border border-slate-300 rounded text-[13px] outline-none focus:border-blue-400 bg-white"
              placeholder=""
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <Search size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>
          <div className="max-h-[250px] overflow-y-auto">
            {filteredUsers.map(u => {
              const label = `${u.firstName} ${u.lastName} (${u.email})`;
              const isSelected = value === label;
              return (
                <div 
                  key={u._id}
                  onClick={() => { onChange(label); setIsOpen(false); setSearch(''); }}
                  className={`px-4 py-2 text-[13px] cursor-pointer transition-colors ${
                    isSelected ? 'bg-slate-100 text-slate-900 font-medium' : 'text-slate-700 hover:bg-blue-50'
                  }`}
                >
                  {label}
                </div>
              );
            })}
            {filteredUsers.length === 0 && (
              <div className="px-4 py-8 text-center text-slate-400 text-[13px] italic">No matches found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const ProfileRow = ({ label, value, idx }: { label: string; value: any; idx: number }) => {
  if (value === null || value === undefined || value === '') return null;
  return (
    <div className={`flex ${idx % 2 === 0 ? 'bg-slate-50/50' : 'bg-white'}`}>
      <span className="w-[180px] shrink-0 px-4 py-2.5 text-[13px] font-normal text-slate-500">{label}:</span>
      <span className="flex-1 px-4 py-2.5 text-[13px] font-normal text-slate-800">{String(value)}</span>
    </div>
  );
};

const ASSET_STATUSES = [
  'Roadworthy','VOR','Roadworthy (with defects)','Archived','Archived - De-commissioned',
  'Archived - Sold','Archived - Written off','Awaiting kit','In service',
  'In service (with defects)','Re-positioning',
];
const AVAILABILITY = ['Available','In use','Out for repair'];
const OWNERSHIP    = ['Owned','Leased'];
const NRMM         = ['NA','Yes','No'];
const HIRE_STATUS  = ['On hire','Off hired'];
const dateVal = (v: any) => v ? new Date(v).toISOString().split('T')[0] : '';

const AssetEdit: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'summary';
  const setActiveTab = (tab: string) => setSearchParams({ tab });
  const [form, setForm] = useState<any>({});
  const [profile, setProfile] = useState<any>(null);
  const [profileTypes, setProfileTypes] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [showAddSupplierModal, setShowAddSupplierModal] = useState(false);
  const [showAllSuppliersModal, setShowAllSuppliersModal] = useState(false);
  const [newSupplierName, setNewSupplierName] = useState('');
  const [isAddingSupplier, setIsAddingSupplier] = useState(false);
  const [maintenanceLocations, setMaintenanceLocations] = useState<any[]>([]);
  const [showAddMaintModal, setShowAddMaintModal] = useState(false);
  const [showAllMaintModal, setShowAllMaintModal] = useState(false);
  const [newMaintName, setNewMaintName] = useState('');
  const [isSavingMaint, setIsSavingMaint] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [filterOpts, setFilterOpts] = useState<any>({ divisions: [], regions: [] });

  const loadProfile = async (type: string, profileId?: string) => {
    try {
      if (profileId) {
        const p = await api.get(`/asset-profiles/${profileId}`);
        setProfile(p); return;
      }
      if (type) {
        const profiles = await api.get(`/asset-profiles?type=${encodeURIComponent(type)}`);
        if (Array.isArray(profiles) && profiles.length > 0) { setProfile(profiles[0]); return; }
      }
    } catch { /* ignore */ }
    setProfile(null);
  };

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    api.get(`/assets/${id}`)
      .then(data => { setForm(data); loadProfile(data.type, data.assetProfileId); })
      .catch(console.error)
      .finally(() => setIsLoading(false));
    api.get('/asset-profiles')
      .then(profiles => setProfileTypes((profiles || []).map((p: any) => p.type).filter(Boolean).sort()))
      .catch(() => {});
    loadSuppliers();
    loadUsers();
    loadFilterOpts();
  }, [id]);

  const loadFilterOpts = async () => {
    try {
      const data = await api.get('/asset-search/filters');
      setFilterOpts({
        divisions: data.divisions || ['Transport', 'Logistics', 'Operations', 'Maintenance', 'Admin'],
        regions: data.regions || ['Selby', 'West Thurrock', 'Widnes', 'Hebburn', 'Newport', 'North', 'South', 'East', 'West']
      });
    } catch (err) { console.error('Failed to load filter options', err); }
    loadMaintenanceLocations();
  };

  const loadMaintenanceLocations = async () => {
    try {
      const data = await api.get('/maintenance-locations');
      setMaintenanceLocations(Array.isArray(data) ? data : []);
    } catch (err) { console.error('Failed to load maintenance locations', err); }
  };

  const loadUsers = async () => {
    try {
      const data = await api.get('/users');
      setUsers(data || []);
    } catch (err) { console.error('Failed to load users', err); }
  };

  const loadSuppliers = async () => {
    try {
      const data = await api.get('/asset-suppliers');
      setSuppliers(data || []);
    } catch (err) { console.error('Failed to load suppliers', err); }
  };

  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupplierName.trim()) return;
    setIsAddingSupplier(true);
    try {
      await api.post('/asset-suppliers', { name: newSupplierName.trim() });
      setNewSupplierName('');
      setShowAddSupplierModal(false);
      await loadSuppliers();
    } catch (err) { console.error('Failed to add supplier', err); }
    finally { setIsAddingSupplier(false); }
  };

  const handleDeleteSupplier = async (sid: string) => {
    if (!window.confirm('Are you sure you want to delete this supplier?')) return;
    try {
      await api.delete(`/asset-suppliers/${sid}`);
      setSuppliers(p => p.filter(s => s._id !== sid));
    } catch (err) { console.error('Delete supplier failed', err); }
  };

  const handleAddMaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMaintName.trim()) return;
    setIsSavingMaint(true);
    try {
      const res = await api.post('/maintenance-locations', { name: newMaintName.trim() });
      setMaintenanceLocations(p => [...p, res].sort((a, b) => a.name.localeCompare(b.name)));
      setNewMaintName('');
      setShowAddMaintModal(false);
    } catch (err: any) { alert(err.response?.data?.message || 'Failed to add location'); }
    finally { setIsSavingMaint(false); }
  };

  const handleDeleteMaint = async (mid: string) => {
    if (!window.confirm('Are you sure you want to delete this location?')) return;
    try {
      await api.delete(`/maintenance-locations/${mid}`);
      setMaintenanceLocations(p => p.filter(m => m._id !== mid));
    } catch (err) { console.error('Delete location failed', err); }
  };

  const set = (name: string, value: string) => {
    setForm((p: any) => ({ ...p, [name]: value }));
    if (name === 'type') loadProfile(value);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try { 
      if (form.division || form.region || form.location) {
        await api.post('/asset-assignments', {
          division: form.division,
          region: form.region,
          location: form.location,
          assetId: id,
          assetNumber: form.assetNumber,
          fromDate: new Date()
        }).catch(err => console.error('Failed to log assignment history', err));
      }

      await api.put(`/assets/${id}`, form); 
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      alert('Changes saved successfully');
    }
    catch (err) { console.error('Save failed', err); alert('Save failed'); }
    finally { setIsSaving(false); }
  };

  const tabs: { key: EditTab; label: string }[] = [
    { key: 'summary',        label: 'Summary' },
    { key: 'administration', label: 'Administration' },
    { key: 'assignment',     label: 'Assignment' },
    { key: 'planning',       label: 'Planning' },
    { key: 'costs',          label: 'Costs' },
  ];

  if (isLoading) return (
    <div className="flex-1 flex items-center justify-center min-h-[400px]">
      <Loader2 size={28} className="animate-spin text-indigo-400" />
    </div>
  );

  const profileRows = [
    { label: 'Type',                           value: profile?.type },
    { label: 'Category',                       value: profile?.category },
    { label: 'Sub category',                   value: profile?.subCategory },
    { label: 'Odometer setting',               value: 'NA' },
    { label: 'Manufacturer',                   value: profile?.manufacturer },
    { label: 'Model',                          value: profile?.model },
    { label: 'Fuel type',                      value: profile?.fuelType },
    { label: 'Engine type',                    value: profile?.engineType },
    { label: 'CO2 (g/km)',                     value: profile?.co2 },
    { label: 'ADR test interval',              value: profile?.adrTestInterval },
    { label: 'Corrosion inspection interval',  value: profile?.corrosionInspectionInterval },
    { label: 'Laden brake test interval',      value: profile?.ladenBrakeTestInterval },
    { label: 'Major wheel service interval',   value: profile?.majorWheelServiceInterval },
    { label: 'PMI interval',                   value: profile?.pmiInterval },
    { label: 'Rubber integrity test interval', value: profile?.rubberIntegrityTestInterval },
    { label: 'Service frequency',              value: profile?.annualServiceInterval },
    { label: 'Tank test interval',             value: profile?.tankTestInterval },
  ];

  return (
    <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">
      <div className="flex items-center bg-white px-5 py-3 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-500 transition-all">
            <ArrowLeft size={16} />
          </button>
          <p className="text-[13px] font-normal text-zinc-400 flex items-center gap-1.5">
            <span onClick={() => navigate('/')} className="cursor-pointer hover:text-indigo-500 transition-colors">Home</span>
            <span className="text-zinc-300">›</span>
            <span onClick={() => navigate('/asset-search')} className="cursor-pointer hover:text-indigo-500 transition-colors">Asset Search</span>
            <span className="text-zinc-300">›</span>
            <span className="text-zinc-600">{form.assetNumber || 'Edit'}</span>
          </p>
        </div>
        {saved && <span className="ml-auto text-[11px] text-emerald-600 font-normal">Saved successfully</span>}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Asset Number', value: form.assetNumber, color: 'from-indigo-500 to-indigo-600' },
          { label: 'Status',       value: form.status,      color: (form.status||'').toLowerCase().startsWith('vor') ? 'from-rose-500 to-rose-600' : 'from-emerald-500 to-emerald-600' },
          { label: 'Type',         value: form.type,        color: 'from-amber-500 to-orange-500' },
          { label: 'Region',       value: form.region,      color: 'from-violet-500 to-purple-600' },
        ].map((c, i) => (
          <div key={i} className={`bg-gradient-to-br ${c.color} rounded-xl px-4 py-3 text-white shadow-md`}>
            <p className="text-[10px] font-normal uppercase tracking-widest text-white/70 mb-1">{c.label}</p>
            <p className="text-[15px] font-normal text-white leading-tight">{c.value || '—'}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-4 items-start">
        <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden min-w-0 flex flex-col relative">
          <div className="flex border-b border-slate-200 bg-slate-50 overflow-x-auto shrink-0" style={{ scrollbarWidth: 'none' }}>
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                  className={`px-5 py-3 text-[13px] font-normal transition-all whitespace-nowrap outline-none border-b-2 ${
                    isActive
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'text-indigo-600 border-transparent hover:bg-indigo-50'
                  }`}>
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-6 flex flex-col gap-5">
            {activeTab === 'summary' && (
              <>
                <h3 className="text-[14px] font-normal text-slate-700 pb-2 border-b border-slate-200">Summary</h3>
                <div className="flex flex-col gap-5 max-w-[560px]">
                  <F label="Asset number" required>
                    <input value={form.assetNumber ?? ''} onChange={e => set('assetNumber', e.target.value)} className={inp} />
                  </F>
                  <F label="Date asset added" required>
                    <DateField value={form.dateAdded ? dateVal(form.dateAdded) : (form.createdAt ? dateVal(form.createdAt) : '')} onChange={v => set('dateAdded', v)} />
                  </F>
                  <F label="Type" required>
                    <ClearableSelect value={form.type ?? ''} onChange={v => set('type', v)} opts={profileTypes} />
                  </F>
                  <F label="Ownership status" required>
                    <ClearableSelect value={form.ownership ?? ''} onChange={v => set('ownership', v)} opts={OWNERSHIP} />
                  </F>
                  <F label="Asset status" required>
                    <ClearableSelect value={form.status ?? ''} onChange={v => set('status', v)} opts={ASSET_STATUSES} />
                  </F>
                  <F label="Asset availability" required>
                    <ClearableSelect value={form.availability ?? ''} onChange={v => set('availability', v)} opts={AVAILABILITY} />
                  </F>
                  <F label="Supplier">
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <ClearableSelect 
                          value={form.supplier ?? ''} 
                          onChange={v => set('supplier', v)} 
                          opts={suppliers.map(s => s.name)} 
                          placeholder="Select Supplier"
                        />
                      </div>
                      <div className="flex bg-indigo-600 rounded-lg overflow-hidden shrink-0">
                        <button 
                          type="button"
                          onClick={() => setShowAddSupplierModal(true)}
                          className="px-3 py-2 text-white hover:bg-slate-700 transition-all border-r border-slate-600 flex items-center justify-center"
                          title="Add Supplier"
                        >
                          <span className="text-[18px] font-light">+</span>
                        </button>
                        <button 
                          type="button"
                          onClick={() => setShowAllSuppliersModal(true)}
                          className="px-3 py-2 text-white hover:bg-slate-700 transition-all flex items-center justify-center"
                          title="View All Suppliers"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </F>
                  <F label="Hire status">
                    <ClearableSelect value={form.hireStatus ?? ''} onChange={v => set('hireStatus', v)} opts={HIRE_STATUS} placeholder="Select" />
                  </F>
                </div>
              </>
            )}

            {activeTab === 'administration' && (
              <div className="flex flex-col gap-4 max-w-[500px]">
                <h3 className="text-[14px] font-normal text-slate-700 pb-2 border-b border-slate-200">Administration</h3>
                <F label="Nominated user">
                  <SearchableUserSelect 
                    value={form.nominatedUser ?? ''} 
                    onChange={v => set('nominatedUser', v)} 
                    users={users} 
                  />
                </F>
                <F label="Registration date"><DateField value={dateVal(form.registrationDate)} onChange={v => set('registrationDate', v)} /></F>
                <F label="Replacement date"><DateField value={dateVal(form.replacementDate)} onChange={v => set('replacementDate', v)} /></F>
                <F label="Operator licence"><input value={form.operatorLicence ?? ''} onChange={e => set('operatorLicence', e.target.value)} className={inp} /></F>
                <F label="Serial number"><input value={form.serialNumber ?? ''} onChange={e => set('serialNumber', e.target.value)} className={inp} /></F>
                <F label="Contract ID"><input value={form.contractId ?? ''} onChange={e => set('contractId', e.target.value)} className={inp} /></F>
                <F label="PO number"><input value={form.poNumber ?? ''} onChange={e => set('poNumber', e.target.value)} className={inp} /></F>
                <F label="NRMM compliant" required>
                  <ClearableSelect value={form.nrmmCompliant || 'NA'} onChange={v => set('nrmmCompliant', v)} opts={NRMM} placeholder="Select" />
                </F>
                <F label="EU type approval number"><input value={form.euTypeApprovalNumber ?? ''} onChange={e => set('euTypeApprovalNumber', e.target.value)} className={inp} /></F>
                <F label="ADR test interval"><input value={form.adrTestInterval ?? ''} onChange={e => set('adrTestInterval', e.target.value)} className={inp} /></F>
                <F label="PMI interval"><input value={form.pmiInterval ?? ''} onChange={e => set('pmiInterval', e.target.value)} className={inp} /></F>
                <F label="Rubber integrity test interval"><input value={form.rubberIntegrityTestInterval ?? ''} onChange={e => set('rubberIntegrityTestInterval', e.target.value)} className={inp} /></F>
                <F label="Service frequency"><input value={form.serviceFrequency ?? ''} onChange={e => set('serviceFrequency', e.target.value)} className={inp} /></F>
                <F label="Tank test interval"><input value={form.tankTestInterval ?? ''} onChange={e => set('tankTestInterval', e.target.value)} className={inp} /></F>
              </div>
            )}

            {activeTab === 'assignment' && (
              <div className="flex flex-col gap-6 max-w-[700px]">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <h3 className="text-[14px] font-semibold text-slate-800">Assignment</h3>
                </div>
                
                <div className="flex flex-col gap-5 mt-2">
                  <SearchableDropdown 
                    label="Asset division" 
                    required 
                    value={form.division || ''} 
                    onChange={v => set('division', v)} 
                    options={filterOpts.divisions}
                  />
                  
                  <SearchableDropdown 
                    label="Asset region" 
                    required 
                    value={form.region || ''} 
                    onChange={v => set('region', v)} 
                    options={filterOpts.regions}
                  />
                  
                  <SearchableDropdown 
                    label="Asset location" 
                    value={form.location || ''} 
                    onChange={v => set('location', v)} 
                    options={['Depot', 'Site A', 'Site B', 'Client Location', 'N/A']}
                    placeholder="Select"
                  />
                </div>
              </div>
            )}

            {activeTab === 'planning' && (
              <div className="flex flex-col gap-6 max-w-[800px] p-2">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <h3 className="text-[14px] font-semibold text-slate-800">Planning</h3>
                </div>
                
                <div className="flex flex-col gap-4 mt-2">
                  <MaintenanceLocationSelector 
                    value={form.repairMaintenanceLocation || ''}
                    onChange={v => set('repairMaintenanceLocation', v)}
                    options={maintenanceLocations}
                    onAddClick={() => setShowAddMaintModal(true)}
                    onViewAllClick={() => setShowAllMaintModal(true)}
                    label="Repair/Maintenance location:"
                  />
                  
                  <DateRow label="ADR test date:" value={dateVal(form.adrTest)} onChange={v => set('adrTest', v)} />
                  <DateRow label="Annual service date:" value={dateVal(form.annualService)} onChange={v => set('annualService', v)} />
                  <DateRow label="Corrosion inspection date:" value={dateVal(form.corrosionInspection)} onChange={v => set('corrosionInspection', v)} />
                  <DateRow label="Laden brake test date:" value={dateVal(form.ladenBrakeTest)} onChange={v => set('ladenBrakeTest', v)} />
                  <DateRow label="Major wheel service date:" value={dateVal(form.majorWheelService)} onChange={v => set('majorWheelService', v)} />
                  <DateRow label="MOT expiry date:" value={dateVal(form.mot)} onChange={v => set('mot', v)} />
                  
                  <div className="flex items-center gap-4 w-full">
                    <label className="text-[13px] text-slate-600 whitespace-nowrap min-w-[200px] text-right">First PMI date:</label>
                    <div className="flex-1 flex flex-wrap items-center gap-6 max-w-[580px]">
                      <div className="relative flex-1 min-w-[150px]">
                        <input readOnly value={dateVal(form.firstPmiDate) ? new Date(dateVal(form.firstPmiDate) + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : ''} placeholder=""
                          className="w-full px-3 py-2 bg-[#f8fafc] border border-slate-100 rounded text-[13px] text-slate-700 outline-none" />
                        <input type="date" value={dateVal(form.firstPmiDate)} onChange={e => set('firstPmiDate', e.target.value)} className="absolute inset-0 opacity-0 cursor-pointer" />
                      </div>
                      
                      <div className="flex items-center gap-4 flex-1 min-w-[250px]">
                        <label className="text-[13px] text-slate-600 whitespace-nowrap text-right">Next PMI date:</label>
                        <div className="relative flex-1">
                          <input readOnly value={dateVal(form.pmi) ? new Date(dateVal(form.pmi) + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : ''} placeholder=""
                            className="w-full px-3 py-2 bg-[#f8fafc] border border-slate-100 rounded text-[13px] text-slate-700 outline-none" />
                          <input type="date" value={dateVal(form.pmi)} onChange={e => set('pmi', e.target.value)} className="absolute inset-0 opacity-0 cursor-pointer" />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <DateRow label="Next service date:" value={dateVal(form.nextService)} onChange={v => set('nextService', v)} />
                  <DateRow label="Rubber integrity test date:" value={dateVal(form.rubberIntegrityTest)} onChange={v => set('rubberIntegrityTest', v)} />
                  <DateRow label="Tank test date:" value={dateVal(form.tankTest)} onChange={v => set('tankTest', v)} />
                </div>
              </div>
            )}

            {activeTab === 'costs' && (
              <div className="flex flex-col gap-4 max-w-[500px]">
                <h3 className="text-[14px] font-normal text-slate-700 pb-2 border-b border-slate-200">Costs</h3>
                <F label="Weekly hire/charge">
                  <div className="flex">
                    <span className="px-3 py-2.5 bg-slate-100 border border-r-0 border-slate-300 rounded-l-lg text-[13px] text-slate-600">£</span>
                    <input type="number" value={form.weeklyHireCharge ?? ''} onChange={e => set('weeklyHireCharge', e.target.value)} className={inp + ' rounded-l-none'} />
                  </div>
                </F>
              </div>
            )}
          </div>
          <div className="flex gap-3 px-6 py-4 bg-white border-t border-slate-200 shrink-0 justify-center">
            <button type="button" onClick={() => navigate(-1)}
              className="px-10 py-2.5 border border-slate-200 rounded-lg text-[13px] font-normal text-slate-600 hover:bg-slate-50 transition-all">
              Cancel
            </button>
            <button type="button" onClick={handleSave} disabled={isSaving}
              className="px-10 py-2.5 bg-indigo-600 text-white rounded-lg text-[13px] font-normal hover:bg-indigo-700 transition-all disabled:opacity-60 flex items-center gap-2">
              {isSaving && <Loader2 size={13} className="animate-spin" />} Save Changes
            </button>
          </div>
        </div>

        {profile && (
          <div className="w-[300px] shrink-0 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden sticky top-3 self-start">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
              <h3 className="text-[13px] font-normal text-slate-700">Asset Profile Information</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {profileRows.map((row, i) => (
                <ProfileRow key={row.label} label={row.label} value={row.value} idx={i} />
              ))}
            </div>
          </div>
        )}
      </div>

      {showAddSupplierModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-[500px] overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-[16px] font-bold text-slate-800">Add Asset Supplier</h3>
              <button onClick={() => setShowAddSupplierModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={20} /></button>
            </div>
            <form onSubmit={handleAddSupplier} className="p-6 flex flex-col gap-6">
              <div className="flex items-center gap-4">
                <label className="text-[13px] text-slate-600 shrink-0">Asset supplier*:</label>
                <input 
                  autoFocus
                  required
                  value={newSupplierName}
                  onChange={e => setNewSupplierName(e.target.value)}
                  className="flex-1 px-3 py-2 border border-slate-300 rounded text-[13px] outline-none focus:border-blue-400 transition-all"
                />
              </div>
              <div className="flex justify-center border-t border-slate-100 pt-6 mt-2">
                <div className="flex w-full max-w-[360px] rounded-lg overflow-hidden border border-slate-200 shadow-sm">
                  <button type="button" onClick={() => setShowAddSupplierModal(false)} className="flex-1 py-4 text-[14px] font-medium text-slate-700 bg-white hover:bg-slate-50 transition-all border-r border-slate-200">Cancel</button>
                  <button type="submit" disabled={isAddingSupplier} className="flex-1 py-4 text-[14px] font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-all disabled:opacity-50">
                    {isAddingSupplier ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAllSuppliersModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-[600px] overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-[16px] font-bold text-slate-800">All Asset Suppliers</h3>
              <button onClick={() => setShowAllSuppliersModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={20} /></button>
            </div>
            <div className="max-h-[400px] overflow-y-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200 sticky top-0">
                  <tr>
                    <th className="px-6 py-3 text-[12px] font-semibold text-slate-600 uppercase tracking-wider">Asset Supplier Name</th>
                    <th className="px-6 py-3 text-[12px] font-semibold text-slate-600 uppercase tracking-wider text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {suppliers.map((s, i) => (
                    <tr key={s._id} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                      <td className="px-6 py-3 text-[13px] text-slate-700">{s.name}</td>
                      <td className="px-6 py-3 text-right">
                        <button onClick={() => handleDeleteSupplier(s._id)} className="text-rose-500 hover:text-rose-700 transition-colors p-1">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {suppliers.length === 0 && (
                    <tr>
                      <td colSpan={2} className="px-6 py-10 text-center text-slate-400 italic text-[13px]">No suppliers found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-slate-100 flex justify-end">
              <button onClick={() => setShowAllSuppliersModal(false)} className="px-5 py-2 text-[12px] font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-all">Close</button>
            </div>
          </div>
        </div>
      )}

      {showAddMaintModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-[500px] overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-[16px] font-bold text-slate-800">Add Repair/Maintenance Location</h3>
              <button onClick={() => setShowAddMaintModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={20} /></button>
            </div>
            <form onSubmit={handleAddMaint} className="p-10 flex flex-col gap-10">
              <div className="flex items-center gap-4">
                <label className="text-[13px] text-slate-600 shrink-0">Location*:</label>
                <input 
                  autoFocus
                  required
                  value={newMaintName}
                  onChange={e => setNewMaintName(e.target.value)}
                  className="flex-1 px-3 py-2.5 border border-slate-300 rounded text-[13px] outline-none focus:border-blue-400 transition-all shadow-sm"
                />
              </div>
              <div className="flex justify-center mt-2">
                <div className="flex w-full max-w-[360px] rounded overflow-hidden border border-slate-200 shadow-sm">
                  <button type="button" onClick={() => setShowAddMaintModal(false)} className="flex-1 py-4 text-[14px] font-medium text-slate-700 bg-white hover:bg-slate-50 transition-all border-r border-slate-200">Cancel</button>
                  <button type="submit" disabled={isSavingMaint} className="flex-1 py-4 text-[14px] font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-all disabled:opacity-50">
                    {isSavingMaint ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAllMaintModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-[600px] overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-[16px] font-bold text-slate-800">All Repair/Maintenance Locations</h3>
              <button onClick={() => setShowAllMaintModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={20} /></button>
            </div>
            <div className="max-h-[400px] overflow-y-auto">
              <table className="w-full text-left">
                <thead className="bg-[#f8fafc] border-b border-slate-200 sticky top-0 z-10">
                  <tr>
                    <th className="px-6 py-4 text-[13px] font-bold text-slate-700">Repair/Maintenance Name</th>
                    <th className="px-6 py-4 text-[13px] font-bold text-slate-700 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {maintenanceLocations.map((m, i) => (
                    <tr key={m._id} className={i % 2 === 1 ? 'bg-[#f8fafc]' : 'bg-white'}>
                      <td className="px-6 py-3.5 text-[13px] text-blue-600 font-medium underline underline-offset-4 decoration-dotted cursor-pointer">{m.name}</td>
                      <td className="px-6 py-3.5 text-right">
                        <button onClick={() => handleDeleteMaint(m._id)} className="text-slate-400 hover:text-rose-500 transition-colors p-1">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {maintenanceLocations.length === 0 && (
                    <tr>
                      <td colSpan={2} className="px-6 py-10 text-center text-slate-400 italic text-[13px]">No locations found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetEdit;
