import React, { useState, useRef } from 'react';
import { FileText, X, Plus, Search, Save, Loader2 } from 'lucide-react';
import { api } from '../../utils/api';
import { df } from './AssetDetailsHelpers';
import { DateRangePicker, DateRange, SingleDatePicker } from '../VehicleDetails/DateRangePicker';

interface PlanningTabProps {
  asset: any;
  planningComments: any[];
  load: () => Promise<void>;
  assetId: string;
}

const PlanningTab: React.FC<PlanningTabProps> = ({ asset, planningComments, load, assetId }) => {
  const [commentText, setCommentText] = useState('');
  const [commentFile, setCommentFile] = useState<File | null>(null);
  const [commentFileName, setCommentFileName] = useState('');
  const [savingComment, setSavingComment] = useState(false);
  const [show12Month, setShow12Month] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>({ from: '', to: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveComment = async () => {
    if (!commentText.trim() && !commentFile) return;
    setSavingComment(true);
    try {
      let fileUrl = '';
      if (commentFile) {
        const fd = new FormData();
        fd.append('file', commentFile);
        const res = await api.post('/upload/file', fd);
        fileUrl = res.url || '';
      }
      await api.post(`/asset-planning/${assetId}/comments`, {
        comment: commentText,
        fileName: commentFileName || commentFile?.name || '',
        fileUrl,
        createdBy: 'System User',
      });
      await load();
      setCommentText('');
      setCommentFile(null);
      setCommentFileName('');
    } catch(e) { console.error(e); }
    finally { setSavingComment(false); }
  };

  const EVENTS = [
    { label: 'ADR test',             nextKey: 'adrTest',             lastKey: 'lastAdrTest' },
    { label: 'Annual service',        nextKey: 'annualService',       lastKey: 'lastAnnualService' },
    { label: 'Corrosion Inspection',  nextKey: 'corrosionInspection', lastKey: 'lastCorrosionInspection' },
    { label: 'Laden brake test',      nextKey: 'ladenBrakeTest',      lastKey: 'lastLadenBrakeTest' },
    { label: 'Major wheel service',   nextKey: 'majorWheelService',   lastKey: 'lastMajorWheelService' },
    { label: 'MOT',                   nextKey: 'mot',                 lastKey: 'lastMot' },
    { label: 'PMI',                   nextKey: 'pmi',                 lastKey: 'lastPmi' },
    { label: 'Rubber integrity test', nextKey: 'rubberIntegrityTest', lastKey: 'lastRubberIntegrityTest' },
    { label: 'Service',               nextKey: 'nextService',         lastKey: 'lastService' },
    { label: 'Tank test',             nextKey: 'tankTest',            lastKey: 'lastTankTest' },
  ];

  const filteredEvents = EVENTS.filter(row => {
    if (!dateRange.from) return true;
    const nextDate = asset[row.nextKey] ? new Date(asset[row.nextKey]) : null;
    return nextDate && nextDate >= new Date(dateRange.from + 'T00:00:00');
  });

  return (
    <div className="animate-in fade-in flex flex-col gap-4">
      {/* Filter row — all on one line */}
      <div className="flex items-center gap-3 flex-wrap" style={{ overflow: 'visible' }}>
        <DateRangePicker value={dateRange} onChange={r => setDateRange(r)} onClear={() => setDateRange({ from: '', to: '' })} />
        <button className="h-[38px] w-[38px] bg-indigo-600 text-white rounded-lg flex items-center justify-center hover:bg-indigo-700 transition-all">
          <Search size={15} />
        </button>
        {dateRange.from && (
          <button onClick={() => setDateRange({ from: '', to: '' })}
            className="h-[38px] w-[38px] border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 transition-all">
            <X size={15} />
          </button>
        )}
        <button onClick={() => setShow12Month(true)}
          className="ml-auto h-[38px] px-5 bg-indigo-600 text-white rounded-lg text-[13px] font-normal hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-sm">
          12-month schedule
        </button>
      </div>

      {/* Maintenance event table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <table className="vd-table">
          <thead>
            <tr>
              <th>Maintenance Event</th>
              <th>Expiry / Next Event</th>
              <th>Last Event</th>
            </tr>
          </thead>
          <tbody>
            {filteredEvents.map((row, i) => {
              const nextDate = asset[row.nextKey] ? new Date(asset[row.nextKey]) : null;
              const lastDate = asset[row.lastKey] ? new Date(asset[row.lastKey]) : null;
              const now = new Date();
              const soon = new Date(); soon.setDate(soon.getDate() + 30);
              const isDueSoon = nextDate && nextDate > now && nextDate <= soon;
              const isOverdue = nextDate && nextDate < now;
              const nextStr = nextDate && !isNaN(nextDate.getTime())
                ? nextDate.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) : '';
              const lastStr = lastDate && !isNaN(lastDate.getTime())
                ? lastDate.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) : '';
              return (
                <tr key={row.label}>
                  <td>{row.label}</td>
                  <td className={`whitespace-nowrap ${isOverdue ? 'text-rose-600' : isDueSoon ? 'text-amber-600' : ''}`}>{nextStr}</td>
                  <td className="whitespace-nowrap">{lastStr}</td>
                </tr>
              );
            })}
            {filteredEvents.length === 0 && (
              <tr><td colSpan={3} className="text-center py-8 text-[13px] text-slate-400">No events found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add New Comment */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50">
          <h3 className="text-[13px] font-normal text-slate-700">Add New Comment</h3>
        </div>
        <div className="p-5 flex flex-col gap-3">
          <textarea value={commentText} onChange={e => setCommentText(e.target.value)}
            placeholder="Enter comments here"
            className="w-full px-4 py-3 border border-slate-200 rounded-lg text-[13px] text-slate-700 outline-none focus:border-indigo-400 transition-all resize-none h-24" />

          <div onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${commentFile ? 'border-indigo-300 bg-indigo-50/30' : 'border-slate-200 bg-slate-50/50 hover:border-indigo-300'}`}>
            <p className="text-[14px] font-normal text-slate-400">+Add file</p>
            <p className="text-[11px] font-normal text-slate-300 mt-1">Click or drop your file here to upload</p>
            {commentFile && <p className="text-[12px] text-indigo-600 mt-2">{commentFile.name}</p>}
          </div>
          <input ref={fileInputRef} type="file" className="hidden"
            accept=".gif,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx,.csv,.pdf"
            onChange={e => { const f = e.target.files?.[0]; if(f){ setCommentFile(f); setCommentFileName(f.name); }}} />
          <p className="text-[11px] text-slate-400">(*gif, .jpg, .jpeg, .png, .doc, .docx, .xls, .xlsx, .csv, *.pdf)</p>

          <div className="flex items-center gap-3">
            <input type="text" value={commentFileName} onChange={e => setCommentFileName(e.target.value)}
              placeholder="Enter file name here"
              className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-[13px] text-slate-700 outline-none focus:border-indigo-400 transition-all" />
            <button onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-indigo-600 text-white text-[13px] font-normal rounded-lg hover:bg-indigo-700 transition-all">
              Select file
            </button>
          </div>

          <button onClick={handleSaveComment} disabled={savingComment || (!commentText.trim() && !commentFile)}
            className="px-6 py-2 bg-indigo-600 text-white text-[13px] font-normal rounded-lg hover:bg-indigo-700 transition-all w-fit disabled:opacity-60 flex items-center gap-2">
            {savingComment ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
            {savingComment ? 'Saving...' : 'Save Comment'}
          </button>
        </div>
      </div>

      {/* Planning History */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50">
          <h3 className="text-[13px] font-normal text-slate-700">Planning History</h3>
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

      {/* 12 Month Schedule Modal */}
      {show12Month && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[1000] flex items-center justify-center p-4" onClick={() => setShow12Month(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col border border-slate-200" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-[15px] font-normal text-slate-800">12 Month Schedule</h2>
              <button onClick={() => setShow12Month(false)} className="text-slate-400 hover:text-slate-700"><X size={20}/></button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {(() => {
                const now = new Date();
                const months = Array.from({ length: 12 }, (_, i) => {
                  const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
                  return { label: d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), year: d.getFullYear(), month: d.getMonth(), events: [] as string[] };
                });
                EVENTS.forEach(({ label, nextKey }) => {
                  const val = asset[nextKey];
                  if (!val) return;
                  const d = new Date(val);
                  if (isNaN(d.getTime())) return;
                  const bucket = months.find(m => m.year === d.getFullYear() && m.month === d.getMonth());
                  if (bucket) bucket.events.push(`${label} (${d.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' })})`);
                });
                return (
                  <div className="border border-slate-200 rounded-xl overflow-hidden m-4">
                    <table className="vd-table">
                      <thead><tr><th>Month</th><th>Events</th></tr></thead>
                      <tbody>
                        {months.map((m, i) => (
                          <tr key={i}>
                            <td className="whitespace-nowrap w-[180px] align-top">{m.label}</td>
                            <td>
                              {m.events.length === 0 ? <span className="text-slate-300"></span> : (
                                <div className="flex flex-col gap-0.5">{m.events.map((ev, j) => <span key={j}>{ev}</span>)}</div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>
            <div className="px-6 py-4 border-t border-slate-200 flex justify-center">
              <button onClick={() => setShow12Month(false)}
                className="px-10 py-2.5 border border-slate-200 rounded-lg text-[13px] font-normal text-slate-600 hover:bg-slate-50 transition-all">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlanningTab;
