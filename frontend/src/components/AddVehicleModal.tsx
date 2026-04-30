import React, { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';
import {
  X, Save, AlertCircle, Truck, ChevronDown,
  Calendar, Upload, Trash2, Image as ImageIcon, FileText
} from 'lucide-react';
import { api } from '../utils/api';

interface AddVehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

/* ── shared styles ── */
const inp = 'w-full px-3 py-2 border border-slate-200 rounded text-[13px] text-slate-900 outline-none focus:border-blue-400 focus:bg-blue-50/30 transition-all bg-white';
const sel = inp + ' appearance-none cursor-pointer pr-10';
const lbl = 'text-[12px] text-slate-600 font-normal';

/* ── Field Row ── */
const FR = ({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) => (
  <div className="flex items-center border-b border-slate-100 last:border-0 py-1.5 gap-2">
    <span className={`w-[200px] shrink-0 ${lbl} text-right pr-3`}>
      {label}{required && <span className="text-rose-500 ml-0.5">*</span>}:
    </span>
    <div className="flex-1">{children}</div>
  </div>
);

/* ── Section Title ── */
const SectionTitle = ({ title }: { title: string }) => (
  <div className="pt-3 pb-1">
    <h4 className="text-[13px] font-semibold text-blue-800 border-b border-blue-200 pb-1">{title}</h4>
  </div>
);

/* ── Select with blue chevron ── */
const SelectRow = ({
  value, onChange, options, placeholder = 'Select'
}: { value: string; onChange: (v: string) => void; options: string[]; placeholder?: string }) => (
  <div className="relative flex-1 flex items-stretch">
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className={sel}
    >
      <option value="">{placeholder}</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
    <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
      <ChevronDown size={14} strokeWidth={2} />
    </div>
  </div>
);

/* ── Date Field with calendar portal ── */
const DateField = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => {
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState('');
  const [pickerValue, setPickerValue] = useState(value || '');
  const [rangeFrom, setRangeFrom] = useState('');
  const [rangeTo, setRangeTo] = useState('');
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });
  const fieldRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setPickerValue(value || ''); }, [value]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        fieldRef.current && !fieldRef.current.contains(e.target as Node) &&
        dropdownRef.current && !dropdownRef.current.contains(e.target as Node)
      ) setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const applyPreset = (selectedPreset: string) => {
    const now = new Date();
    const toYmd = (d: Date) => d.toISOString().split('T')[0];
    let next = '';
    if (selectedPreset === 'Today') next = toYmd(now);
    if (selectedPreset === 'Yesterday') { const y = new Date(now); y.setDate(y.getDate() - 1); next = toYmd(y); }
    if (selectedPreset === 'Last 7 days') { const w = new Date(now); w.setDate(w.getDate() - 7); next = toYmd(w); }
    setPreset(selectedPreset);
    if (selectedPreset !== 'Custom range') { setPickerValue(next); onChange(next); setOpen(false); }
  };

  const openPicker = () => {
    if (fieldRef.current) {
      const rect = fieldRef.current.getBoundingClientRect();
      setPos({ top: rect.bottom + 6, left: Math.min(rect.left, window.innerWidth - 260), width: rect.width });
    }
    setOpen(prev => !prev);
  };

  const dropdown = open ? ReactDOM.createPortal(
    <div ref={dropdownRef} style={{ top: pos.top, left: pos.left, width: Math.max(pos.width, 250) }}
      className="fixed z-[9999] bg-white border border-blue-200 rounded shadow-xl p-2">
      {['Today', 'Yesterday', 'Last 7 days', 'Custom range'].map(item => (
        <button key={item} type="button" onClick={() => applyPreset(item)}
          className={`w-full text-left px-3 py-2 rounded text-[12px] mb-1 transition-all ${preset === item ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'}`}>
          {item}
        </button>
      ))}
      {preset === 'Custom range' && (
        <div className="mt-1 border border-slate-200 rounded p-2 bg-white">
          <div className="grid grid-cols-2 gap-2 mb-2">
            <div>
              <p className="text-[11px] text-slate-500 mb-1">FROM:</p>
              <input type="date" value={rangeFrom} onChange={e => setRangeFrom(e.target.value)}
                className="w-full px-2 py-1.5 border border-slate-200 rounded text-[12px] outline-none focus:border-indigo-400" />
            </div>
            <div>
              <p className="text-[11px] text-slate-500 mb-1">TO:</p>
              <input type="date" value={rangeTo} onChange={e => setRangeTo(e.target.value)}
                className="w-full px-2 py-1.5 border border-slate-200 rounded text-[12px] outline-none focus:border-indigo-400" />
            </div>
          </div>
        </div>
      )}
      <div className="flex gap-2 mt-2">
        <button type="button" onClick={() => { const s = preset === 'Custom range' ? (rangeFrom || rangeTo) : pickerValue; setPickerValue(s); onChange(s); setOpen(false); }}
          className="flex-1 py-1.5 bg-indigo-600 text-white text-[12px] rounded hover:bg-indigo-700">Ok</button>
        <button type="button" onClick={() => { setPickerValue(''); setRangeFrom(''); setRangeTo(''); setPreset(''); onChange(''); setOpen(false); }}
          className="flex-1 py-1.5 bg-slate-200 text-slate-700 text-[12px] rounded hover:bg-slate-300">Cancel</button>
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <div ref={fieldRef} className="relative w-full">
      <div className="flex items-stretch border border-slate-200 bg-white rounded w-full">
        <input value={pickerValue} onChange={e => { setPickerValue(e.target.value); onChange(e.target.value); }}
          placeholder="dd/mm/yyyy" className="w-full px-3 py-2 text-[13px] outline-none" />
        <button type="button" onClick={openPicker}
          className="w-10 bg-indigo-600 text-white flex items-center justify-center border-l border-slate-200 hover:bg-indigo-700 flex-shrink-0">
          <Calendar size={14} />
        </button>
      </div>
      {dropdown}
    </div>
  );
};

