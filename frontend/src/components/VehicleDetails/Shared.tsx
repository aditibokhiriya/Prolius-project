import React, { useRef } from 'react';
import { Calendar, Plus } from 'lucide-react';

export const dv = (v: any) => { if (v === null || v === undefined) return ''; const s = String(v).trim(); return (!s || s === 'undefined' || s === 'null' || s === '-' || s === 'N/A') ? '' : s; };
export const df = (v: any) => { if (!v) return ''; try { const x = new Date(v); return isNaN(x.getTime()) ? '' : x.toLocaleDateString('en-GB'); } catch { return ''; } };
export const dm = (v: any) => { const s = dv(v); return s ? `£${s}` : ''; };

export const Row = ({ label, value, color, idx }: { label: string; value: any; color?: string; idx?: number }) => {
  const val = dv(value);
  const isEven = idx !== undefined && idx % 2 === 0;
  return (
    <div className={`flex items-center border-b border-slate-100 last:border-0 transition-all ${isEven ? 'bg-slate-50/50' : 'bg-white'}`}>
      <span className="w-[260px] shrink-0 px-5 py-3 text-[13px] font-normal text-slate-500 border-r border-slate-100 whitespace-nowrap">{label}:</span>
      <span className={`flex-1 px-5 py-3 text-[13px] font-normal ${color || 'text-slate-800'}`}>{val || ''}</span>
    </div>
  );
};

export const Sec = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-4">
    {title && (
      <div className="px-5 py-3 border-b border-slate-200 bg-slate-50">
        <h2 className="text-[13px] font-normal text-slate-700">{title}</h2>
      </div>
    )}
    <div className="flex flex-col">
      {children}
    </div>
  </div>
);

export const SBadge = ({ value }: { value: string }) => {
  const v = (value || '').toLowerCase();
  if (v === 'vor') return <span className="text-rose-600 text-[13px] font-normal">VOR</span>;
  if (v === 'maintenance') return <span className="text-amber-600 text-[13px] font-normal">Maintenance</span>;
  if (v === 'roadworthy') return <span className="text-emerald-600 text-[13px] font-normal">Roadworthy</span>;
  if (v === 'active') return <span className="text-emerald-600 text-[13px] font-normal">Active</span>;
  if (!value) return null;
  return <span className="text-slate-600 text-[13px] font-normal">{value}</span>;
};

export const EF = ({ label, name, value, onChange, type = 'text', opts }: { label: string; name: string; value: any; onChange: (n: string, v: any) => void; type?: string; opts?: string[]; }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const isFile = type === 'file';

  return (
    <div className="flex flex-col gap-1">
      <label className="text-[13px] font-normal text-slate-700">{label}</label>
      <div className="relative flex items-center">
        {opts ? (
          <select value={value || ''} onChange={e => onChange(name, e.target.value)} className="w-full px-3 py-2.5 border border-blue-100 rounded-lg text-[13px] text-slate-700 outline-none focus:border-indigo-400 bg-white appearance-none transition-all shadow-sm">
            <option value="">Select {label}</option>
            {opts.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        ) : isFile ? (
          <div className="w-full relative group">
            <div className="w-full px-3 py-2.5 border border-dashed border-indigo-200 bg-indigo-50/30 rounded-lg text-[13px] text-slate-500 flex items-center justify-between cursor-pointer group-hover:bg-indigo-50 transition-all" onClick={() => inputRef.current?.click()}>
              <span className="truncate pr-4">{value ? (typeof value === 'string' ? value : value.name) : 'No file selected...'}</span>
              <Plus size={14} className="text-indigo-400 shrink-0" />
            </div>
            <input ref={inputRef} type="file" className="hidden" onChange={e => {
              const file = e.target.files?.[0];
              if (file) onChange(name, file);
            }} />
          </div>
        ) : (
          <input ref={inputRef} type={type} value={value || ''} onChange={e => onChange(name, e.target.value)} className="w-full px-4 py-2.5 border border-blue-100 rounded-lg text-[13px] text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 transition-all shadow-sm" />
        )}
        {type === 'date' && (
          <button onClick={() => inputRef.current?.showPicker()} className="absolute right-0 top-0 bottom-0 w-[42px] bg-indigo-50 border-l border-blue-100 flex items-center justify-center text-indigo-500 rounded-r-lg hover:bg-indigo-100 transition-all">
            <Calendar size={14} />
          </button>
        )}
      </div>
    </div>
  );
};
