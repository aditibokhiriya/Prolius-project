const fs = require('fs');
const file = 'src/components/settings/SettingsComponents.tsx';
const lines = fs.readFileSync(file, 'utf8').split('\n');
const start = lines.findIndex(l => l.includes('export const P11DSettings'));
const end = lines.findIndex(l => l.includes('export const InsuranceSettings'));

const content = `export const P11DSettings: React.FC<ComponentProps> = ({ settings, updateSetting, onSave, saving }) => {
  return (
    <div className="bg-white p-6 sm:p-10 text-slate-800 animate-in fade-in slide-in-from-bottom-4 duration-500 shadow-sm border border-slate-200 min-h-[500px]">
      <div className="flex items-center gap-3">
        <input 
          type="checkbox"
          id="p11dFinalise"
          checked={settings?.p11d?.finalised || false}
          onChange={(e) => {
            updateSetting('p11d', 'finalised', e.target.checked);
            // Wait slightly for state update then save
            setTimeout(() => onSave(), 100);
          }}
          className="w-4 h-4 text-[#1e3a5f] bg-white border-slate-300 rounded focus:ring-[#1e3a5f] focus:ring-2 cursor-pointer"
        />
        <label htmlFor="p11dFinalise" className="text-[14px] text-slate-700 cursor-pointer select-none">
          Finalise the P11D Benefits in Kind Report ({settings?.p11d?.taxYear || '2025-2026'})
        </label>
      </div>
    </div>
  );
};

`;
lines.splice(start, end - start, content);
fs.writeFileSync(file, lines.join('\n'));