/* ── Image Box ── */
const ImageBox = ({
  field, label, url, isUploading, onUpload, onRemove
}: {
  field: string; label: string; url: string;
  isUploading: boolean; onUpload: (field: string, file: File) => void; onRemove: (field: string) => void;
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <div className="mb-4">
      <p className="text-[12px] text-slate-600 mb-1.5 text-center font-normal">{label}</p>
      <div className="border border-slate-200 rounded overflow-hidden">
        {url ? (
          <div className="relative group">
            <img src={url} alt={label} className="w-full h-32 object-cover" />
            <button type="button" onClick={() => onRemove(field)}
              className="absolute top-1 right-1 p-1 bg-rose-500 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity">
              <X size={10} />
            </button>
          </div>
        ) : (
          <div onClick={() => fileRef.current?.click()}
            className="h-28 flex flex-col items-center justify-center bg-slate-50 cursor-pointer hover:bg-blue-50 transition-colors gap-2">
            {isUploading ? (
              <div className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <ImageIcon size={20} className="text-slate-300" />
                <p className="text-[11px] text-slate-400">No image uploaded</p>
              </>
            )}
          </div>
        )}
        <button type="button" onClick={() => fileRef.current?.click()}
          className="w-full py-2 bg-slate-400 hover:bg-slate-500 text-white text-[12px] transition-colors flex items-center justify-center gap-1">
          <Upload size={12} /> Select file
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden"
          onChange={e => e.target.files?.[0] && onUpload(field, e.target.files[0])} />
      </div>
    </div>
  );
};

