const fs = require('fs');
const file = 'src/components/settings/SettingsComponents.tsx';
const lines = fs.readFileSync(file, 'utf8').split('\n');
const start = lines.findIndex(l => l.includes('export const InsuranceSettings'));
const end = lines.findIndex(l => l.includes('export const DvsaSettings'));

const content = `const ToggleSwitch = ({ enabled, onChange }: { enabled: boolean, onChange: () => void }) => {
  return (
    <div 
      onClick={onChange}
      className={\`w-[124px] h-[34px] flex items-center cursor-pointer select-none transition-colors border \${enabled ? 'border-[#1e3a5f]' : 'border-slate-300'}\`}
    >
      {enabled ? (
        <>
          <div className="flex-[0.65] h-full bg-[#1e3a5f] text-white flex items-center justify-center text-[12.5px] font-medium tracking-wide">
            Enabled
          </div>
          <div className="flex-[0.35] h-full bg-slate-200 border-l border-[#1e3a5f] shadow-[inset_1px_0_2px_rgba(0,0,0,0.1)]">
          </div>
        </>
      ) : (
        <>
          <div className="flex-[0.35] h-full bg-slate-200 border-r border-slate-300 shadow-[inset_1px_0_2px_rgba(0,0,0,0.1)]">
          </div>
          <div className="flex-[0.65] h-full bg-white text-slate-400 flex items-center justify-center text-[12.5px] font-medium tracking-wide">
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
    <div className="bg-white p-6 sm:p-10 text-slate-800 animate-in fade-in slide-in-from-bottom-4 duration-500 shadow-sm border border-slate-200 min-h-[500px]">
      <p className="text-[13px] text-slate-700 mb-8">
        The below Insurance Information will display in the Report Incident section on the app.
      </p>

      <div className="space-y-6 max-w-2xl ml-0 md:ml-12">
        {[
          { id: 'company', label: 'Insurance company:' },
          { id: 'telephone', label: 'Telephone number:' },
          { id: 'policyNumber', label: 'Policy number:' },
          { id: 'policyName', label: 'Policy name:' }
        ].map((item) => (
          <div key={item.id} className="flex items-center gap-6">
            <label className="w-56 text-right text-[13px] text-slate-700 shrink-0">{item.label}</label>
            <input 
              type="text" 
              value={settings.insurance[item.id] || ''} 
              onChange={(e) => updateSetting('insurance', item.id, e.target.value)}
              className="flex-1 bg-white border border-slate-200 px-3 py-2 text-[13px] text-slate-700 outline-none max-w-[280px]" 
            />
          </div>
        ))}
        
        <div className="flex items-center gap-6">
          <label className="w-56 text-right text-[13px] text-slate-700 shrink-0">Upload insurance certificate:</label>
          <div className="flex-1 flex gap-3 h-[38px] max-w-[380px]">
            <div className="flex-1 bg-slate-50 border border-slate-200 px-3 py-2 text-[13px] text-slate-700 flex items-center overflow-hidden max-w-[280px]">
              {settings.insurance.certificateName ? (
                <span className="truncate w-full">{settings.insurance.certificateName}</span>
              ) : (
                 <span className="text-slate-400"></span>
              )}
            </div>
            {settings.insurance.certificateUrl ? (
              <button 
                onClick={clearFile}
                className="bg-[#1e3a5f] text-white text-[13px] font-medium px-6 hover:bg-opacity-90 transition-colors"
              >
                Delete
              </button>
            ) : (
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="bg-[#1e3a5f] text-white text-[13px] font-medium px-6 hover:bg-opacity-90 disabled:opacity-50 transition-colors"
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

      <div className="mt-16 mb-4 max-w-2xl ml-0 md:ml-12 flex">
        <div className="w-56 shrink-0 gap-6"></div>
        <div className="pl-6 w-full max-w-[280px] flex">
          <button 
            onClick={onSave}
            disabled={saving}
            className="w-full bg-[#1e3a5f] hover:bg-[#152a45] text-white text-[14px] py-3 rounded-sm shadow-sm transition-all disabled:opacity-50 text-center font-medium"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const NotificationSettings: React.FC<ComponentProps> = ({ settings, updateSetting, onSave, saving }) => (
  <div className="bg-white p-6 sm:p-10 text-slate-800 animate-in fade-in slide-in-from-bottom-4 duration-500 shadow-sm border border-slate-200 min-h-[500px]">
    <p className="text-[13px] text-slate-700 mb-10">
      Individual user email notification settings are managed in the <span className="underline cursor-pointer text-[#1e3a5f]">User Management</span> area.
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
            <label className="w-64 text-right text-[13px] text-slate-700 shrink-0">{item.label}</label>
            <ToggleSwitch 
              enabled={isEnabled}
              onChange={() => {
                updateSetting('notifications', item.id, !isEnabled);
                setTimeout(() => onSave(), 0);
              }}
            />
          </div>
        );
      })}
    </div>
  </div>
);

`;

if (start >= 0 && end > start) {
  lines.splice(start, end - start, content);
  fs.writeFileSync(file, lines.join('\n'));
} else {
  console.log("Could not find boundaries");
}
