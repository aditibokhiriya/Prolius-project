import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Save, Loader2, Edit } from "lucide-react";
import { api } from "../utils/api";

/* ── shared styles matching VehicleEdit ─────────────────────────────────── */
const inp = "w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-900 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all bg-white";

const F = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-[10px] font-semibold text-slate-800 uppercase tracking-widest">{label}</label>
    {children}
  </div>
);

const Sec = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
    <div className="px-5 py-2.5 border-b border-blue-100 bg-blue-50">
      <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">{title}</h3>
    </div>
    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
      {children}
    </div>
  </div>
);

/* ── DateField ───────────────────────────────────────────────────────────── */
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
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </button>
    </div>
  );
};

/* ── SelectField ─────────────────────────────────────────────────────────── */
const SelectField = ({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) => (
  <div className="relative">
    <select value={value} onChange={e => onChange(e.target.value)}
      className={inp + " appearance-none cursor-pointer pr-10"}>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
    <div className="absolute inset-y-0 right-0 w-9 bg-indigo-600 rounded-r-lg flex items-center justify-center pointer-events-none">
      <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
        <path d="M1 1L5 5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
  </div>
);

const VehicleDefectEdit: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [defect, setDefect] = useState<any>(null);
  const [form, setForm] = useState<any>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchDefect = async () => {
      setIsLoading(true);
      try {
        const data = await api.get(`/defects/${id}`);
        setDefect(data);
        setForm({
          status:             data.status || 'Reported',
          category:           data.category || data.defectCategory || data.vehicle?.category || data.vehicleData?.category || data.vehicle?.vehicleCategory || '',
          description:        data.description || '',
          roadsideAssistance: data.roadsideAssistance || 'No',
          allocatedTo:        data.allocatedTo || '',
          estCompletionDate:  data.estCompletionDate ? new Date(data.estCompletionDate).toISOString().split('T')[0] : '',
          estimatedCost:      data.estimatedCost ?? '',
          actualCost:         data.actualCost ?? '',
          invoiceDate:        data.invoiceDate ? new Date(data.invoiceDate).toISOString().split('T')[0] : '',
          invoiceNumber:      data.invoiceNumber || '',
          daysVOR:            data.daysVOR ?? '',
          vorCost:            data.vorCost ?? '',
        });
      } catch (err) {
        console.error("Failed to fetch defect:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDefect();
  }, [id]);

  const set = (key: string, value: string) => {
    setSaved(false);
    setForm((p: any) => ({ ...p, [key]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await api.put(`/defects/${id}`, {
        ...form,
        lastModifiedBy: defect?.createdBy || defect?.reportedBy?.username || 'System User',
      });
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        navigate(`/defects/${id}`);
      }, 1500);
    } catch (err: any) {
      console.error('Edit failed:', err);
      // Removed alert popup
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <Loader2 size={28} className="animate-spin text-indigo-400" />
      </div>
    );
  }

  const STATUSES = ['Reported','Acknowledged','Allocated','Under repair','Repair rejected','Discharged','Resolved','Duplicate'];

  return (
    <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">

      {/* Toolbar */}
      <div className="flex items-center bg-white px-5 py-3 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(`/defects/${id}`)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-all">
            <ArrowLeft size={16} />
          </button>
          <p className="text-[13px] font-normal text-slate-400 flex items-center gap-1.5">
            <span onClick={() => navigate('/')} className="cursor-pointer hover:text-indigo-500 transition-colors">Home</span>
            <span className="text-slate-300">›</span>
            <span onClick={() => navigate('/defects')} className="cursor-pointer hover:text-indigo-500 transition-colors">Vehicle Defects</span>
            <span className="text-slate-300">›</span>
            <span onClick={() => navigate(`/defects/${id}`)} className="cursor-pointer hover:text-indigo-500 transition-colors">{defect?.defectId || defect?.dfId || id}</span>
            <span className="text-slate-300">›</span>
            <span className="text-slate-600">Edit</span>
          </p>
        </div>
        {saved && <span className="ml-auto text-[11px] text-emerald-600 font-semibold">Saved successfully</span>}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Defect ID',    value: defect?.defectId || defect?.dfId || (id ? `#${id.slice(-5)}` : '—'), color: 'from-indigo-500 to-indigo-600' },
          { label: 'Status',       value: form.status || '—',                                color: 'from-rose-500 to-rose-600' },
          { label: 'Registration', value: defect?.registration || defect?.vehicle?.registrationNumber || '—', color: 'from-amber-500 to-orange-500' },
          { label: 'Category',     value: form.category || defect?.vehicle?.category || defect?.vehicleData?.category || defect?.vehicle?.vehicleCategory || '—', color: 'from-violet-500 to-purple-600' },
        ].map((c, i) => (
          <div key={i} className={`bg-gradient-to-br ${c.color} rounded-xl px-4 py-3 text-white shadow-md`}>
            <p className="text-[10px] font-normal uppercase tracking-widest text-white/70 mb-1">{c.label}</p>
            <p className="text-[15px] font-normal text-white leading-tight truncate">{c.value}</p>
          </div>
        ))}
      </div>

      {/* Form */}
      <Sec title="Defect Details">
        <F label="Defect Status">
          <SelectField value={form.status || 'Reported'} onChange={v => set('status', v)} options={STATUSES} />
        </F>
        <F label="Category">
          <input value={form.category} onChange={e => set('category', e.target.value)} className={inp} />
        </F>
        <F label="Defect Description">
          <input value={form.description} onChange={e => set('description', e.target.value)} className={inp} />
        </F>
        <F label="Roadside Assistance">
          <SelectField value={form.roadsideAssistance || 'No'} onChange={v => set('roadsideAssistance', v)} options={['No','Yes']} />
        </F>
        <F label="Allocated To">
          <input value={form.allocatedTo} onChange={e => set('allocatedTo', e.target.value)} className={inp} />
        </F>
        <F label="Est Completion Date">
          <DateField value={form.estCompletionDate} onChange={v => set('estCompletionDate', v)} />
        </F>
      </Sec>

      <Sec title="Cost Details">
        <F label="Estimated Cost (£)">
          <input type="number" value={form.estimatedCost} onChange={e => set('estimatedCost', e.target.value)} className={inp} />
        </F>
        <F label="Actual Cost (£)">
          <input type="number" value={form.actualCost} onChange={e => set('actualCost', e.target.value)} className={inp} />
        </F>
        <F label="Invoice Date">
          <DateField value={form.invoiceDate} onChange={v => set('invoiceDate', v)} />
        </F>
        <F label="Invoice Number">
          <input value={form.invoiceNumber} onChange={e => set('invoiceNumber', e.target.value)} className={inp} />
        </F>
        <F label="Days VOR">
          <input type="number" value={form.daysVOR} onChange={e => set('daysVOR', e.target.value)} className={inp} />
        </F>
        <F label="VOR Cost (£)">
          <input type="number" value={form.vorCost} onChange={e => set('vorCost', e.target.value)} className={inp} />
        </F>
      </Sec>

      {/* Action buttons */}
      <div className="flex items-center justify-center gap-3 pb-6">
        <button onClick={() => navigate(`/defects/${id}`)}
          className="px-6 py-2.5 border border-slate-200 bg-white rounded-lg text-[11px] font-semibold text-slate-600 uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm">
          Cancel
        </button>
        <button onClick={handleSave} disabled={isSaving}
          className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-[11px] font-semibold uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none shadow-sm min-w-[120px]">
          {isSaving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
};

export default VehicleDefectEdit;