/* ── Initial form state ── */
const initialFormData = {
  registrationNumber: '', secondaryId: '', dateAddedToFleet: '', type: '',
  odometer: '', status: '', usageOverride: '', ownershipStatus: '', supplier: '',
  transmissionType: '', exteriorColour: '', interiorColour: '', sorn: '',
  fuelCardIssued: '', fuelFobIssued: '', spareVehicleKey: '', spareDeadlockKey: '',
  nominatedDriverName: '', responsibleOfficer: '', registrationDate: '', deliveryDate: '',
  firstUseInspectionDate: '', firstOdometerReading: '', vehicleLeaseExpiryDate: '',
  p11dPrice: '', vinNumber: '', chassisNumber: '', rdeCompliant: '', conversion: '', contractId: '',
  fuelType: '', engineType: '', mpg: '', co2: '', notes: '',
  division: '', entity: '', costCentre: '', region: '',
  make: '', model: '',
  listPrice: '', listPriceNote: '',
  manufacturerOptionsPrice: '', manufacturerOptionsNote: '',
  dealerOptionsPrice: '', dealerOptionsNote: '',
  customOptionsPrice: '', customOptionsNote: '',
  funder: '', contractType: '', paymentScheduleUpfront: '', paymentScheduleRemaining: '',
  ifrs16Applicable: '', advancedCharge: '', contractStartDate: '', contractOriginalEndDate: '', contractEndDate: '',
  repairMaintenanceLocation: '', maintenanceExpiryDate: '',
  adrTest: '', annualService: '', compressorService: '',
  invertorService: '', ladenBrakeTest: '', nextLOLER: '',
  motExpiryDate: '', firstPmiDate: '', nextPmiDate: '',
  ptoServiceDate: '', nextServiceDate: '', nextServiceDistance: '',
  nextCambeltChange: '', tachoCalibrationDate: '', tankTestDate: '', taxExpiryDate: '',
  midInsuranceNumber: '', midCategory: '', insuranceExcess: '', midRemovedDate: '',
  roadFeeAddedToInsurance: '', breakdownCover: '', congestionCharge: '', dartCharge: '',
  gatwickAirport: '', heathrowAirport: '', livery: '', lutonAirport: '',
  merseysideTunnel: '', midRoadFee: '', rmFee: '', stanstedAirport: '',
  frontViewImage: '', backViewImage: '', leftViewImage: '', rightViewImage: '', interiorViewImage: '',
  vehicleDocuments: [] as { url: string; name: string }[],
};

const IMAGE_FIELDS = [
  { field: 'frontViewImage', label: 'Front View' },
  { field: 'backViewImage', label: 'Back View' },
  { field: 'leftViewImage', label: 'Left View' },
  { field: 'rightViewImage', label: 'Right View' },
  { field: 'interiorViewImage', label: 'Interior View' },
];

const ROAD_FEE_FIELDS = [
  { label: 'Added to Insurance', key: 'roadFeeAddedToInsurance' },
  { label: 'Breakdown Cover', key: 'breakdownCover' },
  { label: 'Congestion Charge', key: 'congestionCharge' },
  { label: 'Dart Charge', key: 'dartCharge' },
  { label: 'Gatwick Airport', key: 'gatwickAirport' },
  { label: 'Heathrow Airport', key: 'heathrowAirport' },
  { label: 'Livery', key: 'livery' },
  { label: 'Luton Airport', key: 'lutonAirport' },
  { label: 'Merseyside Tunnel', key: 'merseysideTunnel' },
  { label: 'MID', key: 'midRoadFee' },
  { label: 'R&M', key: 'rmFee' },
  { label: 'Stansted Airport', key: 'stanstedAirport' },
];

