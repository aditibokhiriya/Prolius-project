import React from 'react';
import { 
  ExternalLink, 
  Trash2, 
  Plus, 
  Check, 
  X,
  FileText
} from 'lucide-react';
import SettingsSection from './SettingsSection';
import DataTable from '../table/DataTable';
import { useSettings } from '../../context/SettingsContext';
import { useSidebar } from '../../context/SidebarContext';

interface ComponentProps {
  settings: any;
  updateSetting: (section: string, field: string, value: any) => void;
  onSave: () => void;
  saving?: boolean;
}

export const DisplaySettings: React.FC<ComponentProps> = ({ settings, updateSetting, onSave, saving }) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    
    setUploading(true);
    try {
      // Dynamic import to avoid missing import without editing top-level imports
      const { api } = await import('../../utils/api');
      const formData = new FormData();
      formData.append('image', file);
      const res = await api.post('/upload', formData);
      if (res.url) {
        updateSetting('siteAppearance', 'logoUrl', res.url);
      }
    } catch (err) {
      console.error('Error uploading image:', err);
      alert('Failed to upload image. Make sure the backend supports /upload.');
    } finally {
      setUploading(false);
    }
  };

  const primaryColor = settings?.siteAppearance?.primaryColor || '#1e3a5f';
  const proliusUrl = settings?.siteAppearance?.proliusUrl || 'https://icl.prolius.app';
  const logoUrl = settings?.siteAppearance?.logoUrl || '/icl_logo.png';

  return (
    <div className="bg-white text-slate-800 animate-in fade-in duration-300">
      <p className="text-[12px] text-slate-600 mb-6">
        To preview a new primary colour for the site, select a new colour from the pallette below and click on the 'Ok' button. To use this new colour as the primary colour click on the 'Save' button.
      </p>

      <div className="space-y-4 max-w-2xl">
        {/* Prolius URL Field */}
        <div className="flex items-center gap-4">
          <label className="w-36 text-right text-[12px] text-slate-700 shrink-0">Prolius URL*:</label>
          <input 
            type="text"
            value={proliusUrl}
            onChange={(e) => updateSetting('siteAppearance', 'proliusUrl', e.target.value)}
            className="flex-1 max-w-sm bg-white border border-slate-200 rounded-lg px-3 py-2 text-[12px] text-slate-900 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all"
          />
        </div>

        {/* Primary colour Field */}
        <div className="flex items-start gap-4">
          <label className="w-36 text-right text-[12px] text-slate-700 pt-1.5 shrink-0">Primary colour*:</label>
          <div>
            <div className="relative w-10 h-10">
               <input 
                 type="color"
                 value={primaryColor}
                 onChange={(e) => updateSetting('siteAppearance', 'primaryColor', e.target.value)}
                 className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
                 title="Choose primary color"
               />
               <div 
                 className="absolute inset-0 pointer-events-none rounded-lg border border-slate-300" 
                 style={{ backgroundColor: primaryColor }} 
               />
            </div>
          </div>
        </div>

        {/* Logo Field */}
        <div className="flex items-start gap-4">
          <label className="w-36 text-right text-[12px] text-slate-700 pt-1 shrink-0">Logo*:</label>
          <div>
            <div className="border border-slate-200 rounded-lg p-4 w-48 h-32 flex items-center justify-center bg-slate-50 mb-3">
              <img 
                src={logoUrl} 
                alt="Logo" 
                className="max-w-full max-h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40" viewBox="0 0 100 40"><text x="10" y="25" font-family="sans-serif" font-size="20">icl</text></svg>';
                }}
              />
            </div>
            
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleImageChange}
            />
            
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="bg-indigo-600 text-white text-[12px] font-normal px-4 py-2 rounded-lg transition-all hover:bg-indigo-700 disabled:opacity-50"
            >
              {uploading ? 'Uploading...' : 'Change image'}
            </button>
            
            <p className="text-slate-500 text-[12px] mt-2">
              Optimum image dimensions: 150px × 150px (jpg, png or gif)
            </p>
          </div>
        </div>
      </div>

      <div className="mt-12 mb-6 max-w-4xl flex justify-center">
        <button 
          onClick={onSave}
          disabled={saving}
          className="w-full max-w-md bg-blue-600 hover:bg-blue-700 text-white text-[14px] py-3 rounded-xl shadow-lg shadow-blue-100 transition-all disabled:opacity-60 text-center font-semibold"
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </div>
  );
};

