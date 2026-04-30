import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, X, Plus, Trash2, ChevronDown, FileSearch, FileEdit, Calendar } from 'lucide-react';
import ReactDOM from 'react-dom';
import { api } from '../utils/api';

/* ── shared styles ─────────────────────────────────────────────────────────── */
const inp = "w-full px-3 py-2 border border-slate-200 rounded text-[13px] text-slate-900 outline-none focus:border-blue-400 focus:bg-blue-50/30 transition-all bg-white";
const sel = inp + " appearance-none cursor-pointer pr-10";
const lbl = "text-[12px] text-slate-600 font-normal";

const DEFAULT_OPTIONS = {
  interval: ['', 'None', '4 weeks', '6 weeks', '8 weeks', '12 weeks', '3 months', '6 months', '12 months', '18 months', '24 months', '36 months'],
  fuel: ['Diesel', 'Petrol', 'Electric', 'Hybrid', 'LPG', 'CNG'],
  usage: ['Commercial', 'Private', 'Mixed'],
  odometer: ['Km', 'Miles'],
  status: ['Active', 'Inactive'],
  serviceType: ['', 'Time', 'Mileage', 'Mileage or Time'],
  oil: ['', '5W-30', '5W-40', '10W-40', '15W-40', '0W-30', '0W-40'],
  subCategory: ['', 'Rigid', 'Artic', 'Trailer', 'Van', 'Car', 'Minibus'],
};

const DEFAULT_FORM = {
  profileStatus: 'Active',
  type: '',
  category: '',
  subCategory: '',
  odometerSetting: 'Km',
  usage: 'Commercial',
  manufacturer: '',
  model: '',
  fuelType: '',
  engineType: '',
  oilGrade: '',
  monthlyInsuranceCost: null,
  monthlyVehicleTax: null,
  insuranceCostsHistory: [],
  taxCostsHistory: [],
  checklist: [],
  adHocDefects: [],
};

type CostRow = {
  monthlyCost: string;
  fromDate: string;
  toDate: string;
  isContinuous: boolean;
};


