import React, { useState, useMemo, useRef, useEffect } from 'react';
import { df } from './Shared';
import { Plus, Trash2, Download, Search, X, ChevronDown } from 'lucide-react';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import { DateRangePicker, DateRange } from './DateRangePicker';
import { VehicleImagePanel } from './VehicleImagePanel';

const MAINTENANCE_EVENTS = [
  'All events','ADR test','Annual service','Cambelt change','Compressor service',
  'Invertor service','Laden brake test','LOLER test','MOT','PMI',
  'PTO service','Service','Tacho calibration','Tank test','Tax','Maintenance expiry',
];

/* Dropdown that always opens downward, never clipped */
const EventDropdown = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  return (
    <div ref={ref} className="relative" style={{ zIndex: 100 }}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="h-[38px] px-3 pr-8 border border-slate-200 rounded-lg text-[12px] text-slate-700 bg-white min-w-[160px] flex items-center justify-between gap-2 outline-none hover:border-slate-300 transition-all"
      >
        <span className="truncate">{value}</span>
        <ChevronDown size={13} className={`absolute right-2 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div
          className="absolute left-0 bg-white border border-slate-200 rounded-lg shadow-2xl overflow-y-auto"
          style={{ top: '100%', marginTop: 4, minWidth: '100%', maxHeight: 280, zIndex: 9999 }}
        >
          {MAINTENANCE_EVENTS.map(ev => (
            <button
              key={ev}
              type="button"
              onClick={() => { onChange(ev); setOpen(false); }}
              className={`w-full text-left px-4 py-2.5 text-[12px] hover:bg-indigo-50 transition-colors ${value === ev ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-700'}`}
            >
              {ev}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const MaintenanceTab = ({ maintEvents, maintReportDate, setMaintReportDate, setShowAddMaint, deleteMaintenance, vehicle }: {
  maintEvents: any[];
  maintReportDate: string;
  setMaintReportDate: (v: string) => void;
  setShowAddMaint: (v: boolean) => void;
  deleteMaintenance: (id: string) => void;
  vehicle?: any;
}) => {
  const [eventFilter, setEventFilter] = useState('All events');
  const [dateRange, setDateRange] = useState<DateRange>({ from: '', to: '' });

  const filtered = useMemo(() => {
    return maintEvents.filter(e => {
      const matchEvent = eventFilter === 'All events' || e.maintenanceEvent === eventFilter;
      if (!dateRange.from) return matchEvent;
      const from = new Date(dateRange.from + 'T00:00:00').getTime();
      const to   = new Date(dateRange.to   + 'T23:59:59').getTime();
      const checkDate = (d: any) => { if (!d) return false; const t = new Date(d).getTime(); return t >= from && t <= to; };
      const matchDate = checkDate(e.bookingDate) || checkDate(e.eventDate) || checkDate(e.plannedEvent);
      return matchEvent && matchDate;
    });
  }, [maintEvents, eventFilter, dateRange]);

  const exportExcel = () => {
    const rows = filtered.map(e => ({
      'Maintenance Event': e.maintenanceEvent,
      'Booking Date': df(e.bookingDate),
      'Booking Time': e.bookingTime || '',
      'Planned Event': e.plannedEvent ? df(e.plannedEvent) : '',
      'Event Date': df(e.eventDate),
      'Total Cost': e.totalCost ? `£${e.totalCost}` : '',
      'Odometer': e.odometer || '',
      'Workshop': e.workshop || '',
      'Added By': e.addedBy || 'System User',
      'Modified By': e.modifiedBy || 'System User',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Maintenance');
    XLSX.writeFile(wb, 'maintenance_events.xlsx');
  };

  const exportPdf = () => {
    const doc = new jsPDF({ orientation: 'landscape' });
    doc.setFontSize(10);
    doc.text('Maintenance Events', 14, 14);
    let y = 22;
    const headers = ['Event', 'Booking Date', 'Event Date', 'Cost', 'Odometer', 'Workshop'];
    const colWidths = [50, 35, 35, 25, 25, 40];
    let x = 14;
    headers.forEach((h, i) => { doc.setFont('helvetica', 'bold'); doc.text(h, x, y); x += colWidths[i]; });
    y += 6;
    filtered.forEach(e => {
      x = 14;
      const row = [e.maintenanceEvent, df(e.bookingDate), df(e.eventDate), e.totalCost ? `£${e.totalCost}` : '-', String(e.odometer || '-'), e.workshop || '-'];
      doc.setFont('helvetica', 'normal');
      row.forEach((cell, i) => { doc.text(String(cell), x, y); x += colWidths[i]; });
      y += 6;
      if (y > 190) { doc.addPage(); y = 20; }
    });
    doc.save('maintenance_events.pdf');
  };

  return (
    <div className="flex gap-5 animate-in fade-in duration-300" style={{ overflow: 'visible' }}>
      <div className="flex-1 min-w-0 flex flex-col gap-4" style={{ overflow: 'visible' }}>
        <div className="flex items-center justify-between mt-2 flex-wrap gap-2" style={{ overflow: 'visible' }}>
        <div className="flex items-center gap-3 flex-wrap" style={{ overflow: 'visible' }}>
          <EventDropdown value={eventFilter} onChange={setEventFilter} />

          {/* DateRangePicker replaces plain date input */}
          <DateRangePicker
            value={dateRange}
            onChange={r => setDateRange(r)}
            onClear={() => setDateRange({ from: '', to: '' })}
          />

          {dateRange.from && (
            <button
              className="h-[38px] w-[38px] border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 transition-all"
              onClick={() => setDateRange({ from: '', to: '' })}
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button onClick={exportExcel} className="h-[38px] px-4 border border-slate-200 rounded-lg text-[13px] font-normal text-slate-600 hover:bg-slate-50 flex items-center gap-2 transition-all">
            <Download size={13} /> Export excel
          </button>
          <button onClick={exportPdf} className="h-[38px] px-4 border border-slate-200 rounded-lg text-[13px] font-normal text-slate-600 hover:bg-slate-50 flex items-center gap-2 transition-all">
            <Download size={13} /> Export pdf
          </button>
          <button onClick={() => setShowAddMaint(true)} className="h-[38px] px-5 bg-indigo-600 text-white rounded-lg text-[13px] font-normal hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-md">
            <Plus size={14} /> Add entry
          </button>
        </div>
      </div>

      <div className="border border-slate-200 rounded-xl overflow-x-auto shadow-sm">
        <table className="vd-table">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              {['Maintenance Event','Booking Date','Booking Time','Planned Event','Event Date','Total Cost','Odometer','Workshop','Added By','Modified By'].map(h => (
                <th key={h} className="px-4 py-3.5 text-[12px] font-normal text-slate-600 whitespace-nowrap">{h}</th>
              ))}
              <th className="px-4 py-3.5 text-[12px] font-normal text-slate-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {filtered.length === 0 ? (
              <tr><td colSpan={11} className="px-4 py-8 text-center text-[12px] text-slate-400">No maintenance records found</td></tr>
            ) : filtered.map((e, i) => (
              <tr key={i} className="hover:bg-indigo-50/30 transition-colors">
                <td className="px-4 py-4 text-[13px] font-normal text-slate-700 whitespace-nowrap">{e.maintenanceEvent}</td>
                <td className="px-4 py-4 text-[13px] text-slate-600 whitespace-nowrap">{df(e.bookingDate)}</td>
                <td className="px-4 py-4 text-[13px] text-slate-500">{e.bookingTime || ''}</td>
                <td className="px-4 py-4 text-[13px] text-slate-500">{e.plannedEvent ? df(e.plannedEvent) : ''}</td>
                <td className="px-4 py-4 text-[13px] text-indigo-600 whitespace-nowrap">{df(e.eventDate)}</td>
                <td className="px-4 py-4 text-[13px] text-slate-800">{e.totalCost ? `£${e.totalCost}` : ''}</td>
                <td className="px-4 py-4 text-[13px] text-slate-500">{e.odometer || ''}</td>
                <td className="px-4 py-4 text-[13px] text-slate-600">{e.workshop || ''}</td>
                <td className="px-4 py-4 text-[13px] text-slate-500">{e.addedBy || 'System User'}</td>
                <td className="px-4 py-4 text-[13px] text-slate-500">{e.modifiedBy || 'System User'}</td>
                <td className="px-4 py-4">
                  <Trash2 size={16} className="text-slate-300 hover:text-rose-600 cursor-pointer transition-colors" onClick={() => deleteMaintenance(e._id)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </div>
      {vehicle && <VehicleImagePanel vehicle={vehicle} />}
    </div>
  );
};
