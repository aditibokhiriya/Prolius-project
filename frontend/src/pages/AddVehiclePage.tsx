import React, { useState, useRef, useEffect, useCallback } from 'react';
import ReactDOM from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown, Calendar, Upload, Trash2,
  Image as ImageIcon, FileText, Save, X, AlertCircle, Truck, Search, Plus, Edit3, Check, Lock, ChevronRight
} from 'lucide-react';
import { api } from '../utils/api';

/* ── shared styles ── */
const THEME_BLUE = '#2563EB'; // Vibrant Blue as requested
const inp = 'w-full px-3 py-2 border border-slate-200 rounded text-[13px] text-slate-900 outline-none focus:border-blue-400 focus:bg-blue-50/10 transition-all bg-white';
const sel = inp + ' appearance-none cursor-pointer pr-10';
const lbl = 'text-[12px] text-slate-600 font-normal';

/* ── Field Row ── */
const FR = ({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) => (
  <div className="flex items-center border-b border-slate-100 last:border-0 py-1.5 gap-2 group/row">
    <span className={`w-[220px] shrink-0 ${lbl} text-right pr-3`}>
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

/* ── Select with hover animation ── */
const Sel = ({ value, onChange, options, placeholder = 'Select', darkArrow = false }: {
  value: string; onChange: (v: string) => void; options: string[]; placeholder?: string; darkArrow?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="relative flex-1 flex items-stretch group/sel">
      <select 
        value={value} 
        onChange={e => onChange(e.target.value)} 
        className={sel}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
      >
        <option value="">{placeholder}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      <div className={`absolute right-0 top-0 bottom-0 w-10 bg-blue-600 text-white flex items-center justify-center rounded-r pointer-events-none z-20 transition-colors overflow-hidden border-l border-white/10`}>
        <div className={`transition-transform duration-300 ${isOpen ? '-translate-y-0.5' : 'translate-y-0.5'}`}>
           <ChevronDown size={14} strokeWidth={3} />
        </div>
      </div>
    </div>
  );
};

/* ── Searchable Select (Image 1 style) ── */
const SearchableSel = ({ value, onChange, options, placeholder = 'Select', darkArrow = false }: {
  value: string; onChange: (v: string) => void; options: string[]; placeholder?: string; darkArrow?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const filtered = options.filter(o => o.toLowerCase().includes(search.toLowerCase()));

  return (
    <div ref={ref} className="relative flex-1 flex items-stretch group/sel">
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`${inp} cursor-pointer flex items-center justify-between min-h-[38px] ${isOpen ? 'border-blue-400 bg-blue-50/5' : ''}`}
      >
        <span className={value ? 'text-slate-900' : 'text-slate-400'}>{value || placeholder}</span>
      </div>
      
      <div className={`absolute right-0 top-0 bottom-0 w-10 bg-blue-600 text-white flex items-center justify-center rounded-r pointer-events-none z-20 transition-colors overflow-hidden`}>
        <div className={`transition-transform duration-300 ${isOpen ? '-translate-y-0.5' : 'translate-y-0.5'}`}>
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
                  className={`px-4 py-2 text-[13px] cursor-pointer transition-colors ${o === value ? 'bg-blue-600 text-white font-bold' : 'text-slate-700 hover:bg-blue-50'}`}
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

/* ── Locked Field (Image 3 style) ── */
const LockedRow = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-1 items-stretch group/locked">
    <div className="flex-1 flex overflow-hidden">{children}</div>
    <div className="w-10 bg-blue-600 flex items-center justify-center rounded-r text-white shadow-md">
      <Lock size={15} strokeWidth={2.5} />
    </div>
  </div>
);

/* ── CheckBox (Box for SORN) ── */
const BoxField = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
  <div onClick={() => onChange(!checked)}
    className={`w-6 h-6 border-2 rounded flex items-center justify-center cursor-pointer transition-all ${checked ? 'bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-200' : 'border-slate-300 bg-white hover:border-blue-400'}`}>
    {checked && <Check size={14} strokeWidth={4} />}
  </div>
);

/* ── Date Field with Grid Calendar ── */
const DateField = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => {
  const [open, setOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [pickerValue, setPickerValue] = useState(value || '');
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const fieldRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => { 
    setPickerValue(value || '');
    if (value) {
      const d = new Date(value);
      if (!isNaN(d.getTime())) setCurrentDate(d);
    }
  }, [value]);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node) && fieldRef.current && !fieldRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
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
    const yyyy = selected.getFullYear();
    const mm = String(selected.getMonth() + 1).padStart(2, '0');
    const dd = String(selected.getDate()).padStart(2, '0');
    const ymd = `${yyyy}-${mm}-${dd}`;
    setPickerValue(ymd);
    onChange(ymd);
    setOpen(false);
  };

  const renderGrid = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const days = daysInMonth(year, month);
    const startDay = firstDayOfMonth(year, month);
    const prevMonthDays = daysInMonth(year, month - 1);
    
    const grid = [];
    for (let i = startDay - 1; i >= 0; i--) {
      grid.push(<div key={`prev-${i}`} className="p-2 text-center text-slate-300 text-[11px] font-normal">{prevMonthDays - i}</div>);
    }
    const todayStr = new Date().toDateString();
    for (let d = 1; d <= days; d++) {
      const cellDateStr = new Date(year, month, d).toDateString();
      const isToday = todayStr === cellDateStr;
      const isSelected = value && new Date(value).toDateString() === cellDateStr;
      grid.push(
        <button 
          key={d} 
          type="button"
          onClick={() => handleDateSelect(d)}
          className={`p-2 text-center text-[11px] rounded hover:bg-blue-50 transition-colors ${isToday ? 'border border-blue-600 font-bold text-blue-600' : ''} ${isSelected ? 'bg-blue-600 text-white hover:bg-blue-700' : 'text-slate-700 font-normal'}`}
        >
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
        <button type="button" onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))} className="p-1.5 hover:bg-slate-100 rounded text-blue-400"><ChevronDown size={14} className="rotate-90" /></button>
        <span className="text-[13px] font-bold text-slate-800">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
        <button type="button" onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))} className="p-1.5 hover:bg-slate-100 rounded text-blue-400"><ChevronDown size={14} className="-rotate-90" /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames.map(d => <div key={d} className="text-center text-[10px] font-bold text-slate-400 uppercase">{d}</div>)}
        {renderGrid()}
      </div>
      <div className="border-t border-slate-100 mt-2 pt-2 flex justify-between items-center">
        <button type="button" onClick={() => handleDateSelect(new Date().getDate())} className="text-[11px] text-blue-600 font-bold hover:underline">Today</button>
        <button type="button" onClick={() => { setPickerValue(''); onChange(''); setOpen(false); }} className="text-[11px] text-slate-400 font-medium hover:text-slate-600">Clear</button>
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <div ref={fieldRef} className="relative w-full overflow-visible">
      <div className="flex items-stretch border border-slate-200 bg-white rounded w-full group/date focus-within:border-blue-400 transition-all">
        <input 
          value={pickerValue ? new Date(pickerValue).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''} 
          readOnly
          placeholder="dd/mm/yyyy" 
          className="w-full px-3 py-2 text-[13px] outline-none cursor-pointer"
          onClick={openPicker}
        />
        <button type="button" onClick={openPicker}
          className="w-10 bg-blue-600 text-white flex items-center justify-center border-l border-slate-200 hover:bg-blue-700 shrink-0 transition-colors">
          <Calendar size={14} />
        </button>
      </div>
      {dropdown}
    </div>
  );
};

const Breadcrumbs = () => {
  const navigate = useNavigate();
  return (
    <div className="flex items-center gap-2 text-[13px] text-slate-500 mb-6 font-medium">
      <button type="button" onClick={() => navigate('/')} className="hover:text-blue-600 transition-colors">Home</button>
      <span className="text-slate-300">›</span>
      <button type="button" onClick={() => navigate('/fleet-planning?tab=vehicles')} className="hover:text-blue-600 transition-colors">Fleet planning</button>
      <span className="text-slate-300">›</span>
      <span className="text-slate-900 font-bold">Add</span>
    </div>
  );
};

const toSentenceCase = (str: string) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/* ── Modal Component ── */
const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => {
  if (!isOpen) return null;
  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative bg-white rounded shadow-2xl w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200">
        <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-[15px] font-medium text-slate-900">{title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded text-slate-400 transition-colors"><X size={18} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>,
    document.body
  );
};