const CustomSelect = ({ value, onChange, options, placeholder = 'Select' }: { value: string, onChange: (val: string) => void, options: string[], placeholder?: string }) => {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  return (
    <div className="relative flex-1 flex items-stretch" ref={containerRef}>
      <div onClick={() => setOpen(!open)} className={sel + " flex items-center justify-between z-10 relative bg-white select-none"}>
        <span className="truncate">{value || placeholder}</span>
      </div>
      <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
        <ChevronDown size={14} strokeWidth={2} />
      </div>
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 shadow-lg rounded z-50 max-h-60 overflow-y-auto">
          {options.map((opt, i) => (
            <div key={i} onClick={() => { onChange(opt); setOpen(false); }} className="px-3 py-2 text-[13px] hover:bg-blue-50 cursor-pointer text-slate-800 border-b border-slate-50 last:border-0">
              {opt || placeholder}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ── field row ─────────────────────────────────────────────────────────────── */

const FR = ({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) => (
  <div className="flex items-center border-b border-slate-100 last:border-0 py-1.5 gap-2">
    <span className={`w-[180px] shrink-0 ${lbl} text-right pr-3`}>
      {label}{required && <span className="text-rose-500 ml-0.5">*</span>}:
    </span>
    <div className="flex-1">{children}</div>
  </div>
);

const toDateInput = (value: string | Date | null | undefined) => {
  if (!value) return '';
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toISOString().slice(0, 10);
};

const normalizeCostRows = (rows: any[]): CostRow[] => {
  if (!Array.isArray(rows) || rows.length === 0) {
    return [{ monthlyCost: '', fromDate: '', toDate: '', isContinuous: false }];
  }

  return rows.map((item) => ({
    monthlyCost: item?.monthlyCost !== null && item?.monthlyCost !== undefined ? String(item.monthlyCost) : '',
    fromDate: toDateInput(item?.fromDate),
    toDate: toDateInput(item?.toDate),
    isContinuous: Boolean(item?.isContinuous),
  }));
};

const sanitizeCostRows = (rows: CostRow[]) => rows
  .map((row) => ({
    monthlyCost: row.monthlyCost === '' ? null : Number(row.monthlyCost),
    fromDate: row.fromDate || null,
    toDate: row.isContinuous ? null : (row.toDate || null),
    isContinuous: Boolean(row.isContinuous),
  }))
  .filter((row) => row.monthlyCost !== null || row.fromDate || row.toDate || row.isContinuous);

const EMPTY_TYRE_VALUES = new Set(['315/70 22.5', '315/70-22.5']);

const clearTemplateTyreValues = (data: any) => {
  const next = { ...data };
  ['tyreSizeDrive', 'tyreSizeSteer', 'tyrePressureDrive', 'tyrePressureSteer'].forEach((field) => {
    if (typeof next[field] === 'string' && EMPTY_TYRE_VALUES.has(next[field].trim())) {
      next[field] = '';
    }
  });
  return next;
};

const DateField = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => {
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState('');
  const [pickerValue, setPickerValue] = useState(value || '');
  const [rangeFrom, setRangeFrom] = useState('');
  const [rangeTo, setRangeTo] = useState('');
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });
  const fieldRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPickerValue(value || '');
  }, [value]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        fieldRef.current && !fieldRef.current.contains(e.target as Node) &&
        dropdownRef.current && !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const applyPreset = (selectedPreset: string) => {
    const now = new Date();
    const toYmd = (date: Date) => date.toISOString().split('T')[0];
    let next = '';
    if (selectedPreset === 'Today') next = toYmd(now);
    if (selectedPreset === 'Yesterday') {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      next = toYmd(y);
    }
    if (selectedPreset === 'Last 7 days') {
      const w = new Date(now);
      w.setDate(w.getDate() - 7);
      next = toYmd(w);
    }
    setPreset(selectedPreset);
    if (selectedPreset !== 'Custom range') {
      setPickerValue(next);
      onChange(next);
      setOpen(false);
    }
  };

  const openPicker = () => {
    if (fieldRef.current) {
      const rect = fieldRef.current.getBoundingClientRect();
      setPos({
        top: rect.bottom + 6,
        left: Math.min(rect.left, window.innerWidth - 260),
        width: rect.width,
      });
    }
    setOpen((prev) => !prev);
  };

  const dropdown = open ? ReactDOM.createPortal(
    <div
      ref={dropdownRef}
      style={{ top: pos.top, left: pos.left, width: Math.max(pos.width, 250) }}
      className="fixed z-[1300] bg-white border border-blue-200 rounded shadow-xl p-2"
    >
      {['Today', 'Yesterday', 'Last 7 days', 'Custom range'].map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => applyPreset(item)}
          className={`w-full text-left px-3 py-2 rounded text-[12px] mb-1 transition-all ${preset === item ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'}`}
        >
          {item}
        </button>
      ))}
      {preset === 'Custom range' && (
        <div className="mt-1 border border-slate-200 rounded p-2 bg-white">
          <div className="grid grid-cols-2 gap-2 mb-2">
            <div>
              <p className="text-[11px] text-slate-500 mb-1">FROM:</p>
              <input
                type="date"
                value={rangeFrom}
                onChange={(e) => setRangeFrom(e.target.value)}
                className="w-full px-2 py-1.5 border border-slate-200 rounded text-[12px] outline-none focus:border-indigo-400"
              />
            </div>
            <div>
              <p className="text-[11px] text-slate-500 mb-1">TO:</p>
              <input
                type="date"
                value={rangeTo}
                onChange={(e) => setRangeTo(e.target.value)}
                className="w-full px-2 py-1.5 border border-slate-200 rounded text-[12px] outline-none focus:border-indigo-400"
              />
            </div>
          </div>
        </div>
      )}
      <div className="flex gap-2 mt-2">
        <button
          type="button"
          onClick={() => {
            const selected = preset === 'Custom range' ? (rangeFrom || rangeTo) : pickerValue;
            setPickerValue(selected);
            onChange(selected);
            setOpen(false);
          }}
          className="flex-1 py-1.5 bg-indigo-600 text-white text-[12px] rounded hover:bg-indigo-700"
        >
          Ok
        </button>
        <button
          type="button"
          onClick={() => {
            setPickerValue('');
            setRangeFrom('');
            setRangeTo('');
            setPreset('');
            onChange('');
            setOpen(false);
          }}
          className="flex-1 py-1.5 bg-slate-200 text-slate-700 text-[12px] rounded hover:bg-slate-300"
        >
          Cancel
        </button>
      </div>
    </div>,
    document.body
  ) : null;

  return (
    <div ref={fieldRef} className="relative w-full">
      <div className="flex items-stretch border border-slate-200 bg-white rounded w-full">
        <input
          value={pickerValue}
          onChange={(e) => {
            setPickerValue(e.target.value);
            onChange(e.target.value);
          }}
          placeholder="mm/dd/yyyy"
          className="w-full px-3 py-2 text-[13px] outline-none"
        />
        <button type="button" onClick={openPicker} className="w-10 bg-indigo-600 text-white flex items-center justify-center border-l border-slate-200 hover:bg-indigo-700">
          <Calendar size={14} />
        </button>
      </div>
      {dropdown}
    </div>
  );
};

