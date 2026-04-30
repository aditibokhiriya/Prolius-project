import React, { useState, useEffect } from 'react';
import { Row, Sec, df } from './Shared';
import { ClipboardList, X, Loader2 } from 'lucide-react';
import { api } from '../../utils/api';
import { VehicleImagePanel } from './VehicleImagePanel';

const TwelveMonthModal: React.FC<{ vehicleId: string; onClose: () => void }> = ({ vehicleId, onClose }) => {
  const [months, setMonths] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/vehicle-maintenance/schedule/twelve-month?vehicleId=${vehicleId}`)
      .then(data => setMonths(Array.isArray(data) ? data : []))
      .catch(() => setMonths([]))
      .finally(() => setLoading(false));
  }, [vehicleId]);

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[600] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-blue-100">
          <h3 className="text-[14px] font-semibold text-slate-800">12 Month Schedule</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-zinc-100 text-zinc-500 transition-all">
            <X size={16} />
          </button>
        </div>
        <div className="overflow-y-auto flex-1">
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <Loader2 size={24} className="animate-spin text-blue-400" />
            </div>
          ) : months.length === 0 ? (
            <div className="flex items-center justify-center h-40">
              <p className="text-[13px] text-slate-400">No schedule data available</p>
            </div>
          ) : (
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-3 text-left text-[11px] font-bold text-slate-600 uppercase tracking-widest w-[180px]">Month</th>
                  <th className="px-6 py-3 text-left text-[11px] font-bold text-slate-600 uppercase tracking-widest">Events</th>
                </tr>
              </thead>
              <tbody>
                {months.map((m, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                    <td className="px-6 py-4 text-[13px] text-slate-700 border border-slate-100 w-[180px] align-top whitespace-nowrap font-medium">
                      {m.label}
                    </td>
                    <td className="px-6 py-4 text-[13px] text-slate-700 border border-slate-100">
                      {!m.events || m.events.length === 0 ? (
                        <span className="text-slate-300">—</span>
                      ) : (
                        <div className="flex flex-col gap-1">
                          {m.events.map((ev: any, j: number) => (
                            <span key={j} className="text-[12px]">
                              {ev.label} <span className="text-slate-400">({ev.date})</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export const PlanningTab = ({ vehicle, maintSummary, setShow12Month }: {
  vehicle: any;
  maintSummary: any;
  setShow12Month: (v: boolean) => void;
}) => {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="flex gap-5 animate-in fade-in duration-300">
      <div className="flex-1 min-w-0 flex flex-col gap-6">
        <div className="flex items-center justify-between mt-2">
          <p className="text-[13px] text-slate-600">
            Maintenance location: <span className="font-normal text-slate-800">{vehicle.repairMaintenanceLocation || ''}</span>
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-[13px] font-normal hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-sm"
          >
            <ClipboardList size={14} /> 12 Month Schedule
          </button>
        </div>

        <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <table className="vd-table">
            <thead className="bg-indigo-50/50 border-b border-slate-200">
              <tr>
                {['Event Type', 'Next Due', 'Last Done'].map(h => (
                  <th key={h} className="px-6 py-3.5 text-[13px] font-normal text-slate-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {maintSummary?.summary?.length > 0 ? (
                maintSummary.summary.map((ev: any, i: number) => (
                  <tr key={i} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="px-6 py-4 text-[13px] font-normal text-slate-700">{ev.label}</td>
                    <td className={`px-6 py-4 text-[13px] font-normal ${ev.status === 'overdue' ? 'text-rose-600' : ev.status === 'due-soon' ? 'text-amber-600' : 'text-slate-600'}`}>
                      {ev.nextEvent || ''}
                    </td>
                    <td className="px-6 py-4 text-[13px] text-slate-400">{ev.lastEvent || ''}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-[12px] text-slate-400">No planning data available</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Sec title="Maintenance Intervals">
          <Row label="PMI Interval" value={vehicle.pmiInterval} idx={0} />
          <Row label="MOT Interval" value={vehicle.motInterval || '12 months'} idx={1} />
          <Row label="Service Interval" value={`${vehicle.serviceInterval || ''} (${vehicle.serviceIntervalType || ''})`} idx={2} />
          <Row label="Tacho Calibration" value="24 months" idx={3} />
          <Row label="ADR Test Interval" value={vehicle.adrTestInterval} idx={4} />
          <Row label="Cambelt Change Interval" value={vehicle.cambeltChangeInterval} idx={5} />
          <Row label="Laden Brake Test Interval" value={vehicle.ladenBrakeTestInterval} idx={6} />
          <Row label="Tank Test Interval" value={vehicle.tankTestInterval} idx={7} />
        </Sec>

        <Sec title="Last Event Tracking">
          <Row label="Last PMI" value={df(vehicle.lastPMI)} idx={0} />
          <Row label="Last ADR" value={df(vehicle.lastADRTest)} idx={1} />
          <Row label="Last MOT" value={df(vehicle.lastMOT)} idx={2} />
          <Row label="Last Service" value={df(vehicle.lastAnnualService || vehicle.lastMaintenance)} idx={3} />
        </Sec>
      </div>

      <VehicleImagePanel vehicle={vehicle} />

      {showModal && (
        <TwelveMonthModal vehicleId={vehicle._id} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
};
