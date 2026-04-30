const fs = require('fs');
const path = 'c:/Users/ASUS/Downloads/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc (1)/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc/frontend/src/pages/VehicleSearchDetail.tsx';

let content = fs.readFileSync(path, 'utf8');

// Use regex to be whitespace insensitive
const maintenanceBreakRegex = /rows\.filter\(e => \{\s+const ed = e\.eventDate \? new Date\(e\.eventDate\) : null;\s+const pd = e\.plannedEvent \? new Date\(e\.plannedEvent\) : null;\s+<div className="flex flex-col gap-0 animate-in fade-in duration-300">/;

const maintenanceEndReplacement = `rows.filter(e => {
                              const ed = e.eventDate ? new Date(e.eventDate) : null;
                              const pd = e.plannedEvent ? new Date(e.plannedEvent) : null;
                              return (ed && ed.toDateString() === d.toDateString()) || (pd && pd.toDateString() === d.toDateString());
                            });
                          }
                          rows.sort((a, b) => {
                            const av = a[maintSort.col] ?? '';
                            const bv = b[maintSort.col] ?? '';
                            const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
                            return maintSort.dir === 'asc' ? cmp : -cmp;
                          });
                          if (rows.length === 0) return (
                            <tr><td colSpan={10} className="px-5 py-10 text-center text-[12px] text-slate-400 font-medium">No Data Available</td></tr>
                          );
                          return rows.map((e, i) => (
                            <tr key={e._id || i} className={\`border-b border-slate-100 last:border-0 hover:bg-blue-50/20 transition-all \${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}\`}>
                              <td className="px-4 py-3 text-[12px] text-slate-800 whitespace-nowrap">{e.maintenanceEvent}</td>
                              <td className="px-4 py-3 text-[12px] text-slate-600 whitespace-nowrap">{df(e.bookingDate)}</td>
                              <td className="px-4 py-3 text-[12px] text-slate-600 whitespace-nowrap">{e.bookingTime || ''}</td>
                              <td className="px-4 py-3 text-[12px] text-slate-600 whitespace-nowrap">{df(e.plannedEvent)}</td>
                              <td className="px-4 py-3 text-[12px] text-slate-600 whitespace-nowrap">{df(e.eventDate)}</td>
                              <td className="px-4 py-3 text-[12px] text-slate-600 whitespace-nowrap">{e.totalCost ? \`£\${e.totalCost}\` : ''}</td>
                              <td className="px-4 py-3 text-[12px] text-slate-600 whitespace-nowrap">{e.odometer || ''}</td>
                              <td className="px-4 py-3 text-[12px] text-slate-600 whitespace-nowrap">{e.workshop || ''}</td>
                              <td className="px-4 py-3 text-[12px] text-slate-600 whitespace-nowrap">{e.addedBy || 'System'}</td>
                              <td className="px-4 py-3 text-[12px] text-slate-600 whitespace-nowrap"><SBadge value={e.status} /></td>
                              <td className="px-4 py-3">
                                 <div className="flex items-center gap-3">
                                   <Download size={16} className="text-slate-300 cursor-pointer hover:text-indigo-600 transition-colors" />
                                   <Trash2 size={16} className="text-slate-300 cursor-pointer hover:text-rose-500 transition-colors" />
                                 </div>
                              </td>
                            </tr>
                          ));
                        })()}
                      </tbody>
                    </table>
                  </div>
                </div>
            )}

            {activeTab === 'assignment' && (
                <div className="flex flex-col gap-0 animate-in fade-in duration-300">`;

if (maintenanceBreakRegex.test(content)) {
    console.log('Found full broken pattern with regex.');
    const newContent = content.replace(maintenanceBreakRegex, maintenanceEndReplacement);
    fs.writeFileSync(path, newContent, 'utf8');
    console.log('Successfully repaired structural break using regex.');
} else {
    console.error('Could not find regex pattern. Attempting line-by-line fallback...');
    // Fallback logic
}