const VehicleProfileEdit: React.FC = () => {
  const { id } = useParams();
  const isAddMode = !id;
  const navigate = useNavigate();
  const [form, setForm] = useState<any>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [activeModal, setActiveModal] = useState<null | { type: 'History' | 'Edit', field: 'insuranceCostsHistory' | 'taxCostsHistory', title: string }>(null);
  const [modalData, setModalData] = useState<CostRow[]>([]);
  const [dynamicOptions, setDynamicOptions] = useState(DEFAULT_OPTIONS);

  const imgRefs = {
    backViewImage:  useRef<HTMLInputElement>(null),
    frontViewImage: useRef<HTMLInputElement>(null),
    leftViewImage:  useRef<HTMLInputElement>(null),
    rightViewImage: useRef<HTMLInputElement>(null),
  };

  useEffect(() => {
    if (!id) {
      setForm(DEFAULT_FORM);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    api.get(`/vehicle-profiles/${id}`)
      .then(data => setForm(clearTemplateTyreValues(data)))
      .catch(err => console.error(err))
      .finally(() => setIsLoading(false));
  }, [id]);

  useEffect(() => {
    let mounted = true;
    api.get('/vehicle-profiles?archived=true')
      .then((profiles) => {
        if (!mounted || !Array.isArray(profiles)) return;
        const unique = (field: string, fallback: string[]) => {
          const values = Array.from(new Set(
            profiles
              .map((item: any) => item?.[field])
              .filter((item: any) => typeof item === 'string' && item.trim().length > 0)
          )) as string[];
          return values.length ? (fallback.includes('') ? ['', ...values] : values) : fallback;
        };
        setDynamicOptions({
          interval: unique('serviceInterval', DEFAULT_OPTIONS.interval),
          fuel: unique('fuelType', DEFAULT_OPTIONS.fuel),
          usage: unique('usage', DEFAULT_OPTIONS.usage),
          odometer: unique('odometerSetting', DEFAULT_OPTIONS.odometer),
          status: unique('profileStatus', DEFAULT_OPTIONS.status),
          serviceType: unique('serviceIntervalType', DEFAULT_OPTIONS.serviceType),
          oil: unique('oilGrade', DEFAULT_OPTIONS.oil),
          subCategory: unique('subCategory', DEFAULT_OPTIONS.subCategory),
        });
      })
      .catch(() => {
        // Keep fallback options when dynamic source fails.
      });
    return () => {
      mounted = false;
    };
  }, []);

  const latestInsuranceCost = useMemo(() => {
    const rows = sanitizeCostRows(normalizeCostRows(form.insuranceCostsHistory || []));
    if (!rows.length) return '';
    const last = rows[rows.length - 1];
    return last.monthlyCost ?? '';
  }, [form.insuranceCostsHistory]);

  const latestTaxCost = useMemo(() => {
    const rows = sanitizeCostRows(normalizeCostRows(form.taxCostsHistory || []));
    if (!rows.length) return '';
    const last = rows[rows.length - 1];
    return last.monthlyCost ?? '';
  }, [form.taxCostsHistory]);

  const set = (name: string, value: any) => setForm((p: any) => ({ ...p, [name]: value }));

  const handleUpdate = async () => {
    setIsSaving(true);
    setSaveMsg('');
    try {
      const insuranceRows = sanitizeCostRows(normalizeCostRows(form.insuranceCostsHistory || []));
      const taxRows = sanitizeCostRows(normalizeCostRows(form.taxCostsHistory || []));
      const payload = {
        ...form,
        monthlyInsuranceCost: insuranceRows.length ? insuranceRows[insuranceRows.length - 1].monthlyCost : form.monthlyInsuranceCost,
        monthlyVehicleTax: taxRows.length ? taxRows[taxRows.length - 1].monthlyCost : form.monthlyVehicleTax,
        insuranceCostsHistory: insuranceRows,
        taxCostsHistory: taxRows,
      };
      if (isAddMode) {
        const created = await api.post('/vehicle-profiles', payload);
        setForm(created);
        setSaveMsg('Saved successfully');
      } else {
        const updated = await api.put(`/vehicle-profiles/${id}`, payload);
        setForm(updated);
        setSaveMsg('Saved successfully');
      }
      setTimeout(() => setSaveMsg(''), 3000);
    } catch (err) {
      console.error('Save failed', err);
      setSaveMsg('Save failed');
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = async (field: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post('/upload', fd);
      if (res.url) set(field, res.url);
    } catch (err) { console.error('Upload failed', err); }
  };

  const addListItem = (field: string) => set(field, [...(form[field] || []), '']);
  const updateListItem = (field: string, idx: number, val: string) => {
    const arr = [...(form[field] || [])];
    arr[idx] = val;
    set(field, arr);
  };
  const removeListItem = (field: string, idx: number) =>
    set(field, (form[field] || []).filter((_: any, i: number) => i !== idx));

  const openCostModal = (type: 'History' | 'Edit', field: 'insuranceCostsHistory' | 'taxCostsHistory', title: string) => {
    setModalData(normalizeCostRows(form[field] || []));
    setActiveModal({ type, field, title });
  };

  const updateModalRow = (idx: number, key: keyof CostRow, value: string | boolean) => {
    setModalData((prev) => prev.map((row, i) => {
      if (i !== idx) return row;
      if (key === 'isContinuous') {
        return { ...row, isContinuous: Boolean(value), toDate: value ? '' : row.toDate };
      }
      return { ...row, [key]: value };
    }));
  };

  const addModalRow = () => setModalData((prev) => [...prev, { monthlyCost: '', fromDate: '', toDate: '', isContinuous: false }]);
  const deleteModalRow = (idx: number) => setModalData((prev) => prev.filter((_, i) => i !== idx));

  const saveModalData = () => {
    if (!activeModal) return;
    const cleanRows = sanitizeCostRows(modalData);
    setForm((prev: any) => {
      const updated: any = { ...prev, [activeModal.field]: cleanRows };
      if (activeModal.field === 'insuranceCostsHistory') {
        updated.monthlyInsuranceCost = cleanRows.length ? cleanRows[cleanRows.length - 1].monthlyCost : null;
      } else {
        updated.monthlyVehicleTax = cleanRows.length ? cleanRows[cleanRows.length - 1].monthlyCost : null;
      }
      return updated;
    });
    setActiveModal(null);
  };

  if (isLoading) return (
    <div className="flex-1 flex items-center justify-center min-h-[400px]">
      <Loader2 size={28} className="animate-spin text-blue-500" />
    </div>
  );

  const ImageBox = ({ field, label }: { field: string; label: string }) => (
    <div className="mb-4">
      <p className="text-[12px] text-slate-600 mb-1.5 text-center">{label}</p>
      <div className="border border-slate-200 rounded overflow-hidden">
        {form[field] ? (
          <div className="relative group">
            <img src={form[field]} alt={label} className="w-full h-32 object-cover" />
            <button
              onClick={() => set(field, '')}
              className="absolute top-1 right-1 p-1 bg-rose-500 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X size={10} />
            </button>
          </div>
        ) : (
          <div
            onClick={() => imgRefs[field as keyof typeof imgRefs]?.current?.click()}
            className="h-20 flex items-center justify-center bg-slate-50 cursor-pointer hover:bg-blue-50 transition-colors"
          >
            <p className="text-[12px] text-slate-400">No image uploaded</p>
          </div>
        )}
        <button
          onClick={() => imgRefs[field as keyof typeof imgRefs]?.current?.click()}
          className="w-full py-2 bg-slate-400 hover:bg-slate-500 text-white text-[12px] transition-colors"
        >
          Select file
        </button>
        <input
          ref={imgRefs[field as keyof typeof imgRefs]}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={e => handleImageUpload(field, e)}
        />
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col gap-0 w-full bg-white font-sans">

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 px-6 py-3 border-b border-slate-200 text-[12px] text-slate-500">
        <button onClick={() => navigate('/vehicle-profiles')} className="hover:text-blue-600 transition-colors">Home</button>
        <span>›</span>
        <button onClick={() => navigate('/vehicle-profiles')} className="hover:text-blue-600 transition-colors">Vehicle Profile</button>
        <span>›</span>
        <button onClick={() => navigate(-1)} className="hover:text-blue-600 transition-colors">Details</button>
        <span>›</span>
        <span className="text-slate-800 font-medium">Edit</span>
      </div>

      {/* Two-column layout */}
      <div className="flex gap-0 flex-1 overflow-hidden">

        {/* ── LEFT: Form ── */}
        <div className="flex-1 overflow-y-auto px-6 py-4 border-r border-slate-200">
          <h2 className="text-[16px] font-normal text-blue-800 mb-1">{isAddMode ? 'Add Vehicle Profile' : 'Edit Vehicle Profile'}</h2>
          <hr className="border-blue-200 mb-4" />

          {/* Profile Identity */}
          <FR label="Profile status" required>
            <div className="flex items-center gap-1">
              <div className="relative flex-1 flex items-stretch">
              <select value={form.profileStatus || ''} onChange={e => set('profileStatus', e.target.value)} className={sel}>
                {dynamicOptions.status.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
              <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
                <ChevronDown size={14} strokeWidth={2} />
              </div>
            </div>
              
            </div>
          </FR>
          <FR label="Type" required>
            <input value={form.type || ''} onChange={e => set('type', e.target.value)} className={inp} />
          </FR>
          <FR label="Category" required>
            <div className="flex items-center gap-1">
              <input value={form.category || ''} onChange={e => set('category', e.target.value)} className={inp} />
              
            </div>
          </FR>
          <FR label="Sub category" required>
            <div className="relative flex-1 flex items-stretch">
              <select value={form.subCategory || ''} onChange={e => set('subCategory', e.target.value)} className={sel}>
              <option value="">Select</option>
              {dynamicOptions.subCategory.map(o => <option key={o} value={o}>{o || 'Select'}</option>)}
            </select>
              <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
                <ChevronDown size={14} strokeWidth={2} />
              </div>
            </div>
          </FR>
          <FR label="Odometer setting" required>
            <div className="flex items-center gap-1">
              <div className="relative flex-1 flex items-stretch">
              <select value={form.odometerSetting || ''} onChange={e => set('odometerSetting', e.target.value)} className={sel}>
                {dynamicOptions.odometer.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
              <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
                <ChevronDown size={14} strokeWidth={2} />
              </div>
            </div>
              
            </div>
          </FR>
          <FR label="Usage" required>
            <div className="flex items-center gap-1">
              <div className="relative flex-1 flex items-stretch">
              <select value={form.usage || ''} onChange={e => set('usage', e.target.value)} className={sel}>
                {dynamicOptions.usage.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
              <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
                <ChevronDown size={14} strokeWidth={2} />
              </div>
            </div>
              
            </div>
          </FR>
          <FR label="Manufacturer" required>
            <input value={form.manufacturer || ''} onChange={e => set('manufacturer', e.target.value)} className={inp} />
          </FR>
          <FR label="Model" required>
            <input value={form.model || ''} onChange={e => set('model', e.target.value)} className={inp} />
          </FR>
          <FR label="Description">
            <input value={form.description || ''} onChange={e => set('description', e.target.value)} className={inp} />
          </FR>
          <FR label="Notes">
            <input value={form.notes || ''} onChange={e => set('notes', e.target.value)} className={inp} />
          </FR>
          <FR label="Bodybuilder">
            <input value={form.bodybuilder || ''} onChange={e => set('bodybuilder', e.target.value)} className={inp} />
          </FR>
          <FR label="Gross vehicle weight (kg)">
            <input type="number" value={form.grossVehicleWeight || ''} onChange={e => set('grossVehicleWeight', e.target.value)} className={inp} />
          </FR>
          <FR label="Kerb weight (kg)">
            <input type="number" value={form.kerbWeight || ''} onChange={e => set('kerbWeight', e.target.value)} className={inp} />
          </FR>
          <FR label="Payload (kg)">
            <input type="number" value={form.payload || ''} onChange={e => set('payload', e.target.value)} className={inp} />
          </FR>
          <FR label="Tyre size drive">
            <input value={form.tyreSizeDrive || ''} onChange={e => set('tyreSizeDrive', e.target.value)} className={inp} />
          </FR>
          <FR label="Tyre size steer">
            <input value={form.tyreSizeSteer || ''} onChange={e => set('tyreSizeSteer', e.target.value)} className={inp} />
          </FR>
          <FR label="Tyre pressure drive">
            <input value={form.tyrePressureDrive || ''} onChange={e => set('tyrePressureDrive', e.target.value)} className={inp} />
          </FR>
          <FR label="Tyre pressure steer">
            <input value={form.tyrePressureSteer || ''} onChange={e => set('tyrePressureSteer', e.target.value)} className={inp} />
          </FR>
          <FR label="Nut size">
            <input value={form.nutSize || ''} onChange={e => set('nutSize', e.target.value)} className={inp} />
          </FR>
          <FR label="Re-torque">
            <input value={form.retorque || ''} onChange={e => set('retorque', e.target.value)} className={inp} />
          </FR>
          <FR label="Length (mm)">
            <input type="number" value={form.lengthMm || ''} onChange={e => set('lengthMm', e.target.value)} className={inp} />
          </FR>
          <FR label="Width (mm)">
            <input type="number" value={form.widthMm || ''} onChange={e => set('widthMm', e.target.value)} className={inp} />
          </FR>
          <FR label="Height (mm)">
            <input type="number" value={form.heightMm || ''} onChange={e => set('heightMm', e.target.value)} className={inp} />
          </FR>
          <FR label="Fuel type" required>
            <div className="flex items-center gap-1">
              <div className="relative flex-1 flex items-stretch">
              <select value={form.fuelType || ''} onChange={e => set('fuelType', e.target.value)} className={sel}>
                <option value="">Select</option>
                {dynamicOptions.fuel.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
              <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
                <ChevronDown size={14} strokeWidth={2} />
              </div>
            </div>
              
            </div>
          </FR>
          <FR label="Engine type" required>
            <div className="flex items-center gap-1">
              <input value={form.engineType || ''} onChange={e => set('engineType', e.target.value)} className={inp} />
              
            </div>
          </FR>
          <FR label="Engine size (cc)">
            <input value={form.engineSize || ''} onChange={e => set('engineSize', e.target.value)} className={inp} />
          </FR>
          <FR label="Oil grade">
            <div className="relative flex-1 flex items-stretch">
              <select value={form.oilGrade || ''} onChange={e => set('oilGrade', e.target.value)} className={sel}>
              {dynamicOptions.oil.map(o => <option key={o} value={o}>{o || 'Select'}</option>)}
            </select>
              <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
                <ChevronDown size={14} strokeWidth={2} />
              </div>
            </div>
          </FR>
          <FR label="MPG">
            <input type="number" value={form.mpg || ''} onChange={e => set('mpg', e.target.value)} className={inp} />
          </FR>
          <FR label="Tank capacity">
            <input type="number" value={form.tankCapacity || ''} onChange={e => set('tankCapacity', e.target.value)} className={inp} />
          </FR>
          <FR label="CO2 (g/km)">
            <input type="number" value={form.co2 || ''} onChange={e => set('co2', e.target.value)} className={inp} />
          </FR>
          <FR label="Monthly insurance cost per vehicle">
            <div className="flex items-center gap-1">
              <span className="px-2 py-2 bg-slate-100 border border-slate-200 rounded-l text-[13px] text-slate-600">£</span>
              <input type="number" value={latestInsuranceCost} readOnly className={inp + " rounded-l-none bg-slate-50"} />
              <button type="button" onClick={() => openCostModal('History', 'insuranceCostsHistory', 'Vehicle Insurance Cost History')} className="p-1.5 ml-2 text-slate-500 hover:text-blue-600"><FileSearch size={18} strokeWidth={1.5} /></button>
              <button type="button" onClick={() => openCostModal('Edit', 'insuranceCostsHistory', 'Insurance Costs')} className="p-1.5 text-slate-500 hover:text-blue-600"><FileEdit size={18} strokeWidth={1.5} /></button>
            </div>
          </FR>
          <FR label="Monthly vehicle tax">
            <div className="flex items-center gap-1">
              <span className="px-2 py-2 bg-slate-100 border border-slate-200 rounded-l text-[13px] text-slate-600">£</span>
              <input type="number" value={latestTaxCost} readOnly className={inp + " rounded-l-none bg-slate-50"} />
              <button type="button" onClick={() => openCostModal('History', 'taxCostsHistory', 'Vehicle Tax Cost History')} className="p-1.5 ml-2 text-slate-500 hover:text-blue-600"><FileSearch size={18} strokeWidth={1.5} /></button>
              <button type="button" onClick={() => openCostModal('Edit', 'taxCostsHistory', 'Tax Costs')} className="p-1.5 text-slate-500 hover:text-blue-600"><FileEdit size={18} strokeWidth={1.5} /></button>
            </div>
          </FR>
          <FR label="Total maintenance budget">
            <div className="flex items-center gap-1">
              <span className="px-2 py-2 bg-slate-100 border border-slate-200 rounded-l text-[13px] text-slate-600">£</span>
              <input type="number" value={form.totalMaintenanceBudget || ''} onChange={e => set('totalMaintenanceBudget', e.target.value)} className={inp + " rounded-l-none"} />
            </div>
          </FR>
          <FR label="ADR test interval">
            <div className="flex items-center gap-1">
              <div className="relative flex-1 flex items-stretch">
              <select value={form.adrTestInterval || ''} onChange={e => set('adrTestInterval', e.target.value)} className={sel}>
                {dynamicOptions.interval.map(o => <option key={o} value={o}>{o || 'Select'}</option>)}
              </select>
              <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
                <ChevronDown size={14} strokeWidth={2} />
              </div>
            </div>
              
            </div>
          </FR>
          <FR label="Cambelt change interval">
            <div className="relative flex-1 flex items-stretch">
              <select value={form.cambeltChangeInterval || ''} onChange={e => set('cambeltChangeInterval', e.target.value)} className={sel}>
              {dynamicOptions.interval.map(o => <option key={o} value={o}>{o || 'Select'}</option>)}
            </select>
              <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
                <ChevronDown size={14} strokeWidth={2} />
              </div>
            </div>
          </FR>
          <FR label="Compressor service interval">
            <div className="flex items-center gap-1">
              <div className="relative flex-1 flex items-stretch">
              <select value={form.compressorServiceInterval || ''} onChange={e => set('compressorServiceInterval', e.target.value)} className={sel}>
                {dynamicOptions.interval.map(o => <option key={o} value={o}>{o || 'Select'}</option>)}
              </select>
              <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
                <ChevronDown size={14} strokeWidth={2} />
              </div>
            </div>
              
            </div>
          </FR>
          <FR label="Invertor service interval">
            <div className="relative flex-1 flex items-stretch">
              <select value={form.invertorServiceInterval || ''} onChange={e => set('invertorServiceInterval', e.target.value)} className={sel}>
              {dynamicOptions.interval.map(o => <option key={o} value={o}>{o || 'Select'}</option>)}
            </select>
              <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
                <ChevronDown size={14} strokeWidth={2} />
              </div>
            </div>
          </FR>
          <FR label="Laden brake test interval">
            <div className="flex items-center gap-1">
              <div className="relative flex-1 flex items-stretch">
              <select value={form.ladenBrakeTestInterval || ''} onChange={e => set('ladenBrakeTestInterval', e.target.value)} className={sel}>
                {dynamicOptions.interval.map(o => <option key={o} value={o}>{o || 'Select'}</option>)}
              </select>
              <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
                <ChevronDown size={14} strokeWidth={2} />
              </div>
            </div>
              
            </div>
          </FR>
          <FR label="LOLER test interval">
            <div className="flex items-center gap-1">
              <div className="relative flex-1 flex items-stretch">
              <select value={form.lolerTestInterval || ''} onChange={e => set('lolerTestInterval', e.target.value)} className={sel}>
                {dynamicOptions.interval.map(o => <option key={o} value={o}>{o || 'Select'}</option>)}
              </select>
              <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
                <ChevronDown size={14} strokeWidth={2} />
              </div>
            </div>
              
            </div>
          </FR>
          <FR label="PMI interval">
            <div className="flex items-center gap-1">
              <div className="relative flex-1 flex items-stretch">
              <select value={form.pmiInterval || ''} onChange={e => set('pmiInterval', e.target.value)} className={sel}>
                {dynamicOptions.interval.map(o => <option key={o} value={o}>{o || 'Select'}</option>)}
              </select>
              <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
                <ChevronDown size={14} strokeWidth={2} />
              </div>
            </div>
              
            </div>
          </FR>
          <FR label="PTO service interval">
            <div className="flex items-center gap-1">
              <div className="relative flex-1 flex items-stretch">
              <select value={form.ptoServiceInterval || ''} onChange={e => set('ptoServiceInterval', e.target.value)} className={sel}>
                {dynamicOptions.interval.map(o => <option key={o} value={o}>{o || 'Select'}</option>)}
              </select>
              <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
                <ChevronDown size={14} strokeWidth={2} />
              </div>
            </div>
              
            </div>
          </FR>
          <FR label="Service interval type">
            <div className="relative flex-1 flex items-stretch">
              <select value={form.serviceIntervalType || ''} onChange={e => set('serviceIntervalType', e.target.value)} className={sel}>
              {dynamicOptions.serviceType.map(o => <option key={o} value={o}>{o || 'Select'}</option>)}
            </select>
              <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
                <ChevronDown size={14} strokeWidth={2} />
              </div>
            </div>
          </FR>
          <FR label="Service interval (time)" required>
            <div className="flex items-center gap-1">
              <div className="relative flex-1 flex items-stretch">
              <select value={form.serviceInterval || ''} onChange={e => set('serviceInterval', e.target.value)} className={sel}>
                {dynamicOptions.interval.map(o => <option key={o} value={o}>{o || 'Select'}</option>)}
              </select>
              <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
                <ChevronDown size={14} strokeWidth={2} />
              </div>
            </div>
              
            </div>
          </FR>

          {/* Cancel / Update */}
          <div className="flex items-center gap-4 mt-6 pt-4 border-t border-slate-200">
            <button onClick={() => navigate(-1)}
              className="px-8 py-2.5 border border-slate-300 text-slate-700 text-[13px] rounded hover:bg-slate-50 transition-colors">
              Cancel
            </button>
            <button onClick={handleUpdate} disabled={isSaving}
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-[13px] rounded transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
              {isSaving ? <Loader2 size={14} className="animate-spin" /> : null}
              {isSaving ? 'Saving...' : 'Save'}
            </button>
          </div>
          {saveMsg && (
            <p className={`mt-2 text-[12px] text-center ${saveMsg.includes('failed') ? 'text-rose-600' : 'text-emerald-600'}`}>
              {saveMsg}
            </p>
          )}
        </div>

        {/* ── RIGHT: Images + Take Out/Return + Checklist + Ad-hoc Defects ── */}
        <div className="w-[340px] shrink-0 overflow-y-auto px-5 py-4">

          {/* Edit Vehicle Profile Images */}
          <div className="bg-blue-50 rounded-lg border border-blue-100 px-4 py-3 mb-4">
            <h2 className="text-[15px] font-normal text-blue-800 mb-1">Edit Vehicle Profile Images</h2>
            <hr className="border-blue-200 mb-4" />
            <ImageBox field="backViewImage"  label="Back view" />
            <ImageBox field="frontViewImage" label="Front view" />
            <ImageBox field="leftViewImage"  label="Left view" />
            <ImageBox field="rightViewImage" label="Right view" />
          </div>

          {/* Take Out / Return */}
          <div className="bg-blue-50 rounded-lg border border-blue-100 px-4 py-3 mb-4">
            <h2 className="text-[15px] font-normal text-blue-800 mt-0 mb-1">Take Out / Return</h2>
            <hr className="border-blue-200 mb-3" />
            <FR label="Mandatory return">
              <div className="flex items-center gap-1">
                <div className="relative flex-1 flex items-stretch">
              <select value={form.mandatoryReturn || ''} onChange={e => set('mandatoryReturn', e.target.value)} className={sel}>
                  <option value="">Select</option>
                  <option value="On">On</option>
                  <option value="Off">Off</option>
                </select>
              <div className="absolute right-0 top-0 bottom-0 w-10 bg-blue-500 text-white flex items-center justify-center rounded-r pointer-events-none z-20">
                <ChevronDown size={14} strokeWidth={2} />
              </div>
            </div>
                
              </div>
            </FR>
          </div>

          {/* Checklist */}
          <div className="bg-blue-50 rounded-lg border border-blue-100 px-4 py-3 mb-4">
            <h2 className="text-[15px] font-normal text-blue-800 mb-1">Checklist</h2>
            <hr className="border-blue-200 mb-3" />
            <div className="flex flex-col gap-1.5">
              {(form.checklist || []).map((item: string, i: number) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-blue-500 text-[14px]">☑</span>
                  <input
                    value={item}
                    onChange={e => updateListItem('checklist', i, e.target.value)}
                    className="flex-1 px-2 py-1 border border-slate-200 rounded text-[12px] text-slate-800 outline-none focus:border-blue-400 bg-white"
                  />
                  <button onClick={() => removeListItem('checklist', i)} className="p-1 text-slate-300 hover:text-rose-500 transition-colors">
                    <X size={11} />
                  </button>
                </div>
              ))}
              <button
                onClick={() => addListItem('checklist')}
                className="flex items-center gap-1.5 text-[11px] text-blue-600 hover:text-blue-800 mt-1 transition-colors"
              >
                <Plus size={12} /> Add checklist item
              </button>
            </div>
          </div>

          {/* Ad-hoc Defects */}
          <div className="bg-blue-50 rounded-lg border border-blue-100 px-4 py-3 mb-4">
            <h2 className="text-[15px] font-normal text-blue-800 mb-1">Ad-hoc Defects</h2>
            <hr className="border-blue-200 mb-3" />
            <div className="flex flex-col gap-1.5">
              {(form.adHocDefects || []).map((item: string, i: number) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-blue-500 text-[14px]">☑</span>
                  <input
                    value={item}
                    onChange={e => updateListItem('adHocDefects', i, e.target.value)}
                    className="flex-1 px-2 py-1 border border-slate-200 rounded text-[12px] text-slate-800 outline-none focus:border-blue-400 bg-white"
                  />
                  <button onClick={() => removeListItem('adHocDefects', i)} className="p-1 text-slate-300 hover:text-rose-500 transition-colors">
                    <X size={11} />
                  </button>
                </div>
              ))}
              <button
                onClick={() => addListItem('adHocDefects')}
                className="flex items-center gap-1.5 text-[11px] text-blue-600 hover:text-blue-800 mt-1 transition-colors"
              >
                <Plus size={12} /> Add ad-hoc defect
              </button>
            </div>
          </div>
        </div>
      </div>

      {activeModal && (
        <div className="fixed inset-0 z-[1000] bg-black/35 flex items-center justify-center p-4">
          <div className="w-full max-w-[980px] bg-white border border-slate-200 shadow-2xl rounded-xl">
            <div className="flex items-center justify-between px-6 py-3 border-b border-slate-200 bg-slate-50">
              <h3 className="text-[16px] font-semibold text-slate-700">{activeModal.title}</h3>
              <button type="button" onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>

            {activeModal.type === 'History' ? (
              <div className="p-6">
                <div className="grid grid-cols-3 gap-4 text-[13px] font-semibold text-slate-700 mb-3">
                  <p>Monthly Cost £</p>
                  <p>From</p>
                  <p>To</p>
                </div>
                <div className="min-h-[160px] border border-slate-200 bg-slate-50/40 overflow-auto rounded">
                  {modalData.length ? modalData.map((row, idx) => (
                    <div key={idx} className="grid grid-cols-3 gap-4 px-4 py-3 border-b last:border-b-0 border-slate-200 text-[13px] text-slate-700">
                      <p>{row.monthlyCost ? `£${row.monthlyCost}` : '-'}</p>
                      <p>{row.fromDate || '-'}</p>
                      <p>{row.isContinuous ? 'Continuous' : (row.toDate || '-')}</p>
                    </div>
                  )) : (
                    <p className="px-4 py-6 text-[13px] text-slate-500">No history found.</p>
                  )}
                </div>
                <div className="pt-4 flex justify-center">
                  <button type="button" onClick={() => setActiveModal(null)} className="w-[180px] py-2 border border-slate-300 text-[13px] text-slate-700 hover:bg-slate-50 rounded">
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-6">
                <div className="space-y-4 max-h-[58vh] overflow-auto pr-1">
                  {modalData.map((row, idx) => (
                    <div key={idx} className="grid grid-cols-[1fr_1fr_1fr_auto_auto] gap-4 items-end">
                      <div>
                        <label className="block text-[12px] text-slate-700 mb-1">Monthly cost*:</label>
                        <div className="flex items-stretch">
                          <span className="w-12 bg-indigo-500 text-white flex items-center justify-center border border-slate-200 border-r-0">£</span>
                          <input type="number" value={row.monthlyCost} onChange={(e) => updateModalRow(idx, 'monthlyCost', e.target.value)} className={inp + " rounded-none"} />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[12px] text-slate-700 mb-1">From*:</label>
                        <DateField value={row.fromDate} onChange={(v) => updateModalRow(idx, 'fromDate', v)} />
                      </div>
                      <div>
                        <label className="block text-[12px] text-slate-700 mb-1">To*:</label>
                        <DateField value={row.toDate} onChange={(v) => updateModalRow(idx, 'toDate', v)} />
                      </div>
                      <label className="inline-flex items-center gap-2 text-[12px] text-slate-700 mb-2">
                        <input
                          type="checkbox"
                          checked={row.isContinuous}
                          onChange={(e) => updateModalRow(idx, 'isContinuous', e.target.checked)}
                          className="w-4 h-4 accent-indigo-600"
                        />
                        Cost is continuous
                      </label>
                      <button
                        type="button"
                        onClick={() => deleteModalRow(idx)}
                        className="mb-2 p-2 text-slate-300 hover:text-slate-600 disabled:opacity-40"
                        disabled={modalData.length <= 1}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="pt-4 flex justify-end">
                  <button type="button" onClick={addModalRow} className="bg-indigo-600 text-white px-5 py-2 text-[13px] hover:bg-indigo-700 rounded-lg">
                    + Add
                  </button>
                </div>
                <div className="pt-5 grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setActiveModal(null)} className="py-2 border border-slate-300 text-[13px] text-slate-700 hover:bg-slate-50 rounded-lg">
                    Cancel
                  </button>
                  <button type="button" onClick={saveModalData} className="py-2 bg-indigo-600 text-[13px] text-white hover:bg-indigo-700 rounded-lg">
                    Save
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default VehicleProfileEdit;
