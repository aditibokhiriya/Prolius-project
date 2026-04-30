import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Plus, Trash2, FileText, FileImage, Search, X, ChevronDown, ExternalLink } from 'lucide-react';
import ReactDOM from 'react-dom';
import { VehicleImagePanel } from './VehicleImagePanel';

/* Only 3 options as required */
const SECTIONS = ['All', 'Documents', 'Maintenance'];

const getFileIcon = (name: string) => {
  const ext = (name || '').split('.').pop()?.toLowerCase();
  if (['jpg','jpeg','png','gif','webp'].includes(ext || '')) return <FileImage size={18} className="text-blue-400" />;
  return <FileText size={18} className="text-slate-400" />;
};

const isImage = (name: string) => {
  const ext = (name || '').split('.').pop()?.toLowerCase();
  return ['jpg','jpeg','png','gif','webp'].includes(ext || '');
};

const formatDate = (v: any) => {
  if (!v) return '';
  try {
    const d = new Date(v);
    if (isNaN(d.getTime())) return '';
    const hh = String(d.getHours()).padStart(2,'0');
    const mm = String(d.getMinutes()).padStart(2,'0');
    const ss = String(d.getSeconds()).padStart(2,'0');
    const day = String(d.getDate()).padStart(2,'0');
    const mon = d.toLocaleString('en-GB', { month: 'short' });
    const yr = d.getFullYear();
    return `${hh}:${mm}:${ss} ${day} ${mon} ${yr}`;
  } catch { return ''; }
};

