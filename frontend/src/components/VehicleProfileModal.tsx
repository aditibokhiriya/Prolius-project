import React, { useState, useEffect } from 'react';
import { Edit, Save, X, Loader2, CheckSquare, Plus } from 'lucide-react';
import { api } from '../utils/api';

/* ─── constants ─────────────────────────────────────────── */
export const INTERVAL_OPTIONS = [
  '', 'None', '1 week', '2 weeks', '4 weeks', '6 weeks',
  '8 weeks', '3 months', '6 months', '12 months', '18 months', '24 months', '36 months',
];
export const FUEL_TYPES   = ['Diesel', 'Petrol', 'Electric', 'Hybrid', 'LPG', 'CNG', 'Hydrogen'];
export const ENGINE_TYPES = [
  'Euro V diesel', 'Euro VI diesel (Adblue)', 'Euro VI diesel',
  'Euro IV diesel', 'Electric Motor', 'Petrol', 'Hybrid',
];
export const CATEGORIES    = ['HGV', 'Non-HGV', 'LCV', 'Car', 'Trailer', 'Plant', 'Other'];
export const SUB_CATS      = ['HGV', 'Van', 'Car', 'Trailer', 'None', 'Other'];
export const STATUSES      = ['Active', 'Inactive'];
export const USAGES        = ['Commercial', 'Private', 'Mixed'];
export const ODO_SETTINGS  = ['Km', 'Miles'];
export const MANDATORY_RET = ['On', 'Off'];
export const SVC_INT_TYPES = ['Time', 'Distance', 'Both'];
export const OIL_GRADES    = ['', '5W-30', '5W-40', '10W-40', '15W-40', '0W-20', '0W-30'];

const EMPTY_FORM = {
  profileStatus: 'Active',
  type: '', category: '', subCategory: '', odometerSetting: 'Km',
  usage: 'Commercial', manufacturer: '', model: '',
  description: '', notes: '', bodybuilder: '',
  grossVehicleWeight: '', kerbWeight: '', payload: '',
  tyreSizeDrive: '', tyreSizeSteer: '', tyrePressureDrive: '', tyrePressureSteer: '',
  nutSize: '', retorque: '',
  lengthMm: '', widthMm: '', heightMm: '',
  fuelType: '', engineType: '', engineSize: '', oilGrade: '',
  mpg: '', co2: '', tankCapacity: '',
  monthlyInsuranceCost: '', monthlyVehicleTax: '', totalMaintenanceBudget: '',
  adrTestInterval: '', cambeltChangeInterval: '', compressorServiceInterval: '',
  invertorServiceInterval: '', ladenBrakeTestInterval: '', lolerTestInterval: '',
  pmiInterval: '', ptoServiceInterval: '', serviceIntervalType: '',
  serviceInterval: '', mandatoryReturn: 'On',
  backViewImage: '', frontViewImage: '', leftViewImage: '', rightViewImage: '',
  checklist: [] as string[],
  adHocDefects: [] as string[],
};

interface VehicleProfileModalProps {
  /** null = Add mode, object = Edit mode */
  profileId?: string | null;
  onClose: () => void;
  onSuccess: () => void;
}