/* ═══════════════════════════════════════════════════════════ */
const AddVehicleModal: React.FC<AddVehicleModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [isDocUploading, setIsDocUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const set = (name: string, value: any) =>
    setFormData(prev => ({ ...prev, [name]: value }));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    set(e.target.name, e.target.value);
  };

  const handleCancel = () => {
    setFormData(initialFormData);
    setError(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const payload = {
        ...formData,
        vehicleDocuments: formData.vehicleDocuments.map(d => d.url),
      };
      await api.post('/vehicles', payload);
      onSuccess();
      setFormData(initialFormData);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add vehicle');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = async (field: string, file: File) => {
    setUploadingField(field);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post('/upload', fd);
      if (res?.url) set(field, res.url);
    } catch (err: any) {
      setError(err?.message || 'Image upload failed');
    } finally {
      setUploadingField(null);
    }
  };

  const handleDocUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setIsDocUploading(true);
    setError(null);
    try {
      const uploaded: { url: string; name: string }[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append('file', file);
        const res = await api.post('/upload/file', fd);
        if (res?.url) uploaded.push({ url: res.url, name: res.originalname || file.name });
      }
      if (uploaded.length) set('vehicleDocuments', [...formData.vehicleDocuments, ...uploaded]);
    } catch (err: any) {
      setError(err?.message || 'Document upload failed');
    } finally {
      setIsDocUploading(false);
    }
  };

  const removeDocument = (idx: number) =>
    set('vehicleDocuments', formData.vehicleDocuments.filter((_, i) => i !== idx));

  const f = formData as any;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[300] flex items-start justify-end animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-3xl h-full shadow-2xl flex flex-col border-l border-slate-200 font-sans">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 text-white rounded-lg">
              <Truck size={18} />
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-slate-800">Add New Vehicle</h3>
              <p className="text-[11px] text-slate-400 mt-0.5 uppercase tracking-widest">Fleet Lifecycle Management</p>
            </div>
          </div>
          <button onClick={handleCancel} className="p-2 hover:bg-slate-100 rounded-lg transition-all text-slate-400">
            <X size={18} />
          </button>
        </div>

        {/* Two-column layout */}
        <div className="flex flex-1 overflow-hidden">

          {/* ── LEFT: Form ── */}
          <form id="add-vehicle-form" onSubmit={handleSubmit}
            className="flex-1 overflow-y-auto px-6 py-4 border-r border-slate-200">

            {/* Core Information */}
            <SectionTitle title="Vehicle Summary" />
            <FR label="Registration" required>
              <input name="registrationNumber" value={f.registrationNumber} onChange={handleChange} className={inp} required />
            </FR>
            <FR label="Make">
              <input name="make" value={f.make} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Model">
              <input name="model" value={f.model} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Secondary ID">
              <input name="secondaryId" value={f.secondaryId} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Date Added to Fleet" required>
              <DateField value={f.dateAddedToFleet} onChange={v => set('dateAddedToFleet', v)} />
            </FR>
            <FR label="Type" required>
              <SelectRow value={f.type} onChange={v => set('type', v)}
                options={['HGV', 'LCV', 'Car', 'Trailer', 'Van', 'Minibus']} />
            </FR>
            <FR label="Odometer">
              <div className="flex items-stretch">
                <input name="odometer" type="number" value={f.odometer} onChange={handleChange}
                  className={inp + ' rounded-r-none'} />
                <span className="px-3 py-2 bg-slate-400 text-white text-[12px] rounded-r border-l-0 flex items-center">Miles</span>
              </div>
            </FR>
            <FR label="Vehicle Status" required>
              <SelectRow value={f.status} onChange={v => set('status', v)}
                options={['Active', 'VOR', 'Maintenance', 'Sold', 'Off Road']} />
            </FR>
            <FR label="Usage Override">
              <SelectRow value={f.usageOverride} onChange={v => set('usageOverride', v)}
                options={['Commercial', 'Private', 'Mixed']} />
            </FR>
            <FR label="Ownership Status" required>
              <SelectRow value={f.ownershipStatus} onChange={v => set('ownershipStatus', v)}
                options={['Owned', 'Leased', 'Rented', 'Hire Purchase']} />
            </FR>
            <FR label="Supplier">
              <input name="supplier" value={f.supplier} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Transmission Type">
              <SelectRow value={f.transmissionType} onChange={v => set('transmissionType', v)}
                options={['Manual', 'Automatic', 'Semi-Automatic']} />
            </FR>
            <FR label="Exterior Colour">
              <input name="exteriorColour" value={f.exteriorColour} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Interior Colour/Trim">
              <input name="interiorColour" value={f.interiorColour} onChange={handleChange} className={inp} />
            </FR>
            <FR label="SORN">
              <SelectRow value={f.sorn} onChange={v => set('sorn', v)} options={['Yes', 'No']} />
            </FR>
            <FR label="Fuel Card Issued" required>
              <SelectRow value={f.fuelCardIssued} onChange={v => set('fuelCardIssued', v)} options={['Yes', 'No']} />
            </FR>
            <FR label="Fuel Fob Issued">
              <SelectRow value={f.fuelFobIssued} onChange={v => set('fuelFobIssued', v)} options={['Yes', 'No']} />
            </FR>
            <FR label="Spare Vehicle Key">
              <SelectRow value={f.spareVehicleKey} onChange={v => set('spareVehicleKey', v)} options={['Yes', 'No']} />
            </FR>
            <FR label="Spare Deadlock Key">
              <SelectRow value={f.spareDeadlockKey} onChange={v => set('spareDeadlockKey', v)} options={['Yes', 'No']} />
            </FR>

            {/* Fleet Administration */}
            <SectionTitle title="Fleet Administration" />
            <FR label="Nominated Driver">
              <input name="nominatedDriverName" value={f.nominatedDriverName} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Responsible Officer">
              <input name="responsibleOfficer" value={f.responsibleOfficer} onChange={handleChange} className={inp} />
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
                <input name="firstOdometerReading" type="number" value={f.firstOdometerReading} onChange={handleChange}
                  className={inp + ' rounded-r-none'} />
                <span className="px-3 py-2 bg-slate-400 text-white text-[12px] rounded-r flex items-center">Miles</span>
              </div>
            </FR>
            <FR label="Vehicle Lease Expiry Date">
              <DateField value={f.vehicleLeaseExpiryDate} onChange={v => set('vehicleLeaseExpiryDate', v)} />
            </FR>
            <FR label="P11D List Price / Benefit Charge">
              <input name="p11dPrice" type="number" value={f.p11dPrice} onChange={handleChange} className={inp} />
            </FR>
            <FR label="VIN Number">
              <input name="vinNumber" value={f.vinNumber} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Chassis Number">
              <input name="chassisNumber" value={f.chassisNumber} onChange={handleChange} className={inp} />
            </FR>
            <FR label="RDE Compliant">
              <SelectRow value={f.rdeCompliant} onChange={v => set('rdeCompliant', v)} options={['Yes', 'No', 'N/A']} />
            </FR>
            <FR label="Conversion">
              <input name="conversion" value={f.conversion} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Contract ID">
              <input name="contractId" value={f.contractId} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Fuel Type" required>
              <SelectRow value={f.fuelType} onChange={v => set('fuelType', v)}
                options={['Diesel', 'Petrol', 'Electric', 'Hybrid', 'LPG', 'CNG']} />
            </FR>
            <FR label="Engine Type" required>
              <input name="engineType" value={f.engineType} onChange={handleChange} className={inp} />
            </FR>
            <FR label="MPG">
              <input name="mpg" type="number" value={f.mpg} onChange={handleChange} className={inp} />
            </FR>
            <FR label="CO2">
              <input name="co2" type="number" value={f.co2} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Notes">
              <input name="notes" value={f.notes} onChange={handleChange} className={inp} />
            </FR>

            {/* Vehicle Assignment */}
            <SectionTitle title="Vehicle Assignment" />
            <FR label="Vehicle Division" required>
              <SelectRow value={f.division} onChange={v => set('division', v)}
                options={['Transport', 'Logistics', 'Operations', 'Maintenance']} />
            </FR>
            <FR label="Entity">
              <input name="entity" value={f.entity} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Cost Centre">
              <input name="costCentre" value={f.costCentre} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Region">
              <SelectRow value={f.region} onChange={v => set('region', v)}
                options={['North', 'South', 'Midlands', 'East', 'West', 'Selby', 'West Thurrock', 'Widnes', 'Hebburn', 'Newport']} />
            </FR>

            {/* Purchase Options */}
            <SectionTitle title="Purchase Options" />
            {[
              { label: 'List Price', priceKey: 'listPrice', noteKey: 'listPriceNote' },
              { label: 'Manufacturer Options', priceKey: 'manufacturerOptionsPrice', noteKey: 'manufacturerOptionsNote' },
              { label: 'Dealer Options', priceKey: 'dealerOptionsPrice', noteKey: 'dealerOptionsNote' },
              { label: '3rd Party & Custom Options', priceKey: 'customOptionsPrice', noteKey: 'customOptionsNote' },
            ].map(({ label, priceKey, noteKey }) => (
              <FR key={priceKey} label={label}>
                <div className="flex gap-2">
                  <div className="flex items-stretch flex-1">
                    <span className="px-2.5 py-2 bg-slate-100 border border-r-0 border-slate-200 rounded-l text-[13px] text-slate-600">£</span>
                    <input name={priceKey} type="number" value={f[priceKey]} onChange={handleChange}
                      className="flex-1 px-3 py-2 border border-slate-200 rounded-r text-[13px] outline-none focus:border-blue-400 bg-white" />
                  </div>
                  <input name={noteKey} value={f[noteKey]} onChange={handleChange} placeholder="Note"
                    className={inp + ' flex-1'} />
                </div>
              </FR>
            ))}

            {/* Contract */}
            <SectionTitle title="Contract" />
            <FR label="Funder">
              <input name="funder" value={f.funder} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Contract Type">
              <SelectRow value={f.contractType} onChange={v => set('contractType', v)}
                options={['Finance Lease', 'Operating Lease', 'Hire Purchase', 'Outright Purchase']} />
            </FR>
            <FR label="Payment Schedule (Upfront)">
              <input name="paymentScheduleUpfront" type="number" value={f.paymentScheduleUpfront} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Payment Schedule (Remaining)">
              <input name="paymentScheduleRemaining" type="number" value={f.paymentScheduleRemaining} onChange={handleChange} className={inp} />
            </FR>
            <FR label="IFRS16 Applicable">
              <SelectRow value={f.ifrs16Applicable} onChange={v => set('ifrs16Applicable', v)} options={['Yes', 'No']} />
            </FR>
            <FR label="Advanced Charge (£)">
              <input name="advancedCharge" type="number" value={f.advancedCharge} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Contract Start Date">
              <DateField value={f.contractStartDate} onChange={v => set('contractStartDate', v)} />
            </FR>
            <FR label="Contract Original End Date">
              <DateField value={f.contractOriginalEndDate} onChange={v => set('contractOriginalEndDate', v)} />
            </FR>
            <FR label="Contract End Date">
              <DateField value={f.contractEndDate} onChange={v => set('contractEndDate', v)} />
            </FR>

            {/* Fleet Planning */}
            <SectionTitle title="Fleet Planning" />
            <FR label="Repair/Maintenance Location">
              <input name="repairMaintenanceLocation" value={f.repairMaintenanceLocation} onChange={handleChange} className={inp} />
            </FR>
            <FR label="Maintenance Expiry Date">
              <DateField value={f.maintenanceExpiryDate} onChange={v => set('maintenanceExpiryDate', v)} />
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

            {/* Vehicle Insurance */}
            <SectionTitle title="Vehicle Insurance" />
            <FR label="MID (Insurance Number)">
              <input name="midInsuranceNumber" value={f.midInsuranceNumber} onChange={handleChange} className={inp} />
            </FR>
            <FR label="MID (Category)">
              <SelectRow value={f.midCategory} onChange={v => set('midCategory', v)}
                options={['Category 1', 'Category 2', 'Category 3', 'N/A']} />
            </FR>
            <FR label="Insurance Excess (£)">
              <input name="insuranceExcess" type="number" value={f.insuranceExcess} onChange={handleChange} className={inp} />
            </FR>
            <FR label="MID (Removed Date)">
              <DateField value={f.midRemovedDate} onChange={v => set('midRemovedDate', v)} />
            </FR>

            {/* Vehicle Road Fees */}
            <SectionTitle title="Vehicle Road Fees" />
            {ROAD_FEE_FIELDS.map(({ label, key }) => (
              <FR key={key} label={label}>
                <div className="flex gap-2">
                  <SelectRow value={f[key]} onChange={v => set(key, v)} options={['Yes', 'No', 'N/A']} />
                  <input name={key + 'Note'} value={f[key + 'Note'] || ''} onChange={handleChange}
                    placeholder="Note" className={inp + ' flex-1'} />
                </div>
              </FR>
            ))}

            {/* Vehicle Documents */}
            <SectionTitle title="Vehicle Documents" />
            <div className="border border-dashed border-slate-200 rounded-lg p-4 bg-slate-50 space-y-3">
              <label className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] rounded cursor-pointer transition-all w-fit">
                {isDocUploading ? (
                  <><div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /><span>Uploading…</span></>
                ) : (
                  <><Upload size={12} /><span>Add Files</span></>
                )}
                <input type="file" multiple className="hidden" disabled={isDocUploading}
                  onChange={e => handleDocUpload(e.target.files)} />
              </label>
              {formData.vehicleDocuments.length > 0 && (
                <div className="space-y-1.5">
                  {formData.vehicleDocuments.map((doc, idx) => (
                    <div key={idx} className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg">
                      <FileText size={12} className="text-indigo-400 shrink-0" />
                      <a href={doc.url} target="_blank" rel="noreferrer"
                        className="text-[12px] text-slate-700 truncate flex-1 hover:text-indigo-600">{doc.name}</a>
                      <button type="button" onClick={() => removeDocument(idx)} className="p-0.5 text-slate-400 hover:text-rose-500 shrink-0">
                        <Trash2 size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-lg flex items-center gap-3 text-rose-600 mt-4">
                <AlertCircle size={16} />
                <p className="text-[12px] font-normal">{error}</p>
              </div>
            )}
          </form>

          {/* ── RIGHT: Images ── */}
          <div className="w-64 shrink-0 overflow-y-auto px-4 py-4 bg-slate-50/50">
            <h2 className="text-[13px] font-semibold text-blue-800 border-b border-blue-200 pb-1 mb-3">
              Vehicle Images
            </h2>
            <p className="text-[11px] text-slate-400 mb-4">
              Click 'Save' below before adding documents.
            </p>
            {IMAGE_FIELDS.map(({ field, label }) => (
              <ImageBox
                key={field}
                field={field}
                label={label}
                url={f[field] || ''}
                isUploading={uploadingField === field}
                onUpload={handleImageUpload}
                onRemove={field => set(field, '')}
              />
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-white border-t border-slate-200 flex items-center justify-center gap-3 shrink-0">
          <button type="button" onClick={handleCancel}
            className="px-6 py-2 border border-slate-200 rounded-lg text-[12px] font-normal text-slate-600 uppercase tracking-widest hover:bg-slate-50 transition-all">
            Cancel
          </button>
          <button type="submit" form="add-vehicle-form"
            disabled={isSubmitting || !!uploadingField || isDocUploading}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-[12px] font-normal uppercase tracking-widest hover:bg-indigo-700 transition-all flex items-center gap-2 disabled:opacity-60 shadow-md shadow-indigo-100">
            {isSubmitting ? (
              <><div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /><span>Saving…</span></>
            ) : (
              <><Save size={13} /><span>Save Vehicle</span></>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default AddVehicleModal;
