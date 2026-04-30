
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { api } from '../utils/api';

const dv = (v: any) => { if (!v) return ''; const s = String(v).trim(); return (!s || s === 'undefined' || s === 'null') ? '' : s; };
const df = (v: any) => { if (!v) return ''; try { const x = new Date(v); return isNaN(x.getTime()) ? '' : x.toLocaleDateString('en-GB'); } catch { return ''; } };

const Row = ({ label, value, color }: { label: string; value: any; color?: string }) => {
  const val = dv(value);
  if (!val) return null;
  return (
    <div className="flex items-center border-b border-zinc-100 last:border-0 hover:bg-indigo-50/20 transition-all">
      <span className="w-[200px] shrink-0 px-4 py-2.5 text-[12px] font-normal text-slate-800">{label}</span>
      <span className={`flex-1 px-4 py-2.5 text-[12px] font-normal ${color || 'text-slate-800'}`}>{val}</span>
    </div>
  );
};

const Sec = ({ title, bg, children }: { title: string; bg: string; children: React.ReactNode }) => (
  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
    <div className={`px-5 py-3 border-b border-slate-100 ${bg}`}>
      <h2 className="text-[11px] font-semibold uppercase tracking-widest">{title}</h2>
    </div>
    {children}
  </div>
);

const statusColor = (s: string) => {
  const v = (s || '').toLowerCase();
  if (v === 'reported')            return 'text-rose-600';
  if (v === 'under investigation') return 'text-amber-600';
  if (v === 'allocated')           return 'text-indigo-600';
  if (v === 'closed')              return 'text-slate-500';
  return 'text-slate-600';
};

const IncidentDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [incident, setIncident] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    api.get(`/incidents/${id}`)
      .then(data => setIncident(data))
      .catch(err => console.error(err))
      .finally(() => setIsLoading(false));
  }, [id]);

  if (isLoading) return (
    <div className="flex-1 flex items-center justify-center min-h-[400px]">
      <Loader2 size={28} className="animate-spin text-indigo-400" />
    </div>
  );

  if (!incident) return (
    <div className="flex-1 flex items-center justify-center min-h-[400px]">
      <p className="text-[13px] text-zinc-400">Incident not found.</p>
    </div>
  );

  const reg = incident.registration || incident.targetId?.registrationNumber || '';

  return (
    <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">

      {/* Toolbar */}
      <div className="flex items-center justify-between bg-white px-5 py-3 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-all">
            <ArrowLeft size={16} />
          </button>
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
            Home &rsaquo; Reported Incidents &rsaquo; {incident.incidentNumber || id}
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Registration',    value: reg,                                                    color: 'from-indigo-500 to-indigo-600' },
          { label: 'Incident Type',   value: incident.incidentType,                                  color: 'from-rose-500 to-rose-600' },
          { label: 'Incident Status', value: incident.status,                                        color: 'from-amber-500 to-orange-500' },
          { label: 'Severity',        value: incident.severity,                                      color: 'from-violet-500 to-purple-600' },
        ].map((c, i) => (
          <div key={i} className={`bg-gradient-to-br ${c.color} rounded-xl px-4 py-3 text-white shadow-md`}>
            <p className="text-[10px] font-normal uppercase tracking-widest text-white/70 mb-1">{c.label}</p>
            <p className="text-[15px] font-normal text-white leading-tight">{c.value || '—'}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Incident Details */}
        <Sec title="Incident Details" bg="bg-indigo-50 text-indigo-700">
          <Row label="Incident Number"   value={incident.incidentNumber} />
          <Row label="Registration"      value={reg} color="text-indigo-600" />
          <Row label="Incident Type"     value={incident.incidentType} />
          <Row label="Incident Category" value={incident.incidentCategory} />
          <Row label="Description"       value={incident.description} />
          <Row label="Location"          value={incident.location} />
          <Row label="Incident Date"     value={df(incident.date)} />
          <Row label="Time"              value={incident.time} />
          <Row label="Severity"          value={incident.severity} />
          <Row label="Status"            value={incident.status} color={statusColor(incident.status)} />
          <Row label="Allocated To"      value={incident.allocatedTo} />
          <Row label="Driver Name"       value={incident.driverName} />
          <Row label="Driver Licence"    value={incident.driverLicence} />
          <Row label="Reported By"       value={incident.reportedBy?.username} />
          <Row label="Created Date"      value={df(incident.createdAt)} />
        </Sec>

        {/* Impact & Response */}
        <div className="flex flex-col gap-3">
          <Sec title="Impact & Injuries" bg="bg-rose-50 text-rose-700">
            <Row label="Injuries Reported"    value={incident.injuriesReported} />
            <Row label="Injury Details"       value={incident.injuryDetails} />
            <Row label="Damage Reported"      value={incident.damageReported} />
            <Row label="Damage Details"       value={incident.damageDetails} />
            <Row label="Third Party Involved" value={incident.thirdPartyInvolved} />
            <Row label="Third Party Details"  value={incident.thirdPartyDetails} />
            <Row label="Witness Details"      value={incident.witnessDetails} />
          </Sec>
          <Sec title="Police & Emergency" bg="bg-amber-50 text-amber-700">
            <Row label="Police Attended"    value={incident.policeAttended} />
            <Row label="Police Reference"   value={incident.policeReference} />
            <Row label="Ambulance Attended" value={incident.ambulanceAttended} />
          </Sec>
          <Sec title="Actions & Costs" bg="bg-emerald-50 text-emerald-700">
            <Row label="Actions Taken"        value={incident.actionsTaken} />
            <Row label="Preventive Measures"  value={incident.preventiveMeasures} />
            <Row label="Estimated Cost"       value={incident.estimatedCost !== undefined ? `£${incident.estimatedCost}` : ''} />
            <Row label="Actual Cost"          value={incident.actualCost !== undefined ? `£${incident.actualCost}` : ''} />
            <Row label="Insurance Claim"      value={incident.insuranceClaim} />
            <Row label="Claim Reference"      value={incident.claimReference} />
          </Sec>
        </div>
      </div>

      {/* History */}
      {(incident.history || []).length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100 bg-slate-50">
            <h2 className="text-[11px] font-semibold text-slate-600 uppercase tracking-widest">Incident History</h2>
          </div>
          <div className="divide-y divide-zinc-50">
            {incident.history.map((h: any, i: number) => (
              <div key={i} className="flex items-start gap-4 px-5 py-4 bg-zinc-50/50">
                <div className="flex-1">
                  <p className="text-[12px] font-normal text-slate-700">
                    <span className="text-indigo-600">{h.user || 'System'}</span>
                    {' '}{h.action || 'updated incident'}
                    {h.createdAt && <span className="text-zinc-400"> at {new Date(h.createdAt).toLocaleString('en-GB')}</span>}
                  </p>
                  {h.note && <p className="text-[11px] text-zinc-500 mt-1">{h.note}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default IncidentDetails;
