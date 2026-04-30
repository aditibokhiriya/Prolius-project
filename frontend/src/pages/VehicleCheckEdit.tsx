import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, CheckCircle2, ChevronRight } from 'lucide-react';
import { api } from '../utils/api';

const inputCls = "w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-[12px] font-normal text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all";

const F = ({ label, children }: any) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">{label}</label>
    {children}
  </div>
);

const Sec = ({ title, color = 'indigo', children }: any) => (
  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-full">
    <div className={`px-5 py-2.5 border-b border-${color}-100 bg-${color}-50`}>
      <h3 className={`text-[11px] font-semibold text-${color}-700 uppercase tracking-widest`}>{title}</h3>
    </div>
    <div className="p-5 grid grid-cols-1 gap-4">
      {children}
    </div>
  </div>
);

const VehicleCheckEdit: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [form, setForm] = useState<any>({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const d = await api.get(`/checks/${id}`);
        setForm({
          registration: d.registration || '',
          checkType: d.checkType || '',
          type: d.type || '',
          category: d.category || '',
          manufacturer: d.manufacturer || '',
          model: d.model || '',
          odometer: d.odometer || '',
          registrationDate: d.registrationDate ? new Date(d.registrationDate).toISOString().split('T')[0] : '',
          vehicleStatus: d.vehicleStatus || '',
          result: d.result || '',
          createdBy: d.createdBy || '',
          checkDuration: d.checkDuration || '',
          trailerAttached: d.trailerAttached || 'No',
          trailerId: d.trailerId || ''
        });
      } catch (err) { }
      finally { setIsLoading(false); }
    };
    fetchData();
  }, [id]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await api.put(`/checks/${id}`, form);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) { 
      console.error('Save error', err);
      alert('Failed to save changes.');
    }
    finally { setIsSaving(false); }
  };

  const set = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }));

  if (isLoading) return <div className="flex-1 flex items-center justify-center min-h-[400px]"><Loader2 size={28} className="animate-spin text-indigo-500" /></div>;

  return (
    <div className="flex-1 flex flex-col gap-3 w-full font-sans animate-in fade-in duration-500">
      
      {/* Toolbar */}
      <div className="flex items-center justify-between bg-white px-5 py-3 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-all">
            <ArrowLeft size={16} />
          </button>
          <p className="text-[11px] font-normal text-slate-400 flex items-center gap-1.5 uppercase tracking-widest">
            <span onClick={() => navigate('/')} className="cursor-pointer hover:text-indigo-500 transition-colors">Home</span>
            <span className="text-zinc-300">›</span>
            <span onClick={() => navigate('/checks')} className="cursor-pointer hover:text-indigo-500 transition-colors">Vehicle Checks</span>
            <span className="text-zinc-300">›</span>
            <span className="text-zinc-600 font-semibold">Edit {form.registration}</span>
          </p>
        </div>
        {saveSuccess && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-600 text-[11px] font-semibold animate-in fade-in slide-in-from-right-4">
            <CheckCircle2 size={13} /> Vehicle check updated successfully
          </div>
        )}
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Sec title="Vehicle Summary" color="indigo">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <F label="Registration"><input disabled value={form.registration} className={`${inputCls} bg-slate-50 text-slate-500 cursor-not-allowed`} /></F>
            <F label="Type"><input value={form.type} onChange={e => set('type', e.target.value)} className={inputCls} /></F>
            <F label="Category"><input value={form.category} onChange={e => set('category', e.target.value)} className={inputCls} /></F>
            <F label="Manufacturer"><input value={form.manufacturer} onChange={e => set('manufacturer', e.target.value)} className={inputCls} /></F>
            <F label="Model"><input value={form.model} onChange={e => set('model', e.target.value)} className={inputCls} /></F>
            <F label="Registration Date"><input type="date" value={form.registrationDate} onChange={e => set('registrationDate', e.target.value)} className={inputCls} /></F>
            <F label="Odometer"><input value={form.odometer} onChange={e => set('odometer', e.target.value)} className={inputCls} /></F>
            <F label="Vehicle status"><input value={form.vehicleStatus} onChange={e => set('vehicleStatus', e.target.value)} className={inputCls} /></F>
          </div>
        </Sec>

        <Sec title="Vehicle Check Data" color="emerald">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <F label="Created by"><input value={form.createdBy} onChange={e => set('createdBy', e.target.value)} className={inputCls} /></F>
            <F label="Check type"><input value={form.checkType} onChange={e => set('checkType', e.target.value)} className={inputCls} /></F>
            <F label="Check duration"><input value={form.checkDuration} onChange={e => set('checkDuration', e.target.value)} className={inputCls} /></F>
            <F label="Check Result"><input value={form.result} onChange={e => set('result', e.target.value)} className={inputCls} /></F>
            <F label="Trailer attached"><input value={form.trailerAttached} onChange={e => set('trailerAttached', e.target.value)} className={inputCls} /></F>
            <F label="Trailer ID"><input value={form.trailerId} onChange={e => set('trailerId', e.target.value)} className={inputCls} /></F>
          </div>
        </Sec>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-center gap-3 py-6 mt-4">
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-6 py-2 bg-white border border-slate-200 text-slate-600 text-[11px] uppercase tracking-widest rounded-xl hover:bg-zinc-50 transition-all shadow-sm">
          Cancel
        </button>
        <button onClick={handleSave} disabled={isSaving}
          className="flex items-center gap-2 px-8 py-2 bg-indigo-600 text-white text-[11px] uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-60 min-w-[140px] justify-center text-center">
          {isSaving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    
    </div>
  );
};

export default VehicleCheckEdit;
