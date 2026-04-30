import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Edit, CheckSquare, Image as ImageIcon, Save, X, Plus, Trash2, ClipboardCheck, AlertCircle } from 'lucide-react';
import { api } from '../utils/api';

type Mode = 'view' | 'edit' | 'add';

/* ─── constants ─────────────────────────────────────────── */
const INTERVAL_OPTIONS = [
  '', 'None', '1 week', '2 weeks', '4 weeks', '6 weeks',
  '8 weeks', '3 months', '6 months', '12 months', '18 months', '24 months', '36 months',
];
const STATUSES    = ['Active', 'Inactive'];
const FUEL_TYPES  = ['NA', 'Diesel', 'Petrol', 'Electric', 'Hybrid', 'LPG', 'CNG', 'Hydrogen'];
const ENGINE_TYPES = ['NA', 'Euro V diesel', 'Euro VI diesel (Adblue)', 'Euro VI diesel', 'Euro IV diesel', 'Electric Motor', 'Petrol', 'Hybrid'];
const CATEGORIES  = ['Trailers', 'Plant', 'Equipment', 'Other'];
const SUB_CATS    = ['Large trailer', 'Small trailer', 'Semi-trailer', 'None', 'Other'];

const EMPTY_FORM = {
  profileStatus: 'Active',
  type: '', category: '', subCategory: '',
  manufacturer: '', model: '',
  fuelType: 'NA', engineType: 'NA',
  description: '', notes: '',
  checklist: [] as string[],
  adHocDefects: [] as string[],
  adrTestInterval: '', annualServiceInterval: '',
  corrosionInspectionInterval: '', electricalInspectionInterval: '',
  ladenBrakeTestInterval: '', loiInterval: '',
  majorWheelServiceInterval: '', motInterval: '',
  pmiInterval: '', rubberIntegrityTestInterval: '',
  tankTestInterval: '', taxInterval: '',
  frontViewImage: '', backViewImage: '', leftViewImage: '', rightViewImage: '',
  documents: [] as { name: string; data: string }[],
};

/* ─── helpers ────────────────────────────────────────────── */

// Only renders if value is non-empty
const InfoRow = ({ label, value }: { label: string; value: any }) => {
  const display = (value !== null && value !== undefined && value !== '') ? String(value) : null;
  if (!display) return null;
  return (
    <div className="flex items-start border-b border-zinc-100 last:border-0 hover:bg-slate-50/60 transition-all">
      <span className="w-[210px] shrink-0 px-4 py-2.5 text-[12px] font-medium text-slate-600 uppercase tracking-widest">
        {label}
      </span>
      <span className="flex-1 px-4 py-2.5 text-[11px] font-normal text-slate-600">
        {display}
      </span>
    </div>
  );
};

// Section with light blue header — consistent across all detail pages
const SectionCard = ({ title, gradient, lightHeader, children }: {
  title: string;
  gradient?: string;
  lightHeader?: boolean;
  children: React.ReactNode;
}) => (
  <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
    <div className="px-5 py-3 border-b border-blue-100 bg-blue-50">
      <h2 className="text-[11px] font-semibold uppercase tracking-widest text-blue-700">{title}</h2>
    </div>
    {children}
  </div>
);

const inputCls = 'w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-[12px] text-slate-800 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-100 transition-all';
const selectCls = `${inputCls} appearance-none cursor-pointer`;

const Field = ({ label, name, form, set, required = false }: any) => (
  <div className="space-y-1">
    <label className="text-[10px] text-zinc-500 uppercase tracking-widest">
      {label}{required && <span className="text-rose-400 ml-0.5">*</span>}
    </label>
    <input value={form[name] ?? ''} onChange={e => set(name, e.target.value)} className={inputCls} />
  </div>
);

