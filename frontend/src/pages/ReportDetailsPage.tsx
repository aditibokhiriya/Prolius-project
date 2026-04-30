import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, ChevronDown, Loader2 } from 'lucide-react';
import { api } from '../utils/api';

// ── Dataset field definitions ─────────────────────────────────────────────────
const DATASET_FIELDS: Record<string, { key: string; label: string; description: string }[]> = {
  Asset: [
    { key: 'assetNumber',      label: 'Asset Number',              description: 'Display the asset number' },
    { key: 'assetType',        label: 'Asset Type',                description: 'Display the asset type' },
    { key: 'assetCategory',    label: 'Asset Category',            description: 'Display the asset category' },
    { key: 'assetManufacturer',label: 'Asset Manufacturer',        description: 'Display the asset manufacturer' },
    { key: 'assetModel',       label: 'Asset Model',               description: 'Display the asset model' },
    { key: 'assetDivision',    label: 'Asset Division',            description: 'Display the asset division' },
    { key: 'assetRegion',      label: 'Asset Region',              description: 'Display the asset region' },
    { key: 'assetOdometer',    label: 'Asset Odometer',            description: 'Display the asset odometer' },
    { key: 'assetStatus',      label: 'Asset Status',              description: 'Display the asset status' },
    { key: 'assetDateAdded',   label: 'Asset Date Added',          description: 'Display the asset date added' },
    { key: 'assetCreatedBy',   label: 'Asset Created By',          description: 'Display the asset created by' },
    { key: 'assetAvailability',label: 'Asset Availability',        description: 'Display the asset availability' },
    { key: 'assetDefectId',    label: 'Asset Defect ID',           description: 'Display the asset defect id' },
    { key: 'assetDefectDate',  label: 'Asset Defect Created Date', description: 'Display the asset defect created date' },
    { key: 'assetDefectCat',   label: 'Asset Defect Category',     description: 'Display the asset defect category' },
    { key: 'assetDefectName',  label: 'Asset Defect Name',         description: 'Display the asset defect name' },
  ],
  Vehicle: [
    { key: 'registration',     label: 'Registration',              description: 'Display the vehicle registration' },
    { key: 'vehicleType',      label: 'Vehicle Type',              description: 'Display the vehicle type' },
    { key: 'vehicleCategory',  label: 'Vehicle Category',          description: 'Display the vehicle category' },
    { key: 'vehicleMake',      label: 'Vehicle Make',              description: 'Display the vehicle make' },
    { key: 'vehicleModel',     label: 'Vehicle Model',             description: 'Display the vehicle model' },
    { key: 'vehicleDivision',  label: 'Vehicle Division',          description: 'Display the vehicle division' },
    { key: 'vehicleRegion',    label: 'Vehicle Region',            description: 'Display the vehicle region' },
    { key: 'vehicleStatus',    label: 'Vehicle Status',            description: 'Display the vehicle status' },
    { key: 'vehicleDefectId',  label: 'Vehicle Defect ID',         description: 'Display the vehicle defect id' },
    { key: 'vehicleDefectDate',label: 'Vehicle Defect Created Date',description: 'Display the vehicle defect created date' },
    { key: 'vehicleDefectCat', label: 'Vehicle Defect Category',   description: 'Display the vehicle defect category' },
    { key: 'vehicleDefectName',label: 'Vehicle Defect Name',       description: 'Display the vehicle defect name' },
  ],
  User: [
    { key: 'email',            label: 'Email',                     description: "Display the user's email address" },
    { key: 'firstName',        label: 'First Name',                description: "Display the user's first name" },
    { key: 'lastName',         label: 'Last Name',                 description: "Display the user's last name" },
    { key: 'engineerId',       label: 'Engineer ID',               description: "Display the user's engineer ID" },
    { key: 'mobile',           label: 'Mobile',                    description: "Display the user's mobile number" },
    { key: 'company',          label: 'Company',                   description: 'Display company associated with the user' },
    { key: 'userDivision',     label: 'User Division',             description: "Display the user's division" },
  ],
};

const ALL_SOURCES = ['Asset', 'Vehicle', 'User'] as const;
const REGIONS = ['Hebburn', 'Newport', 'Selby', 'West Thurrock', 'Widnes'];