/* ── Image Box (Simplified IM3 style) ── */
const ImageBox = ({ field, label, url, isUploading, onUpload, onRemove }: {
  field: string; label: string; url: string;
  isUploading: boolean; onUpload: (field: string, file: File) => void; onRemove: (field: string) => void;
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center border-b border-slate-100 py-2.5 gap-4">
      <span className="w-[220px] shrink-0 text-[12px] text-slate-600 text-right pr-3">{label}:</span>
      <div className="flex-1 flex items-center gap-4">
        <div className="flex-1 h-9 border border-slate-200 bg-white flex items-center px-4 rounded text-[13px] text-slate-500 overflow-hidden truncate">
          {isUploading ? 'Uploading...' : (url ? 'Image uploaded' : 'No image uploaded')}
        </div>
        <div className="flex gap-1 shrink-0 h-9">
          <button type="button" onClick={() => fileRef.current?.click()}
            className="px-4 bg-blue-600 hover:bg-blue-700 text-white text-[12px] transition-colors rounded font-normal flex items-center gap-2">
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

/* ── Options Constants ── */
const TYPE_OPTIONS = ['DAF Rigid', 'Man Rigid', 'man unit', 'Renault', 'SHUNTER', 'Van', 'Volvo'];
const STATUS_OPTIONS = ['Awaiting kit', 'Re-positioning', 'Roadworthy', 'Roadworthy (out of action)', 'Roadworthy (with defects)', 'VOR', 'VOR - Accident damage', 'VOR - Bodybuilder'];
const USAGE_OPTIONS = ['Commercial', 'Non-commercial'];
const RDE_OPTIONS = ['RDE 1', 'RDE 2'];

const MOCK_USERS = [
  'Alexander Wilson (alexander.wilson)',
  'Andrew Davidson (andrew.davidson)',
  'Andrew Rockliffe (andrew.rockliffe)',
  'Andrew Wells (andrew.wells)',
  'Antony Doherty (antony.doherty)',
  'Arkadiusz Sterenczak (arkadiusz.sterenczak)',
  'Arminas Tubis (arminas.tubis)',
  'Ben Spence (benspence1993@gmail.com)',
].sort();

/* ── Form State Initial ── */
const INIT = {
  registrationNumber: '', secondaryId: '', dateAddedToFleet: '',
  type: '', odometer: '', status: '', usageOverride: '', ownershipStatus: '',
  supplier: '', transmissionType: '', exteriorColour: '', interiorColour: '',
  sorn: false, fuelCardIssued: '', fuelFobIssued: '', spareVehicleKey: '', spareDeadlockKey: '',
  make: '', model: '', nominatedDriverName: '', responsibleOfficer: '', registrationDate: '', deliveryDate: '',
  firstUseInspectionDate: '', firstOdometerReading: '', vehicleLeaseExpiryDate: '',
  p11dPrice: '', vinNumber: '', chassisNumber: '', rdeCompliant: '', conversion: '',
  contractId: '', fuelType: '', engineType: '', mpg: '', co2: '', notes: '',
  division: '', entity: '', costCentre: '', region: '',
  listPrice: '', listPriceNote: '',
  manufacturerOptionsPrice: '', manufacturerOptionsNote: '',
  dealerOptionsPrice: '', dealerOptionsNote: '',
  customOptionsPrice: '', customOptionsNote: '',
  funder: '', contractType: '', paymentScheduleUpfront: '', paymentScheduleRemaining: '',
  ifrs16Applicable: '', advancedCharge: '',
  contractStartDate: '', contractOriginalEndDate: '', contractEndDate: '',
  contractLengthMonths: '', extendedLengthMonths: '', residualValue: '', demobilisationCharge: '',
  contractMileageTotal: '', contractMileagePerAnnum: '', contractMileageEndOfContract: '',
  excessCostPerMileKm: '',
  repairLocation: '', midCategory: '',
  frontViewImage: '', backViewImage: '', leftViewImage: '', rightViewImage: '',
  vehicleDocuments: [] as { url: string; name: string }[],
};

const IMAGE_FIELDS = [
  { field: 'frontViewImage', label: 'Front View' },
  { field: 'backViewImage', label: 'Back View' },
  { field: 'leftViewImage', label: 'Left View' },
  { field: 'rightViewImage', label: 'Right View' },
];

const ROAD_FEES = [
  ['Added to Insurance', 'roadFeeAddedToInsurance', 'roadFeeAddedToInsuranceNote'],
  ['Breakdown Cover', 'breakdownCover', 'breakdownCoverNote'],
  ['Congestion Charge', 'congestionCharge', 'congestionChargeNote'],
  ['Dart Charge', 'dartCharge', 'dartChargeNote'],
  ['Gatwick Airport', 'gatwickAirport', 'gatwickAirportNote'],
  ['Heathrow Airport', 'heathrowAirport', 'heathrowAirportNote'],
  ['Livery', 'livery', 'liveryNote'],
  ['Luton Airport', 'lutonAirport', 'lutonAirportNote'],
  ['Merseyside Tunnel', 'merseysideTunnel', 'merseysideTunnelNote'],
  ['MID', 'midRoadFee', 'midRoadFeeNote'],
  ['R&M', 'rmFee', 'rmFeeNote'],
  ['Stansted Airport', 'stanstedAirport', 'stanstedAirportNote'],
];

/* ═══════════════════════════════════════════════════════════════╗
   Add Vehicle Page
╚═══════════════════════════════════════════════════════════════ */
const AddVehiclePage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(INIT);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [isDocUploading, setIsDocUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  
  // Suppliers State
  const [suppliers, setSuppliers] = useState<string[]>([]);
  const [newSupplierName, setNewSupplierName] = useState('');
  const [isAddSupplierOpen, setIsAddSupplierOpen] = useState(false);
  const [isAllSuppliersOpen, setIsAllSuppliersOpen] = useState(false);
  const [isSavingSupplier, setIsSavingSupplier] = useState(false);

  // Conversions State
  const [conversions, setConversions] = useState<string[]>([]);
  const [newConversionName, setNewConversionName] = useState('');
  const [isAddConversionOpen, setIsAddConversionOpen] = useState(false);
  const [isAllConversionsOpen, setIsAllConversionsOpen] = useState(false);
  const [isSavingConversion, setIsSavingConversion] = useState(false);

  // Entities State
  const [entities, setEntities] = useState<string[]>([]);
  const [newEntityName, setNewEntityName] = useState('');
  const [isAddEntityOpen, setIsAddEntityOpen] = useState(false);
  const [isAllEntitiesOpen, setIsAllEntitiesOpen] = useState(false);
  const [isSavingEntity, setIsSavingEntity] = useState(false);

  // Cost Centres State
  const [costCentres, setCostCentres] = useState<string[]>([]);
  const [newCostCentreName, setNewCostCentreName] = useState('');
  const [isAddCostCentreOpen, setIsAddCostCentreOpen] = useState(false);
  const [isAllCostCentresOpen, setIsAllCostCentresOpen] = useState(false);
  const [isSavingCostCentre, setIsSavingCostCentre] = useState(false);

  // Funders State
  const [funders, setFunders] = useState<string[]>([]);
  const [newFunderName, setNewFunderName] = useState('');
  const [isAddFunderOpen, setIsAddFunderOpen] = useState(false);
  const [isAllFundersOpen, setIsAllFundersOpen] = useState(false);
  const [isSavingFunder, setIsSavingFunder] = useState(false);

  // Contract Types State
  const [contractTypes, setContractTypes] = useState<string[]>([]);
  const [newContractTypeName, setNewContractTypeName] = useState('');
  const [isAddContractTypeOpen, setIsAddContractTypeOpen] = useState(false);
  const [isAllContractTypesOpen, setIsAllContractTypesOpen] = useState(false);
  const [isSavingContractType, setIsSavingContractType] = useState(false);

  // Repair Locations State
  const [repairLocations, setRepairLocations] = useState<string[]>([]);
  const [newRepairLocationName, setNewRepairLocationName] = useState('');
  const [isAddRepairLocationOpen, setIsAddRepairLocationOpen] = useState(false);
  const [isAllRepairLocationsOpen, setIsAllRepairLocationsOpen] = useState(false);
  const [isSavingRepairLocation, setIsSavingRepairLocation] = useState(false);

  // MID Categories State
  const [midCategories, setMidCategories] = useState<string[]>([]);
  const [newMidCategoryName, setNewMidCategoryName] = useState('');
  const [isAddMidCategoryOpen, setIsAddMidCategoryOpen] = useState(false);
  const [isAllMidCategoriesOpen, setIsAllMidCategoriesOpen] = useState(false);
  const [isSavingMidCategory, setIsSavingMidCategory] = useState(false);

  const set = useCallback((name: string, value: any) => setFormData(prev => ({ ...prev, [name]: value })), []);
  const f = formData as any;
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    set(e.target.name, e.target.value);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const payload = { ...formData, vehicleDocuments: formData.vehicleDocuments.map(d => d.url) };
      await api.post('/vehicles', payload);
      setSuccess(true);
      setTimeout(() => navigate('/fleet-planning?tab=vehicles'), 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add vehicle');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddSupplier = async () => {
    if (!newSupplierName.trim()) return;
    setIsSavingSupplier(true);
    try {
      // Assuming a generic endpoint for adding suppliers or similar metadata
      // For now, update local state to reflect successful "backend" interaction
      await new Promise(r => setTimeout(r, 800)); 
      setSuppliers(prev => [...prev, newSupplierName]);
      set('supplier', newSupplierName);
      setNewSupplierName('');
      setIsAddSupplierOpen(false);
    } catch (err) {
      setError('Failed to add supplier');
    } finally {
      setIsSavingSupplier(false);
    }
  };

  const handleDeleteSupplier = async (name: string) => {
    if (!window.confirm(`Are you sure you want to delete supplier "${name}"?`)) return;
    try {
      // Logic for backend delete
      // await api.delete(`/suppliers/${name}`); 
      await new Promise(r => setTimeout(r, 500)); 
      setSuppliers(prev => prev.filter(s => s !== name));
      if (formData.supplier === name) set('supplier', '');
    } catch (err) {
      setError('Failed to delete supplier');
    }
  };

  const handleAddConversion = async () => {
    if (!newConversionName.trim()) return;
    setIsSavingConversion(true);
    try {
      await new Promise(r => setTimeout(r, 800)); 
      setConversions(prev => [...prev, newConversionName]);
      set('conversion', newConversionName);
      setNewConversionName('');
      setIsAddConversionOpen(false);
    } catch (err) {
      setError('Failed to add conversion');
    } finally {
      setIsSavingConversion(false);
    }
  };

  const handleDeleteConversion = async (name: string) => {
    if (!window.confirm(`Are you sure you want to delete conversion "${name}"?`)) return;
    try {
      await new Promise(r => setTimeout(r, 500)); 
      setConversions(prev => prev.filter(c => c !== name));
      if (formData.conversion === name) set('conversion', '');
    } catch (err) {
      setError('Failed to delete conversion');
    }
  };

  const handleAddEntity = async () => {
    if (!newEntityName.trim()) return;
    setIsSavingEntity(true);
    try {
      await new Promise(r => setTimeout(r, 800)); 
      setEntities(prev => [...prev, newEntityName]);
      set('entity', newEntityName);
      setNewEntityName('');
      setIsAddEntityOpen(false);
    } catch (err) {
      setError('Failed to add entity');
    } finally {
      setIsSavingEntity(false);
    }
  };

  const handleDeleteEntity = async (name: string) => {
    if (!window.confirm(`Are you sure you want to delete entity "${name}"?`)) return;
    try {
      await new Promise(r => setTimeout(r, 500)); 
      setEntities(prev => prev.filter(e => e !== name));
      if (formData.entity === name) set('entity', '');
    } catch (err) {
      setError('Failed to delete entity');
    }
  };

  const handleAddCostCentre = async () => {
    if (!newCostCentreName.trim()) return;
    setIsSavingCostCentre(true);
    try {
      await new Promise(r => setTimeout(r, 800)); 
      setCostCentres(prev => [...prev, newCostCentreName]);
      set('costCentre', newCostCentreName);
      setNewCostCentreName('');
      setIsAddCostCentreOpen(false);
    } catch (err) {
      setError('Failed to add cost centre');
    } finally {
      setIsSavingCostCentre(false);
    }
  };

  const handleDeleteCostCentre = async (name: string) => {
    if (!window.confirm(`Are you sure you want to delete cost centre "${name}"?`)) return;
    try {
      await new Promise(r => setTimeout(r, 500)); 
      setCostCentres(prev => prev.filter(c => c !== name));
      if (formData.costCentre === name) set('costCentre', '');
    } catch (err) {
      setError('Failed to delete cost centre');
    }
  };

  const handleAddFunder = async () => {
    if (!newFunderName.trim()) return;
    setIsSavingFunder(true);
    try {
      await new Promise(r => setTimeout(r, 800)); 
      setFunders(prev => [...prev, newFunderName]);
      set('funder', newFunderName);
      setNewFunderName('');
      setIsAddFunderOpen(false);
    } catch (err) {
      setError('Failed to add funder');
    } finally {
      setIsSavingFunder(false);
    }
  };

  const handleDeleteFunder = async (name: string) => {
    if (!window.confirm(`Are you sure you want to delete funder "${name}"?`)) return;
    try {
      await new Promise(r => setTimeout(r, 500)); 
      setFunders(prev => prev.filter(f => f !== name));
      if (formData.funder === name) set('funder', '');
    } catch (err) {
      setError('Failed to delete funder');
    }
  };

  const handleAddContractType = async () => {
    if (!newContractTypeName.trim()) return;
    setIsSavingContractType(true);
    try {
      await new Promise(r => setTimeout(r, 800)); 
      setContractTypes(prev => [...prev, newContractTypeName]);
      set('contractType', newContractTypeName);
      setNewContractTypeName('');
      setIsAddContractTypeOpen(false);
    } catch (err) {
      setError('Failed to add contract type');
    } finally {
      setIsSavingContractType(false);
    }
  };

  const handleDeleteContractType = async (name: string) => {
    if (!window.confirm(`Are you sure you want to delete contract type "${name}"?`)) return;
    try {
      await new Promise(r => setTimeout(r, 500)); 
      setContractTypes(prev => prev.filter(c => c !== name));
      if (formData.contractType === name) set('contractType', '');
    } catch (err) {
      setError('Failed to delete contract type');
    }
  };

  const handleAddRepairLocation = async () => {
    if (!newRepairLocationName.trim()) return;
    setIsSavingRepairLocation(true);
    try {
      await new Promise(r => setTimeout(r, 800)); 
      setRepairLocations(prev => [...prev, newRepairLocationName]);
      set('repairLocation', newRepairLocationName);
      setNewRepairLocationName('');
      setIsAddRepairLocationOpen(false);
    } catch (err) {
      setError('Failed to add repair location');
    } finally {
      setIsSavingRepairLocation(false);
    }
  };

  const handleDeleteRepairLocation = async (name: string) => {
    if (!window.confirm(`Are you sure you want to delete repair location "${name}"?`)) return;
    try {
      await new Promise(r => setTimeout(r, 500)); 
      setRepairLocations(prev => prev.filter(l => l !== name));
      if (formData.repairLocation === name) set('repairLocation', '');
    } catch (err) {
      setError('Failed to delete repair location');
    }
  };

  const handleAddMidCategory = async () => {
    if (!newMidCategoryName.trim()) return;
    setIsSavingMidCategory(true);
    try {
      await new Promise(r => setTimeout(r, 800)); 
      setMidCategories(prev => [...prev, newMidCategoryName]);
      set('midCategory', newMidCategoryName);
      setNewMidCategoryName('');
      setIsAddMidCategoryOpen(false);
    } catch (err) {
      setError('Failed to add category');
    } finally {
      setIsSavingMidCategory(false);
    }
  };

  const handleDeleteMidCategory = async (name: string) => {
    if (!window.confirm(`Are you sure you want to delete category "${name}"?`)) return;
    try {
      await new Promise(r => setTimeout(r, 500)); 
      setMidCategories(prev => prev.filter(c => c !== name));
      if (formData.midCategory === name) set('midCategory', '');
    } catch (err) {
      setError('Failed to delete category');
    }
  };

  const handleImageUpload = async (field: string, file: File) => {
    setUploadingField(field);
    try {
      const fd = new FormData(); fd.append('image', file);
      const res = await api.post('/upload', fd);
      if (res?.url) set(field, res.url);
    } catch (err: any) { setError(err?.message || 'Image upload failed'); }
    finally { setUploadingField(null); }
  };

  const handleDocUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setIsDocUploading(true);
    try {
      const uploaded: { url: string; name: string }[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData(); fd.append('file', file);
        const res = await api.post('/upload/file', fd);
        if (res?.url) uploaded.push({ url: res.url, name: res.originalname || file.name });
      }
      if (uploaded.length) set('vehicleDocuments', [...formData.vehicleDocuments, ...uploaded]);
    } catch (err: any) { setError(err?.message || 'Document upload failed'); }
    finally { setIsDocUploading(false); }
  };

  const removeDocument = (idx: number) =>
    set('vehicleDocuments', formData.vehicleDocuments.filter((_, i) => i !== idx));

  const PriceRow = ({ label, priceKey, noteKey }: { label: string; priceKey: string; noteKey: string }) => (
    <FR label={label}>
      <div className="flex gap-2">
        <div className="flex items-stretch" style={{ width: 220 }}>
          <span className="px-2.5 py-2 bg-blue-50 border border-r-0 border-slate-200 rounded-l text-[13px] text-blue-600 font-bold">£</span>
          <input name={priceKey} type="number" value={f[priceKey]} onChange={handleChange}
            className="flex-1 px-3 py-2 border border-slate-200 rounded-r text-[13px] outline-none focus:border-blue-300 bg-white" />
        </div>
        <input name={noteKey} value={f[noteKey]} onChange={handleChange} placeholder="Note" className={inp} />
      </div>
    </FR>
  );

  return (
    <div className="flex flex-col min-h-screen bg-white font-sans pb-10 overflow-x-hidden">

      {/* Header Bar */}
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200 shadow-sm sticky top-0 z-[200]">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600 text-white rounded-lg shadow-lg shadow-blue-100">
            <Truck size={20} />
          </div>
          <div>
          <h1 className="text-[18px] font-bold text-slate-800">Add Vehicle</h1>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="w-full px-4 py-4">
        <Breadcrumbs />
        {/* Main Form Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-4">
          <form id="add-vehicle-form" onSubmit={handleSubmit} className="space-y-1">
            
            {/* ─── Summary ─── */}
            <SectionTitle title="Vehicle Summary" />
            <FR label="Registration" required>
              <input name="registrationNumber" value={f.registrationNumber} onChange={handleChange} className={inp} required />
            </FR>
            <FR label="Secondary ID">
              <Sel value={f.secondaryId} onChange={v => set('secondaryId', v)} options={['Yes', 'No']} />
            </FR>
            <FR label="Date Added to Fleet" required>
              <DateField value={f.dateAddedToFleet} onChange={v => set('dateAddedToFleet', v)} />
            </FR>
            <FR label="Type" required>
              <Sel value={f.type} onChange={v => set('type', v)} options={TYPE_OPTIONS} />
            </FR>
            <FR label="Odometer">
              <div className="flex items-stretch">
                <input name="odometer" type="number" value={f.odometer} onChange={handleChange} className={inp + ' rounded-r-none'} />
                <span className="px-4 py-2 bg-blue-600 text-white text-[12px] font-bold rounded-r flex items-center shrink-0 tracking-wider">Miles</span>
              </div>
            </FR>
            <FR label="Vehicle Status" required>
              <Sel value={f.status} onChange={v => set('status', v)} options={STATUS_OPTIONS} />
            </FR>
            <FR label="Usage Override">
              <Sel value={f.usageOverride} onChange={v => set('usageOverride', v)} options={USAGE_OPTIONS} />
            </FR>
            <FR label="Ownership Status" required>
              <Sel value={f.ownershipStatus} onChange={v => set('ownershipStatus', v)} options={['Owned', 'Leased', 'Rented', 'Hire Purchase']} />
            </FR>
            <FR label="Supplier">
              <div className="flex gap-2">
                <SearchableSel value={f.supplier} onChange={v => set('supplier', v)} options={suppliers} darkArrow />
                <div className="flex bg-blue-600 rounded overflow-hidden shadow-md shrink-0">
                   <button type="button" onClick={() => setIsAddSupplierOpen(true)} className="w-10 flex items-center justify-center text-white hover:bg-blue-700 transition-colors border-r border-blue-500">
                     <Plus size={16} strokeWidth={3} />
                   </button>
                   <button type="button" onClick={() => setIsAllSuppliersOpen(true)} className="w-10 flex items-center justify-center text-white hover:bg-blue-700 transition-colors">
                     <Edit3 size={16} strokeWidth={2.5} />
                   </button>
                </div>
              </div>
            </FR>
            <FR label="Transmission Type">
              <Sel value={f.transmissionType} onChange={v => set('transmissionType', v)} options={['Manual', 'Automatic', 'Semi-Automatic']} />
            </FR>
            <FR label="Exterior Colour">
              <input name="exteriorColour" value={f.exteriorColour} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Interior Colour/Trim">
              <input name="interiorColour" value={f.interiorColour} onChange={handleChange} className={inp} />
            </FR>
            <FR label="SORN">
              <div className="flex justify-start pl-1">
                <BoxField checked={f.sorn} onChange={v => set('sorn', v)} />
              </div>
            </FR>
            <FR label="Fuel Card Issued" required>
              <Sel value={f.fuelCardIssued} onChange={v => set('fuelCardIssued', v)} options={['Yes', 'No']} />
            </FR>
            <FR label="Fuel Fob Issued">
              <Sel value={f.fuelFobIssued} onChange={v => set('fuelFobIssued', v)} options={['Yes', 'No']} />
            </FR>
            <FR label="Spare Vehicle Key">
              <Sel value={f.spareVehicleKey} onChange={v => set('spareVehicleKey', v)} options={['Yes', 'No']} />
            </FR>
            <FR label="Spare Deadlock Key">
              <Sel value={f.spareDeadlockKey} onChange={v => set('spareDeadlockKey', v)} options={['Yes', 'No']} />
            </FR>

            {/* ─── Administration ─── */}
            <SectionTitle title="Vehicle Administration" />
            <FR label="Nominated Driver">
              <SearchableSel value={f.nominatedDriverName} onChange={v => set('nominatedDriverName', v)} options={MOCK_USERS} />
            </FR>
            <FR label="Responsible Officer">
              <SearchableSel value={f.responsibleOfficer} onChange={v => set('responsibleOfficer', v)} options={MOCK_USERS} />
            </FR>
            <FR label="Registration Date">
              <DateField value={f.registrationDate} onChange={v => set('registrationDate', v)} />
            </FR>
            <FR label="Delivery Date">
              <DateField value={f.deliveryDate} onChange={v => set('deliveryDate', v)} />
            </FR>
            <FR label="First Use Inspection Date">
              <DateField value={f.firstUseInspectionDate} onChange={v => set('firstUseInspectionDate', v)} />
            </FR>
            <FR label="First Odometer Reading">
              <div className="flex items-stretch">
                <input name="firstOdometerReading" type="number" value={f.firstOdometerReading} onChange={handleChange} className={inp + ' rounded-r-none'} />
                <span className="px-4 py-2 bg-blue-600 text-white text-[12px] font-bold rounded-r flex items-center shrink-0 tracking-wider">Miles</span>
              </div>
            </FR>
            <FR label="Vehicle Lease Expiry Date">
              <DateField value={f.vehicleLeaseExpiryDate} onChange={v => set('vehicleLeaseExpiryDate', v)} />
            </FR>
            <FR label="P11D List Price">
              <input name="p11dPrice" type="number" value={f.p11dPrice} onChange={handleChange} className={inp} />
            </FR>
            <FR label="VIN Number">
              <input name="vinNumber" value={f.vinNumber} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Chassis Number">
              <input name="chassisNumber" value={f.chassisNumber} onChange={handleChange} className={inp} />
            </FR>
            <FR label="RDE Compliant">
              <Sel value={f.rdeCompliant} onChange={v => set('rdeCompliant', v)} options={RDE_OPTIONS} />
            </FR>
            <FR label="Conversion">
              <div className="flex gap-2">
                <SearchableSel value={f.conversion} onChange={v => set('conversion', v)} options={conversions as string[]} darkArrow />
                <div className="flex bg-blue-600 rounded overflow-hidden shadow-md shrink-0">
                   <button type="button" onClick={() => setIsAddConversionOpen(true)} className="w-10 flex items-center justify-center text-white hover:bg-blue-700 transition-colors border-r border-blue-500">
                     <Plus size={16} strokeWidth={3} />
                   </button>
                   <button type="button" onClick={() => setIsAllConversionsOpen(true)} className="w-10 flex items-center justify-center text-white hover:bg-blue-700 transition-colors">
                     <Edit3 size={16} strokeWidth={2.5} />
                   </button>
                </div>
              </div>
            </FR>
            <FR label="Contract ID">
              <input name="contractId" value={f.contractId} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Fuel Type" required>
              <LockedRow>
                <SearchableSel value={f.fuelType} onChange={v => set('fuelType', v)} options={['Diesel', 'Petrol', 'Electric', 'Hybrid', 'LPG', 'CNG']} darkArrow />
              </LockedRow>
            </FR>
            <FR label="Engine Type" required>
              <LockedRow>
                <input name="engineType" value={f.engineType} onChange={handleChange} className={inp + ' rounded-r-none'} />
              </LockedRow>
            </FR>
            <FR label="MPG">
              <LockedRow>
                <input name="mpg" type="number" value={f.mpg} onChange={handleChange} className={inp + ' rounded-r-none'} />
              </LockedRow>
            </FR>
            <FR label="CO2">
              <LockedRow>
                <input name="co2" type="number" value={f.co2} onChange={handleChange} className={inp + ' rounded-r-none'} />
              </LockedRow>
            </FR>
            <FR label="Make">
              <input name="make" value={f.make} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Model">
              <input name="model" value={f.model} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Notes">
              <textarea name="notes" value={f.notes} onChange={handleChange} className={inp + ' h-20 py-3 resize-none'} />
            </FR>

            {/* ─── Assignment ─── */}
            <SectionTitle title="Vehicle Assignment" />
            <FR label="Vehicle Division" required>
              <SearchableSel value={f.division} onChange={v => set('division', v)} options={['Transport', 'Logistics', 'Operations', 'Maintenance']} darkArrow />
            </FR>
            <FR label="Entity">
              <div className="flex gap-2">
                <SearchableSel value={f.entity} onChange={v => set('entity', v)} options={entities} darkArrow />
                <div className="flex bg-blue-600 rounded overflow-hidden shadow-md shrink-0">
                   <button type="button" onClick={() => setIsAddEntityOpen(true)} className="w-10 flex items-center justify-center text-white hover:bg-blue-700 transition-colors border-r border-blue-500">
                     <Plus size={16} strokeWidth={3} />
                   </button>
                   <button type="button" onClick={() => setIsAllEntitiesOpen(true)} className="w-10 flex items-center justify-center text-white hover:bg-blue-700 transition-colors">
                     <Edit3 size={16} strokeWidth={2.5} />
                   </button>
                </div>
              </div>
            </FR>
            <FR label="Cost Centre">
              <div className="flex gap-2">
                <SearchableSel value={f.costCentre} onChange={v => set('costCentre', v)} options={costCentres} darkArrow />
                <div className="flex bg-blue-600 rounded overflow-hidden shadow-md shrink-0">
                   <button type="button" onClick={() => setIsAddCostCentreOpen(true)} className="w-10 flex items-center justify-center text-white hover:bg-blue-700 transition-colors border-r border-blue-500">
                     <Plus size={16} strokeWidth={3} />
                   </button>
                   <button type="button" onClick={() => setIsAllCostCentresOpen(true)} className="w-10 flex items-center justify-center text-white hover:bg-blue-700 transition-colors">
                     <Edit3 size={16} strokeWidth={2.5} />
                   </button>
                </div>
              </div>
            </FR>
            <FR label="Region">
              <Sel value={f.region} onChange={v => set('region', v)} options={['North', 'South', 'Midlands', 'East', 'West', 'Selby', 'West Thurrock', 'Widnes', 'Hebburn', 'Newport']} />
            </FR>

            {/* ─── Purchase Options ─── */}
            <SectionTitle title="Purchase Options" />
            <PriceRow label="List Price" priceKey="listPrice" noteKey="listPriceNote" />
            <PriceRow label="Manufacturer Options" priceKey="manufacturerOptionsPrice" noteKey="manufacturerOptionsNote" />
            <PriceRow label="Dealer Options" priceKey="dealerOptionsPrice" noteKey="dealerOptionsNote" />
            <PriceRow label="3rd Party & Custom Options" priceKey="customOptionsPrice" noteKey="customOptionsNote" />

            {/* ─── Contract ─── */}
            <SectionTitle title="Contract" />
            <FR label="Funder">
              <div className="flex gap-2">
                <SearchableSel value={f.funder} onChange={v => set('funder', v)} options={funders} darkArrow />
                <div className="flex bg-blue-600 rounded overflow-hidden shadow-md shrink-0">
                   <button type="button" onClick={() => setIsAddFunderOpen(true)} className="w-10 flex items-center justify-center text-white hover:bg-blue-700 transition-colors border-r border-blue-500">
                     <Plus size={16} strokeWidth={3} />
                   </button>
                   <button type="button" onClick={() => setIsAllFundersOpen(true)} className="w-10 flex items-center justify-center text-white hover:bg-blue-700 transition-colors">
                     <Edit3 size={16} strokeWidth={2.5} />
                   </button>
                </div>
              </div>
            </FR>
            <FR label="Contract Type">
               <div className="flex gap-2">
                <SearchableSel value={f.contractType} onChange={v => set('contractType', v)} options={contractTypes} darkArrow />
                <div className="flex bg-blue-600 rounded overflow-hidden shadow-md shrink-0">
                   <button type="button" onClick={() => setIsAddContractTypeOpen(true)} className="w-10 flex items-center justify-center text-white hover:bg-blue-700 transition-colors border-r border-blue-500">
                     <Plus size={16} strokeWidth={3} />
                   </button>
                   <button type="button" onClick={() => setIsAllContractTypesOpen(true)} className="w-10 flex items-center justify-center text-white hover:bg-blue-700 transition-colors">
                     <Edit3 size={16} strokeWidth={2.5} />
                   </button>
                </div>
              </div>
            </FR>
            <FR label="Payment Schedule (Months)">
              <div className="flex gap-2">
                <div className="flex items-stretch flex-1">
                  <input name="paymentScheduleUpfront" type="number" value={f.paymentScheduleUpfront} onChange={handleChange}
                    className={inp + ' rounded-r-none'} placeholder="Upfront" />
                  <span className="px-2 py-2 bg-blue-50 border border-l-0 border-slate-200 rounded-r text-[11px] text-blue-600 flex items-center shrink-0 font-bold">(Upfront)</span>
                </div>
                <div className="flex items-stretch flex-1">
                  <input name="paymentScheduleRemaining" type="number" value={f.paymentScheduleRemaining} onChange={handleChange}
                    className={inp + ' rounded-r-none'} placeholder="Remaining" />
                  <span className="px-2 py-2 bg-blue-50 border border-l-0 border-slate-200 rounded-r text-[11px] text-blue-600 flex items-center shrink-0 font-bold">(Remaining)</span>
                </div>
              </div>
            </FR>
            <FR label="IFRS-16 Applicable">
              <Sel value={f.ifrs16Applicable} onChange={v => set('ifrs16Applicable', v)} options={['Yes', 'No']} />
            </FR>
            <FR label="Advanced Charge">
              <div className="flex items-stretch">
                <span className="px-2.5 py-2 bg-blue-50 border border-r-0 border-slate-200 rounded-l text-[13px] text-blue-600 font-bold">£</span>
                <input name="advancedCharge" type="number" value={f.advancedCharge} onChange={handleChange}
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-r text-[13px] outline-none focus:border-blue-400 bg-white" />
              </div>
            </FR>
            <FR label="Contract Start Date">
              <DateField value={f.contractStartDate} onChange={v => set('contractStartDate', v)} />
            </FR>
            <FR label="Original End Date">
              <DateField value={f.contractOriginalEndDate} onChange={v => set('contractOriginalEndDate', v)} />
            </FR>
            <FR label="Contract End Date">
              <DateField value={f.contractEndDate} onChange={v => set('contractEndDate', v)} />
            </FR>
            <FR label="Contract Length (Months)">
              <input name="contractLengthMonths" type="number" value={f.contractLengthMonths} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Extended Length (Months)">
              <input name="extendedLengthMonths" type="number" value={f.extendedLengthMonths} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Residual Value">
              <div className="flex items-stretch">
                <span className="px-2.5 py-2 bg-blue-50 border border-r-0 border-slate-200 rounded-l text-[13px] text-blue-600 font-bold">£</span>
                <input name="residualValue" type="number" value={f.residualValue} onChange={handleChange}
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-r text-[13px] outline-none focus:border-blue-400 bg-white" />
              </div>
            </FR>
            <FR label="Demobilisation Charge">
              <div className="flex items-stretch">
                <span className="px-2.5 py-2 bg-blue-50 border border-r-0 border-slate-200 rounded-l text-[13px] text-blue-600 font-bold">£</span>
                <input name="demobilisationCharge" type="number" value={f.demobilisationCharge} onChange={handleChange}
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-r text-[13px] outline-none focus:border-blue-400 bg-white" />
              </div>
            </FR>
            <FR label="Contract Mileage (Total)">
              <input name="contractMileageTotal" type="number" value={f.contractMileageTotal} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Contract Mileage (Per Annum)">
              <input name="contractMileagePerAnnum" type="number" value={f.contractMileagePerAnnum} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Contract Mileage (End)">
              <input name="contractMileageEndOfContract" type="number" value={f.contractMileageEndOfContract} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Excess Cost per Mile/km">
              <div className="flex items-stretch">
                <span className="px-2.5 py-2 bg-blue-50 border border-r-0 border-slate-200 rounded-l text-[13px] text-blue-600 font-bold">£</span>
                <input name="excessCostPerMileKm" type="number" value={f.excessCostPerMileKm} onChange={handleChange}
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-r text-[13px] outline-none focus:border-blue-400 bg-white" />
              </div>
            </FR>

            {/* ─── Planning ─── */}
            <SectionTitle title="Fleet Planning" />
            <FR label="Repair/Maintenance Location">
              <div className="flex gap-2">
                <SearchableSel value={f.repairLocation} onChange={v => set('repairLocation', v)} options={repairLocations} darkArrow />
                <div className="flex bg-blue-600 rounded overflow-hidden shadow-md shrink-0">
                   <button type="button" onClick={() => setIsAddRepairLocationOpen(true)} className="w-10 flex items-center justify-center text-white hover:bg-blue-700 transition-colors border-r border-blue-500">
                     <Plus size={16} strokeWidth={3} />
                   </button>
                   <button type="button" onClick={() => setIsAllRepairLocationsOpen(true)} className="w-10 flex items-center justify-center text-white hover:bg-blue-700 transition-colors">
                     <Edit3 size={16} strokeWidth={2.5} />
                   </button>
                </div>
              </div>
            </FR>
            <FR label="ADR Test Date">
              <DateField value={f.adrTest} onChange={v => set('adrTest', v)} />
            </FR>
            <FR label="Annual Service Date">
              <DateField value={f.annualService} onChange={v => set('annualService', v)} />
            </FR>
            <FR label="Compressor Service Date">
              <DateField value={f.compressorService} onChange={v => set('compressorService', v)} />
            </FR>
            <FR label="Invertor Service Date">
              <DateField value={f.invertorService} onChange={v => set('invertorService', v)} />
            </FR>
            <FR label="Laden Brake Test Date">
              <DateField value={f.ladenBrakeTest} onChange={v => set('ladenBrakeTest', v)} />
            </FR>
            <FR label="LOLER Test Date">
              <DateField value={f.nextLOLER} onChange={v => set('nextLOLER', v)} />
            </FR>
            <FR label="Maintenance Expiry Date">
              <DateField value={f.maintenanceExpiryDate} onChange={v => set('maintenanceExpiryDate', v)} />
            </FR>
            <FR label="MOT Expiry Date">
              <DateField value={f.motExpiryDate} onChange={v => set('motExpiryDate', v)} />
            </FR>
            <FR label="First PMI Date">
              <DateField value={f.firstPmiDate} onChange={v => set('firstPmiDate', v)} />
            </FR>
            <FR label="Next PMI Date">
              <DateField value={f.nextPmiDate} onChange={v => set('nextPmiDate', v)} />
            </FR>
            <FR label="PTO Service Date">
              <DateField value={f.ptoServiceDate} onChange={v => set('ptoServiceDate', v)} />
            </FR>
            <FR label="Next Service Date">
              <DateField value={f.nextServiceDate} onChange={v => set('nextServiceDate', v)} />
            </FR>
            <FR label="Next Service Distance">
              <input name="nextServiceDistance" value={f.nextServiceDistance} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Next Cambelt Change">
              <DateField value={f.nextCambeltChange} onChange={v => set('nextCambeltChange', v)} />
            </FR>
            <FR label="Tacho Calibration Date">
              <DateField value={f.tachoCalibrationDate} onChange={v => set('tachoCalibrationDate', v)} />
            </FR>
            <FR label="Tank Test Date">
              <DateField value={f.tankTestDate} onChange={v => set('tankTestDate', v)} />
            </FR>
            <FR label="Tax Expiry Date">
              <DateField value={f.taxExpiryDate} onChange={v => set('taxExpiryDate', v)} />
            </FR>
            <FR label="Scheduled Collection Date">
              <DateField value={f.scheduledCollectionDate} onChange={v => set('scheduledCollectionDate', v)} />
            </FR>

            {/* ─── Insurance ─── */}
            <SectionTitle title="Vehicle Insurance" />
            <FR label="MID (Insurance Number)">
              <input name="midInsuranceNumber" value={f.midInsuranceNumber} onChange={handleChange} className={inp} />
            </FR>
            <FR label="MID (Category)">
               <div className="flex gap-2">
                <SearchableSel value={f.midCategory} onChange={v => set('midCategory', v)} options={midCategories} darkArrow />
                <div className="flex bg-blue-600 rounded overflow-hidden shadow-md shrink-0">
                   <button type="button" onClick={() => setIsAddMidCategoryOpen(true)} className="w-10 flex items-center justify-center text-white hover:bg-blue-700 transition-colors border-r border-blue-500">
                     <Plus size={16} strokeWidth={3} />
                   </button>
                   <button type="button" onClick={() => setIsAllMidCategoriesOpen(true)} className="w-10 flex items-center justify-center text-white hover:bg-blue-700 transition-colors">
                     <Edit3 size={16} strokeWidth={2.5} />
                   </button>
                </div>
              </div>
            </FR>
            <FR label="Insurance Excess">
              <div className="flex items-stretch">
                <span className="px-2.5 py-2 bg-blue-50 border border-r-0 border-slate-200 rounded-l text-[13px] text-blue-600 font-bold">£</span>
                <input name="insuranceExcess" type="number" value={f.insuranceExcess} onChange={handleChange}
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-r text-[13px] outline-none focus:border-blue-300 bg-white" />
              </div>
            </FR>
            <FR label="MID (Removed Date)">
              <DateField value={f.midRemovedDate} onChange={v => set('midRemovedDate', v)} />
            </FR>

            {/* ─── Road Fees ─── */}
            <SectionTitle title="Vehicle Road Fees" />
            {ROAD_FEES.map(([label, key, noteKey]) => (
              <div key={key} className="flex items-center border-b border-slate-100 py-1 gap-2">
                <span className="w-[220px] shrink-0 text-[12px] text-slate-600 text-right pr-3">{label}:</span>
                <div className="flex-1 flex items-center gap-6">
                  <div className="w-1/3">
                    <Sel value={f[key]} onChange={v => set(key, v)} options={['Yes', 'No', 'N/A']} />
                  </div>
                  <div className="flex-1 flex items-center gap-3">
                    <span className="text-[12px] text-slate-600 shrink-0">Note:</span>
                    <input name={noteKey} value={f[noteKey] || ''} onChange={handleChange} className={inp} />
                  </div>
                </div>
              </div>
            ))}

            {/* ─── Images (Simplified List Style) ─── */}
            <SectionTitle title="Vehicle Images" />
            <div className="flex flex-col mb-10 border-t border-slate-100">
              {IMAGE_FIELDS.map(({ field, label }) => (
                <ImageBox
                  key={field}
                  field={field}
                  label={label}
                  url={f[field] || ''}
                  isUploading={uploadingField === field}
                  onUpload={handleImageUpload}
                  onRemove={fld => set(fld, '')}
                />
              ))}
            </div>

            {/* ─── Documents (Stay here but now below Images) ─── */}
            <SectionTitle title="Vehicle Documents" />
            <div className="border border-dashed border-blue-200 rounded-xl p-6 bg-blue-50/10 space-y-4 mt-2">
              <label className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-lg cursor-pointer transition-all w-fit shadow-md shadow-blue-100 uppercase tracking-widest">
                {isDocUploading ? (
                  <><div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /><span>Uploading…</span></>
                ) : (
                  <><Upload size={14} /><span>ADD FILES</span></>
                )}
                <input type="file" multiple className="hidden" disabled={isDocUploading} onChange={e => handleDocUpload(e.target.files)} />
              </label>
              {formData.vehicleDocuments.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {formData.vehicleDocuments.map((doc, idx) => (
                    <div key={idx} className="flex items-center gap-3 px-4 py-3 bg-white border border-slate-200 rounded-xl shadow-sm group/doc">
                      <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                        <FileText size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <a href={doc.url} target="_blank" rel="noreferrer"
                          className="text-[12px] font-bold text-slate-700 truncate block hover:text-blue-600 transition-colors uppercase">{doc.name}</a>
                      </div>
                      <button type="button" onClick={() => removeDocument(idx)} className="p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-center gap-3 text-rose-600 mt-6 animate-in fade-in slide-in-from-top-2">
                <AlertCircle size={18} />
                <p className="text-[13px] font-medium">{error}</p>
              </div>
            )}
            {/* Profile Info Card (Moved from sidebar to bottom) */}
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 mt-12 mb-4">
              <h3 className="text-[14px] font-bold text-slate-900 border-b border-slate-200 pb-3 mb-4 uppercase tracking-wider">Vehicle Profile Information</h3>
              <div className="flex items-start gap-4 text-slate-700 text-[13px] leading-relaxed">
                <AlertCircle size={20} className="shrink-0 mt-0.5 text-blue-600" />
                <span>Click 'Save Vehicle' below before adding documents to ensure all image associations are persisted.</span>
              </div>
            </div>

            {/* Action Buttons (Bottom) */}
            <div className="flex items-center justify-center gap-4 py-8 border-t border-slate-100 mt-10">
              <button type="button" onClick={() => navigate('/fleet-planning?tab=vehicles')}
                className="px-6 py-2 border border-blue-200 rounded-lg text-[11px] font-bold text-blue-600 uppercase tracking-widest hover:bg-blue-50 transition-all">
                Cancel
              </button>
              <button type="submit" form="add-vehicle-form"
                disabled={isSubmitting || !!uploadingField || isDocUploading}
                className="px-8 py-2 bg-blue-600 text-white rounded-lg text-[11px] font-bold uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center gap-2 shadow-lg shadow-blue-100 disabled:opacity-50">
                {isSubmitting
                  ? <><div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /><span>Saving…</span></>
                  : <><Save size={14} /><span>Save Vehicle</span></>}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Supplier Modals */}
      <Modal isOpen={isAddSupplierOpen} onClose={() => setIsAddSupplierOpen(false)} title="Add Vehicle Supplier">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
             <label className="text-[13px] text-slate-600 min-w-[120px] text-right font-medium">Vehicle supplier*:</label>
             <input value={newSupplierName} onChange={e => setNewSupplierName(e.target.value)} className={inp} placeholder="Enter supplier name" />
          </div>
          <div className="flex items-stretch h-12 shadow-sm border border-slate-200 rounded overflow-hidden">
             <button onClick={() => setIsAddSupplierOpen(false)} className="flex-1 bg-white text-slate-700 text-[13px] font-medium hover:bg-slate-50 transition-colors border-r border-slate-100">Cancel</button>
             <button onClick={handleAddSupplier} disabled={isSavingSupplier} className="flex-1 bg-blue-600 text-white text-[13px] font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
               {isSavingSupplier && <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
               Save
             </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isAllSuppliersOpen} onClose={() => setIsAllSuppliersOpen(false)} title="All vehicle suppliers">
        <div className="space-y-4">
          <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            <table className="w-full">
               <thead className="border-b border-slate-100 sticky top-0 bg-white z-10">
                 <tr className="text-left font-normal">
                    <th className="pb-3 text-[12px] font-medium text-slate-500 tracking-tight">Vehicle supplier name</th>
                    <th className="pb-3 text-[12px] font-medium text-slate-500 tracking-tight text-right pr-2">Action</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                  {suppliers.map(s => (
                    <tr key={s} className="group/row">
                      <td className="py-3 text-[13px] text-slate-700 font-normal">{toSentenceCase(s)}</td>
                      <td className="py-3 text-right">
                         <button onClick={() => handleDeleteSupplier(s)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-all">
                           <Trash2 size={14} />
                         </button>
                      </td>
                    </tr>
                  ))}
               </tbody>
            </table>
          </div>
          {suppliers.length === 0 && (
             <div className="py-10 text-center opacity-40">
               <p className="text-[12px] uppercase tracking-widest text-slate-400">No suppliers found</p>
             </div>
          )}
        </div>
      </Modal>

      {/* Conversion Modals */}
      <Modal isOpen={isAddConversionOpen} onClose={() => setIsAddConversionOpen(false)} title="Add conversion">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
             <label className="text-[13px] text-slate-600 min-w-[120px] text-right font-medium">Conversion*:</label>
             <input value={newConversionName} onChange={e => setNewConversionName(e.target.value)} className={inp} placeholder="Enter conversion name" />
          </div>
          <div className="flex items-stretch h-12 shadow-sm border border-slate-200 rounded overflow-hidden">
             <button onClick={() => setIsAddConversionOpen(false)} className="flex-1 bg-white text-slate-700 text-[13px] font-medium hover:bg-slate-50 transition-colors border-r border-slate-100">Cancel</button>
             <button onClick={handleAddConversion} disabled={isSavingConversion} className="flex-1 bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
               {isSavingConversion && <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
               Save
             </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isAllConversionsOpen} onClose={() => setIsAllConversionsOpen(false)} title="All conversions">
        <div className="space-y-4">
          <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            <table className="w-full">
               <thead className="border-b border-slate-100 sticky top-0 bg-white z-10">
                 <tr className="text-left font-normal">
                    <th className="pb-3 text-[12px] font-medium text-slate-500 tracking-tight">Conversion name</th>
                    <th className="pb-3 text-[12px] font-medium text-slate-500 tracking-tight text-right pr-2">Action</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                  {conversions.map(c => (
                    <tr key={c} className="group/row">
                      <td className="py-3 text-[13px] text-slate-700 font-normal">{toSentenceCase(c)}</td>
                      <td className="py-3 text-right">
                         <button onClick={() => handleDeleteConversion(c)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-all">
                           <Trash2 size={14} />
                         </button>
                      </td>
                    </tr>
                  ))}
               </tbody>
            </table>
          </div>
          {conversions.length === 0 && (
             <div className="py-10 text-center opacity-40">
               <p className="text-[12px] uppercase tracking-widest text-slate-400">No conversions found</p>
             </div>
          )}
        </div>
      </Modal>

      {/* Entity Modals */}
      <Modal isOpen={isAddEntityOpen} onClose={() => setIsAddEntityOpen(false)} title="Add entity">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
             <label className="text-[13px] text-slate-600 min-w-[120px] text-right font-medium">Entity*:</label>
             <input value={newEntityName} onChange={e => setNewEntityName(e.target.value)} className={inp} placeholder="Enter entity name" />
          </div>
          <div className="flex items-stretch h-12 shadow-sm border border-slate-200 rounded overflow-hidden">
             <button onClick={() => setIsAddEntityOpen(false)} className="flex-1 bg-white text-slate-700 text-[13px] font-medium hover:bg-slate-50 transition-colors border-r border-slate-100">Cancel</button>
             <button onClick={handleAddEntity} disabled={isSavingEntity} className="flex-1 bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
               {isSavingEntity && <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
               Save
             </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isAllEntitiesOpen} onClose={() => setIsAllEntitiesOpen(false)} title="All entities">
        <div className="space-y-4">
          <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            <table className="w-full">
               <thead className="border-b border-slate-100 sticky top-0 bg-white z-10">
                 <tr className="text-left font-normal">
                    <th className="pb-3 text-[12px] font-medium text-slate-500 tracking-tight">Entity name</th>
                    <th className="pb-3 text-[12px] font-medium text-slate-500 tracking-tight text-right pr-2">Action</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                  {entities.map(e => (
                    <tr key={e} className="group/row">
                      <td className="py-3 text-[13px] text-slate-700 font-normal">{toSentenceCase(e)}</td>
                      <td className="py-3 text-right">
                         <button onClick={() => handleDeleteEntity(e)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-all">
                           <Trash2 size={14} />
                         </button>
                      </td>
                    </tr>
                  ))}
               </tbody>
            </table>
          </div>
          {entities.length === 0 && (
             <div className="py-10 text-center opacity-40">
               <p className="text-[12px] uppercase tracking-widest text-slate-400">No entities found</p>
             </div>
          )}
        </div>
      </Modal>

      {/* Cost Centre Modals */}
      <Modal isOpen={isAddCostCentreOpen} onClose={() => setIsAddCostCentreOpen(false)} title="Add cost centre">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
             <label className="text-[13px] text-slate-600 min-w-[120px] text-right font-medium">Cost centre*:</label>
             <input value={newCostCentreName} onChange={e => setNewCostCentreName(e.target.value)} className={inp} placeholder="Enter cost centre" />
          </div>
          <div className="flex items-stretch h-12 shadow-sm border border-slate-200 rounded overflow-hidden">
             <button onClick={() => setIsAddCostCentreOpen(false)} className="flex-1 bg-white text-slate-700 text-[13px] font-medium hover:bg-slate-50 transition-colors border-r border-slate-100">Cancel</button>
             <button onClick={handleAddCostCentre} disabled={isSavingCostCentre} className="flex-1 bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
               {isSavingCostCentre && <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
               Save
             </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isAllCostCentresOpen} onClose={() => setIsAllCostCentresOpen(false)} title="All cost centres">
        <div className="space-y-4">
          <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            <table className="w-full">
               <thead className="border-b border-slate-100 sticky top-0 bg-white z-10">
                 <tr className="text-left font-normal">
                    <th className="pb-3 text-[12px] font-medium text-slate-500 tracking-tight">Cost centre name</th>
                    <th className="pb-3 text-[12px] font-medium text-slate-500 tracking-tight text-right pr-2">Action</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                  {costCentres.map(c => (
                    <tr key={c} className="group/row">
                      <td className="py-3 text-[13px] text-slate-700 font-normal">{toSentenceCase(c)}</td>
                      <td className="py-3 text-right">
                         <button onClick={() => handleDeleteCostCentre(c)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-all">
                           <Trash2 size={14} />
                         </button>
                      </td>
                    </tr>
                  ))}
               </tbody>
            </table>
          </div>
          {costCentres.length === 0 && (
             <div className="py-10 text-center opacity-40">
               <p className="text-[12px] uppercase tracking-widest text-slate-400">No cost centres found</p>
             </div>
          )}
        </div>
      </Modal>

      {/* Funder Modals */}
      <Modal isOpen={isAddFunderOpen} onClose={() => setIsAddFunderOpen(false)} title="Add funder">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
             <label className="text-[13px] text-slate-600 min-w-[120px] text-right font-medium">Funder*:</label>
             <input value={newFunderName} onChange={e => setNewFunderName(e.target.value)} className={inp} placeholder="Enter funder name" />
          </div>
          <div className="flex items-stretch h-12 shadow-sm border border-slate-200 rounded overflow-hidden">
             <button onClick={() => setIsAddFunderOpen(false)} className="flex-1 bg-white text-slate-700 text-[13px] font-medium hover:bg-slate-50 transition-colors border-r border-slate-100">Cancel</button>
             <button onClick={handleAddFunder} disabled={isSavingFunder} className="flex-1 bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
               {isSavingFunder && <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
               Save
             </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isAllFundersOpen} onClose={() => setIsAllFundersOpen(false)} title="All funders">
        <div className="space-y-4">
          <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            <table className="w-full">
               <thead className="border-b border-slate-100 sticky top-0 bg-white z-10">
                 <tr className="text-left font-normal">
                    <th className="pb-3 text-[12px] font-medium text-slate-500 tracking-tight">Funder name</th>
                    <th className="pb-3 text-[12px] font-medium text-slate-500 tracking-tight text-right pr-2">Action</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                  {funders.map(f => (
                    <tr key={f} className="group/row">
                      <td className="py-3 text-[13px] text-slate-700 font-normal">{toSentenceCase(f)}</td>
                      <td className="py-3 text-right">
                         <button onClick={() => handleDeleteFunder(f)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-all">
                           <Trash2 size={14} />
                         </button>
                      </td>
                    </tr>
                  ))}
               </tbody>
            </table>
          </div>
          {funders.length === 0 && (
             <div className="py-10 text-center opacity-40">
               <p className="text-[12px] uppercase tracking-widest text-slate-400">No funders found</p>
             </div>
          )}
        </div>
      </Modal>

      {/* Contract Type Modals */}
      <Modal isOpen={isAddContractTypeOpen} onClose={() => setIsAddContractTypeOpen(false)} title="Add contract type">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
             <label className="text-[13px] text-slate-600 min-w-[120px] text-right font-medium">Contract type*:</label>
             <input value={newContractTypeName} onChange={e => setNewContractTypeName(e.target.value)} className={inp} placeholder="Enter contract type" />
          </div>
          <div className="flex items-stretch h-12 shadow-sm border border-slate-200 rounded overflow-hidden">
             <button onClick={() => setIsAddContractTypeOpen(false)} className="flex-1 bg-white text-slate-700 text-[13px] font-medium hover:bg-slate-50 transition-colors border-r border-slate-100">Cancel</button>
             <button onClick={handleAddContractType} disabled={isSavingContractType} className="flex-1 bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
               {isSavingContractType && <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
               Save
             </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isAllContractTypesOpen} onClose={() => setIsAllContractTypesOpen(false)} title="All contract types">
        <div className="space-y-4">
          <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            <table className="w-full">
               <thead className="border-b border-slate-100 sticky top-0 bg-white z-10">
                 <tr className="text-left font-normal">
                    <th className="pb-3 text-[12px] font-medium text-slate-500 tracking-tight">Contract type name</th>
                    <th className="pb-3 text-[12px] font-medium text-slate-500 tracking-tight text-right pr-2">Action</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                  {contractTypes.map(c => (
                    <tr key={c} className="group/row">
                      <td className="py-3 text-[13px] text-slate-700 font-normal">{toSentenceCase(c)}</td>
                      <td className="py-3 text-right">
                         <button onClick={() => handleDeleteContractType(c)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-all">
                           <Trash2 size={14} />
                         </button>
                      </td>
                    </tr>
                  ))}
               </tbody>
            </table>
          </div>
          {contractTypes.length === 0 && (
             <div className="py-10 text-center opacity-40">
               <p className="text-[12px] uppercase tracking-widest text-slate-400">No contract types found</p>
             </div>
          )}
        </div>
      </Modal>

      {/* Repair Location Modals */}
      <Modal isOpen={isAddRepairLocationOpen} onClose={() => setIsAddRepairLocationOpen(false)} title="Add repair/maintenance location">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
             <label className="text-[13px] text-slate-600 min-w-[120px] text-right font-medium">Location*:</label>
             <input value={newRepairLocationName} onChange={e => setNewRepairLocationName(e.target.value)} className={inp} placeholder="Enter location name" />
          </div>
          <div className="flex items-stretch h-12 shadow-sm border border-slate-200 rounded overflow-hidden">
             <button onClick={() => setIsAddRepairLocationOpen(false)} className="flex-1 bg-white text-slate-700 text-[13px] font-medium hover:bg-slate-50 transition-colors border-r border-slate-100">Cancel</button>
             <button onClick={handleAddRepairLocation} disabled={isSavingRepairLocation} className="flex-1 bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
               {isSavingRepairLocation && <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
               Save
             </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isAllRepairLocationsOpen} onClose={() => setIsAllRepairLocationsOpen(false)} title="All repair/maintenance locations">
        <div className="space-y-4">
          <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            <table className="w-full">
               <thead className="border-b border-slate-100 sticky top-0 bg-white z-10">
                 <tr className="text-left font-normal">
                    <th className="pb-3 text-[12px] font-medium text-slate-500 tracking-tight">Location name</th>
                    <th className="pb-3 text-[12px] font-medium text-slate-500 tracking-tight text-right pr-2">Action</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                  {repairLocations.map(l => (
                    <tr key={l} className="group/row">
                      <td className="py-3 text-[13px] text-slate-700 font-normal">{toSentenceCase(l)}</td>
                      <td className="py-3 text-right">
                         <button onClick={() => handleDeleteRepairLocation(l)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-all">
                           <Trash2 size={14} />
                         </button>
                      </td>
                    </tr>
                  ))}
               </tbody>
            </table>
          </div>
          {repairLocations.length === 0 && (
             <div className="py-10 text-center opacity-40">
               <p className="text-[12px] uppercase tracking-widest text-slate-400">No locations found</p>
             </div>
          )}
        </div>
      </Modal>

      {/* MID Category Modals */}
      <Modal isOpen={isAddMidCategoryOpen} onClose={() => setIsAddMidCategoryOpen(false)} title="Add mid category">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
             <label className="text-[13px] text-slate-600 min-w-[120px] text-right font-medium">Category*:</label>
             <input value={newMidCategoryName} onChange={e => setNewMidCategoryName(e.target.value)} className={inp} placeholder="Enter category name" />
          </div>
          <div className="flex items-stretch h-12 shadow-sm border border-slate-200 rounded overflow-hidden">
             <button onClick={() => setIsAddMidCategoryOpen(false)} className="flex-1 bg-white text-slate-700 text-[13px] font-medium hover:bg-slate-50 transition-colors border-r border-slate-100">Cancel</button>
             <button onClick={handleAddMidCategory} disabled={isSavingMidCategory} className="flex-1 bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
               {isSavingMidCategory && <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
               Save
             </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isAllMidCategoriesOpen} onClose={() => setIsAllMidCategoriesOpen(false)} title="All mid categories">
        <div className="space-y-4">
          <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            <table className="w-full">
               <thead className="border-b border-slate-100 sticky top-0 bg-white z-10">
                 <tr className="text-left font-normal">
                    <th className="pb-3 text-[12px] font-medium text-slate-500 tracking-tight">Category name</th>
                    <th className="pb-3 text-[12px] font-medium text-slate-500 tracking-tight text-right pr-2">Action</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                  {midCategories.map(c => (
                    <tr key={c} className="group/row">
                      <td className="py-3 text-[13px] text-slate-700 font-normal">{toSentenceCase(c)}</td>
                      <td className="py-3 text-right">
                         <button onClick={() => handleDeleteMidCategory(c)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-all">
                           <Trash2 size={14} />
                         </button>
                      </td>
                    </tr>
                  ))}
               </tbody>
            </table>
          </div>
          {midCategories.length === 0 && (
             <div className="py-10 text-center opacity-40">
               <p className="text-[12px] uppercase tracking-widest text-slate-400">No categories found</p>
             </div>
          )}
        </div>
      </Modal>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>

    </div>
  );
};

export default AddVehiclePage;