/* ── Inline document viewer modal ─────────────────────────────────────── */
const DocViewer = ({ url, name, onClose }: { url: string; name: string; onClose: () => void }) => {
  const img = isImage(name);

  return ReactDOM.createPortal(
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      style={{ zIndex: 99999 }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col"
        style={{ width: '90vw', maxWidth: 960, height: '90vh' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-slate-50 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <FileText size={16} className="text-slate-500 shrink-0" />
            <span className="text-[13px] font-semibold text-slate-700 truncate">{name}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-100 transition-all"
            >
              <ExternalLink size={12} /> Open in new tab
            </a>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500 transition-all"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden bg-slate-100">
          {img ? (
            <div className="w-full h-full flex items-center justify-center p-4">
              <img src={url} alt={name} className="max-w-full max-h-full object-contain rounded-lg shadow-md" />
            </div>
          ) : (
            <iframe
              src={url}
              title={name}
              className="w-full h-full border-0"
              style={{ display: 'block' }}
            />
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

/* ── Searchable section dropdown ──────────────────────────────────────── */
const SectionDropdown = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const filtered = SECTIONS.filter(s => s.toLowerCase().includes(q.toLowerCase()));

  return (
    <div ref={ref} className="relative" style={{ zIndex: 100 }}>
      <button
        type="button"
        onClick={() => { setOpen(o => !o); setQ(''); }}
        className="h-[38px] px-3 pr-10 border border-slate-200 rounded-lg text-[12px] text-slate-700 bg-white min-w-[140px] flex items-center justify-between outline-none hover:border-slate-300 transition-all"
      >
        <span>{value}</span>
        <ChevronDown size={13} className={`absolute right-2 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 bg-white border border-slate-200 rounded-lg shadow-2xl overflow-hidden"
          style={{ top: '100%', marginTop: 4, minWidth: '100%', zIndex: 9999 }}>
          <div className="flex items-center border-b border-slate-100 px-3">
            <input autoFocus value={q} onChange={e => setQ(e.target.value)}
              className="w-full py-2 text-[12px] outline-none bg-transparent" />
            <Search size={13} className="text-slate-400 shrink-0" />
          </div>
          {filtered.map(s => (
            <button key={s} type="button" onClick={() => { onChange(s); setOpen(false); setQ(''); }}
              className={`w-full text-left px-4 py-2.5 text-[13px] transition-colors ${value === s ? 'bg-slate-100 font-semibold text-slate-800' : 'text-slate-700 hover:bg-slate-50'}`}>
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/* ── Main component ───────────────────────────────────────────────────── */
export const DocumentsTab = ({ filteredDocs, setShowAddDoc, deleteDoc, vehicle }: {
  filteredDocs: any[];
  setShowAddDoc: (v: boolean) => void;
  deleteDoc: (i: number) => void;
  vehicle?: any;
}) => {
  const [search, setSearch] = useState('');
  const [sectionFilter, setSectionFilter] = useState('All');
  const [viewDoc, setViewDoc] = useState<{ url: string; name: string } | null>(null);

  const displayed = useMemo(() => {
    return filteredDocs.filter(d => {
      const matchSearch = !search || (d.name || '').toLowerCase().includes(search.toLowerCase());
      const matchSection = sectionFilter === 'All' || d.section === sectionFilter;
      return matchSearch && matchSection;
    });
  }, [filteredDocs, search, sectionFilter]);

  const handleOpen = (url: string, name: string) => {
    if (!url) return;
    // Show inline — no redirect
    setViewDoc({ url, name });
  };

  return (
    <div className="flex gap-5 animate-in fade-in duration-300" style={{ overflow: 'visible' }}>
      <div className="flex-1 min-w-0 flex flex-col gap-4" style={{ overflow: 'visible' }}>
      {/* Filter row */}
      <div className="flex items-center gap-3 flex-wrap mt-2" style={{ overflow: 'visible' }}>
        <input
          type="text"
          placeholder="Search document"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="h-[38px] px-3 border border-slate-200 rounded-lg text-[12px] outline-none w-[200px] focus:border-slate-300 transition-all"
        />
        <SectionDropdown value={sectionFilter} onChange={setSectionFilter} />
        <button className="h-[38px] w-[38px] bg-indigo-600 text-white rounded-lg flex items-center justify-center hover:bg-indigo-700 transition-all">
          <Search size={15} />
        </button>
        {(search || sectionFilter !== 'All') && (
          <button
            className="h-[38px] w-[38px] border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 transition-all"
            onClick={() => { setSearch(''); setSectionFilter('All'); }}
          >
            <X size={15} />
          </button>
        )}
        <div className="flex-1" />
        <button
          onClick={() => setShowAddDoc(true)}
          className="h-[38px] px-5 bg-indigo-600 text-white rounded-lg text-[13px] font-normal hover:bg-indigo-700 flex items-center gap-2 transition-all shadow-sm"
        >
          <Plus size={14} /> Add document
        </button>
      </div>

      <div className="border border-slate-200 rounded-xl overflow-x-auto shadow-sm">
        <table className="vd-table">
          <thead className="bg-white border-b border-slate-200">
            <tr>
              <th className="px-4 py-3.5 text-[13px] font-normal text-slate-600">Preview</th>
              <th className="px-4 py-3.5 text-[13px] font-normal text-slate-600">Document Name</th>
              <th className="px-4 py-3.5 text-[13px] font-normal text-slate-600">Section</th>
              <th className="px-4 py-3.5 text-[13px] font-normal text-slate-600">Size</th>
              <th className="px-4 py-3.5 text-[13px] font-normal text-slate-600">Uploaded By</th>
              <th className="px-4 py-3.5 text-[13px] font-normal text-slate-600">Date Uploaded</th>
              <th className="px-4 py-3.5 text-[13px] font-normal text-slate-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {displayed.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-[12px] text-slate-400">No documents found</td></tr>
            ) : displayed.map((d, i) => (
              <tr key={i} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 cursor-pointer" onClick={() => handleOpen(d.url, d.name)}>
                  {getFileIcon(d.name)}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleOpen(d.url, d.name)}
                    className="text-[12px] text-indigo-600 hover:text-indigo-800 hover:underline text-left font-medium transition-colors"
                  >
                    {d.name || 'Unnamed document'}
                  </button>
                </td>
                <td className="px-4 py-3 text-[13px] text-slate-600">{d.section || 'General'}</td>
                <td className="px-4 py-3 text-[13px] text-slate-500">{d.size || ''}</td>
                <td className="px-4 py-3 text-[13px] text-slate-600">{d.uploadedBy || 'System User'}</td>
                <td className="px-4 py-3 text-[13px] text-slate-500 whitespace-nowrap">{formatDate(d.createdAt)}</td>
                <td className="px-4 py-3">
                  <Trash2
                    size={16}
                    className="text-slate-300 hover:text-rose-600 cursor-pointer transition-colors"
                    onClick={() => deleteDoc(i)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Inline PDF/image viewer — no page redirect */}
      {viewDoc && (
        <DocViewer url={viewDoc.url} name={viewDoc.name} onClose={() => setViewDoc(null)} />
      )}
      </div>
      {vehicle && <VehicleImagePanel vehicle={vehicle} />}
    </div>
  );
};