const Sel = ({ label, name, options, form, set, required = false }: any) => (
  <div className="space-y-1">
    <label className="text-[10px] text-zinc-500 uppercase tracking-widest">
      {label}{required && <span className="text-rose-400 ml-0.5">*</span>}
    </label>
    <select value={form[name] ?? ''} onChange={e => set(name, e.target.value)} className={selectCls}>
      <option value="">Select</option>
      {options.map((o: string) => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

const TextArea = ({ label, name, form, set }: any) => (
  <div className="space-y-1">
    <label className="text-[10px] text-zinc-500 uppercase tracking-widest">{label}</label>
    <textarea value={form[name] ?? ''} rows={3} onChange={e => set(name, e.target.value)} className={inputCls + ' resize-none'} />
  </div>
);

/* ─── page ───────────────────────────────────────────────── */
const AssetProfile: React.FC<{ mode: Mode }> = ({ mode }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<any>({ ...EMPTY_FORM });
  const [isLoading, setIsLoading] = useState(mode !== 'add');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (mode === 'add') { 
      setForm({ 
        ...EMPTY_FORM,
        checklist: [
          'Trailer Coupling and Security - Safety Clip',
          'Trailer Coupling and Security - 5th Wheel',
          'Trailer Coupling and Security - Landing Legs',
          'Trailer Electrical Coupling',
          'Trailer Air Coupling',
          'Trailer Brakes',
          'Trailer Leaks',
          'Trailer Rear Lights',
          'Trailer Brake Lights',
          'Trailer Ladders',
          'Trailer Handrails',
          'Tanker/Body Shell',
          'Trailer Valves, Gauges and Man Lids - Leakages',
          'Trailer Valves - Pressure Release Valve',
          'Trailer Valves - Pressure Gauge',
          'Trailer Manlids',
          'Trailer Hoses',
          'Trailer Fire Extinguisher',
          'Trailer ADR Certificate',
          'Trailer Kemler Boards',
          'Additional Trailer Defects'
        ],
        adHocDefects: [
          'Body damage', 'Corrosion', 'Paintwork condition'
        ]
      }); 
      setIsLoading(false); 
      return; 
    }
    if (!id) return;
    setIsLoading(true);
    api.get(`/asset-profiles/${id}`)
      .then(data => {
        const withDefaults = { ...EMPTY_FORM, ...data };
        if (!withDefaults.checklist || withDefaults.checklist.length === 0) {
          withDefaults.checklist = [
            'Trailer Coupling and Security - Safety Clip',
            'Trailer Coupling and Security - 5th Wheel',
            'Trailer Coupling and Security - Landing Legs',
            'Trailer Electrical Coupling',
            'Trailer Air Coupling',
            'Trailer Brakes',
            'Trailer Leaks',
            'Trailer Rear Lights',
            'Trailer Brake Lights',
            'Trailer Ladders',
            'Trailer Handrails',
            'Tanker/Body Shell',
            'Trailer Valves, Gauges and Man Lids - Leakages',
            'Trailer Valves - Pressure Release Valve',
            'Trailer Valves - Pressure Gauge',
            'Trailer Manlids',
            'Trailer Hoses',
            'Trailer Fire Extinguisher',
            'Trailer ADR Certificate',
            'Trailer Kemler Boards',
            'Additional Trailer Defects'
          ];
        }
        if (!withDefaults.adHocDefects || withDefaults.adHocDefects.length === 0) {
          withDefaults.adHocDefects = [
            'Body damage', 'Corrosion', 'Paintwork condition'
          ];
        }
        setForm(withDefaults);
      })
      .catch(() => setError('Failed to load profile.'))
      .finally(() => setIsLoading(false));
  }, [id, mode]);

  const set = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.type || !form.category) {
      setError('Type and Category are required.');
      return;
    }
    setIsSaving(true); setError('');
    try {
      const { _id, __v, createdAt, updatedAt, assetCount, ...clean } = form;
      if (mode === 'add') {
        const res = await api.post('/asset-profiles', clean);
        navigate(`/asset-profiles/${res._id}`);
      } else {
        await api.put(`/asset-profiles/${id}`, clean);
        navigate(`/asset-profiles/${id}`);
      }
    } catch (e: any) {
      setError(e.message || 'Save failed.');
    } finally {
      setIsSaving(false);
    }
  };

  const addListItem = (field: string) =>
    setForm((p: any) => ({ ...p, [field]: [...(p[field] || []), ''] }));
  const updateListItem = (field: string, idx: number, val: string) =>
    setForm((p: any) => { const arr = [...(p[field] || [])]; arr[idx] = val; return { ...p, [field]: arr }; });
  const removeListItem = (field: string, idx: number) =>
    setForm((p: any) => ({ ...p, [field]: (p[field] || []).filter((_: any, i: number) => i !== idx) }));

  const handleImageUpload = async (field: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post('/upload', fd);
      if (res.url) set(field, res.url);
    } catch (err) { console.error(err); }
  };

  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      try {
        const fd = new FormData();
        fd.append('file', file);
        const res = await api.post('/upload/file', fd);
        if (res.url) {
          setForm((p: any) => ({
            ...p, documents: [...(p.documents || []), { name: file.name, data: res.url }],
          }));
        }
      } catch(err) { console.error(err); }
    }
  };

  if (isLoading) return (
    <div className="flex-1 flex items-center justify-center min-h-[400px]">
      <Loader2 size={28} className="animate-spin text-indigo-400" />
    </div>
  );

  // Returns value string or null — InfoRow skips null (no dash shown)
  const f = (v: any) => (v !== null && v !== undefined && v !== '') ? String(v) : null;
  const isReadOnly = mode === 'view';

  return (
    <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">

      {/* Toolbar */}
      <div className="flex items-center justify-between bg-white px-5 py-3 rounded-xl border border-zinc-200 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-500 transition-all">
            <ArrowLeft size={16} />
          </button>
          <p className="text-[10px] font-normal text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
            <span onClick={() => navigate('/')} className="cursor-pointer hover:text-indigo-500 transition-colors">Home</span>
            <span className="text-zinc-300">›</span>
            <span onClick={() => navigate('/asset-profiles')} className="cursor-pointer hover:text-indigo-500 transition-colors">Asset Profiles</span>
            <span className="text-zinc-300">›</span>
            <span className="text-zinc-600">{mode === 'add' ? 'Add' : mode === 'edit' ? 'Edit' : 'Details'}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isReadOnly && (
            <button onClick={() => navigate(`/asset-profiles/${id}/edit`)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-[11px] uppercase tracking-widest rounded-lg hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200">
              <Edit size={13} /> Edit Asset Profile
            </button>
          )}
        </div>
      </div>

      {/* Stat cards (view/edit only) */}
      {mode !== 'add' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Type',           value: form.type,          color: 'from-indigo-500 to-indigo-600' },
            { label: 'Profile Status', value: form.profileStatus, color: 'from-emerald-500 to-emerald-600' },
            { label: 'Manufacturer',   value: form.manufacturer,  color: 'from-amber-500 to-orange-500' },
            { label: 'Model',          value: form.model,         color: 'from-violet-500 to-purple-600' },
          ].map((card, i) => (
            <div key={i} className={`bg-gradient-to-br ${card.color} rounded-xl px-4 py-3 text-white shadow-md`}>
              <p className="text-[10px] font-normal uppercase tracking-widest text-white/70 mb-1">{card.label}</p>
              <p className="text-[15px] font-normal text-white leading-tight">{card.value || '—'}</p>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-[11px]">{error}</div>
      )}

      {/* ── VIEW MODE ─────────────────────────────────────────── */}
      {isReadOnly && (
        <>
          {/* Profile Details + Images */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <SectionCard title="Asset Profile Details" gradient="from-indigo-600 to-violet-600">
              <InfoRow label="Profile Status"  value={f(form.profileStatus)} />
              <InfoRow label="Type"            value={f(form.type)} />
              <InfoRow label="Category"        value={f(form.category)} />
              <InfoRow label="Sub Category"    value={f(form.subCategory)} />
              <InfoRow label="Manufacturer"    value={f(form.manufacturer)} />
              <InfoRow label="Model"           value={f(form.model)} />
              <InfoRow label="Fuel Type"       value={f(form.fuelType)} />
              <InfoRow label="Engine Type"     value={f(form.engineType)} />
              <InfoRow label="Description"     value={f(form.description)} />
              <InfoRow label="Notes"           value={f(form.notes)} />
            </SectionCard>

            <SectionCard title="Asset Profile Images" gradient="from-amber-500 to-orange-500">
              {(['frontViewImage', 'backViewImage', 'leftViewImage', 'rightViewImage'] as const).map(key => {
                const labels: Record<string, string> = {
                  frontViewImage: 'Front view', backViewImage: 'Back view',
                  leftViewImage: 'Left view',   rightViewImage: 'Right view',
                };
                return (
                  <div key={key} className="border-b border-zinc-100 last:border-0">
                    <p className="px-4 py-2 text-[11px] font-normal text-zinc-500 uppercase tracking-widest">{labels[key]}</p>
                    {form[key] ? (
                      <img src={form[key]} alt={labels[key]} className="w-full max-h-48 object-cover" />
                    ) : (
                      <div className="mx-4 mb-3 flex items-center gap-2 px-3 py-2.5 bg-zinc-50 rounded-lg border border-zinc-100">
                        <ImageIcon size={13} className="text-zinc-300" />
                        <span className="text-[11px] text-zinc-400">No image uploaded</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </SectionCard>
          </div>

          {/* Intervals — light teal header like image */}
          {[
            { label: 'ADR Test',               key: 'adrTestInterval' },
            { label: 'Annual Service',          key: 'annualServiceInterval' },
            { label: 'Corrosion Inspection',    key: 'corrosionInspectionInterval' },
            { label: 'Electrical Inspection',   key: 'electricalInspectionInterval' },
            { label: 'Laden Brake Test',        key: 'ladenBrakeTestInterval' },
            { label: 'LOI',                     key: 'loiInterval' },
            { label: 'Major Wheel Service',     key: 'majorWheelServiceInterval' },
            { label: 'MOT',                     key: 'motInterval' },
            { label: 'PMI',                     key: 'pmiInterval' },
            { label: 'Rubber Integrity Test',   key: 'rubberIntegrityTestInterval' },
            { label: 'Tank Test',               key: 'tankTestInterval' },
            { label: 'Tax',                     key: 'taxInterval' },
          ].some(({ key }) => form[key]) && (
            <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-blue-100 bg-blue-50">
                <h2 className="text-[11px] font-semibold uppercase tracking-widest text-blue-700">Planning Intervals</h2>
              </div>
              <div className="divide-y divide-zinc-100">
                {[
                  { label: 'ADR Test',               key: 'adrTestInterval' },
                  { label: 'Annual Service',          key: 'annualServiceInterval' },
                  { label: 'Corrosion Inspection',    key: 'corrosionInspectionInterval' },
                  { label: 'Electrical Inspection',   key: 'electricalInspectionInterval' },
                  { label: 'Laden Brake Test',        key: 'ladenBrakeTestInterval' },
                  { label: 'LOI',                     key: 'loiInterval' },
                  { label: 'Major Wheel Service',     key: 'majorWheelServiceInterval' },
                  { label: 'MOT',                     key: 'motInterval' },
                  { label: 'PMI',                     key: 'pmiInterval' },
                  { label: 'Rubber Integrity Test',   key: 'rubberIntegrityTestInterval' },
                  { label: 'Tank Test',               key: 'tankTestInterval' },
                  { label: 'Tax',                     key: 'taxInterval' },
                ]
                  .filter(({ key }) => form[key])
                  .map(({ label, key }) => (
                    <div key={key} className="flex items-center hover:bg-slate-50/60 transition-all">
                      <span className="w-[210px] shrink-0 px-4 py-2.5 text-[12px] font-medium text-slate-600 uppercase tracking-widest whitespace-nowrap">
                        {label}
                      </span>
                      <span className="flex-1 px-4 py-2.5 text-[11px] font-normal text-slate-600 whitespace-nowrap">
                        {form[key]}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Take Out/Return Defects + Ad-hoc Defects — light header, at bottom */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-blue-100 bg-blue-50">
                <h2 className="text-[11px] font-semibold uppercase tracking-widest text-blue-700">Take Out / Return Defects</h2>
              </div>
              <div className="p-4 flex flex-col gap-0.5 max-h-[520px] overflow-y-auto">
                {(form.checklist || []).length > 0 ? (
                  (form.checklist as string[]).map((item, i) => (
                    <div key={i} className="flex items-start gap-2 px-2 py-1.5 hover:bg-slate-50/60 transition-all">
                      <ClipboardCheck size={13} className="text-indigo-500 mt-1 shrink-0" />
                      <span className="text-[12px] font-normal text-slate-700">{item}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-[12px] text-zinc-400 px-2 py-2">No checklist items.</p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-blue-100 bg-blue-50">
                <h2 className="text-[11px] font-semibold uppercase tracking-widest text-blue-700">Ad-hoc Defects</h2>
              </div>
              <div className="p-4 flex flex-col gap-0.5">
                {(form.adHocDefects || []).length > 0 ? (
                  (form.adHocDefects as string[]).map((item, i) => (
                    <div key={i} className="flex items-start gap-2 px-2 py-1.5 hover:bg-slate-50/60 transition-all">
                      <AlertCircle size={13} className="text-rose-500 mt-1 shrink-0" />
                      <span className="text-[12px] font-normal text-slate-700">{item}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-[12px] text-zinc-400 px-2 py-2">No ad-hoc defects.</p>
                )}
              </div>
            </div>
          </div>

          {/* Documents */}
          {(form.documents || []).length > 0 && (
            <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-blue-100 bg-blue-50">
                <h2 className="text-[11px] font-semibold uppercase tracking-widest text-blue-700">Documents</h2>
              </div>
              <div className="p-4 flex flex-col gap-2">
                {(form.documents as { name: string; data: string }[]).map((doc, i) => (
                  <a key={i} href={doc.data} target="_blank" rel="noopener noreferrer" 
                    className="flex items-center gap-2 px-4 py-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-all cursor-pointer">
                    <span className="text-[12px] text-blue-700 font-normal">{doc.name}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* ── EDIT / ADD MODE ───────────────────────────────────── */}
      {!isReadOnly && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">

          {/* LEFT — form fields */}
          <div className="space-y-3">
            <SectionCard title={mode === 'add' ? 'Asset Profile Details' : 'Edit Asset Profile Details'} gradient="from-indigo-600 to-violet-600">
              <div className="p-5 grid grid-cols-2 gap-4">
                <Sel   label="Profile Status" name="profileStatus" options={STATUSES}    form={form} set={set} required />
                <Field label="Type"           name="type"                                form={form} set={set} required />
                <Sel   label="Category"       name="category"      options={CATEGORIES}  form={form} set={set} required />
                <Sel   label="Sub Category"   name="subCategory"   options={SUB_CATS}    form={form} set={set} />
                <Field label="Manufacturer"   name="manufacturer"                        form={form} set={set} />
                <Field label="Model"          name="model"                               form={form} set={set} />
                <Sel   label="Fuel Type"      name="fuelType"      options={FUEL_TYPES}  form={form} set={set} />
                <Sel   label="Engine Type"    name="engineType"    options={ENGINE_TYPES} form={form} set={set} />
              </div>
              <div className="px-5 pb-5 space-y-4">
                <TextArea label="Description" name="description" form={form} set={set} />
                <TextArea label="Notes"       name="notes"       form={form} set={set} />
              </div>
            </SectionCard>

            <SectionCard title="Planning Intervals" gradient="from-sky-500 to-cyan-600">
              <div className="p-5 grid grid-cols-2 gap-4">
                {[
                  { label: 'ADR Test',               key: 'adrTestInterval' },
                  { label: 'Annual Service',          key: 'annualServiceInterval' },
                  { label: 'Corrosion Inspection',    key: 'corrosionInspectionInterval' },
                  { label: 'Electrical Inspection',   key: 'electricalInspectionInterval' },
                  { label: 'Laden Brake Test',        key: 'ladenBrakeTestInterval' },
                  { label: 'LOI',                     key: 'loiInterval' },
                  { label: 'Major Wheel Service',     key: 'majorWheelServiceInterval' },
                  { label: 'MOT',                     key: 'motInterval' },
                  { label: 'PMI',                     key: 'pmiInterval' },
                  { label: 'Rubber Integrity Test',   key: 'rubberIntegrityTestInterval' },
                  { label: 'Tank Test',               key: 'tankTestInterval' },
                  { label: 'Tax',                     key: 'taxInterval' },
                ].map(({ label, key }) => (
                  <div key={key} className="space-y-1">
                    <label className="text-[10px] text-zinc-500 uppercase tracking-widest">{label}</label>
                    <select value={form[key] ?? ''} onChange={e => set(key, e.target.value)} className={selectCls}>
                      <option value="">Select</option>
                      {INTERVAL_OPTIONS.filter(Boolean).map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>

          {/* RIGHT — images, checklist, defects, documents */}
          <div className="space-y-3">
            <SectionCard title={mode === 'add' ? 'Asset Profile Images' : 'Edit Asset Profile Images'} gradient="from-amber-500 to-orange-500">
              <div className="p-5 space-y-4">
                {(['frontViewImage', 'backViewImage', 'leftViewImage', 'rightViewImage'] as const).map(key => {
                  const labels: Record<string, string> = {
                    frontViewImage: 'Front view', backViewImage: 'Back view',
                    leftViewImage: 'Left view',   rightViewImage: 'Right view',
                  };
                  return (
                    <div key={key}>
                      <p className="text-[11px] text-zinc-500 mb-1">{labels[key]}</p>
                      {form[key] ? (
                        <div className="relative mb-1">
                          <img src={form[key]} alt={labels[key]} className="w-full max-h-32 object-cover rounded-lg border border-zinc-200" />
                          <button onClick={() => set(key, '')}
                            className="absolute top-2 right-2 p-1.5 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition-all">
                            <X size={12} />
                          </button>
                        </div>
                      ) : (
                        <p className="text-[11px] text-zinc-400 bg-zinc-50 rounded-lg px-3 py-2 mb-1">No image uploaded</p>
                      )}
                      <input type="file" accept="image/*" onChange={e => handleImageUpload(key, e)} className="text-[11px]" />
                    </div>
                  );
                })}
              </div>
            </SectionCard>

            <SectionCard title="Checklist" gradient="from-emerald-500 to-teal-600">
              <div className="p-5 flex flex-col gap-3">
                {(form.checklist || []).map((item: string, i: number) => (
                  <div key={i} className="flex items-center gap-2">
                    <input value={item} onChange={e => updateListItem('checklist', i, e.target.value)}
                      className={inputCls + ' flex-1'} placeholder={`Checklist item ${i + 1}`} />
                    <button onClick={() => removeListItem('checklist', i)}
                      className="p-2 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                <button onClick={() => addListItem('checklist')}
                  className="flex items-center gap-2 px-3 py-2 text-[11px] text-indigo-600 border border-dashed border-indigo-300 rounded-lg hover:bg-indigo-50 transition-all w-fit">
                  <Plus size={13} /> Add Checklist Item
                </button>
              </div>
            </SectionCard>

            <SectionCard title="Ad-hoc Defects" gradient="from-rose-500 to-pink-600">
              <div className="p-5 flex flex-col gap-3">
                {(form.adHocDefects || []).map((item: string, i: number) => (
                  <div key={i} className="flex items-center gap-2">
                    <input value={item} onChange={e => updateListItem('adHocDefects', i, e.target.value)}
                      className={inputCls + ' flex-1'} placeholder={`Ad-hoc defect ${i + 1}`} />
                    <button onClick={() => removeListItem('adHocDefects', i)}
                      className="p-2 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                <button onClick={() => addListItem('adHocDefects')}
                  className="flex items-center gap-2 px-3 py-2 text-[11px] text-indigo-600 border border-dashed border-indigo-300 rounded-lg hover:bg-indigo-50 transition-all w-fit">
                  <Plus size={13} /> Add Ad-hoc Defect
                </button>
              </div>
            </SectionCard>

            <SectionCard title="Documents" gradient="from-slate-500 to-slate-600">
              <div className="p-5 flex flex-col gap-4">
                <div className="border-2 border-dashed border-zinc-200 rounded-lg p-4 text-center hover:border-indigo-300 transition-all bg-zinc-50/50">
                  <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.csv" multiple onChange={handleDocUpload} className="text-[11px]" />
                </div>
                <div className="flex flex-col gap-2">
                  {(form.documents || []).map((doc: any, i: number) => (
                    <div key={i} className="flex items-center justify-between px-4 py-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <span className="text-[12px] text-blue-700 font-normal">{doc.name}</span>
                      <button onClick={() => setForm((p: any) => ({ ...p, documents: p.documents.filter((_: any, idx: number) => idx !== i) }))}
                        className="p-1.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </SectionCard>
          </div>
        </div>
      )}

      {/* Save / Cancel Buttons at bottom for Edit/Add modes */}
      {!isReadOnly && (
        <div className="flex items-center justify-center gap-3 py-6 mt-4">
          <button onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-6 py-2 bg-white border border-zinc-200 text-slate-600 text-[11px] uppercase tracking-widest rounded-xl hover:bg-zinc-50 transition-all shadow-sm">
            <X size={13} /> Cancel
          </button>
          <button onClick={handleSave} disabled={isSaving}
            className="flex items-center gap-2 px-8 py-2 bg-indigo-600 text-white text-[11px] uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-60 min-w-[140px] justify-center">
            {isSaving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
            {mode === 'add' ? 'Create Profile' : 'Save Changes'}
          </button>
        </div>
      )}

    </div>
  );
};

export default AssetProfile;