const formatDate = (v: any) => {
  if (!v) return '-';
  try { return new Date(v).toLocaleDateString('en-GB'); } catch { return '-'; }
};

export const HmrcSettings: React.FC<ComponentProps> = ({ settings, updateSetting, onSave, saving }) => {
  const [showModal, setShowModal] = React.useState(false);
  const [search, setSearch] = React.useState('');
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const [selectedYear, setSelectedYear] = React.useState('');

  const YEARS = [
    '2028-2029', '2027-2028', '2026-2027', '2025-2026', '2024-2025',
    '2023-2024', '2022-2023', '2021-2022', '2020-2021'
  ];

  const filteredYears = YEARS.filter(y => y.includes(search));
  const taxYears = settings?.hmrcTaxYears || [];

  const handleAddYear = async () => {
    if (!selectedYear) return;
    const newYearObj = {
      year: selectedYear,
      date: new Date().toISOString(),
      lastEditedBy: 'System Admin'
    };
    
    const updated = [...taxYears, newYearObj].sort((a,b) => b.year.localeCompare(a.year));
    updateSetting('hmrcTaxYears', '', updated);
    
    setTimeout(() => {
      onSave();
    }, 100);
    
    setShowModal(false);
    setSelectedYear('');
    setSearch('');
  };

  return (
    <div className="bg-white text-slate-800 animate-in fade-in duration-300 min-h-[500px] relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div className="max-w-2xl">
          <p className="text-[12px] text-slate-700 mb-3">
            UK Tax rates applied to vehicles based on their carbon emissions are stored here. Select the relevant tax year below.
          </p>
          <p className="text-[12px] text-slate-700">
            <span className="font-bold">Note:</span> previous tax years cannot be edited.
          </p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 text-white px-4 py-2 text-[12px] font-normal rounded-lg hover:bg-indigo-700 transition-all shrink-0">
          Add new tax year
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="py-4 px-2 text-[11px] font-semibold text-slate-700 uppercase tracking-widest w-1/4">Date</th>
              <th className="py-4 px-2 text-[11px] font-semibold text-slate-700 uppercase tracking-widest w-1/4">Last Edited By</th>
              <th className="py-4 px-2 text-[11px] font-semibold text-slate-700 uppercase tracking-widest w-1/4">Tax Year</th>
              <th className="py-4 px-2 text-[11px] font-semibold text-slate-700 uppercase tracking-widest w-1/4">Details</th>
            </tr>
          </thead>
          <tbody>
            {taxYears.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-[12px] text-slate-500">No tax years added yet.</td>
              </tr>
            ) : (
              taxYears.map((item: any, idx: number) => (
                <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-4 px-2 text-[12px] text-slate-700">{formatDate(item.date)}</td>
                  <td className="py-4 px-2 text-[12px] text-slate-700">{item.lastEditedBy}</td>
                  <td className="py-4 px-2 text-[12px] text-slate-700">{item.year}</td>
                  <td className="py-4 px-2 text-[13px] text-indigo-600 font-normal cursor-pointer hover:underline">View</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 z-[999] flex items-center justify-center animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg min-h-[400px] flex flex-col animate-in zoom-in-95 duration-200 border border-slate-200">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200">
              <h2 className="text-[14px] text-slate-800 font-semibold">Add New Tax Year</h2>
              <button onClick={() => { setShowModal(false); setSelectedYear(''); setDropdownOpen(false); }} className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded-lg transition-all">
                <X size={16} className="stroke-[2]" />
              </button>
            </div>
            
            <div className="p-8 flex-1">
              <div className="flex items-start gap-4 mb-48">
                <label className="text-[14px] text-slate-700 w-24 shrink-0 mt-2">Tax year*:</label>
                
                <div className="relative w-full max-w-[280px]">
                    <div onClick={() => setDropdownOpen(!dropdownOpen)} className="border border-slate-200 rounded-lg w-full flex justify-between items-center cursor-pointer bg-white overflow-hidden">
                    <span className={`px-3 py-2 text-[12px] ${selectedYear ? 'text-slate-900' : 'text-slate-400'}`}>{selectedYear || 'Select'}</span>
                    <div className="bg-blue-600 self-stretch px-3 flex items-center justify-center">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>
                    </div>
                  </div>

                  {dropdownOpen && (
                    <div className="absolute top-full left-0 right-0 border border-slate-200 rounded-lg bg-white mt-1 shadow-lg z-50 overflow-hidden">
                      <div className="p-2 border-b border-slate-100 relative">
                        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-3 pr-8 py-1.5 border border-slate-200 rounded-lg text-[12px] outline-none focus:border-blue-400 transition-all" />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                        </div>
                      </div>
                      <div className="max-h-48 overflow-y-auto">
                        <div className="px-4 py-2 text-[12px] text-slate-500 hover:bg-slate-50 cursor-pointer" onClick={() => { setSelectedYear(''); setDropdownOpen(false); }}>Select</div>
                        {filteredYears.map(yr => (
                          <div key={yr} className="px-4 py-2 text-[12px] text-slate-800 hover:bg-blue-50 hover:text-blue-700 cursor-pointer transition-colors" onClick={() => { setSelectedYear(yr); setDropdownOpen(false); }}>{yr}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-start px-8 py-6 mb-2">
               <button onClick={handleAddYear} disabled={!selectedYear || saving} className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-[12px] font-normal hover:bg-indigo-700 disabled:opacity-60 transition-all">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const FuelSettings: React.FC<ComponentProps> = ({ settings, updateSetting, onSave, saving }) => {
  const [isEditing, setIsEditing] = React.useState(false);

  const handleSave = async () => {
    await onSave();
    if (!saving) setIsEditing(false);
  };

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <SettingsSection 
        title="Fuel Benefit Values" 
        description="Complete the values below for fuel benefit calculations."
        action={
          isEditing ? (
            <div className="flex gap-2">
              <button 
                onClick={() => setIsEditing(false)}
                className="px-4 py-1.5 text-[10px] font-normal text-black hover:bg-slate-100 rounded-lg uppercase tracking-widest transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-5 py-1.5 bg-indigo-600 text-white rounded-lg text-[10px] font-normal uppercase tracking-widest hover:bg-indigo-700 shadow-none transition-all disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setIsEditing(true)}
              className="px-5 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-lg text-[10px] font-normal uppercase tracking-widest hover:bg-slate-50 shadow-none transition-all"
            >
              Edit
            </button>
          )
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { id: 'commercialCashEquivalent', label: "Fuel benefit cash equivalent (Commercial vehicles)" },
            { id: 'nonCommercialCharge', label: "Fuel benefit charge (Non commercial vehicles)" },
            { id: 'commercialCharge', label: "Fuel benefit charge (Commercial vehicles)" }
          ].map((item) => (
            <div key={item.id} className="p-6 bg-white border border-slate-200 rounded-xl hover:border-blue-200 transition-all">
               <label className="block text-[10px] font-semibold text-slate-700 uppercase tracking-widest mb-2">{item.label}</label>
               <div className="flex items-center gap-2">
                 <span className={`${isEditing ? 'text-indigo-400' : 'text-slate-700'} text-2xl font-normal transition-colors`}>£</span>
                 {isEditing ? (
                   <input 
                      type="number" 
                      value={settings.fuelBenefit[item.id]} 
                      onChange={(e) => updateSetting('fuelBenefit', item.id, Number(e.target.value))}
                      className="bg-transparent text-2xl font-normal text-slate-900 w-full outline-none" 
                   />
                 ) : (
                   <div className="text-2xl font-normal text-slate-900 w-full">
                     {settings.fuelBenefit[item.id] || '0'}
                   </div>
                 )}
               </div>
            </div>
          ))}
        </div>
      </SettingsSection>
    </div>
  );
};

export const P11DSettings: React.FC<ComponentProps> = ({ settings, updateSetting, onSave, saving }) => {
  const [showConfirm, setShowConfirm] = React.useState(false);

  const handleConfirm = async () => {
    updateSetting('p11d', 'finalised', true);
    setTimeout(() => onSave(), 0);
    setShowConfirm(false);
  };

  return (
    <div className="bg-white text-slate-800 animate-in fade-in duration-300 min-h-[500px]">
      <div className="flex items-center gap-3 mt-4 ml-2 relative z-10">
        <div 
          onClick={() => {
            if (!settings?.p11d?.finalised) {
               setShowConfirm(true);
            }
          }}
          className={`w-[16px] h-[16px] flex items-center justify-center rounded-[3px] border-[1.5px] cursor-pointer transition-colors ${
            settings?.p11d?.finalised 
              ? 'bg-indigo-600 border-indigo-600 opacity-75 cursor-not-allowed' 
              : 'border-slate-400 bg-transparent hover:border-slate-500'
          }`}
        >
          {settings?.p11d?.finalised && (
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          )}
        </div>
        <label htmlFor="p11dFinalise" className={`text-[14px] text-slate-700 cursor-pointer select-none ${settings?.p11d?.finalised ? 'opacity-75 cursor-not-allowed' : ''}`}>
          Finalise the P11D Benefits in Kind Report ({settings?.p11d?.taxYear || '2025-2026'})
        </label>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 bg-slate-900/40 z-[999] flex items-center justify-center animate-in fade-in duration-200">
          <div className="bg-white shadow-2xl w-full max-w-[600px] flex flex-col animate-in zoom-in-95 duration-200 mt-20">
            <div className="px-6 py-5 border-b border-slate-200">
              <h2 className="text-[17px] text-slate-800 font-medium tracking-normal">Confirmation</h2>
            </div>
            
            <div className="p-6 pb-12 pt-8">
               <p className="text-[14px] text-slate-800">
                 Finalise the P11D Report <span className="font-bold">Note:</span> This cannot be restored.
               </p>
            </div>

            <div className="flex w-full items-stretch h-[60px] border-t border-slate-200">
               <button 
                 onClick={() => setShowConfirm(false)} 
                 className="flex-1 bg-white hover:bg-slate-50 text-slate-800 font-medium text-[15px] transition-colors border-r border-slate-200"
               >
                 Cancel
               </button>
               <button 
                 onClick={handleConfirm} 
                 disabled={saving}
                 className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-normal text-[13px] rounded-lg transition-all"
               >
                 Confirm
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ToggleSwitch = ({ enabled, onChange }: { enabled: boolean, onChange: () => void }) => {
  return (
    <div 
      onClick={onChange}
      className="w-[110px] h-[30px] flex items-center cursor-pointer select-none overflow-hidden rounded-lg"
    >
      {enabled ? (
        <>
          <div className="flex-1 h-full bg-indigo-600 text-white flex items-center justify-center text-[12px] font-normal tracking-wide rounded-l-lg">
            Enabled
          </div>
          <div className="w-[18px] h-full bg-slate-300 rounded-r-lg"></div>
        </>
      ) : (
        <>
          <div className="w-[18px] h-full bg-slate-300 rounded-l-lg"></div>
          <div className="flex-1 h-full bg-slate-200 text-slate-500 flex items-center justify-center text-[12px] font-normal tracking-wide rounded-r-lg">
            Disabled
          </div>
        </>
      )}
    </div>
  );
};

export const InsuranceSettings: React.FC<ComponentProps> = ({ settings, updateSetting, onSave, saving }) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    setUploading(true);
    try {
      const { api } = await import('../../utils/api');
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/upload/file', formData);
      if (res.url) {
        updateSetting('insurance', 'certificateUrl', res.url);
        updateSetting('insurance', 'certificateName', res.originalname || file.name);
      }
    } catch (err) {
      console.error('Error uploading file:', err);
      alert('Failed to upload file.');
    } finally {
      setUploading(false);
    }
  };

  const clearFile = () => {
    updateSetting('insurance', 'certificateUrl', '');
    updateSetting('insurance', 'certificateName', '');
  };

  return (
    <div className="bg-white text-slate-800 animate-in fade-in duration-300 min-h-[500px]">
      <p className="text-[12px] text-slate-600 mb-6">
        The below Insurance Information will display in the Report Incident section on the app.
      </p>

      <div className="space-y-6 max-w-[800px] ml-0 md:ml-12">
        {[
          { id: 'company', label: 'Insurance company:' },
          { id: 'telephone', label: 'Telephone number:' },
          { id: 'policyNumber', label: 'Policy number:' },
          { id: 'policyName', label: 'Policy name:' }
        ].map((item) => (
          <div key={item.id} className="flex items-center gap-6">
            <label className="w-56 text-right text-[12px] text-slate-700 shrink-0">{item.label}</label>
            <input 
              type="text" 
              value={settings.insurance[item.id] || ''} 
              onChange={(e) => updateSetting('insurance', item.id, e.target.value)}
              className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-[12px] text-slate-900 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all max-w-[280px]" 
            />
          </div>
        ))}
        
        <div className="flex items-center gap-6">
          <label className="w-56 text-right text-[12px] text-slate-700 shrink-0">Upload insurance certificate:</label>
          <div className="flex-1 flex gap-3 h-[38px] max-w-[380px]">
            <div className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-[12px] text-slate-700 flex items-center overflow-hidden max-w-[280px]">
              {settings.insurance.certificateName ? (
                <span className="truncate w-full">{settings.insurance.certificateName}</span>
              ) : (
                 <span className="text-slate-400"></span>
              )}
            </div>
            {settings.insurance.certificateUrl ? (
              <button 
                onClick={clearFile}
                className="bg-indigo-600 text-white text-[12px] font-normal px-4 py-2 rounded-lg hover:bg-indigo-700 transition-all"
              >
                Delete
              </button>
            ) : (
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="bg-indigo-600 text-white text-[12px] font-normal px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition-all"
              >
                {uploading ? 'Uploading...' : 'Upload'}
              </button>
            )}
            <input 
              type="file" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleFileChange}
              accept=".pdf,.doc,.docx,image/*"
            />
          </div>
        </div>
      </div>

      <div className="mt-12 mb-6 max-w-4xl flex justify-center">
        <button 
          onClick={onSave}
          disabled={saving}
          className="w-full max-w-md bg-blue-600 hover:bg-blue-700 text-white text-[14px] py-3 rounded-xl shadow-lg shadow-blue-100 transition-all disabled:opacity-60 text-center font-semibold"
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </div>
  );
};

export const NotificationSettings: React.FC<ComponentProps> = ({ settings, updateSetting, onSave, saving }) => (
  <div className="bg-white text-slate-800 animate-in fade-in duration-300 min-h-[500px]">
    <p className="text-[12px] text-slate-600 mb-6">
      Individual user email notification settings are managed in the <span className="underline cursor-pointer text-indigo-600">User Management</span> area.
    </p>

    <div className="space-y-6 max-w-2xl ml-0 md:ml-8">
      {[
        { id: 'vehicleDefect', label: "Vehicle defect email notifications:" },
        { id: 'assetDefect', label: "Asset defect email notifications:" },
        { id: 'maintenanceReminder', label: "Maintenance reminder notifications:" },
        { id: 'newTrailer', label: "New trailer added notifications:" }
      ].map((item) => {
        const isEnabled = settings.notifications[item.id];
        return (
          <div key={item.id} className="flex items-center gap-4">
            <label className="w-64 text-right text-[12px] text-slate-700 shrink-0">{item.label}</label>
            <ToggleSwitch 
              enabled={isEnabled}
              onChange={() => {
                updateSetting('notifications', item.id, !isEnabled);
              }}
            />
          </div>
        );
      })}
    </div>
    
    <div className="mt-12 mb-6 max-w-2xl flex justify-center">
        <button 
          onClick={onSave}
          disabled={saving}
          className="w-full max-w-md bg-blue-600 hover:bg-blue-700 text-white text-[14px] py-3 rounded-xl shadow-lg shadow-blue-100 transition-all disabled:opacity-60 text-center font-semibold"
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
    </div>
  </div>
);

export const DvsaSettings: React.FC<ComponentProps> = ({ settings, updateSetting, onSave, saving }) => {
  const [isEditing, setIsEditing] = React.useState(false);

  const handleSave = async () => {
    await onSave();
    if (!saving) setIsEditing(false);
  };

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <SettingsSection 
        title="DVSA Earned Recognition" 
        description="Commencement and status details for the ER scheme."
        action={
          isEditing ? (
            <div className="flex gap-2">
              <button onClick={() => setIsEditing(false)} className="px-4 py-1.5 text-[10px] font-normal text-black hover:bg-slate-100 rounded-lg uppercase tracking-widest transition-all">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-5 py-1.5 bg-indigo-600 text-white rounded-lg text-[10px] font-normal uppercase tracking-widest hover:bg-indigo-700 shadow-md shadow-indigo-100 transition-all disabled:opacity-50">
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          ) : (
            <button onClick={() => setIsEditing(true)} className="px-5 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-lg text-[10px] font-normal uppercase tracking-widest hover:bg-slate-50 shadow-sm transition-all">Edit</button>
          )
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { id: 'joiningPeriod', label: 'Joining period' },
            { id: 'joiningYear', label: 'Joining year' },
            { id: 'commencementDate', label: 'Commencement date', type: 'date' },
            { id: 'operatorId', label: 'Operator ID', special: true }
          ].map((item) => (
            <div key={item.id} className="p-5 bg-white border border-slate-200 rounded-xl">
              <p className="text-[10px] font-semibold text-slate-700 uppercase tracking-widest mb-1">{item.label}</p>
              {isEditing ? (
                <input 
                  type={item.type || 'text'}
                  value={settings.dvsa[item.id]}
                  onChange={(e) => updateSetting('dvsa', item.id, e.target.value)}
                  className={`text-lg font-normal bg-transparent w-full outline-none ${item.special ? 'text-indigo-600' : 'text-slate-900'}`}
                />
              ) : (
                <div className={`text-lg font-normal truncate ${item.special ? 'text-indigo-600' : 'text-slate-900'}`}>
                  {settings.dvsa[item.id] || '-'}
                </div>
              )}
            </div>
          ))}
        </div>
      </SettingsSection>
    </div>
  );
};

export const SystemMessageSettings: React.FC<ComponentProps> = ({ settings, updateSetting, onSave, saving }) => (
  <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <SettingsSection title="Dynamic System Messages" description="Configure templates for system-generated alerts and status updates.">
      <div className="space-y-6">
        {[
          { id: 'statusUpdate', label: 'Setting Update Template', hint: 'Available tokens: {user}' },
          { id: 'alertNote', label: 'Critical Alert Template', hint: 'Available tokens: {details}' },
          { id: 'maintenanceNotice', label: 'Maintenance Notice Template', hint: 'Available tokens: {date}' }
        ].map((item) => (
          <div key={item.id} className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] font-normal text-slate-900 uppercase tracking-widest">{item.label}</label>
              <span className="text-[9px] font-normal text-indigo-400 italic">{item.hint}</span>
            </div>
            <textarea 
              rows={2}
              value={settings.systemMessages?.[item.id] || ''}
              onChange={(e) => updateSetting('systemMessages', item.id, e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-5 py-4 text-sm font-normal text-slate-700 outline-none focus:border-indigo-500 transition-all shadow-none resize-none"
            />
          </div>
        ))}
      </div>
    </SettingsSection>
  </div>
);