const VehicleProfileModal: React.FC<VehicleProfileModalProps> = ({ profileId, onClose, onSuccess }) => {
  const isEdit = !!profileId;
  const [form, setForm] = useState<any>({ ...EMPTY_FORM });
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  // Fetch existing data when editing
  useEffect(() => {
    if (!isEdit) { setForm({ ...EMPTY_FORM }); return; }
    setIsLoading(true);
    api.get(`/vehicle-profiles/${profileId}`)
      .then(data => {
        // Merge fetched data over empty form so all keys exist
        setForm({ ...EMPTY_FORM, ...data });
      })
      .catch(() => setError('Failed to load profile data.'))
      .finally(() => setIsLoading(false));
  }, [profileId]);

  const set = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.type || !form.category || !form.subCategory || !form.manufacturer || !form.model || !form.fuelType || !form.engineType) {
      setError('Please fill in all required fields (Type, Category, Sub Category, Manufacturer, Model, Fuel Type, Engine Type).');
      return;
    }
    setIsSaving(true); setError('');
    try {
      const { _id, __v, createdAt, updatedAt, vehicleCount, ...cleanForm } = form;

      const numericFields = [
        'grossVehicleWeight', 'kerbWeight', 'payload',
        'lengthMm', 'widthMm', 'heightMm',
        'mpg', 'co2', 'tankCapacity',
        'monthlyInsuranceCost', 'monthlyVehicleTax', 'totalMaintenanceBudget',
      ];
      numericFields.forEach(f => {
        if (cleanForm[f] === '' || cleanForm[f] === undefined) cleanForm[f] = null;
        else if (cleanForm[f] !== null) cleanForm[f] = Number(cleanForm[f]);
      });

      if (isEdit) {
        await api.put(`/vehicle-profiles/${profileId}`, cleanForm);
      } else {
        await api.post('/vehicle-profiles', cleanForm);
      }
      onSuccess();
      onClose();
    } catch (e: any) {
      setError(e.message || 'Save failed. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const inputCls = 'w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-[12px] text-slate-800 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-100 transition-all';
  const selectCls = `${inputCls} appearance-none cursor-pointer`;

  const Field = ({ label, name, required = false }: { label: string; name: string; required?: boolean }) => (
    <div className="space-y-1">
      <label className="text-[12px] text-slate-800 font-normal">
        {label}{required && <span className="text-rose-400 ml-0.5">*</span>}
      </label>
      <input value={form[name] ?? ''} onChange={e => set(name, e.target.value)} className={inputCls} />
    </div>
  );

  const Sel = ({ label, name, options, required = false }: { label: string; name: string; options: string[]; required?: boolean }) => (
    <div className="space-y-1">
      <label className="text-[12px] text-slate-800 font-normal">
        {label}{required && <span className="text-rose-400 ml-0.5">*</span>}
      </label>
      <select value={form[name] ?? ''} onChange={e => set(name, e.target.value)} className={selectCls}>
        <option value="">Select</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  const NumField = ({ label, name, prefix = '' }: { label: string; name: string; prefix?: string }) => (
    <div className="space-y-1">
      <label className="text-[12px] text-slate-800 font-normal">{label}</label>
      <div className="flex">
        {prefix && <span className="px-2.5 py-2 bg-zinc-50 border border-r-0 border-zinc-200 rounded-l-lg text-[12px] text-slate-600">{prefix}</span>}
        <input type="number" value={form[name] ?? ''} onChange={e => set(name, e.target.value)}
          className={`${inputCls} ${prefix ? 'rounded-l-none' : ''}`} />
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[300] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-5xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh] border border-zinc-200">

        {/* Header */}
        <div className="px-5 py-3 flex items-center justify-between border-b border-zinc-200 bg-gradient-to-r from-indigo-600 to-violet-600">
          <div className="flex items-center gap-2">
            {isEdit ? <Edit size={13} className="text-white/80" /> : <Plus size={13} className="text-white/80" />}
            <h3 className="text-[11px] font-normal text-white uppercase tracking-widest">
              {isEdit ? 'Edit Vehicle Profile' : 'Add Vehicle Profile'}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/20 text-white/80 transition-all">
            <X size={13} />
          </button>
        </div>

        {/* Body */}
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center py-20">
            <Loader2 size={28} className="animate-spin text-indigo-400" />
          </div>
        ) : (
          <div className="overflow-y-auto flex-1 p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

              {/* LEFT — all form fields */}
              <div className="space-y-4">
                <p className="text-[10px] text-zinc-400 uppercase tracking-widest border-b border-zinc-100 pb-2">
                  {isEdit ? 'Edit Vehicle Profile' : 'Vehicle Profile Details'}
                </p>

                <div className="grid grid-cols-2 gap-4">
                  <Sel label="Profile status"   name="profileStatus"  options={STATUSES}     required />
                  <Field label="Type"            name="type"                                  required />
                  <Sel label="Category"          name="category"       options={CATEGORIES}   required />
                  <Sel label="Sub category"      name="subCategory"    options={SUB_CATS}     required />
                  <Sel label="Odometer setting"  name="odometerSetting" options={ODO_SETTINGS} required />
                  <Sel label="Usage"             name="usage"          options={USAGES}       required />
                  <Field label="Manufacturer"    name="manufacturer"                          required />
                  <Field label="Model"           name="model"                                 required />
                </div>

                <Field label="Description" name="description" />
                <Field label="Notes"       name="notes" />
                <Field label="Bodybuilder" name="bodybuilder" />

                <div className="grid grid-cols-2 gap-4">
                  <NumField label="Gross vehicle weight (kg)" name="grossVehicleWeight" />
                  <NumField label="Kerb weight (kg)"          name="kerbWeight" />
                  <NumField label="Payload (kg)"              name="payload" />
                  <Field    label="Tyre size drive"           name="tyreSizeDrive" />
                  <Field    label="Tyre size steer"           name="tyreSizeSteer" />
                  <Field    label="Tyre pressure drive"       name="tyrePressureDrive" />
                  <Field    label="Tyre pressure steer"       name="tyrePressureSteer" />
                  <Field    label="Nut size"                  name="nutSize" />
                  <Field    label="Re-torque"                 name="retorque" />
                  <NumField label="Length (mm)"               name="lengthMm" />
                  <NumField label="Width (mm)"                name="widthMm" />
                  <NumField label="Height (mm)"               name="heightMm" />
                  <Sel      label="Fuel type"                 name="fuelType"    options={FUEL_TYPES}   required />
                  <Sel      label="Engine type"               name="engineType"  options={ENGINE_TYPES} required />
                  <Field    label="Engine size (cc)"          name="engineSize" />
                  <Sel      label="Oil grade"                 name="oilGrade"    options={OIL_GRADES} />
                  <NumField label="MPG"                       name="mpg" />
                  <NumField label="Tank capacity"             name="tankCapacity" />
                  <NumField label="CO2 (g/km)"                name="co2" />
                  <NumField label="Monthly insurance cost per vehicle" name="monthlyInsuranceCost" prefix="£" />
                  <NumField label="Monthly vehicle tax"       name="monthlyVehicleTax"      prefix="£" />
                  <NumField label="Total maintenance budget"  name="totalMaintenanceBudget" prefix="£" />
                  <Sel label="ADR test interval"              name="adrTestInterval"           options={INTERVAL_OPTIONS} />
                  <Sel label="Cambelt change interval"        name="cambeltChangeInterval"     options={INTERVAL_OPTIONS} />
                  <Sel label="Compressor service interval"    name="compressorServiceInterval" options={INTERVAL_OPTIONS} />
                  <Sel label="Invertor service interval"      name="invertorServiceInterval"   options={INTERVAL_OPTIONS} />
                  <Sel label="Laden brake test interval"      name="ladenBrakeTestInterval"    options={INTERVAL_OPTIONS} />
                  <Sel label="LOLER test interval"            name="lolerTestInterval"         options={['', 'None', ...INTERVAL_OPTIONS.filter(Boolean)]} />
                  <Sel label="PMI interval"                   name="pmiInterval"               options={INTERVAL_OPTIONS} />
                  <Sel label="PTO service interval"           name="ptoServiceInterval"        options={INTERVAL_OPTIONS} />
                  <Sel label="Service interval type"          name="serviceIntervalType"       options={SVC_INT_TYPES} />
                  <Sel label="Service interval (time)"        name="serviceInterval"           options={INTERVAL_OPTIONS} />
                  <Sel label="Mandatory return"               name="mandatoryReturn"           options={MANDATORY_RET} />
                </div>
              </div>

              {/* RIGHT — images + checklist + ad-hoc */}
              <div className="space-y-6">

                {/* Images */}
                <div>
                  <p className="text-[10px] text-zinc-400 uppercase tracking-widest border-b border-zinc-100 pb-2 mb-4">
                    {isEdit ? 'Edit Vehicle Profile Images' : 'Vehicle Profile Images'}
                  </p>
                  {(['backViewImage', 'frontViewImage', 'leftViewImage', 'rightViewImage'] as const).map(key => {
                    const labels: Record<string, string> = {
                      backViewImage: 'Back view', frontViewImage: 'Front view',
                      leftViewImage: 'Left view', rightViewImage: 'Right view',
                    };
                    return (
                      <div key={key} className="mb-4">
                        <p className="text-[11px] text-zinc-500 mb-1">{labels[key]}</p>
                        {form[key] ? (
                          <img src={form[key]} alt={labels[key]}
                            className="w-full max-h-32 object-cover rounded-lg mb-1 border border-zinc-200" />
                        ) : (
                          <p className="text-[11px] text-zinc-400 bg-zinc-50 rounded-lg px-3 py-2 mb-1">No image uploaded</p>
                        )}
                        <input type="text" placeholder="Paste image URL"
                          value={form[key] ?? ''} onChange={e => set(key, e.target.value)}
                          className={inputCls} />
                      </div>
                    );
                  })}
                </div>

                {/* Take Out / Return */}
                <div>
                  <p className="text-[10px] text-zinc-400 uppercase tracking-widest border-b border-zinc-100 pb-2 mb-3">Take Out / Return</p>
                  <Sel label="Mandatory return" name="mandatoryReturn" options={MANDATORY_RET} />
                </div>

                {/* Checklist */}
                <div>
                  <p className="text-[10px] text-zinc-400 uppercase tracking-widest border-b border-zinc-100 pb-2 mb-3">Checklist</p>
                  <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
                    {(form.checklist || []).length > 0 ? (
                      (form.checklist as string[]).map((item, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <CheckSquare size={13} className="text-emerald-500 shrink-0" />
                          <span className="text-[12px] text-slate-700">{item}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-[11px] text-zinc-400">No checklist items assigned to this profile.</p>
                    )}
                  </div>
                </div>

                {/* Ad-hoc Defects */}
                <div>
                  <p className="text-[10px] text-zinc-400 uppercase tracking-widest border-b border-zinc-100 pb-2 mb-3">Ad-hoc Defects</p>
                  <div className="space-y-1">
                    {(form.adHocDefects || []).length > 0 ? (
                      (form.adHocDefects as string[]).map((item, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <CheckSquare size={13} className="text-emerald-500 shrink-0" />
                          <span className="text-[12px] text-slate-700">{item}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-[11px] text-zinc-400">No ad-hoc defects assigned to this profile.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div className="mt-4 p-3 bg-rose-50 border border-rose-100 rounded-lg text-rose-600 text-[11px]">{error}</div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="px-5 py-3 border-t border-zinc-200 flex gap-2">
          <button onClick={onClose}
            className="flex-1 h-9 border border-zinc-200 rounded-lg text-[11px] text-slate-600 uppercase tracking-widest hover:bg-zinc-50 transition-all">
            Cancel
          </button>
          <button onClick={handleSave} disabled={isSaving || isLoading}
            className="flex-1 h-9 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-lg text-[11px] uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-60 shadow-sm shadow-indigo-200">
            {isSaving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
            {isSaving ? 'Saving...' : isEdit ? 'Update' : 'Save Profile'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VehicleProfileModal;
