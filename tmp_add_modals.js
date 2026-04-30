const fs = require('fs');
const file = 'c:/Users/ASUS/Downloads/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc (1)/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc/frontend/src/pages/VehicleProfileEdit.tsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Add missing imports
if (!content.includes('FileSearch')) {
  content = content.replace(/import \{([^}]+)\} from 'lucide-react';/, "import { $1, FileSearch, FileEdit } from 'lucide-react';");
}

// 2. Add Modal States at the top of the component
const stateHooks = `
  const [activeModal, setActiveModal] = useState<null | { type: 'History' | 'Edit', field: 'insuranceCostsHistory' | 'taxCostsHistory', title: string }>(null);
  const [modalData, setModalData] = useState<any[]>([]);
`;

if (!content.includes('activeModal')) {
  content = content.replace(/const \[saveMsg, setSaveMsg\] = useState\(''\);/, `const [saveMsg, setSaveMsg] = useState('');${stateHooks}`);
}

// 3. Convert all `?? ''` to `|| ''` inside Numeric fields to eliminate empty "0"s when clearing
content = content.replace(/value=\{form\.([a-zA-Z0-9_]+) \?\? ''\}/g, "value={form.$1 || ''}");

// 4. Update the "Monthly insurance cost per vehicle" and "Monthly vehicle tax" JSX blocks
const insuranceJSX = `<FR label="Monthly insurance cost per vehicle">
            <div className="flex items-center gap-1">
              <span className="px-2 py-2 bg-slate-100 border border-slate-200 rounded-l text-[13px] text-slate-600">£</span>
              <input type="number" value={form.monthlyInsuranceCost || ''} onChange={e => set('monthlyInsuranceCost', e.target.value)} className={inp + " rounded-l-none"} />
              <button onClick={() => { setModalData(form.insuranceCostsHistory || []); setActiveModal({ type: 'History', field: 'insuranceCostsHistory', title: 'Vehicle Insurance Cost History' }); }} className="p-1.5 ml-2 text-slate-500 hover:text-blue-600"><FileSearch size={16} /></button>
              <button onClick={() => { setModalData(form.insuranceCostsHistory || []); setActiveModal({ type: 'Edit', field: 'insuranceCostsHistory', title: 'Insurance Costs' }); }} className="p-1.5 text-slate-500 hover:text-blue-600"><FileEdit size={16} /></button>
            </div>
          </FR>`;

const taxJSX = `<FR label="Monthly vehicle tax">
            <div className="flex items-center gap-1">
              <span className="px-2 py-2 bg-slate-100 border border-slate-200 rounded-l text-[13px] text-slate-600">£</span>
              <input type="number" value={form.monthlyVehicleTax || ''} onChange={e => set('monthlyVehicleTax', e.target.value)} className={inp + " rounded-l-none"} />
              <button onClick={() => { setModalData(form.taxCostsHistory || []); setActiveModal({ type: 'History', field: 'taxCostsHistory', title: 'Vehicle Tax Cost History' }); }} className="p-1.5 ml-2 text-slate-500 hover:text-blue-600"><FileSearch size={16} /></button>
              <button onClick={() => { setModalData(form.taxCostsHistory || []); setActiveModal({ type: 'Edit', field: 'taxCostsHistory', title: 'Tax Costs' }); }} className="p-1.5 text-slate-500 hover:text-blue-600"><FileEdit size={16} /></button>
            </div>
          </FR>`;

// Replace existing blocks
content = content.replace(/<FR label="Monthly insurance cost per vehicle">[\s\S]*?<\/FR>/, insuranceJSX);
content = content.replace(/<FR label="Monthly vehicle tax">[\s\S]*?<\/FR>/, taxJSX);

