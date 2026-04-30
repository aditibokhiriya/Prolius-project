const fs = require('fs');
const file = 'c:/Users/ASUS/Downloads/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc (1)/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc/frontend/src/pages/VehicleProfileEdit.tsx';
let content = fs.readFileSync(file, 'utf8');

if (!content.includes('── Modals ──')) {
  const modalsJSX = `
      {/* ── Modals ── */}
      {activeModal?.type === 'History' && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="text-[16px] font-medium text-slate-800">{activeModal.title}</h3>
              <button type="button" onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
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
              <button type="button" onClick={() => setActiveModal(null)} className="px-8 py-2 border border-slate-300 rounded hover:bg-slate-50 text-[13px] text-slate-700">Close</button>
            </div>
          </div>
        </div>
      )}

      {activeModal?.type === 'Edit' && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="text-[16px] font-medium text-slate-800">{activeModal.title}</h3>
              <button type="button" onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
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
                    <button type="button" onClick={() => { setModalData(modalData.filter((_, idx) => idx !== i)); }} className="text-slate-400 hover:text-rose-500 p-1"><Trash2 size={14}/></button>
                  </div>
                </div>
              ))}
              <div className="flex justify-end mt-2">
                <button type="button" onClick={() => setModalData([...modalData, { monthlyCost: '', fromDate: '', toDate: '', isContinuous: false }])} className="px-5 py-2 bg-[#1e3a5f] text-white rounded text-[13px] hover:bg-[#152e4d] transition-colors">+ Add</button>
              </div>
            </div>
            <div className="flex border-t border-slate-200">
              <button type="button" onClick={() => setActiveModal(null)} className="flex-1 py-3 text-slate-700 bg-white hover:bg-slate-50 border-r border-slate-200 text-[14px]">Cancel</button>
              <button type="button" onClick={() => { set(activeModal.field, modalData); setActiveModal(null); }} className="flex-1 py-3 bg-[#1e3a5f] text-white hover:bg-[#152e4d] text-[14px]">Save</button>
            </div>
          </div>
        </div>
      )}
`;

  // Find the exact line "  );\n};\n\nexport default VehicleProfileEdit;"
  content = content.replace("  );\n};\n\nexport default VehicleProfileEdit;", modalsJSX + "\n  );\n};\n\nexport default VehicleProfileEdit;");
  fs.writeFileSync(file, content);
  console.log("Appended successfully");
} else {
  console.log("Modals already exist.");
}