// ── Date picker ───────────────────────────────────────────────────────────────
const DatePickerField: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  return (
    <div ref={ref} className="relative flex-1">
      <button onClick={() => setOpen(p => !p)}
        className="w-full flex items-center gap-2 px-3 py-2 border border-slate-200 rounded text-[12px] text-slate-600 bg-white hover:bg-slate-50 transition-all">
        <Calendar size={13} className="text-slate-400 shrink-0" />
        <span className="flex-1 text-left">{value || 'Report date'}</span>
        <ChevronDown size={12} className="text-slate-400" />
      </button>
      {open && (
        <div className="absolute top-full left-0 bg-white border border-slate-200 rounded shadow-xl z-50 p-3 w-48 mt-1">
          {['Today', 'Yesterday', 'Last 7 days', 'Last 30 days'].map(p => (
            <button key={p} onClick={() => {
              const now = new Date();
              if (p === 'Today') onChange(now.toISOString().split('T')[0]);
              else if (p === 'Yesterday') { const y = new Date(now); y.setDate(y.getDate()-1); onChange(y.toISOString().split('T')[0]); }
              else if (p === 'Last 7 days') { const w = new Date(now); w.setDate(w.getDate()-7); onChange(w.toISOString().split('T')[0]); }
              else if (p === 'Last 30 days') { const m = new Date(now); m.setDate(m.getDate()-30); onChange(m.toISOString().split('T')[0]); }
              setOpen(false);
            }} className="w-full text-left px-2 py-1.5 text-[12px] text-slate-700 hover:bg-slate-50 rounded transition-all">
              {p}
            </button>
          ))}
          <div className="mt-2 pt-2 border-t border-slate-100">
            <input type="date" value={value} onChange={e => onChange(e.target.value)}
              className="w-full px-2 py-1 text-[11px] border border-slate-200 rounded outline-none" />
          </div>
        </div>
      )}
    </div>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────────────
const ReportDetailsPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [dateRange, setDateRange] = useState('');
  const [allRegions, setAllRegions] = useState(true);
  const [selectedRegions, setSelectedRegions] = useState<string[]>(REGIONS);
  const [showRegionPicker, setShowRegionPicker] = useState(false);
  const [expandedSources, setExpandedSources] = useState<Record<string, boolean>>({ Asset: false, Vehicle: false, User: false });
  const [checkedFields, setCheckedFields] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.get(`/reports/${id}/details`)
      .then((d: any) => {
        setName(d.name || '');
        setDescription(d.description || '');
        setDateRange(d.dataSet?.dateRange || '');
        setAllRegions(d.dataSet?.allRegions ?? true);
        setSelectedRegions(d.dataSet?.regions?.length ? d.dataSet.regions : REGIONS);
        const savedFields = d.dataSet?.fields || {};
        const init: Record<string, boolean> = {};
        ALL_SOURCES.forEach(src => {
          DATASET_FIELDS[src].forEach(f => {
            const k = `${src}.${f.key}`;
            init[k] = Object.keys(savedFields).length > 0 ? (savedFields[k] ?? true) : true;
          });
        });
        setCheckedFields(init);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const toggleSource = (src: string) => setExpandedSources(p => ({ ...p, [src]: !p[src] }));
  const toggleField = (src: string, key: string) => setCheckedFields(p => ({ ...p, [`${src}.${key}`]: !p[`${src}.${key}`] }));
  const toggleRegion = (r: string) => setSelectedRegions(p => p.includes(r) ? p.filter(x => x !== r) : [...p, r]);

  const summaryFields = ALL_SOURCES.flatMap(src =>
    DATASET_FIELDS[src].filter(f => checkedFields[`${src}.${f.key}`]).map(f => ({ label: f.label, source: src }))
  );

  const handleSave = async () => {
    setSaving(true);
    const fields: Record<string, boolean> = {};
    Object.entries(checkedFields).forEach(([k, v]) => { fields[k] = v; });
    try {
      await api.put(`/reports/${id}`, {
        name, description,
        dataSet: { dateRange, allRegions, regions: allRegions ? REGIONS : selectedRegions, fields },
      });
      setSaved(true);
      setTimeout(() => { setSaved(false); navigate('/reports'); }, 1200);
    } catch (e) { console.error(e); } finally { setSaving(false); }
  };

  if (loading) return (
    <div className="flex-1 flex items-center justify-center min-h-[400px]">
      <Loader2 size={24} className="animate-spin text-blue-600" />
    </div>
  );

  return (
    <div className="flex-1 flex flex-col gap-0 w-full bg-white min-h-screen">
      {/* Breadcrumb */}
      <div className="px-6 py-3 border-b border-slate-200">
        <p className="text-[12px] text-slate-500">
          <span className="cursor-pointer hover:underline" onClick={() => navigate('/dashboard')}>🏠 Home</span>
          {' › '}
          <span className="cursor-pointer hover:underline" onClick={() => navigate('/reports')}>Reports</span>
          {' › '}
          <span className="text-slate-700">Create</span>
        </p>
      </div>

      {/* Main 2-column layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* LEFT */}
        <div className="flex-1 overflow-y-auto px-8 py-6 border-r border-slate-200">

          {/* Report Details */}
          <div className="mb-6">
            <h2 className="text-[15px] font-semibold text-slate-800 mb-1">Report Details</h2>
            <hr className="border-slate-300 mb-4" />
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <label className="w-40 shrink-0 text-right text-[12px] text-slate-600">Name of report*:</label>
                <input value={name} onChange={e => setName(e.target.value)}
                  className="flex-1 px-3 py-2 border border-slate-300 rounded text-[12px] text-slate-800 outline-none focus:border-blue-500" />
              </div>
              <div className="flex items-start gap-4">
                <label className="w-40 shrink-0 text-right text-[12px] text-slate-600 pt-2">Report description*:</label>
                <div className="flex-1">
                  <textarea value={description} onChange={e => setDescription(e.target.value.slice(0, 200))}
                    rows={5} className="w-full px-3 py-2 border border-slate-300 rounded text-[12px] text-slate-800 outline-none focus:border-blue-500 resize-none" />
                  <p className="text-[11px] text-slate-400 text-right">{200 - description.length}/200 remaining characters</p>
                </div>
              </div>
            </div>
          </div>

          {/* Data Set */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-[15px] font-semibold text-slate-800">Data Set</h2>
              <button onClick={() => {
                const reset: Record<string, boolean> = {};
                ALL_SOURCES.forEach(src => DATASET_FIELDS[src].forEach(f => { reset[`${src}.${f.key}`] = false; }));
                setCheckedFields(reset);
                setExpandedSources({ Asset: false, Vehicle: false, User: false });
              }} className="px-4 py-1.5 text-[12px] text-white bg-blue-700 rounded hover:bg-blue-800 transition-all">
                Reset dataset
              </button>
            </div>
            <hr className="border-slate-300 mb-4" />

            <div className="flex items-start gap-4">
              <label className="w-40 shrink-0 text-right text-[12px] text-slate-600 pt-2">Add data:</label>
              <div className="flex-1 space-y-1">
                {ALL_SOURCES.map(src => (
                  <div key={src} className="border border-slate-200 rounded overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-2.5 cursor-pointer select-none bg-white hover:bg-slate-50 transition-all"
                      onClick={() => toggleSource(src)}>
                      <span className="text-[12px] text-slate-700" style={{ textDecoration: expandedSources[src] ? 'underline' : 'none' }}>{src}</span>
                      <span className="text-[16px] text-slate-600 font-light">{expandedSources[src] ? '−' : '+'}</span>
                    </div>
                    {expandedSources[src] && (
                      <div className="border-t border-slate-200">
                        {DATASET_FIELDS[src].map((f, i) => (
                          <div key={f.key} className="flex items-center gap-3 px-5 py-2"
                            style={{ background: i % 2 === 0 ? '#fff' : '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                            <input type="checkbox" checked={!!checkedFields[`${src}.${f.key}`]}
                              onChange={() => toggleField(src, f.key)}
                              className="w-3.5 h-3.5 accent-emerald-600 cursor-pointer" />
                            <span className="w-44 text-[12px] text-slate-700">{f.label}</span>
                            <span className="text-[12px] text-slate-500">{f.description}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Date range */}
            <div className="flex items-center gap-4 mt-4">
              <label className="w-40 shrink-0 text-right text-[12px] text-slate-600">Date range*:</label>
              <DatePickerField value={dateRange} onChange={setDateRange} />
            </div>

            {/* Select division/region */}
            <div className="flex items-start gap-4 mt-4">
              <label className="w-40 shrink-0 text-right text-[12px] text-slate-600 pt-2">Select division/region:</label>
              <div className="flex-1">
                <div className="flex items-center justify-between px-4 py-2.5 border border-slate-200 rounded cursor-pointer hover:bg-slate-50 transition-all"
                  onClick={() => setShowRegionPicker(p => !p)}>
                  <span className="text-[12px] text-slate-700">Regions</span>
                  <ChevronDown size={14} className="text-slate-400" />
                </div>
                {showRegionPicker && (
                  <div className="border border-slate-200 rounded mt-1 overflow-hidden">
                    <div className="flex items-center gap-2 px-4 py-2.5 border-b border-slate-100">
                      <input type="checkbox" checked={allRegions}
                        onChange={e => { setAllRegions(e.target.checked); if (e.target.checked) setSelectedRegions(REGIONS); }}
                        className="w-3.5 h-3.5 accent-emerald-600 cursor-pointer" />
                      <span className="text-[12px] text-slate-700">All regions</span>
                    </div>
                    <div className="border border-slate-200 rounded m-2 overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-2 bg-slate-50">
                        <span className="text-[12px] text-slate-700">Select regions</span>
                        <span className="text-[16px] text-slate-500 cursor-pointer" onClick={() => setShowRegionPicker(false)}>−</span>
                      </div>
                      {REGIONS.map((r, i) => (
                        <div key={r} className="flex items-center gap-2 px-5 py-2"
                          style={{ background: i % 2 === 0 ? '#fff' : '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                          <input type="checkbox" checked={selectedRegions.includes(r) || allRegions}
                            onChange={() => { setAllRegions(false); toggleRegion(r); }}
                            className="w-3.5 h-3.5 accent-emerald-600 cursor-pointer" />
                          <span className="text-[12px] text-slate-700">{r}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Cancel / Next */}
          <div className="flex gap-4 mt-6">
            <button onClick={() => navigate('/reports')}
              className="flex-1 py-3 border border-slate-300 rounded text-[13px] text-slate-700 hover:bg-slate-50 transition-all">
              Cancel
            </button>
            <button onClick={handleSave} disabled={saving}
              className="flex-1 py-3 bg-blue-700 text-white rounded text-[13px] hover:bg-blue-800 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
              {saving && <Loader2 size={14} className="animate-spin" />}
              {saved ? 'Saved!' : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* RIGHT — Report Summary */}
        <div className="w-[320px] shrink-0 overflow-y-auto px-6 py-6 bg-white">
          <h2 className="text-[15px] font-semibold text-slate-800 mb-1">Report Summary</h2>
          <hr className="border-slate-300 mb-4" />
          <p className="text-[12px] text-slate-600 mb-3">This report includes the following data:</p>

          {summaryFields.length === 0 ? (
            <p className="text-[12px] text-slate-400 italic">No fields selected</p>
          ) : (
            <div>
              {summaryFields.map((f, i) => (
                <div key={i} className="flex items-center py-2 px-2"
                  style={{ background: i % 2 === 0 ? '#fff' : '#f1f3f9', borderBottom: '1px solid #e2e8f0' }}>
                  <span className="flex-1 text-[12px] text-slate-700">{f.label}</span>
                  <span className="text-[12px] text-slate-600 ml-4">{f.source}</span>
                  {i === 0 && <span className="ml-3 text-[11px] text-blue-600 cursor-pointer hover:underline">(primary index)</span>}
                </div>
              ))}
            </div>
          )}

          {dateRange && (
            <div className="mt-4">
              <p className="text-[12px] font-semibold text-slate-700 mb-1">Date range:</p>
              <p className="text-[12px] text-slate-600">{dateRange}</p>
            </div>
          )}

          {(allRegions || selectedRegions.length > 0) && (
            <div className="mt-3">
              <p className="text-[12px] font-semibold text-slate-700 mb-1">Selected division/region:</p>
              {(allRegions ? REGIONS : selectedRegions).map(r => (
                <p key={r} className="text-[12px] text-slate-600">{r}</p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportDetailsPage;
