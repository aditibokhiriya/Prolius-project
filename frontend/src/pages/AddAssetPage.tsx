import React, { useState, useRef, useEffect, useCallback } from 'react';
import ReactDOM from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown, Calendar, Upload, Trash2,
  FileText, Save, X, AlertCircle, Box, Search, Plus, Edit3, Check
} from 'lucide-react';
import { api } from '../utils/api';
import { useSettings } from '../context/SettingsContext';

/* ── Sidebar color token ── */
const NAVY = '#2563EB';

/* ── shared styles ── */
const inp = 'w-full px-3 py-2 border border-slate-200 rounded text-[13px] text-slate-900 outline-none focus:border-blue-400 focus:bg-blue-50/10 transition-all bg-white';
const sel = inp + ' appearance-none cursor-pointer pr-10';
const lbl = 'text-[12px] text-slate-600 font-normal';

/* ── Field Row ── */
const FR = ({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) => (
  <div className="flex items-center border-b border-slate-100 last:border-0 py-1.5 gap-2 group/row">
    <span className={`w-[200px] shrink-0 ${lbl} text-right pr-3`}>
      {label}{required && <span className="text-rose-500 ml-0.5">*</span>}:
    </span>
    <div className="flex-1 overflow-visible">{children}</div>
  </div>
);

/* ── Section Title ── */
const SectionTitle = ({ title }: { title: string }) => (
  <div className="pt-8 pb-1">
    <h4 className="text-[15px] font-bold text-slate-900 border-b border-slate-200 pb-2 mb-4">{title}</h4>
  </div>
);

/* ── Select Component (opens downward) ── */
const Sel = ({ value, onChange, options, placeholder = 'Select', required = false, navy }: {
  value: string; onChange: (v: string) => void; options: string[]; placeholder?: string; required?: boolean; navy?: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const bg = navy || NAVY;
  return (
    <div className="relative flex-1 flex items-stretch">
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className={sel}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        required={required}
      >
        <option value="">{placeholder}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      <div style={{ backgroundColor: bg }} className="absolute right-0 top-0 bottom-0 w-10 text-white flex items-center justify-center rounded-r pointer-events-none z-20 overflow-hidden border-l border-white/10">
        <div className={`transition-transform duration-300 ${isOpen ? 'translate-y-0.5' : '-translate-y-0.5'}`}>
          <ChevronDown size={14} strokeWidth={3} />
        </div>
      </div>
    </div>
  );
};

/* ── Searchable Select Component ── */
const SearchableSel = ({ value, onChange, options, placeholder = 'Select', navy }: {
  value: string; onChange: (v: string) => void; options: string[]; placeholder?: string; navy?: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const bg = navy || NAVY;

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const filtered = options.filter(o => o.toLowerCase().includes(search.toLowerCase()));

  return (
    <div ref={ref} className="relative flex-1 flex items-stretch">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={`${inp} cursor-pointer flex items-center justify-between min-h-[38px] ${isOpen ? 'border-blue-400 bg-blue-50/5' : ''}`}
      >
        <span className={value ? 'text-slate-900' : 'text-slate-400'}>{value || placeholder}</span>
      </div>

      <div style={{ backgroundColor: bg }} className="absolute right-0 top-0 bottom-0 w-10 text-white flex items-center justify-center rounded-r pointer-events-none z-20 overflow-hidden">
        <div className={`transition-transform duration-300 ${isOpen ? 'translate-y-0.5' : '-translate-y-0.5'}`}>
          <ChevronDown size={14} strokeWidth={3} />
        </div>
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 shadow-xl rounded-lg z-[500] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="p-2 border-b border-slate-100 bg-slate-50 relative">
            <input
              autoFocus
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded text-[13px] outline-none focus:border-blue-400 bg-white"
            />
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500" />
          </div>
          <div className="max-h-60 overflow-y-auto py-1">
            {filtered.length > 0 ? (
              filtered.map(o => (
                <div
                  key={o}
                  onClick={() => { onChange(o); setIsOpen(false); setSearch(''); }}
                  style={o === value ? { backgroundColor: bg } : {}}
                  className={`px-4 py-2 text-[13px] cursor-pointer transition-colors ${o === value ? 'text-white font-bold' : 'text-slate-700 hover:bg-blue-50'}`}
                >
                  {o}
                </div>
              ))
            ) : (
              <div className="px-4 py-3 text-[13px] text-slate-400 text-center italic">No matches found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Simple DatePicker inline ── */
type SimpleDate = { value: string; onChange: (v: string) => void; required?: boolean; navy?: string };
const SimpleDateField = ({ value, onChange, required = false, navy }: SimpleDate) => {
  const [open, setOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [pickerValue, setPickerValue] = useState(value || '');
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const fieldRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const bg = navy || NAVY;

  useEffect(() => {
    setPickerValue(value || '');
    if (value) { const d = new Date(value); if (!isNaN(d.getTime())) setCurrentDate(d); }
  }, [value]);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node) && fieldRef.current && !fieldRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const openPicker = () => {
    if (fieldRef.current) {
      const r = fieldRef.current.getBoundingClientRect();
      setPos({ top: r.bottom + window.scrollY + 6, left: Math.min(r.left, window.innerWidth - 300) });
    }
    setOpen(prev => !prev);
  };

  const dayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const daysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  const firstDayOfMonth = (y: number, m: number) => new Date(y, m, 1).getDay();

  const handleDateSelect = (d: number) => {
    const selected = new Date(currentDate.getFullYear(), currentDate.getMonth(), d);
    const ymd = `${selected.getFullYear()}-${String(selected.getMonth() + 1).padStart(2, '0')}-${String(selected.getDate()).padStart(2, '0')}`;
    setPickerValue(ymd); onChange(ymd); setOpen(false);
  };

  const renderGrid = () => {
    const year = currentDate.getFullYear(), month = currentDate.getMonth();
    const days = daysInMonth(year, month), startDay = firstDayOfMonth(year, month);
    const prevDays = daysInMonth(year, month - 1);
    const grid = [];
    for (let i = startDay - 1; i >= 0; i--) grid.push(<div key={`p-${i}`} className="p-2 text-center text-slate-300 text-[11px]">{prevDays - i}</div>);
    const todayStr = new Date().toDateString();
    for (let d = 1; d <= days; d++) {
      const cellStr = new Date(year, month, d).toDateString();
      const isToday = todayStr === cellStr, isSel = value && new Date(value).toDateString() === cellStr;
      grid.push(
        <button key={d} type="button" onClick={() => handleDateSelect(d)}
          style={isSel ? { backgroundColor: bg } : {}}
          className={`p-2 text-center text-[11px] rounded hover:bg-blue-50 transition-colors ${isToday ? 'border border-blue-600 font-bold text-blue-600' : ''} ${isSel ? 'text-white' : 'text-slate-700 font-normal'}`}>
          {d}
        </button>
      );
    }
    return grid;
  };

  const dropdown = open ? ReactDOM.createPortal(
    <div ref={dropdownRef} style={{ top: pos.top, left: pos.left, width: 280 }}
      className="absolute z-[9999] bg-white border border-slate-200 rounded-lg shadow-2xl p-4 animate-in fade-in zoom-in duration-200">
      <div className="flex items-center justify-between mb-4">
        <button type="button" onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))} className="p-1.5 hover:bg-slate-100 rounded text-slate-400"><ChevronDown size={14} className="rotate-90" /></button>
        <span className="text-[13px] font-bold text-slate-800">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
        <button type="button" onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))} className="p-1.5 hover:bg-slate-100 rounded text-slate-400"><ChevronDown size={14} className="-rotate-90" /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames.map(d => <div key={d} className="text-center text-[10px] font-bold text-slate-400 uppercase">{d}</div>)}
        {renderGrid()}
      </div>
      <div className="border-t border-slate-100 mt-2 pt-2 flex justify-between">
        <button type="button" onClick={() => handleDateSelect(new Date().getDate())} className="text-[11px] font-bold hover:underline" style={{ color: bg }}>Today</button>
        <button type="button" onClick={() => { setPickerValue(''); onChange(''); setOpen(false); }} className="text-[11px] text-slate-400 font-medium hover:text-slate-600">Clear</button>
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <div ref={fieldRef} className="relative w-full overflow-visible">
      <div className="flex items-stretch border border-slate-200 bg-white rounded w-full focus-within:border-blue-400 transition-all">
        <input
          value={pickerValue ? new Date(pickerValue).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
          readOnly placeholder="dd/mm/yyyy"
          className="w-full px-3 py-2 text-[13px] outline-none cursor-pointer"
          onClick={openPicker} required={required}
        />
        <button type="button" onClick={openPicker} style={{ backgroundColor: bg }}
          className="w-10 text-white flex items-center justify-center border-l border-slate-200 hover:opacity-90 shrink-0 transition-opacity">
          <Calendar size={14} />
        </button>
      </div>
      {dropdown}
    </div>
  );
};

/* ── Breadcrumbs ── */
const Breadcrumbs = () => {
  const navigate = useNavigate();
  return (
    <div className="flex items-center gap-2 text-[13px] text-slate-500 mb-6 font-medium">
      <button type="button" onClick={() => navigate('/')} className="hover:text-blue-600 transition-colors">Home</button>
      <span className="text-slate-300">›</span>
      <button type="button" onClick={() => navigate('/fleet-planning?tab=assets')} className="hover:text-blue-600 transition-colors">Fleet planning</button>
      <span className="text-slate-300">›</span>
      <span className="text-slate-900 font-bold">Add</span>
    </div>
  );
};

/* ── Modal ── */
const Modal = ({ isOpen, onClose, title, children, wide }: {
  isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean;
}) => {
  if (!isOpen) return null;
  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className={`relative bg-white rounded shadow-2xl w-full overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200 ${wide ? 'max-w-2xl' : 'max-w-xl'}`}>
        <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between" style={{ borderBottomColor: '#1e3a5f' }}>
          <h3 className="text-[15px] font-semibold text-slate-900">{title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded text-slate-400 transition-colors"><X size={18} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>,
    document.body
  );
};

/* ── Image Box ── */
const ImageBox = ({ field, label, url, isUploading, onUpload, onRemove, navy }: {
  field: string; label: string; url: string;
  isUploading: boolean; onUpload: (field: string, file: File) => void; onRemove: (field: string) => void; navy?: string;
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const bg = navy || NAVY;
  return (
    <div className="flex items-center border-b border-slate-100 py-2.5 gap-4">
      <span className="w-[200px] shrink-0 text-[12px] text-slate-600 text-right pr-3">{label}:</span>
      <div className="flex-1 flex items-center gap-3">
        <div className="flex-1 h-9 border border-slate-200 bg-white flex items-center px-4 rounded text-[13px] text-slate-500 overflow-hidden truncate">
          {isUploading ? 'Uploading...' : (url ? 'Image uploaded ✓' : 'No image uploaded')}
        </div>
        <div className="flex gap-1 shrink-0 h-9">
          <button type="button" onClick={() => fileRef.current?.click()} style={{ backgroundColor: bg }}
            className="px-4 text-white text-[12px] transition-opacity rounded font-normal flex items-center gap-2 hover:opacity-90">
            Select file
          </button>
          {url && (
            <button type="button" onClick={() => onRemove(field)}
              className="w-9 bg-rose-500 text-white rounded flex items-center justify-center hover:bg-rose-600 transition-colors">
              <Trash2 size={14} />
            </button>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden"
          onChange={e => e.target.files?.[0] && onUpload(field, e.target.files[0])} />
      </div>
    </div>
  );
};

/* ── Constants ── */
const TYPE_OPTIONS = [
  'Amines Tank', 'Curtain Sider', 'Generic trailer', 'HAULIER 12 WEEKS', 'HYPO Tank',
  'Iso Tank - RL', 'Iso Tank - ST', 'Low Loader', 'Powder Tank', 'Rubber Lined Tank',
  'Skelly', 'ST45', 'Stainless Steel Tank', 'Tipper', 'Trailer', 'Trailer - 12 Weeks'
];
const OWNERSHIP_OPTIONS = ['Owned', 'Leased', 'Rented', 'Hire Purchase'];
const STATUS_OPTIONS = ['Roadworthy', 'VOR', 'Maintenance', 'Sold', 'Off Road'];
const AVAILABILITY_OPTIONS = ['In use', 'Available', 'Under Repair', 'Decommissioned'];
const HIRE_STATUS_OPTIONS = ['Hired', 'Not Hired', 'N/A'];
const COMPLIANT_OPTIONS = ['Yes', 'No', 'N/A'];

type CostRow = { amount: string; from: string; to: string; continuous: boolean };

const INIT = {
  assetNumber: '', dateAssetAdded: new Date().toISOString().split('T')[0], type: '', ownershipStatus: '', assetStatus: '',
  assetAvailability: '', supplier: '', hireStatus: '', odometer: '',
  nominatedUser: '', registrationDate: '', replacementDate: '', operatorLicence: '',
  serialNumber: '', contractId: '', poNumber: '', nrmmCompliant: '', euTypeApprovalNumber: '',
  assetDivision: 'Transport', assetLocation: '',
  repairMaintenanceLocation: '', annualServiceDate: '', nextServiceDate: '', tankTestDate: '',
  weeklyHireCosts: [] as CostRow[],
  frontViewImage: '', backViewImage: '', leftViewImage: '', rightViewImage: '',
  assetDocuments: [] as { url: string; name: string }[],
};

/* ═══════════════════════════════════════════════════════════════╗
   Add Asset Page
╚═══════════════════════════════════════════════════════════════ */
const AddAssetPage: React.FC = () => {
  const navigate = useNavigate();
  const { primaryColor } = useSettings();
  const navy = primaryColor || NAVY;

  const [formData, setFormData] = useState(INIT);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [isDocUploading, setIsDocUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // --- Users ---
  const [users, setUsers] = useState<string[]>([]);

  // --- Suppliers ---
  const [suppliers, setSuppliers] = useState<{ _id: string; name: string }[]>([]);
  const [isAddSupplierOpen, setIsAddSupplierOpen] = useState(false);
  const [isAllSuppliersOpen, setIsAllSuppliersOpen] = useState(false);
  const [newSupplierName, setNewSupplierName] = useState('');
  const [isSavingSupplier, setIsSavingSupplier] = useState(false);

  // --- Asset Locations ---
  const [locations, setLocations] = useState<{ _id: string; name: string }[]>([]);
  const [isAddLocationOpen, setIsAddLocationOpen] = useState(false);
  const [isAllLocationsOpen, setIsAllLocationsOpen] = useState(false);
  const [newLocationName, setNewLocationName] = useState('');
  const [isSavingLocation, setIsSavingLocation] = useState(false);

  // --- Repair Locations ---
  const [repairLocations, setRepairLocations] = useState<{ _id: string; name: string }[]>([]);
  const [isAddRepairLocOpen, setIsAddRepairLocOpen] = useState(false);
  const [isAllRepairLocsOpen, setIsAllRepairLocsOpen] = useState(false);
  const [newRepairLocName, setNewRepairLocName] = useState('');
  const [isSavingRepairLoc, setIsSavingRepairLoc] = useState(false);

  // --- Weekly Hire/Charge cost rows (inline on page) ---
  const [costRows, setCostRows] = useState<CostRow[]>([{ amount: '', from: new Date().toISOString().split('T')[0], to: '', continuous: false }]);
  const [isCostModalOpen, setIsCostModalOpen] = useState(false);
  const [isSavingCost, setIsSavingCost] = useState(false);

  const addCostRow = () => setCostRows(prev => [...prev, { amount: '', from: '', to: '', continuous: false }]);
  const removeCostRow = (i: number) => setCostRows(prev => prev.filter((_, idx) => idx !== i));
  const updateCostRow = (i: number, field: keyof CostRow, val: any) => {
    setCostRows(prev => prev.map((row, idx) => idx === i ? { ...row, [field]: val } : row));
  };

  const set = useCallback((name: string, value: any) => setFormData(prev => ({ ...prev, [name]: value })), []);
  const f = formData as any;
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    set(e.target.name, e.target.value);

  /* ── Load initial data ── */
  useEffect(() => {
    // Load users from drivers endpoint
    api.get('/drivers').then((res: any) => {
      const data = Array.isArray(res) ? res : (res?.data || res?.drivers || []);
      const formatted = data.map((u: any) => {
        const name = [u.firstName, u.lastName].filter(Boolean).join(' ') || u.name || u.fullName || '';
        const id = u.email || u.username || u.employeeId || '';
        return name && id ? `${name} (${id})` : (name || id);
      }).filter(Boolean);
      setUsers(formatted.sort());
    }).catch(() => {});

    // Load suppliers
    api.get('/asset-suppliers').then((res: any) => {
      const data = Array.isArray(res) ? res : (res?.data || []);
      setSuppliers(data);
    }).catch(() => {});

    // Load maintenance locations
    api.get('/maintenance-locations').then((res: any) => {
      const data = Array.isArray(res) ? res : (res?.data || []);
      setLocations(data);
      setRepairLocations(data);
    }).catch(() => {});
  }, []);

  /* ── Submit ── */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const payload = {
        ...formData,
        weeklyHireCosts: costRows,
        assetDocuments: formData.assetDocuments.map(d => d.url)
      };
      await api.post('/assets', payload);
      setSuccess(true);
      setTimeout(() => navigate('/fleet-planning?tab=assets'), 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add asset');
    } finally {
      setIsSubmitting(false);
    }
  };;

  /* ── Supplier handlers ── */
  const handleAddSupplier = async () => {
    if (!newSupplierName.trim()) return;
    setIsSavingSupplier(true);
    try {
      const res: any = await api.post('/asset-suppliers', { name: newSupplierName.trim() });
      const newItem = res?.data || res;
      setSuppliers(prev => [...prev, newItem]);
      set('supplier', newItem.name || newSupplierName.trim());
      setNewSupplierName('');
      setIsAddSupplierOpen(false);
    } catch { setError('Failed to add supplier'); }
    finally { setIsSavingSupplier(false); }
  };

  const handleDeleteSupplier = async (id: string, name: string) => {
    if (!window.confirm(`Delete supplier "${name}"?`)) return;
    try {
      await api.delete(`/asset-suppliers/${id}`);
      setSuppliers(prev => prev.filter(s => s._id !== id));
      if (formData.supplier === name) set('supplier', '');
    } catch { setError('Failed to delete supplier'); }
  };

  /* ── Location handlers ── */
  const handleAddLocation = async () => {
    if (!newLocationName.trim()) return;
    setIsSavingLocation(true);
    try {
      const res: any = await api.post('/maintenance-locations', { name: newLocationName.trim() });
      const newItem = res?.data || res;
      setLocations(prev => [...prev, newItem]);
      set('assetLocation', newItem.name || newLocationName.trim());
      setNewLocationName('');
      setIsAddLocationOpen(false);
    } catch { setError('Failed to add location'); }
    finally { setIsSavingLocation(false); }
  };

  const handleDeleteLocation = async (id: string, name: string) => {
    if (!window.confirm(`Delete location "${name}"?`)) return;
    try {
      await api.delete(`/maintenance-locations/${id}`);
      setLocations(prev => prev.filter(l => l._id !== id));
      if (formData.assetLocation === name) set('assetLocation', '');
    } catch { setError('Failed to delete location'); }
  };

  /* ── Repair Location handlers ── */
  const handleAddRepairLoc = async () => {
    if (!newRepairLocName.trim()) return;
    setIsSavingRepairLoc(true);
    try {
      const res: any = await api.post('/maintenance-locations', { name: newRepairLocName.trim() });
      const newItem = res?.data || res;
      setRepairLocations(prev => [...prev, newItem]);
      set('repairMaintenanceLocation', newItem.name || newRepairLocName.trim());
      setNewRepairLocName('');
      setIsAddRepairLocOpen(false);
    } catch { setError('Failed to add repair location'); }
    finally { setIsSavingRepairLoc(false); }
  };

  const handleDeleteRepairLoc = async (id: string, name: string) => {
    if (!window.confirm(`Delete location "${name}"?`)) return;
    try {
      await api.delete(`/maintenance-locations/${id}`);
      setRepairLocations(prev => prev.filter(l => l._id !== id));
      if (formData.repairMaintenanceLocation === name) set('repairMaintenanceLocation', '');
    } catch { setError('Failed to delete repair location'); }
  };

  /* ── Weekly Hire/Charge cost modal ── */
  const openCostModal = () => {
    // Pre-populate with existing saved costs or a blank row
    setCostRows(
      formData.weeklyHireCosts.length > 0
        ? formData.weeklyHireCosts
        : [{ amount: '', from: new Date().toISOString().split('T')[0], to: '', continuous: false }]
    );
    setIsCostModalOpen(true);
  };

  const handleSaveCosts = async () => {
    setIsSavingCost(true);
    try {
      // Persist the cost rows on the asset (stored in weeklyHireCosts)
      set('weeklyHireCosts', costRows);
      setIsCostModalOpen(false);
    } finally {
      setIsSavingCost(false);
    }
  };

  /* ── Image Upload ── */
  const handleImageUpload = async (field: string, file: File) => {
    setUploadingField(field);
    try {
      const fd = new FormData(); fd.append('image', file);
      const res: any = await api.post('/upload', fd);
      if (res?.url) set(field, res.url);
    } catch (err: any) { setError(err?.message || 'Image upload failed'); }
    finally { setUploadingField(null); }
  };

  /* ── Doc Upload ── */
  const handleDocUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setIsDocUploading(true);
    try {
      const uploaded: { url: string; name: string }[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData(); fd.append('file', file);
        const res: any = await api.post('/upload/file', fd);
        if (res?.url) uploaded.push({ url: res.url, name: res.originalname || file.name });
      }
      if (uploaded.length) set('assetDocuments', [...formData.assetDocuments, ...uploaded]);
    } catch (err: any) { setError(err?.message || 'Document upload failed'); }
    finally { setIsDocUploading(false); }
  };

  const supplierNames = suppliers.map(s => s.name);
  const locationNames = locations.map(l => l.name);
  const repairLocationNames = repairLocations.map(l => l.name);

  /* ── Sub-components using navy ── */
  const ActionButtons = ({ onAdd, onAll }: { onAdd: () => void; onAll: () => void }) => (
    <div className="flex rounded overflow-hidden shadow-sm shrink-0" style={{ backgroundColor: navy }}>
      <button type="button" onClick={onAdd} className="w-10 flex items-center justify-center text-white hover:opacity-90 transition-opacity border-r border-white/10">
        <Plus size={16} strokeWidth={3} />
      </button>
      <button type="button" onClick={onAll} className="w-10 flex items-center justify-center text-white hover:opacity-90 transition-opacity">
        <Edit3 size={16} strokeWidth={2.5} />
      </button>
    </div>
  );

  const ModalFooter = ({ onCancel, onSave, isSaving, saveLabel = 'Save' }: {
    onCancel: () => void; onSave: () => void; isSaving: boolean; saveLabel?: string;
  }) => (
    <div className="flex items-stretch h-12 border border-slate-200 rounded overflow-hidden mt-6 shadow-sm">
      <button onClick={onCancel} className="flex-1 bg-white text-slate-700 text-[13px] font-medium hover:bg-slate-50 transition-colors border-r border-slate-100">Cancel</button>
      <button onClick={onSave} disabled={isSaving} style={{ backgroundColor: navy }} className="flex-1 text-white text-[13px] font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50">
        {isSaving && <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
        {saveLabel}
      </button>
    </div>
  );

  const AllItemsTable = ({ items, colLabel, onDelete }: {
    items: { _id: string; name: string }[];
    colLabel: string;
    onDelete: (id: string, name: string) => void;
  }) => (
    <div className="space-y-4">
      <div className="max-h-[300px] overflow-y-auto pr-2">
        <table className="w-full">
          <thead className="border-b border-slate-100 sticky top-0 bg-white z-10">
            <tr>
              <th className="pb-3 text-[12px] font-medium text-slate-500 text-left">{colLabel}</th>
              <th className="pb-3 text-[12px] font-medium text-slate-500 text-right pr-2">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {items.map(item => (
              <tr key={item._id}>
                <td className="py-3 text-[13px] text-slate-700">{item.name}</td>
                <td className="py-3 text-right">
                  <button onClick={() => onDelete(item._id, item.name)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-all">
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {items.length === 0 && (
        <div className="py-10 text-center opacity-40">
          <p className="text-[12px] uppercase tracking-widest text-slate-400">No items found</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen bg-white font-sans pb-10 overflow-x-hidden">

      {/* Header Bar */}
      <div className="flex items-center px-6 py-4 bg-white border-b border-slate-200 shadow-sm sticky top-0 z-[200]">
        <div className="flex items-center gap-3">
          <div className="p-2 text-white rounded-lg shadow-lg" style={{ backgroundColor: navy }}>
            <Box size={20} />
          </div>
          <h1 className="text-[18px] font-bold text-slate-800">Add Asset</h1>
        </div>
      </div>

      {/* Main Content Area — reduced horizontal padding */}
      <div className="w-full px-4 py-4">
        <Breadcrumbs />

        {/* Main Form Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-4">
          <form id="add-asset-form" onSubmit={handleSubmit} className="space-y-1">

            {/* ─── Summary ─── */}
            <SectionTitle title="Summary" />
            <FR label="Asset Number" required>
              <input name="assetNumber" value={f.assetNumber} onChange={handleChange} className={inp} required />
            </FR>
            <FR label="Date Asset Added" required>
              <SimpleDateField value={f.dateAssetAdded} onChange={v => set('dateAssetAdded', v)} required navy={navy} />
            </FR>
            <FR label="Type" required>
              <Sel value={f.type} onChange={v => set('type', v)} options={TYPE_OPTIONS} required navy={navy} />
            </FR>
            <FR label="Ownership Status" required>
              <Sel value={f.ownershipStatus} onChange={v => set('ownershipStatus', v)} options={OWNERSHIP_OPTIONS} required navy={navy} />
            </FR>
            <FR label="Asset Status" required>
              <SearchableSel value={f.assetStatus} onChange={v => set('assetStatus', v)} options={STATUS_OPTIONS} navy={navy} />
            </FR>
            <FR label="Asset Availability" required>
              <Sel value={f.assetAvailability} onChange={v => set('assetAvailability', v)} options={AVAILABILITY_OPTIONS} required navy={navy} />
            </FR>
            <FR label="Supplier">
              <div className="flex gap-2">
                <SearchableSel value={f.supplier} onChange={v => set('supplier', v)} options={supplierNames} navy={navy} />
                <ActionButtons onAdd={() => setIsAddSupplierOpen(true)} onAll={() => setIsAllSuppliersOpen(true)} />
              </div>
            </FR>
            <FR label="Hire Status">
              <Sel value={f.hireStatus} onChange={v => set('hireStatus', v)} options={HIRE_STATUS_OPTIONS} navy={navy} />
            </FR>
            <FR label="Odometer">
              <input name="odometer" type="number" value={f.odometer} onChange={handleChange} className={inp} />
            </FR>

            {/* ─── Administration ─── */}
            <SectionTitle title="Administration" />
            <FR label="Nominated User">
              <SearchableSel value={f.nominatedUser} onChange={v => set('nominatedUser', v)} options={users} navy={navy} />
            </FR>
            <FR label="Registration Date">
              <SimpleDateField value={f.registrationDate} onChange={v => set('registrationDate', v)} navy={navy} />
            </FR>
            <FR label="Replacement Date">
              <SimpleDateField value={f.replacementDate} onChange={v => set('replacementDate', v)} navy={navy} />
            </FR>
            <FR label="Operator Licence">
              <input name="operatorLicence" value={f.operatorLicence} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Serial Number">
              <input name="serialNumber" value={f.serialNumber} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Contract ID">
              <input name="contractId" value={f.contractId} onChange={handleChange} className={inp} />
            </FR>
            <FR label="PO Number">
              <input name="poNumber" value={f.poNumber} onChange={handleChange} className={inp} />
            </FR>
            <FR label="NRMM Compliant" required>
              <Sel value={f.nrmmCompliant} onChange={v => set('nrmmCompliant', v)} options={COMPLIANT_OPTIONS} required navy={navy} />
            </FR>
            <FR label="EU Type Approval Number">
              <input name="euTypeApprovalNumber" value={f.euTypeApprovalNumber} onChange={handleChange} className={inp} />
            </FR>

            {/* ─── Assignment ─── */}
            <SectionTitle title="Assignment" />
            <FR label="Asset Division" required>
              <Sel value={f.assetDivision} onChange={v => set('assetDivision', v)} options={['Transport']} required navy={navy} />
            </FR>
            <FR label="Asset Location">
              <div className="flex gap-2">
                <SearchableSel value={f.assetLocation} onChange={v => set('assetLocation', v)} options={locationNames} navy={navy} />
                <ActionButtons onAdd={() => setIsAddLocationOpen(true)} onAll={() => setIsAllLocationsOpen(true)} />
              </div>
            </FR>

            {/* ─── Planning ─── */}
            <SectionTitle title="Planning" />
            <FR label="Repair/Maintenance Location">
              <div className="flex gap-2">
                <SearchableSel value={f.repairMaintenanceLocation} onChange={v => set('repairMaintenanceLocation', v)} options={repairLocationNames} navy={navy} />
                <ActionButtons onAdd={() => setIsAddRepairLocOpen(true)} onAll={() => setIsAllRepairLocsOpen(true)} />
              </div>
            </FR>
            <FR label="Annual Service Date">
              <SimpleDateField value={f.annualServiceDate} onChange={v => set('annualServiceDate', v)} navy={navy} />
            </FR>
            <FR label="Next Service Date">
              <SimpleDateField value={f.nextServiceDate} onChange={v => set('nextServiceDate', v)} navy={navy} />
            </FR>
            <FR label="Tank Test Date">
              <SimpleDateField value={f.tankTestDate} onChange={v => set('tankTestDate', v)} navy={navy} />
            </FR>

            {/* ─── Costs ─── */}
            <SectionTitle title="Costs" />
            <div className="py-2 space-y-4">
              {costRows.map((row, i) => (
                <div key={i} className="flex flex-wrap items-end gap-3 pb-4 border-b border-slate-100 last:border-0">
                  {/* Amount */}
                  <div className="flex-1 min-w-[140px]">
                    <label className="text-[11px] text-slate-500 font-medium uppercase tracking-wide mb-1 block">Weekly hire/charge*:</label>
                    <div className="flex items-stretch border border-slate-200 rounded overflow-hidden">
                      <span className="px-2.5 flex items-center bg-slate-100 text-slate-600 text-[13px] font-bold border-r border-slate-200">£</span>
                      <input
                        type="number"
                        value={row.amount}
                        onChange={e => updateCostRow(i, 'amount', e.target.value)}
                        className="flex-1 px-3 py-2 text-[13px] outline-none focus:border-blue-400 bg-white"
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                  {/* From */}
                  <div className="flex-1 min-w-[150px]">
                    <label className="text-[11px] text-slate-500 font-medium uppercase tracking-wide mb-1 block">From*:</label>
                    <SimpleDateField value={row.from} onChange={v => updateCostRow(i, 'from', v)} navy={navy} />
                  </div>
                  {/* To */}
                  <div className="flex-1 min-w-[150px]">
                    <label className="text-[11px] text-slate-500 font-medium uppercase tracking-wide mb-1 block">To*:</label>
                    <SimpleDateField value={row.to} onChange={v => updateCostRow(i, 'to', v)} navy={navy} />
                  </div>
                  {/* Continuous + Delete */}
                  <div className="flex items-center gap-2 pb-1 shrink-0">
                    <label className="flex items-center gap-1.5 cursor-pointer text-[12px] text-slate-600 select-none whitespace-nowrap">
                      <input type="checkbox" checked={row.continuous} onChange={e => updateCostRow(i, 'continuous', e.target.checked)}
                        className="w-3.5 h-3.5 accent-blue-600" />
                      Cost is continuous
                    </label>
                    {costRows.length > 1 && (
                      <button type="button" onClick={() => removeCostRow(i)} className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded transition-all">
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {/* + Add row */}
              <div className="flex justify-end">
                <button type="button" onClick={() => setCostRows(prev => [...prev, { amount: '', from: '', to: '', continuous: false }])}
                  style={{ backgroundColor: navy }}
                  className="px-5 py-2 text-white text-[13px] font-semibold rounded hover:opacity-90 transition-opacity flex items-center gap-2">
                  <Plus size={14} strokeWidth={3} /> Add
                </button>
              </div>
            </div>

            {/* ─── Asset Images ─── */}
            <SectionTitle title="Asset Images" />
            <ImageBox field="frontViewImage" label="Front View" url={f.frontViewImage} isUploading={uploadingField === 'frontViewImage'} onUpload={handleImageUpload} onRemove={field => set(field, '')} navy={navy} />
            <ImageBox field="backViewImage" label="Back View" url={f.backViewImage} isUploading={uploadingField === 'backViewImage'} onUpload={handleImageUpload} onRemove={field => set(field, '')} navy={navy} />
            <ImageBox field="leftViewImage" label="Left View" url={f.leftViewImage} isUploading={uploadingField === 'leftViewImage'} onUpload={handleImageUpload} onRemove={field => set(field, '')} navy={navy} />
            <ImageBox field="rightViewImage" label="Right View" url={f.rightViewImage} isUploading={uploadingField === 'rightViewImage'} onUpload={handleImageUpload} onRemove={field => set(field, '')} navy={navy} />

            {/* ─── Asset Documents ─── */}
            <SectionTitle title="Asset Documents" />
            <div className="flex flex-col gap-4 py-4">
              <label className="flex items-center gap-2 px-4 py-2 text-white text-[12px] rounded font-medium cursor-pointer transition-opacity hover:opacity-90 w-fit" style={{ backgroundColor: navy }}>
                {isDocUploading
                  ? (<><div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /><span>Uploading...</span></>)
                  : (<><Upload size={14} /><span>Select files</span></>)}
                <input type="file" multiple className="hidden" disabled={isDocUploading} onChange={e => handleDocUpload(e.target.files)} />
              </label>
              {formData.assetDocuments.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {formData.assetDocuments.map((doc, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <FileText size={16} className="text-blue-500 shrink-0" />
                        <span className="text-[13px] text-slate-700 truncate">{doc.name}</span>
                      </div>
                      <button type="button" onClick={() => set('assetDocuments', formData.assetDocuments.filter((_, i) => i !== idx))} className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-md transition-all">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-lg flex items-center gap-3 text-rose-600 mt-6 animate-in slide-in-from-top-2">
                <AlertCircle size={18} />
                <p className="text-[13px] font-medium">{error}</p>
              </div>
            )}
          </form>
        </div>

        {/* Action Bar */}
        <div className="flex items-center justify-center gap-4 mt-8">
          <button type="button" onClick={() => navigate(-1)}
            className="px-10 py-2.5 border border-slate-200 rounded-lg text-[13px] font-bold text-slate-600 uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm">
            Cancel
          </button>
          <button type="submit" form="add-asset-form" disabled={isSubmitting || !!uploadingField || isDocUploading}
            style={{ backgroundColor: navy }}
            className="px-10 py-2.5 text-white rounded-lg text-[13px] font-bold uppercase tracking-widest hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-60 shadow-lg min-w-[180px] justify-center">
            {isSubmitting ? (<><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /><span>Saving...</span></>) : (<><Save size={16} /><span>Save Asset</span></>)}
          </button>
        </div>
      </div>

      {/* ════ Supplier Modals ════ */}
      <Modal isOpen={isAddSupplierOpen} onClose={() => setIsAddSupplierOpen(false)} title="Add Asset Supplier">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <label className="text-[13px] text-slate-600 min-w-[140px] text-right font-medium">Asset supplier*:</label>
            <input value={newSupplierName} onChange={e => setNewSupplierName(e.target.value)} className={inp} placeholder="Enter supplier name" autoFocus
              onKeyDown={e => e.key === 'Enter' && handleAddSupplier()} />
          </div>
          <ModalFooter onCancel={() => setIsAddSupplierOpen(false)} onSave={handleAddSupplier} isSaving={isSavingSupplier} />
        </div>
      </Modal>
      <Modal isOpen={isAllSuppliersOpen} onClose={() => setIsAllSuppliersOpen(false)} title="All Asset Suppliers">
        <AllItemsTable items={suppliers} colLabel="Asset Supplier Name" onDelete={handleDeleteSupplier} />
      </Modal>

      {/* ════ Asset Location Modals ════ */}
      <Modal isOpen={isAddLocationOpen} onClose={() => setIsAddLocationOpen(false)} title="Add Asset Location">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <label className="text-[13px] text-slate-600 min-w-[140px] text-right font-medium">Asset location*:</label>
            <input value={newLocationName} onChange={e => setNewLocationName(e.target.value)} className={inp} placeholder="Enter location name" autoFocus
              onKeyDown={e => e.key === 'Enter' && handleAddLocation()} />
          </div>
          <ModalFooter onCancel={() => setIsAddLocationOpen(false)} onSave={handleAddLocation} isSaving={isSavingLocation} />
        </div>
      </Modal>
      <Modal isOpen={isAllLocationsOpen} onClose={() => setIsAllLocationsOpen(false)} title="All Asset Locations">
        <AllItemsTable items={locations} colLabel="Asset Location Name" onDelete={handleDeleteLocation} />
      </Modal>

      {/* ════ Repair Location Modals ════ */}
      <Modal isOpen={isAddRepairLocOpen} onClose={() => setIsAddRepairLocOpen(false)} title="Add Repair/Maintenance Location">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <label className="text-[13px] text-slate-600 min-w-[140px] text-right font-medium">Location*:</label>
            <input value={newRepairLocName} onChange={e => setNewRepairLocName(e.target.value)} className={inp} placeholder="Enter location name" autoFocus
              onKeyDown={e => e.key === 'Enter' && handleAddRepairLoc()} />
          </div>
          <ModalFooter onCancel={() => setIsAddRepairLocOpen(false)} onSave={handleAddRepairLoc} isSaving={isSavingRepairLoc} />
        </div>
      </Modal>
      <Modal isOpen={isAllRepairLocsOpen} onClose={() => setIsAllRepairLocsOpen(false)} title="All Repair/Maintenance Locations">
        <AllItemsTable items={repairLocations} colLabel="Location Name" onDelete={handleDeleteRepairLoc} />
      </Modal>

      {/* ════ Weekly Hire/Charge Cost Modal ════ */}
      <Modal isOpen={isCostModalOpen} onClose={() => setIsCostModalOpen(false)} title="Weekly Hire/Charge" wide>
        <div className="space-y-4">
          {costRows.map((row, i) => (
            <div key={i} className="flex flex-wrap items-start gap-3">
              {/* Amount */}
              <div className="flex-1 min-w-[140px]">
                <label className="text-[11px] text-slate-500 font-medium uppercase tracking-wide mb-1 block">Weekly hire/charge*:</label>
                <div className="flex items-stretch border border-slate-200 rounded overflow-hidden">
                  <span className="px-2.5 flex items-center bg-slate-100 text-slate-600 text-[13px] font-bold border-r border-slate-200">£</span>
                  <input
                    type="number"
                    value={row.amount}
                    onChange={e => updateCostRow(i, 'amount', e.target.value)}
                    className="flex-1 px-3 py-2 text-[13px] outline-none focus:border-blue-400 bg-white"
                    placeholder="0.00"
                  />
                </div>
              </div>
              {/* From */}
              <div className="flex-1 min-w-[150px]">
                <label className="text-[11px] text-slate-500 font-medium uppercase tracking-wide mb-1 block">From*:</label>
                <SimpleDateField value={row.from} onChange={v => updateCostRow(i, 'from', v)} navy={navy} />
              </div>
              {/* To */}
              <div className="flex-1 min-w-[150px]">
                <label className="text-[11px] text-slate-500 font-medium uppercase tracking-wide mb-1 block">To*:</label>
                <SimpleDateField value={row.to} onChange={v => updateCostRow(i, 'to', v)} navy={navy} />
              </div>
              {/* Continuous + Delete */}
              <div className="flex items-center gap-2 mt-6 shrink-0">
                <label className="flex items-center gap-1.5 cursor-pointer text-[12px] text-slate-600 select-none">
                  <input type="checkbox" checked={row.continuous} onChange={e => updateCostRow(i, 'continuous', e.target.checked)}
                    className="w-3.5 h-3.5 accent-blue-600" />
                  Cost is continuous
                </label>
                {costRows.length > 1 && (
                  <button type="button" onClick={() => removeCostRow(i)} className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded transition-all">
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* + Add button */}
          <div className="flex justify-end pt-2">
            <button type="button" onClick={addCostRow} style={{ backgroundColor: navy }}
              className="px-5 py-2 text-white text-[13px] font-semibold rounded hover:opacity-90 transition-opacity flex items-center gap-2">
              <Plus size={14} strokeWidth={3} /> Add
            </button>
          </div>

          {/* Cancel / Save */}
          <ModalFooter onCancel={() => setIsCostModalOpen(false)} onSave={handleSaveCosts} isSaving={isSavingCost} saveLabel="Save" />
        </div>
      </Modal>

      {/* Success Alert */}
      {success && (
        <div className="fixed top-10 right-10 z-[1000] animate-in slide-in-from-right duration-300">
          <div className="text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-4" style={{ backgroundColor: navy }}>
            <div className="bg-white/20 p-2 rounded-lg">
              <Check size={24} strokeWidth={3} />
            </div>
            <div>
              <p className="font-bold text-[15px]">Success!</p>
              <p className="text-[13px] opacity-90">Asset has been added successfully.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddAssetPage;
