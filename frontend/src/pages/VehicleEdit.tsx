import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Save, X, Plus, Trash2, Upload, Search } from 'lucide-react';
import { api } from '../utils/api';
import { SearchableDropdown } from '../components/SearchableDropdown';

type EditTab = 'summary' | 'administration' | 'assignment' | 'purchase' | 'contract' | 'planning' | 'insurance' | 'roadFees' | 'images' | 'documents';

/* ── shared field components ─────────────────────────────────────────────── */
const inp = "w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-900 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all bg-white";

const F = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-[10px] font-semibold text-slate-800 uppercase tracking-widest">{label}</label>
    {children}
  </div>
);

const TI = ({ name, value, onChange, type = 'text' }: {
  name: string; value: any; onChange: (n: string, v: string) => void; type?: string;
}) => (
  <input type={type} value={value ?? ''} onChange={e => onChange(name, e.target.value)} className={inp} />
);

const TS = ({ name, value, onChange, opts }: {
  name: string; value: any; onChange: (n: string, v: string) => void; opts: string[];
}) => (
  <select value={value ?? ''} onChange={e => onChange(name, e.target.value)} className={inp + " appearance-none cursor-pointer"}>
    <option value="">— Select —</option>
    {opts.map(o => <option key={o} value={o}>{o}</option>)}
  </select>
);

const TTA = ({ name, value, onChange, rows = 3 }: {
  name: string; value: any; onChange: (n: string, v: string) => void; rows?: number;
}) => (
  <textarea value={value ?? ''} rows={rows} onChange={e => onChange(name, e.target.value)} className={inp + " resize-none"} />
);

const Sec = ({ title, children, cols = 3 }: { title: string; children: React.ReactNode; cols?: number }) => (
  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
    <div className="px-5 py-2.5 border-b border-blue-100 bg-blue-50">
      <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">{title}</h3>
    </div>
    <div className={`p-4 grid grid-cols-1 sm:grid-cols-2 ${cols === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-3`}>
      {children}
    </div>
  </div>
);

const dateVal = (v: any) => v ? new Date(v).toISOString().split('T')[0] : '';

