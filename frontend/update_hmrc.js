const fs = require('fs');
const file = 'src/components/settings/SettingsComponents.tsx';
const lines = fs.readFileSync(file, 'utf8').split('\n');
const start = lines.findIndex(l => l.includes('export const HmrcSettings'));
const end = lines.findIndex(l => l.includes('export const FuelSettings'));

const content = `const formatDate = (v: any) => {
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
    <div className="bg-white p-6 sm:p-10 text-slate-800 animate-in fade-in slide-in-from-bottom-4 duration-500 shadow-sm border border-slate-200 min-h-[500px] relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <p className="text-[13px] text-slate-700 font-medium mb-4">
            UK Tax rates applied to vehicles based on their carbon emissions are stored here. Select the relevant tax year below.
          </p>
          <p className="text-[13px] text-slate-700 font-medium">
            <span className="font-bold">Note:</span> previous tax years cannot be edited.
          </p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="border border-[#1e3a5f] text-[#1e3a5f] bg-white px-4 py-2 text-[13px] font-medium hover:bg-slate-50 transition-colors shrink-0">
          Add new tax year
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="py-4 px-2 text-[13px] font-bold text-slate-800 w-1/4">Date</th>
              <th className="py-4 px-2 text-[13px] font-bold text-slate-800 w-1/4">Last Edited By</th>
              <th className="py-4 px-2 text-[13px] font-bold text-slate-800 w-1/4">Tax Year</th>
              <th className="py-4 px-2 text-[13px] font-bold text-slate-800 w-1/4">Details</th>
            </tr>
          </thead>
          <tbody>
            {taxYears.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-[13px] text-slate-500">No tax years added yet.</td>
              </tr>
            ) : (
              taxYears.map((item: any, idx: number) => (
                <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-4 px-2 text-[13px] text-slate-700">{formatDate(item.date)}</td>
                  <td className="py-4 px-2 text-[13px] text-slate-700">{item.lastEditedBy}</td>
                  <td className="py-4 px-2 text-[13px] text-slate-700">{item.year}</td>
                  <td className="py-4 px-2 text-[13px] text-[#1e3a5f] font-medium cursor-pointer hover:underline">View</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 z-[999] flex items-center justify-center animate-in fade-in duration-200">
          <div className="bg-white shadow-xl w-full max-w-lg min-h-[400px] flex flex-col animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center px-6 py-4 border-b border-[#1e3a5f]">
              <h2 className="text-[18px] text-[#1e3a5f] font-semibold">Add New Tax Year</h2>
              <button onClick={() => { setShowModal(false); setSelectedYear(''); setDropdownOpen(false); }} className="text-[#1e3a5f] hover:opacity-70 p-1">
                <X size={20} className="stroke-[2]" />
              </button>
            </div>
            
            <div className="p-8 flex-1">
              <div className="flex items-start gap-4 mb-48">
                <label className="text-[14px] text-slate-700 w-24 shrink-0 mt-2">Tax year*:</label>
                
                <div className="relative w-full max-w-[280px]">
                  <div onClick={() => setDropdownOpen(!dropdownOpen)} className="border border-slate-300 w-full flex justify-between items-center cursor-pointer bg-white">
                    <span className={\`px-3 py-2 text-[14px] \${selectedYear ? 'text-slate-800' : 'text-slate-500'}\`}>{selectedYear || 'Select'}</span>
                    <div className="bg-zinc-600 self-stretch px-3 flex items-center justify-center">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>
                    </div>
                  </div>

                  {dropdownOpen && (
                    <div className="absolute top-full left-0 right-0 border border-slate-300 bg-white mt-1 shadow-lg z-50">
                      <div className="p-2 border-b border-slate-200 relative">
                        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-3 pr-8 py-2 border border-slate-300 text-[13px] outline-none" />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                        </div>
                      </div>
                      <div className="max-h-48 overflow-y-auto custom-scrollbar">
                        <div className="px-4 py-2.5 text-[14px] text-slate-700 hover:bg-slate-100 cursor-pointer" onClick={() => { setSelectedYear(''); setDropdownOpen(false); }}>Select</div>
                        {filteredYears.map(yr => (
                          <div key={yr} className="px-4 py-2.5 text-[14px] text-slate-800 hover:bg-slate-100 cursor-pointer" onClick={() => { setSelectedYear(yr); setDropdownOpen(false); }}>{yr}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end px-8 py-6 mb-2">
               <button onClick={handleAddYear} disabled={!selectedYear || saving} className="bg-[#1e3a5f] text-white px-8 py-2 font-medium hover:bg-opacity-90 disabled:opacity-50">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

`;
lines.splice(start, end - start, content);
fs.writeFileSync(file, lines.join('\n'));