// 5. Append Modals JSX before the final outer closing div </div>
const modalsJSX = `
      {/* ── Modals ── */}
      {activeModal?.type === 'History' && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="text-[16px] font-medium text-slate-800">{activeModal.title}</h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600">
                    <th className="font-medium py-2">Monthly Cost £</th>
                    <th className="font-medium py-2">From</th>
                    <th className="font-medium py-2">To</th>
                  </tr>
                </thead>
                <tbody>
                  {modalData.map((row, i) => (
                    <tr key={i} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                      <td className="py-2.5">£ {row.monthlyCost || 0}</td>
                      <td className="py-2.5">{row.fromDate ? new Date(row.fromDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : ''}</td>
                      <td className="py-2.5">{row.isContinuous ? 'Continuous' : (row.toDate ? new Date(row.toDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '')}</td>
                    </tr>
                  ))}
                  {modalData.length === 0 && (
                    <tr><td colSpan={3} className="py-4 text-center text-slate-400">No history available</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-slate-200 flex justify-center">
              <button onClick={() => setActiveModal(null)} className="px-8 py-2 border border-slate-300 rounded hover:bg-slate-50 text-[13px] text-slate-700">Close</button>
            </div>
          </div>
        </div>
      )}

      {activeModal?.type === 'Edit' && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="text-[16px] font-medium text-slate-800">{activeModal.title}</h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[60vh] flex flex-col gap-4">
              {modalData.map((row, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="flex flex-col flex-1 gap-1">
                    {i === 0 && <span className="text-[12px] text-slate-600">Monthly cost*:</span>}
                    <div className="flex">
                      <span className="px-3 py-2 bg-slate-400 text-white border-none rounded-l-sm flex items-center justify-center text-[12px]">£</span>
                      <input type="number" value={row.monthlyCost || ''} onChange={e => { const d = [...modalData]; d[i].monthlyCost = e.target.value; setModalData(d); }} className="w-full px-3 py-2 border border-slate-200 rounded-r-sm text-[13px] outline-none focus:border-blue-400" />
                    </div>
                  </div>
                  <div className="flex flex-col flex-1 gap-1">
                    {i === 0 && <span className="text-[12px] text-slate-600">From*:</span>}
                    <input type="date" value={row.fromDate ? row.fromDate.split('T')[0] : ''} onChange={e => { const d = [...modalData]; d[i].fromDate = e.target.value; setModalData(d); }} className="w-full px-3 py-2 border border-slate-200 rounded-sm text-[13px] outline-none focus:border-blue-400" />
                  </div>
                  <div className="flex flex-col flex-1 gap-1">
                    {i === 0 && <span className="text-[12px] text-slate-600">To*:</span>}
                    <input type="date" disabled={row.isContinuous} value={row.toDate ? row.toDate.split('T')[0] : ''} onChange={e => { const d = [...modalData]; d[i].toDate = e.target.value; setModalData(d); }} className="w-full px-3 py-2 border border-slate-200 rounded-sm text-[13px] outline-none focus:border-blue-400 disabled:bg-slate-50 disabled:text-slate-400" />
                  </div>
                  <div className="flex items-center gap-2 pt-2 min-w-[140px]">
                    <label className="flex items-center gap-2 cursor-pointer text-[12px] text-slate-600">
                      <input type="checkbox" checked={row.isContinuous || false} onChange={e => { const d = [...modalData]; d[i].isContinuous = e.target.checked; if(e.target.checked) d[i].toDate = ''; setModalData(d); }} className="rounded border-slate-300" />
                      Cost is continuous
                    </label>
                    <button onClick={() => { setModalData(modalData.filter((_, idx) => idx !== i)); }} className="text-slate-400 hover:text-rose-500 p-1"><Trash2 size={14}/></button>
                  </div>
                </div>
              ))}
              <div className="flex justify-end mt-2">
                <button onClick={() => setModalData([...modalData, { monthlyCost: '', fromDate: '', toDate: '', isContinuous: false }])} className="px-5 py-2 bg-blue-900 text-white rounded-[2px] text-[13px] hover:bg-blue-800 transition-colors">+ Add</button>
              </div>
            </div>
            <div className="flex border-t border-slate-200">
              <button onClick={() => setActiveModal(null)} className="flex-1 py-3 text-slate-700 bg-white hover:bg-slate-50 border-r border-slate-200 text-[14px]">Cancel</button>
              <button onClick={() => { set(activeModal.field, modalData); setActiveModal(null); }} className="flex-1 py-3 bg-blue-900 text-white hover:bg-blue-800 text-[14px]">Save</button>
            </div>
          </div>
        </div>
      )}
`;

if (!content.includes('── Modals ──')) {
  content = content.replace(/(<\/div>\s*)$/, modalsJSX + '\n$1');
}

fs.writeFileSync(file, content);
console.log('Modals and icons added successfully!');