const VehicleEdit: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') as EditTab) || 'summary';
  const setActiveTab = (tab: string) => setSearchParams({ tab });
  const [form, setForm] = useState<any>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [planningImageFile, setPlanningImageFile] = useState<File | null>(null);
  const [planningImageName, setPlanningImageName] = useState('');
  const [isSavingImage, setIsSavingImage] = useState(false);
  const [planningCommentFile, setPlanningCommentFile] = useState<File | null>(null);
  const [planningCommentFileName, setPlanningCommentFileName] = useState('');
  const [planningCommentText, setPlanningCommentText] = useState('');
  const [isSavingComment, setIsSavingComment] = useState(false);
  const [planningComments, setPlanningComments] = useState<any[]>([]);
  const [filterOpts, setFilterOpts] = useState<any>({ divisions: [], regions: [] });
  const imageFileRef = useRef<HTMLInputElement>(null);
  const commentFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    api.get(`/vehicle-search/${id}`)
      .then(data => {
        setForm(data);
      })
      .catch(err => console.error(err))
      .finally(() => setIsLoading(false));

    // Fetch vehicle profile for right panel
    api.get(`/vehicle-search/${id}/profile`)
      .then(data => { if (data) setProfile(data); })
      .catch(() => {});

    // Load planning comments
    api.get(`/vehicle-planning/${id}/comments`).then(c => setPlanningComments(Array.isArray(c) ? c : [])).catch(() => {});
    loadFilterOpts();
  }, [id]);

  // Re-fetch profile when make/model changes in form
  useEffect(() => {
    if (!form.make && !form.model) return;
    api.get('/vehicle-profiles')
      .then((profiles: any[]) => {
        if (!profiles?.length) return;
        const match = profiles.find((p: any) =>
          (p.manufacturer || '').toLowerCase() === (form.make || '').toLowerCase() &&
          (p.model || '').toLowerCase() === (form.model || '').toLowerCase()
        ) || profiles.find((p: any) =>
          (p.manufacturer || '').toLowerCase() === (form.make || '').toLowerCase()
        );
        if (match) setProfile(match);
      })
      .catch(() => {});
  }, [form.make, form.model]);

  const loadFilterOpts = async () => {
    try {
      const data = await api.get('/asset-search/filters');
      setFilterOpts({
        divisions: data.divisions || ['Transport', 'Logistics', 'Operations', 'Maintenance', 'Admin'],
        regions: data.regions || ['Selby', 'West Thurrock', 'Widnes', 'Hebburn', 'Newport', 'North', 'South', 'East', 'West']
      });
    } catch (err) { console.error('Failed to load filter options', err); }
  };

  const set = (name: string, value: string) => {
    setSaved(false);
    setForm((p: any) => ({ ...p, [name]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Log assignment history if fields changed
      if (form.division || form.region || form.location) {
        await api.post('/asset-assignments', {
          division: form.division,
          region: form.region,
          location: form.location,
          assetId: id,
          assetNumber: form.registrationNumber || form.assetNumber,
          fromDate: new Date()
        }).catch(err => console.error('Failed to log assignment history', err));
      }

      await api.put(`/vehicle-search/update/${id}`, form);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      alert('Changes saved successfully');
    } catch (err) { console.error('Save failed', err); alert('Save failed'); }
    finally { setIsSaving(false); }
  };

  const handleImageUpload = async (field: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post('/upload', fd);
      set(field, res.url);
    } catch (err) {
      console.error('Image upload failed', err);
      alert('Image upload failed. Please try again.');
    }
  };

  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      try {
        const fd = new FormData();
        fd.append('file', file);
        const res = await api.post('/upload/file', fd);
        setForm((p: any) => ({
          ...p,
          vehicleDocuments: [...(p.vehicleDocuments || []), { name: file.name, url: res.url }],
        }));
      } catch (err) {
        console.error('Document upload failed', err);
        alert(`Failed to upload ${file.name}`);
      }
    }
  };

  const tabs: { key: EditTab; label: string }[] = [
    { key: 'summary',        label: 'Summary' },
    { key: 'administration', label: 'Administration' },
    { key: 'assignment',     label: 'Assignment' },
    { key: 'purchase',       label: 'Purchase Options' },
    { key: 'contract',       label: 'Contract' },
    { key: 'planning',       label: 'Planning' },
    { key: 'insurance',      label: 'Insurance' },
    { key: 'roadFees',       label: 'Road Fees' },
    { key: 'images',         label: 'Images' },
    { key: 'documents',      label: 'Documents' },
  ];

  if (isLoading) return (
    <div className="flex-1 flex items-center justify-center min-h-[400px]">
      <Loader2 size={28} className="animate-spin text-indigo-400" />
    </div>
  );

  return (
    <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">

      {/* Toolbar — breadcrumb only, no Save/Cancel buttons at top */}
      <div className="flex items-center bg-white px-5 py-3 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-all">
            <ArrowLeft size={16} />
          </button>
          <p className="text-[11px] font-normal text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <span onClick={() => navigate('/')} className="cursor-pointer hover:text-indigo-500 transition-colors">Home</span>
            <span className="text-slate-300">›</span>
            <span onClick={() => navigate('/vehicle-search')} className="cursor-pointer hover:text-indigo-500 transition-colors">Vehicle Search</span>
            <span className="text-slate-300">›</span>
            <span onClick={() => navigate(-1)} className="cursor-pointer hover:text-indigo-500 transition-colors">{form.registrationNumber || ''}</span>
            <span className="text-slate-300">›</span>
            <span className="text-slate-600">Edit</span>
          </p>
        </div>
        {saved && <span className="ml-auto text-[11px] text-emerald-600 font-semibold">Saved successfully</span>}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Registration', value: form.registrationNumber, color: 'from-indigo-500 to-indigo-600' },
          { label: 'Status',       value: form.vehicleStatus || form.status, color: (form.status || '').toLowerCase() === 'vor' ? 'from-rose-500 to-rose-600' : (form.status || '').toLowerCase() === 'maintenance' ? 'from-amber-500 to-orange-500' : 'from-emerald-500 to-emerald-600' },
          { label: 'Make / Model', value: [form.make, form.model].filter(Boolean).join(' '), color: 'from-amber-500 to-orange-500' },
          { label: 'Region',       value: form.region, color: 'from-violet-500 to-purple-600' },
        ].map((c, i) => (
          <div key={i} className={`bg-gradient-to-br ${c.color} rounded-xl px-4 py-3 text-white shadow-md`}>
            <p className="text-[10px] font-normal uppercase tracking-widest text-white/70 mb-1">{c.label}</p>
            <p className="text-[15px] font-normal text-white leading-tight">{c.value || ''}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm" style={{ overflow: 'visible' }}>
        <div className="flex flex-wrap border-b border-slate-200 bg-slate-50">
          {tabs.map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2.5 text-[11px] font-semibold uppercase tracking-widest transition-all whitespace-nowrap outline-none focus:outline-none border-b-2 ${
                activeTab === tab.key
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'text-indigo-600 border-transparent hover:bg-indigo-50'
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-4 flex gap-5">
          {/* Left — tab form content */}
          <div className="flex-1 min-w-0 flex flex-col gap-3">

          {/* ══ SUMMARY ══ */}
          {activeTab === 'summary' && (
            <>
              <Sec title="Vehicle Identity" cols={3}>
                <F label="Registration Number"><TI name="registrationNumber" value={form.registrationNumber} onChange={set} /></F>
                <F label="Make"><TI name="make" value={form.make} onChange={set} /></F>
                <F label="Model"><TI name="model" value={form.model} onChange={set} /></F>
                <F label="Year"><TI name="year" value={form.year} onChange={set} type="number" /></F>
                <F label="VIN Number"><TI name="vinNumber" value={form.vinNumber} onChange={set} /></F>
                <F label="Chassis Number"><TI name="chassisNumber" value={form.chassisNumber} onChange={set} /></F>
                <F label="Secondary ID"><TI name="secondaryId" value={form.secondaryId} onChange={set} /></F>
                <F label="Conversion"><TI name="conversion" value={form.conversion} onChange={set} /></F>
              </Sec>
              <Sec title="Vehicle Specification" cols={4}>
                <F label="Type"><TS name="type" value={form.type} onChange={set} opts={['HGV','LGV','Van','Tractor','Trailer','Car','Minibus','Motorcycle']} /></F>
                <F label="Fuel Type"><TS name="fuelType" value={form.fuelType} onChange={set} opts={['Diesel','Petrol','Electric','Hybrid','LPG','CNG']} /></F>
                <F label="Engine Type"><TI name="engineType" value={form.engineType} onChange={set} /></F>
                <F label="Transmission"><TS name="transmissionType" value={form.transmissionType} onChange={set} opts={['Manual','Automatic','Semi-Automatic']} /></F>
                <F label="Exterior Colour"><TI name="exteriorColour" value={form.exteriorColour} onChange={set} /></F>
                <F label="Interior Colour"><TI name="interiorColour" value={form.interiorColour} onChange={set} /></F>
                <F label="MPG"><TI name="mpg" value={form.mpg} onChange={set} type="number" /></F>
                <F label="CO2 / RDE"><TS name="rdeCompliant" value={form.rdeCompliant} onChange={set} opts={['RDE2 Compliant','Euro 6','Euro 5','Euro 4']} /></F>
                <F label="Mileage"><TI name="mileage" value={form.mileage} onChange={set} type="number" /></F>
                <F label="Usage Override"><TS name="usageOverride" value={form.usageOverride} onChange={set} opts={['Commercial','Private','Mixed']} /></F>
                <F label="Ownership"><TS name="ownershipStatus" value={form.ownershipStatus} onChange={set} opts={['Leased','Owned','Hired']} /></F>
                <F label="SORN"><TS name="sornStr" value={form.sorn ? 'Yes' : 'No'} onChange={(_n, v) => setForm((p: any) => ({ ...p, sorn: v === 'Yes' }))} opts={['No','Yes']} /></F>
              </Sec>
              <Sec title="Fleet Details" cols={3}>
                <F label="Vehicle Status"><TS name="status" value={form.status} onChange={set} opts={['active','vor','maintenance']} /></F>
                <F label="Region"><TS name="region" value={form.region} onChange={set} opts={['West Thurrock','Widnes','Selby','Hebburn','Newport','North','South','East','West']} /></F>
                <F label="Division"><TS name="division" value={form.division} onChange={set} opts={['Transport','Logistics','Fleet','Operations','Maintenance','Admin']} /></F>
                <F label="Entity"><TI name="entity" value={form.entity} onChange={set} /></F>
                <F label="Cost Centre"><TI name="costCentre" value={form.costCentre} onChange={set} /></F>
                <F label="Supplier"><TI name="supplier" value={form.supplier} onChange={set} /></F>
                <F label="Location"><TI name="location" value={form.location} onChange={set} /></F>
                <F label="Repair / Maintenance Location"><TI name="repairMaintenanceLocation" value={form.repairMaintenanceLocation} onChange={set} /></F>
              </Sec>
            </>
          )}

          {/* ══ ADMINISTRATION ══ */}
          {activeTab === 'administration' && (
            <>
              <Sec title="Vehicle Details" cols={3}>
                <F label="Registration Number"><TI name="registrationNumber" value={form.registrationNumber} onChange={set} /></F>
                <F label="VIN Number"><TI name="vinNumber" value={form.vinNumber} onChange={set} /></F>
                <F label="Chassis Number"><TI name="chassisNumber" value={form.chassisNumber} onChange={set} /></F>
                <F label="Secondary ID"><TI name="secondaryId" value={form.secondaryId} onChange={set} /></F>
                <F label="Engine Type"><TI name="engineType" value={form.engineType} onChange={set} /></F>
                <F label="Transmission Type"><TS name="transmissionType" value={form.transmissionType} onChange={set} opts={['Manual','Automatic','Semi-Automatic','CVT']} /></F>
                <F label="Exterior Colour"><TI name="exteriorColour" value={form.exteriorColour} onChange={set} /></F>
                <F label="Interior Colour"><TI name="interiorColour" value={form.interiorColour} onChange={set} /></F>
                <F label="MPG"><TI name="mpg" value={form.mpg} onChange={set} type="number" /></F>
                <F label="CO2 / RDE Compliant"><TI name="rdeCompliant" value={form.rdeCompliant} onChange={set} /></F>
                <F label="Usage Override"><TS name="usageOverride" value={form.usageOverride} onChange={set} opts={['Commercial','Private','Mixed']} /></F>
                <F label="SORN"><TS name="sornStr" value={form.sorn ? 'Yes' : 'No'} onChange={(_n, v) => setForm((p: any) => ({ ...p, sorn: v === 'Yes' }))} opts={['No','Yes']} /></F>
                <F label="Conversion"><TI name="conversion" value={form.conversion} onChange={set} /></F>
              </Sec>
              <Sec title="Pricing" cols={3}>
                <F label="List Price (£)"><TI name="listPrice" value={form.listPrice} onChange={set} type="number" /></F>
                <F label="List Price Note"><TI name="listPriceNote" value={form.listPriceNote} onChange={set} /></F>
                <F label="Manufacturer Options Price (£)"><TI name="manufacturerOptionsPrice" value={form.manufacturerOptionsPrice} onChange={set} type="number" /></F>
                <F label="Manufacturer Options Note"><TI name="manufacturerOptionsNote" value={form.manufacturerOptionsNote} onChange={set} /></F>
                <F label="Dealer Options Price (£)"><TI name="dealerOptionsPrice" value={form.dealerOptionsPrice} onChange={set} type="number" /></F>
                <F label="Dealer Options Note"><TI name="dealerOptionsNote" value={form.dealerOptionsNote} onChange={set} /></F>
                <F label="Custom Options Price (£)"><TI name="customOptionsPrice" value={form.customOptionsPrice} onChange={set} type="number" /></F>
                <F label="Custom Options Note"><TI name="customOptionsNote" value={form.customOptionsNote} onChange={set} /></F>
                <F label="P11D Price (£)"><TI name="p11dPrice" value={form.p11dPrice} onChange={set} type="number" /></F>
              </Sec>
            </>
          )}

          {activeTab === 'assignment' && (
            <div className="flex flex-col gap-6 max-w-[700px] p-2">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <h3 className="text-[14px] font-semibold text-slate-800">Assignment</h3>
              </div>
              
              <div className="flex flex-col gap-5 mt-2">
                <SearchableDropdown 
                  label="Asset division" 
                  required 
                  value={form.division || ''} 
                  onChange={v => set('division', v)} 
                  options={filterOpts.divisions}
                />
                
                <SearchableDropdown 
                  label="Asset region" 
                  required 
                  value={form.region || ''} 
                  onChange={v => set('region', v)} 
                  options={filterOpts.regions}
                />
                
                <SearchableDropdown 
                  label="Asset location" 
                  value={form.location || ''} 
                  onChange={v => set('location', v)} 
                  options={['Depot', 'Site A', 'Site B', 'Client Location', 'N/A']}
                  placeholder="Select"
                />
              </div>

              <Sec title="Driver Assignment" cols={3}>
                <F label="Nominated Driver Name"><TI name="nominatedDriverName" value={form.nominatedDriverName} onChange={set} /></F>
                <F label="Responsible Officer"><TI name="responsibleOfficer" value={form.responsibleOfficer} onChange={set} /></F>
                <F label="Fuel Card Issued"><TS name="fuelCardIssued" value={form.fuelCardIssued} onChange={set} opts={['Yes','No']} /></F>
                <F label="Fuel Fob Issued"><TS name="fuelFobIssued" value={form.fuelFobIssued} onChange={set} opts={['Yes','No']} /></F>
                <F label="Spare Vehicle Key"><TS name="spareVehicleKey" value={form.spareVehicleKey} onChange={set} opts={['Yes','No']} /></F>
                <F label="Spare Deadlock Key"><TS name="spareDeadlockKey" value={form.spareDeadlockKey} onChange={set} opts={['Yes','No']} /></F>
              </Sec>

              <Sec title="Additional Assignment Details" cols={3}>
                <F label="Entity"><TI name="entity" value={form.entity} onChange={set} /></F>
                <F label="Cost Centre"><TI name="costCentre" value={form.costCentre} onChange={set} /></F>
                <F label="Ownership Status"><TS name="ownershipStatus" value={form.ownershipStatus} onChange={set} opts={['Leased','Owned','Hired','Borrowed']} /></F>
              </Sec>
            </div>
          )}

          {/* ══ PURCHASE OPTIONS ══ */}
          {activeTab === 'purchase' && (
            <Sec title="Purchase & Pricing Options" cols={3}>
              <F label="List Price (£)"><TI name="listPrice" value={form.listPrice} onChange={set} type="number" /></F>
              <F label="P11D Price (£)"><TI name="p11dPrice" value={form.p11dPrice} onChange={set} type="number" /></F>
              <F label="Manufacturer Options Price (£)"><TI name="manufacturerOptionsPrice" value={form.manufacturerOptionsPrice} onChange={set} type="number" /></F>
              <F label="Manufacturer Options Note"><TI name="manufacturerOptionsNote" value={form.manufacturerOptionsNote} onChange={set} /></F>
              <F label="Dealer Options Price (£)"><TI name="dealerOptionsPrice" value={form.dealerOptionsPrice} onChange={set} type="number" /></F>
              <F label="Dealer Options Note"><TI name="dealerOptionsNote" value={form.dealerOptionsNote} onChange={set} /></F>
              <F label="Custom Options Price (£)"><TI name="customOptionsPrice" value={form.customOptionsPrice} onChange={set} type="number" /></F>
              <F label="Custom Options Note"><TI name="customOptionsNote" value={form.customOptionsNote} onChange={set} /></F>
              <F label="Advanced Charge (£)"><TI name="advancedCharge" value={form.advancedCharge} onChange={set} type="number" /></F>
              <F label="Payment Schedule Upfront (£)"><TI name="paymentScheduleUpfront" value={form.paymentScheduleUpfront} onChange={set} type="number" /></F>
              <F label="Payment Schedule Remaining (£)"><TI name="paymentScheduleRemaining" value={form.paymentScheduleRemaining} onChange={set} type="number" /></F>
            </Sec>
          )}

          {/* ══ CONTRACT ══ */}
          {activeTab === 'contract' && (
            <Sec title="Contract Details" cols={3}>
              <F label="Contract ID"><TI name="contractId" value={form.contractId} onChange={set} /></F>
              <F label="Funder"><TI name="funder" value={form.funder} onChange={set} /></F>
              <F label="Contract Type"><TS name="contractType" value={form.contractType} onChange={set} opts={['Finance Lease','Operating Lease','Hire Purchase','Outright Purchase','Contract Hire']} /></F>
              <F label="Contract Start Date"><TI name="contractStartDate" value={dateVal(form.contractStartDate)} onChange={set} type="date" /></F>
              <F label="Contract End Date"><TI name="contractEndDate" value={dateVal(form.contractEndDate)} onChange={set} type="date" /></F>
              <F label="Contract Original End Date"><TI name="contractOriginalEndDate" value={dateVal(form.contractOriginalEndDate)} onChange={set} type="date" /></F>
              <F label="IFRS16 Applicable"><TS name="ifrs16Applicable" value={form.ifrs16Applicable} onChange={set} opts={['Yes','No']} /></F>
              <F label="Advanced Charge (£)"><TI name="advancedCharge" value={form.advancedCharge} onChange={set} type="number" /></F>
              <F label="P11D Price (£)"><TI name="p11dPrice" value={form.p11dPrice} onChange={set} type="number" /></F>
              <F label="List Price (£)"><TI name="listPrice" value={form.listPrice} onChange={set} type="number" /></F>
              <F label="Supplier"><TI name="supplier" value={form.supplier} onChange={set} /></F>
              <F label="Maintenance Expiry Date"><TI name="maintenanceExpiryDate" value={dateVal(form.maintenanceExpiryDate)} onChange={set} type="date" /></F>
            </Sec>
          )}

          {/* ══ PLANNING ══ */}
          {activeTab === 'planning' && (() => {
            // All maintenance events with their form field keys
            const maintEvents = [
              { label: 'ADR test',            key: 'adrTest' },
              { label: 'Annual service',       key: 'annualService' },
              { label: 'Cambelt change',       key: 'cambeltChangeDate' },
              { label: 'Compressor service',   key: 'compressorService' },
              { label: 'Invertor service',     key: 'invertorService' },
              { label: 'Laden brake test',     key: 'ladenBrakeTest' },
              { label: 'Next LOLER',           key: 'nextLOLER' },
              { label: 'Next MOT',             key: 'nextMOT' },
              { label: 'Next service',         key: 'nextService' },
              { label: 'PMI',                  key: 'pmi' },
              { label: 'PTO service',          key: 'ptoService' },
              { label: 'Tacho calibration',    key: 'tachoCalibration' },
              { label: 'Tank test',            key: 'tankTest' },
              { label: 'Tax',                  key: 'tax' },
            ];

            const fmt = (v: any) => {
              if (!v) return '';
              try { const d = new Date(v); return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); } catch { return ''; }
            };

            // Build 12-month schedule from form dates
            const build12Month = () => {
              const now = new Date();
              const end = new Date(now.getFullYear(), now.getMonth() + 12, 1);
              const months: { label: string; year: number; month: number }[] = [];
              for (let d = new Date(now.getFullYear(), now.getMonth(), 1); d < end; d.setMonth(d.getMonth() + 1)) {
                months.push({ label: d.toLocaleString('en-GB', { month: 'long', year: 'numeric' }), year: d.getFullYear(), month: d.getMonth() });
              }
              const eventsByMonth: Record<string, string[]> = {};
              months.forEach(m => { eventsByMonth[`${m.year}-${m.month}`] = []; });
              maintEvents.forEach(({ label, key }) => {
                const val = form[key];
                if (!val) return;
                const d = new Date(val);
                if (isNaN(d.getTime())) return;
                const k = `${d.getFullYear()}-${d.getMonth()}`;
                if (eventsByMonth[k] !== undefined) {
                  eventsByMonth[k].push(`${label} (${fmt(val)})`);
                }
              });
              return months.map(m => ({ label: m.label, events: eventsByMonth[`${m.year}-${m.month}`] }));
            };

            return (
              <>
                {/* Repair/Maintenance location */}
                <div className="flex items-center bg-white rounded-xl border border-slate-200 shadow-sm px-5 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-medium text-slate-600">Repair/Maintenance location:</span>
                    <input
                      value={form.repairMaintenanceLocation ?? ''}
                      onChange={e => set('repairMaintenanceLocation', e.target.value)}
                      className="px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-700 outline-none focus:border-indigo-400 transition-all w-56"
                    />
                  </div>
                </div>

                {/* Maintenance Events Table */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-5 py-3 border-b border-blue-100 bg-blue-50">
                    <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Maintenance Events</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                          <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-600 uppercase tracking-widest w-[220px]">Maintenance Event</th>
                          <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-600 uppercase tracking-widest">Expiry / Next Event</th>
                          <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-600 uppercase tracking-widest w-[200px]">Update Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {maintEvents.map(({ label, key }) => (
                          <tr key={key} className="hover:bg-slate-50/60 transition-colors">
                            <td className="px-5 py-3 text-[12px] font-medium text-slate-700">{label}:</td>
                            <td className="px-5 py-3 text-[12px] text-slate-600">
                              {fmt(form[key]) || <span className="text-slate-300">—</span>}
                            </td>
                            <td className="px-5 py-3">
                              <input
                                type="date"
                                value={dateVal(form[key])}
                                onChange={e => set(key, e.target.value)}
                                className="px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-700 outline-none focus:border-indigo-400 transition-all w-full"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Fleet Dates */}
                <Sec title="Fleet Dates" cols={3}>
                  <F label="Date Added to Fleet"><TI name="dateAddedToFleet" value={dateVal(form.dateAddedToFleet)} onChange={set} type="date" /></F>
                  <F label="Registration Date"><TI name="registrationDate" value={dateVal(form.registrationDate)} onChange={set} type="date" /></F>
                  <F label="First Use Inspection"><TI name="firstUseInspectionDate" value={dateVal(form.firstUseInspectionDate)} onChange={set} type="date" /></F>
                  <F label="Delivery Date"><TI name="deliveryDate" value={dateVal(form.deliveryDate)} onChange={set} type="date" /></F>
                  <F label="Collection Date"><TI name="collectionDate" value={dateVal(form.collectionDate)} onChange={set} type="date" /></F>
                  <F label="First Odometer Reading"><TI name="firstOdometerReading" value={form.firstOdometerReading} onChange={set} type="number" /></F>
                </Sec>

                {/* Add Planning Image */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-5 py-3 border-b border-blue-100 bg-blue-50">
                    <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Add Planning Image</h3>
                  </div>
                  <div className="p-5 flex flex-col gap-3">
                    <div
                      onClick={() => imageFileRef.current?.click()}
                      className="border-2 border-dashed border-slate-200 rounded-lg p-8 text-center hover:border-indigo-300 transition-all cursor-pointer bg-slate-50/50"
                    >
                      <Upload size={20} className="mx-auto mb-2 text-slate-400" />
                      <p className="text-[13px] font-normal text-slate-400">+ Add file</p>
                      <p className="text-[11px] font-normal text-slate-300 mt-1">Click or drop your image here to upload</p>
                      {planningImageFile && <p className="text-[11px] text-indigo-600 mt-2 font-medium">{planningImageFile.name}</p>}
                    </div>
                    <input ref={imageFileRef} type="file" accept=".gif,.jpg,.jpeg,.png" className="hidden"
                      onChange={e => { const f = e.target.files?.[0]; if (f) { setPlanningImageFile(f); setPlanningImageName(f.name); } }} />
                    <p className="text-[10px] font-normal text-slate-400">(*.gif, .jpg, .jpeg, .png)</p>
                    <div className="flex items-center gap-3">
                      <input
                        value={planningImageName}
                        onChange={e => setPlanningImageName(e.target.value)}
                        placeholder="Enter file name here"
                        className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-700 outline-none focus:border-indigo-400 transition-all"
                      />
                      <button onClick={() => imageFileRef.current?.click()}
                        className="px-4 py-2 bg-indigo-600 text-white text-[11px] font-semibold rounded-lg hover:bg-indigo-700 transition-all">
                        Select file
                      </button>
                    </div>
                    <button
                      disabled={!planningImageFile || isSavingImage}
                      onClick={async () => {
                        if (!planningImageFile) return;
                        setIsSavingImage(true);
                        try {
                          const formData = new FormData();
                          formData.append('file', planningImageFile);
                          formData.append('fileName', planningImageName || planningImageFile.name);
                          formData.append('vehicleId', id || '');
                          await api.post('/vehicle-planning/image', formData);
                          // Reload planning history to show the uploaded image
                          const updated = await api.get(`/vehicle-planning/${id}/comments`);
                          setPlanningComments(Array.isArray(updated) ? updated : []);
                          setPlanningImageFile(null);
                          setPlanningImageName('');
                          if (imageFileRef.current) imageFileRef.current.value = '';
                        } catch (err) { console.error('Image save failed', err); }
                        finally { setIsSavingImage(false); }
                      }}
                      className="px-6 py-2 bg-indigo-600 text-white text-[11px] font-semibold rounded-lg hover:bg-indigo-700 transition-all w-fit disabled:opacity-50 flex items-center gap-2"
                    >
                      {isSavingImage ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                      Save Image
                    </button>
                  </div>
                </div>

                {/* Add Planning Comment */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-5 py-3 border-b border-blue-100 bg-blue-50">
                    <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Add Comment</h3>
                  </div>
                  <div className="p-5 flex flex-col gap-3">
                    <textarea
                      value={planningCommentText}
                      onChange={e => setPlanningCommentText(e.target.value)}
                      placeholder="Enter planning comments here..."
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg text-[12px] text-slate-700 outline-none focus:border-indigo-400 transition-all resize-none h-24"
                    />
                    <div
                      onClick={() => commentFileRef.current?.click()}
                      className="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center hover:border-indigo-300 transition-all cursor-pointer bg-slate-50/50"
                    >
                      <p className="text-[13px] font-normal text-slate-400">+ Add file</p>
                      <p className="text-[11px] font-normal text-slate-300 mt-1">Click or drop your file here to upload</p>
                      {planningCommentFile && <p className="text-[11px] text-indigo-600 mt-2 font-medium">{planningCommentFile.name}</p>}
                    </div>
                    <input ref={commentFileRef} type="file" accept=".gif,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx,.csv,.pdf" className="hidden"
                      onChange={e => { const f = e.target.files?.[0]; if (f) { setPlanningCommentFile(f); setPlanningCommentFileName(f.name); } }} />
                    <p className="text-[10px] font-normal text-slate-400">(*.gif, .jpg, .jpeg, .png, .doc, .docx, .xls, .xlsx, .csv, *.pdf)</p>
                    <div className="flex items-center gap-3">
                      <input
                        value={planningCommentFileName}
                        onChange={e => setPlanningCommentFileName(e.target.value)}
                        placeholder="Enter file name here"
                        className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-700 outline-none focus:border-indigo-400 transition-all"
                      />
                      <button onClick={() => commentFileRef.current?.click()}
                        className="px-4 py-2 bg-indigo-600 text-white text-[11px] font-semibold rounded-lg hover:bg-indigo-700 transition-all">
                        Select file
                      </button>
                    </div>
                    <button
                      disabled={(!planningCommentText.trim() && !planningCommentFile) || isSavingComment}
                      onClick={async () => {
                        if (!planningCommentText.trim() && !planningCommentFile) return;
                        setIsSavingComment(true);
                        try {
                          let fileUrl = '';
                          if (planningCommentFile) {
                            const fd = new FormData();
                            fd.append('file', planningCommentFile);
                            const res = await api.post('/upload', fd);
                            fileUrl = res.url || '';
                          }
                          await api.post(`/vehicle-planning/${id}/comments`, {
                            comment: planningCommentText,
                            fileName: planningCommentFileName || planningCommentFile?.name || '',
                            fileUrl,
                            createdBy: 'System User',
                          });
                          const updated = await api.get(`/vehicle-planning/${id}/comments`);
                          setPlanningComments(Array.isArray(updated) ? updated : []);
                          setPlanningCommentText('');
                          setPlanningCommentFile(null);
                          setPlanningCommentFileName('');
                          if (commentFileRef.current) commentFileRef.current.value = '';
                        } catch (err) { console.error('Comment save failed', err); }
                        finally { setIsSavingComment(false); }
                      }}
                      className="px-6 py-2 bg-indigo-600 text-white text-[11px] font-semibold rounded-lg hover:bg-indigo-700 transition-all w-fit disabled:opacity-50 flex items-center gap-2"
                    >
                      {isSavingComment ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                      Save Comment
                    </button>
                  </div>
                </div>

                {/* Planning Comments History */}
                {/* Planning History */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-5 py-3 border-b border-blue-100 bg-blue-50">
                    <h3 className="text-[13px] font-normal text-blue-700">Planning History</h3>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {planningComments.length === 0 ? (
                      <div className="px-5 py-6 text-center text-[13px] text-slate-400">No history yet</div>
                    ) : planningComments.map((c: any, i: number) => (
                      <div key={c._id || i} className="px-5 py-4">
                        <div className="flex justify-between text-[12px] mb-1">
                          <span className="font-normal text-slate-700">{c.createdBy || 'System User'}</span>
                          <span className="text-slate-400">{c.createdAt ? new Date(c.createdAt).toLocaleString('en-GB') : ''}</span>
                        </div>
                        {c.comment && <p className="text-[13px] text-slate-600 mt-1">{c.comment}</p>}
                        {c.fileUrl && (() => {
                          const isImg = /\.(jpeg|jpg|gif|png)$/i.test(c.fileUrl);
                          const fileUrl = c.fileUrl.startsWith('http') ? c.fileUrl : `${window.location.protocol}//${window.location.hostname}:5001${c.fileUrl}`;
                          return isImg ? (
                            <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="block mt-2 w-fit">
                              <img src={fileUrl} alt={c.fileName} className="max-h-40 rounded-lg border border-slate-200 hover:opacity-90 transition-opacity" />
                            </a>
                          ) : (
                            <button onClick={() => window.open(fileUrl, '_blank', 'noopener,noreferrer')}
                              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 border border-indigo-200 text-indigo-600 text-[12px] rounded-lg hover:bg-indigo-100 transition-all">
                              📎 {c.fileName || 'View file'}
                            </button>
                          );
                        })()}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 12 Month Schedule Modal - removed */}
              </>
            );
          })()}

          {/* ══ INSURANCE ══ */}
          {activeTab === 'insurance' && (
            <Sec title="Insurance Details" cols={3}>
              <F label="MID Insurance Number"><TI name="midInsuranceNumber" value={form.midInsuranceNumber} onChange={set} /></F>
              <F label="MID Category"><TI name="midCategory" value={form.midCategory} onChange={set} /></F>
              <F label="Insurance Excess (£)"><TI name="insuranceExcess" value={form.insuranceExcess} onChange={set} type="number" /></F>
              <F label="MID Removed Date"><TI name="midRemovedDate" value={dateVal(form.midRemovedDate)} onChange={set} type="date" /></F>
              <F label="Breakdown Cover"><TS name="breakdownCover" value={form.breakdownCover} onChange={set} opts={['Yes','No']} /></F>
              <F label="Breakdown Cover Note"><TI name="breakdownCoverNote" value={form.breakdownCoverNote} onChange={set} /></F>
            </Sec>
          )}

          {/* ══ ROAD FEES ══ */}
          {activeTab === 'roadFees' && (
            <Sec title="Road Fees & Charges" cols={3}>
              <F label="Congestion Charge"><TS name="congestionCharge" value={form.congestionCharge} onChange={set} opts={['Yes','No','Exempt']} /></F>
              <F label="Congestion Charge Note"><TI name="congestionChargeNote" value={form.congestionChargeNote} onChange={set} /></F>
              <F label="Road Fee Added to Insurance"><TS name="roadFeeAddedToInsurance" value={form.roadFeeAddedToInsurance} onChange={set} opts={['Yes','No']} /></F>
              <F label="Road Fee Note"><TI name="roadFeeAddedToInsuranceNote" value={form.roadFeeAddedToInsuranceNote} onChange={set} /></F>
              <F label="SORN"><TS name="sornStr" value={form.sorn ? 'Yes' : 'No'} onChange={(_n, v) => setForm((p: any) => ({ ...p, sorn: v === 'Yes' }))} opts={['No','Yes']} /></F>
            </Sec>
          )}

          {/* ══ IMAGES ══ */}
          {activeTab === 'images' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(['frontViewImage','backViewImage','leftViewImage','rightViewImage'] as const).map(key => {
                const labels: Record<string,string> = { frontViewImage:'Front View', backViewImage:'Back View', leftViewImage:'Left View', rightViewImage:'Right View' };
                return (
                  <div key={key} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-5 py-3 border-b border-slate-100 bg-slate-50">
                      <h3 className="text-[11px] font-semibold text-slate-600 uppercase tracking-widest">{labels[key]}</h3>
                    </div>
                    <div className="p-4 flex flex-col gap-3">
                      {form[key] ? (
                        <div className="relative">
                          <img src={form[key]} alt={labels[key]} className="w-full h-40 object-cover rounded-lg border border-slate-200" />
                          <button onClick={() => set(key, '')}
                            className="absolute top-2 right-2 p-1.5 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition-all">
                            <X size={12} />
                          </button>
                        </div>
                      ) : (
                        <div className="h-40 bg-slate-50 rounded-lg border-2 border-dashed border-slate-200 flex items-center justify-center">
                          <p className="text-[11px] text-slate-400">No image uploaded</p>
                        </div>
                      )}
                      <input type="file" accept="image/*" onChange={e => handleImageUpload(key, e)}
                        className="text-[11px] text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-[11px] file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ══ DOCUMENTS ══ */}
          {activeTab === 'documents' && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-100 bg-slate-50">
                <h3 className="text-[11px] font-semibold text-slate-600 uppercase tracking-widest">Vehicle Documents</h3>
              </div>
              <div className="p-4 flex flex-col gap-3">
                <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center hover:border-indigo-300 transition-all bg-slate-50/50">
                  <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.csv" multiple onChange={handleDocUpload}
                    className="text-[12px] text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-[11px] file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 cursor-pointer" />
                  <p className="text-[11px] text-slate-400 mt-2">(*.pdf, .doc, .docx, .xls, .xlsx, .csv)</p>
                </div>
                {(form.vehicleDocuments || []).length > 0 && (
                  <div className="flex flex-col gap-2">
                    {(form.vehicleDocuments as any[]).map((doc: any, i: number) => {
                      const name = typeof doc === 'string' ? `Document ${i+1}` : (doc.name || `Document ${i+1}`);
                      const url  = typeof doc === 'string' ? doc : (doc.url || doc.data || '');
                      return (
                        <div key={i} className="flex items-center justify-between px-4 py-3 bg-blue-50 border border-blue-200 rounded-lg">
                          {url ? (
                            <a href={url} target="_blank" rel="noreferrer"
                              className="text-[12px] text-blue-700 hover:text-indigo-700 hover:underline truncate flex-1">
                              {name}
                            </a>
                          ) : (
                            <span className="text-[12px] text-blue-700 truncate flex-1">{name}</span>
                          )}
                          <button onClick={() => setForm((p: any) => ({ ...p, vehicleDocuments: p.vehicleDocuments.filter((_: any, idx: number) => idx !== i) }))}
                            className="p-1.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all ml-2 shrink-0">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          </div>
          {/* Right — Vehicle Profile Information (sticky) */}
          <div className="w-[280px] shrink-0 sticky top-3 self-start">
            <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-zinc-200 bg-white">
                <h3 className="text-[14px] font-normal text-slate-800">Vehicle Profile Information</h3>
                <div className="mt-1 border-b-2 border-indigo-600 w-full" />
              </div>
              <div className="divide-y divide-zinc-100">
                {[
                  { label: 'Profile status',            value: profile?.profileStatus || 'Active' },
                  { label: 'Category',                  value: profile?.category || form.category },
                  { label: 'Sub category',              value: profile?.subCategory || form.subCategory },
                  { label: 'Odometer setting',          value: profile?.odometerSetting || form.odometerSetting },
                  { label: 'Usage',                     value: profile?.usage || form.usageOverride },
                  { label: 'Manufacturer',              value: profile?.manufacturer || form.make },
                  { label: 'Model',                     value: profile?.model || form.model },
                  { label: 'Description',               value: profile?.description || '' },
                  { label: 'Notes',                     value: profile?.notes || '' },
                  { label: 'Bodybuilder',               value: profile?.bodybuilder || '' },
                  { label: 'Gross vehicle weight (kg)', value: profile?.grossVehicleWeight ?? '' },
                  { label: 'Kerb weight (kg)',          value: profile?.kerbWeight ?? '' },
                  { label: 'Payload (kg)',              value: profile?.payload ?? '' },
                  { label: 'Tyre size drive',           value: profile?.tyreSizeDrive || '' },
                  { label: 'Tyre size steer',           value: profile?.tyreSizeSteer || '' },
                  { label: 'Tyre pressure drive',       value: profile?.tyrePressureDrive || '' },
                  { label: 'Tyre pressure steer',       value: profile?.tyrePressureSteer || '' },
                  { label: 'Nut size',                  value: profile?.nutSize || '' },
                  { label: 'Re-torque',                 value: profile?.retorque || '' },
                  { label: 'Length (mm)',               value: profile?.lengthMm ?? '' },
                  { label: 'Width (mm)',                value: profile?.widthMm ?? '' },
                  { label: 'Height (mm)',               value: profile?.heightMm ?? '' },
                  { label: 'Fuel type',                 value: profile?.fuelType || form.fuelType },
                  { label: 'Engine type',               value: profile?.engineType || form.engineType },
                  { label: 'CO2 (g/km)',                value: profile?.co2 ?? '' },
                  { label: 'Monthly vehicle tax',       value: profile?.monthlyVehicleTax ?? '' },
                  { label: 'Total maintenance budget',  value: profile?.totalMaintenanceBudget ?? '' },
                  { label: 'ADR test interval',         value: profile?.adrTestInterval || '' },
                  { label: 'Cambelt change interval',   value: profile?.cambeltChangeInterval || '' },
                  { label: 'Compressor service interval', value: profile?.compressorServiceInterval || '' },
                  { label: 'Invertor service interval', value: profile?.invertorServiceInterval || '' },
                  { label: 'Laden brake test interval', value: profile?.ladenBrakeTestInterval || '' },
                  { label: 'LOLER test interval',       value: profile?.lolerTestInterval || '' },
                  { label: 'PMI interval',              value: profile?.pmiInterval || '' },
                  { label: 'PTO service interval',      value: profile?.ptoServiceInterval || '' },
                  { label: 'Service interval type',     value: profile?.serviceIntervalType || '' },
                  { label: 'Service interval (time)',   value: profile?.serviceInterval || '' },
                  { label: 'Mandatory return',          value: profile?.mandatoryReturn || '' },
                ].map((row, i) => (
                  <div key={i} className={`flex items-start px-3 py-2 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}`}>
                    <span className="w-[160px] shrink-0 text-[13px] text-slate-500">{row.label}:</span>
                    <span className="flex-1 text-[13px] text-slate-800 font-normal">{String(row.value ?? '')}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Save Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-5 py-3 flex items-center justify-center gap-4">
        {saved && <span className="text-[11px] text-emerald-600 font-normal mr-4">All changes saved</span>}
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-8 py-2.5 bg-white border border-slate-200 text-slate-600 text-[13px] font-normal rounded-lg hover:bg-slate-50 transition-all">
          <X size={13} /> Cancel
        </button>
        <button onClick={handleSave} disabled={isSaving}
          className="flex items-center gap-2 px-8 py-2.5 bg-indigo-600 text-white text-[13px] font-normal rounded-lg hover:bg-indigo-700 transition-all disabled:opacity-60 shadow-sm">
          {isSaving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save Changes
        </button>
      </div>

    </div>
  );
};

export default VehicleEdit;
