import React, { useState, useEffect } from 'react';
import { Plus, X, Loader2 } from 'lucide-react';
import { api } from '../../utils/api';
import { df } from './AssetDetailsHelpers';
import { SingleDatePicker } from '../VehicleDetails/DateRangePicker';

interface AssignmentTabProps {
  asset: any;
  assignments: any[];
  load: () => Promise<void>;
  assetId: string;
}

const AssignmentTab: React.FC<AssignmentTabProps> = ({ asset, assignments, load, assetId }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [assignForm, setAssignForm] = useState({ division: 'Transport', region: 'Selby', location: 'Depot A', fromDate: '', toDate: '', addedBy: 'System User' });
  const [divisions, setDivisions] = useState<string[]>(['Transport','Logistics','Operations','Maintenance','Admin']);
  const [regions, setRegions] = useState<string[]>(['Selby','West Thurrock','Widnes','Hebburn','Newport','North','South','East','West']);
  const [locations] = useState<string[]>(['Depot A','Depot B','Site 1','Site 2','Head Office','Yard 1']);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    api.get('/asset-search/filters').then(opts => {
      if (opts.regions?.length) setRegions(opts.regions);
      if (opts.divisions?.length) setDivisions(opts.divisions);
    }).catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await api.post('/asset-assignments', { ...assignForm, assetId, assetNumber: asset?.assetNumber });
      await load();
      setShowAddModal(false);
      setAssignForm({ division: 'Transport', region: 'Selby', location: 'Depot A', fromDate: '', toDate: '', addedBy: 'System User' });
    } catch (err) { console.error(err); }
    finally { setIsSaving(false); }
  };

  return (
    <div className="animate-in fade-in flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-normal text-slate-600">Assignment History</span>
        <button onClick={() => setShowAddModal(true)}
          className="h-[38px] px-5 bg-indigo-600 text-white rounded-lg text-[13px] font-normal hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-sm">
          <Plus size={14} /> Add assignment
        </button>
      </div>

      {/* Table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <table className="vd-table">
          <thead>
            <tr>
              {['Division','Region','Location','From Date','To Date','Added By'].map(h => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {assignments.length === 0 ? (
              <tr>
                <td>{asset.division || 'Unassigned'}</td>
                <td>{asset.region || ''}</td>
                <td>{asset.location || ''}</td>
                <td className="whitespace-nowrap">{df(asset.dateAdded || asset.createdAt)}</td>
                <td>On-going</td>
                <td>{asset.createdBy || 'System'}</td>
              </tr>
            ) : assignments.map((r, i) => (
              <tr key={i}>
                <td className="whitespace-nowrap">{r.division}</td>
                <td className="whitespace-nowrap">{r.region}</td>
                <td className="whitespace-nowrap">{r.location}</td>
                <td className="whitespace-nowrap">{df(r.fromDate)}</td>
                <td className="whitespace-nowrap">{df(r.toDate) || 'On-going'}</td>
                <td className="whitespace-nowrap">{r.addedBy || 'System User'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="text-[15px] font-normal text-slate-800">Add New Assignment</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700"><X size={20}/></button>
            </div>
            <form onSubmit={handleSave} className="p-8 flex flex-col gap-5">
              <div className="flex items-center gap-4">
                <label className="w-28 text-[13px] text-slate-600">Division:</label>
                <select required value={assignForm.division} onChange={e => setAssignForm({...assignForm, division: e.target.value})}
                  className="flex-1 px-3 py-2.5 border border-slate-200 rounded-lg text-[13px] outline-none focus:border-indigo-400">
                  {divisions.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-4">
                <label className="w-28 text-[13px] text-slate-600">Region:</label>
                <select required value={assignForm.region} onChange={e => setAssignForm({...assignForm, region: e.target.value})}
                  className="flex-1 px-3 py-2.5 border border-slate-200 rounded-lg text-[13px] outline-none focus:border-indigo-400">
                  {regions.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-4">
                <label className="w-28 text-[13px] text-slate-600">Location:</label>
                <select value={assignForm.location} onChange={e => setAssignForm({...assignForm, location: e.target.value})}
                  className="flex-1 px-3 py-2.5 border border-slate-200 rounded-lg text-[13px] outline-none focus:border-indigo-400">
                  {locations.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-4">
                <label className="w-28 text-[13px] text-slate-600">From Date*:</label>
                <div className="flex-1">
                  <SingleDatePicker value={assignForm.fromDate} onChange={v => setAssignForm({...assignForm, fromDate: v})} placeholder="Select date" />
                </div>
              </div>
              <div className="flex items-center gap-4">
                <label className="w-28 text-[13px] text-slate-600">To Date:</label>
                <div className="flex-1">
                  <SingleDatePicker value={assignForm.toDate} onChange={v => setAssignForm({...assignForm, toDate: v})} placeholder="Select date" />
                </div>
              </div>
              <div className="flex gap-3 mt-4 justify-center">
                <button type="button" onClick={() => setShowAddModal(false)}
                  className="px-10 py-2.5 border border-slate-200 rounded-lg text-[13px] font-normal text-slate-600 hover:bg-slate-50 transition-all">Cancel</button>
                <button type="submit" disabled={isSaving || !assignForm.fromDate}
                  className="px-10 py-2.5 bg-indigo-600 text-white rounded-lg text-[13px] font-normal hover:bg-indigo-700 transition-all disabled:opacity-60 flex items-center gap-2">
                  {isSaving && <Loader2 size={13} className="animate-spin" />} Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignmentTab;
