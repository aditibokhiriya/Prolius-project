import React, { useState, useEffect, useMemo } from 'react';
import {
  ChevronLeft, ChevronRight, Download, Plus, X,
  CalendarDays, Truck, Box, Filter, LayoutGrid, List
} from 'lucide-react';
import { api } from '../utils/api';

interface PlanningEvent {
  _id?: string;
  id?: string;
  time: string;
  type: string;
  vehicleRef: string;
  vehicleType: string;
  date: number;
  month?: string;
  year?: number;
  eventDate?: string;
  status?: string;
  region?: string;
}

const EVENT_COLORS: Record<string, { bg: string; text: string; dot: string; light: string }> = {
  'ADR':                  { bg: 'bg-rose-500',    text: 'text-rose-700',    dot: 'bg-rose-500',    light: 'bg-rose-50 border-rose-200' },
  'PMI':                  { bg: 'bg-violet-500',  text: 'text-violet-700',  dot: 'bg-violet-500',  light: 'bg-violet-50 border-violet-200' },
  'MOT':                  { bg: 'bg-blue-500',    text: 'text-blue-700',    dot: 'bg-blue-500',    light: 'bg-blue-50 border-blue-200' },
  'Annual service':       { bg: 'bg-emerald-500', text: 'text-emerald-700', dot: 'bg-emerald-500', light: 'bg-emerald-50 border-emerald-200' },
  'Laden brake test':     { bg: 'bg-amber-500',   text: 'text-amber-700',   dot: 'bg-amber-500',   light: 'bg-amber-50 border-amber-200' },
  'Tacho calibration':    { bg: 'bg-cyan-500',    text: 'text-cyan-700',    dot: 'bg-cyan-500',    light: 'bg-cyan-50 border-cyan-200' },
  'Tank test':            { bg: 'bg-orange-500',  text: 'text-orange-700',  dot: 'bg-orange-500',  light: 'bg-orange-50 border-orange-200' },
  'Compressor service':   { bg: 'bg-teal-500',    text: 'text-teal-700',    dot: 'bg-teal-500',    light: 'bg-teal-50 border-teal-200' },
  'LOLER test':           { bg: 'bg-pink-500',    text: 'text-pink-700',    dot: 'bg-pink-500',    light: 'bg-pink-50 border-pink-200' },
  'Tax':                  { bg: 'bg-indigo-500',  text: 'text-indigo-700',  dot: 'bg-indigo-500',  light: 'bg-indigo-50 border-indigo-200' },
};

const getColor = (type: string) => EVENT_COLORS[type] || { bg: 'bg-slate-400', text: 'text-slate-600', dot: 'bg-slate-400', light: 'bg-slate-50 border-slate-200' };

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const FleetPlanning: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<number | null>(new Date().getDate());
  const [events, setEvents] = useState<PlanningEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'month' | 'list'>('month');
  const [typeFilter, setTypeFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEvent, setNewEvent] = useState({ vehicleRef: '', vehicleType: '', time: '', type: 'PMI', date: '' });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  useEffect(() => { fetchEvents(); }, [currentDate]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const data = await api.get(`/planning?month=${month + 1}&year=${year}`);
      setEvents(Array.isArray(data) ? data : (data.data || []));
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  // Build events map by day
  const eventsMap = useMemo(() => {
    const map: Record<number, PlanningEvent[]> = {};
    events.forEach(e => {
      const day = e.date || (e.eventDate ? new Date(e.eventDate).getDate() : null);
      if (day) {
        if (!map[day]) map[day] = [];
        map[day].push(e);
      }
    });
    return map;
  }, [events]);

  const filteredEventsMap = useMemo(() => {
    if (typeFilter === 'All') return eventsMap;
    const filtered: Record<number, PlanningEvent[]> = {};
    Object.entries(eventsMap).forEach(([day, evs]) => {
      const f = evs.filter(e => e.type === typeFilter);
      if (f.length) filtered[Number(day)] = f;
    });
    return filtered;
  }, [eventsMap, typeFilter]);

  // Calendar grid days
  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevDays = new Date(year, month, 0).getDate();
    const days: { day: number; current: boolean }[] = [];
    for (let i = firstDay - 1; i >= 0; i--) days.push({ day: prevDays - i, current: false });
    for (let i = 1; i <= daysInMonth; i++) days.push({ day: i, current: true });
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) days.push({ day: i, current: false });
    return days;
  }, [year, month]);

  const today = new Date();
  const isToday = (day: number) => day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  const selectedEvents = selectedDay ? (filteredEventsMap[selectedDay] || []) : [];
  const allTypes = ['All', ...Array.from(new Set(events.map(e => e.type)))];

  const totalThisMonth = events.length;
  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    events.forEach(e => { counts[e.type] = (counts[e.type] || 0) + 1; });
    return counts;
  }, [events]);

  const handleAddEvent = async () => {
    if (!newEvent.vehicleRef || !newEvent.time) return;
    try {
      await api.post('/planning', {
        ...newEvent,
        date: parseInt(newEvent.date) || selectedDay || today.getDate(),
        month: MONTHS[month],
        year,
      });
      setShowAddModal(false);
      setNewEvent({ vehicleRef: '', vehicleType: '', time: '', type: 'PMI', date: '' });
      fetchEvents();
    } catch (err) { console.error(err); }
  };

  const handleExport = () => {
    const csv = ['Day,Time,Type,Vehicle Ref,Vehicle Type', ...events.map(e => `${e.date},${e.time},${e.type},${e.vehicleRef},${e.vehicleType}`)].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `fleet-planning-${year}-${month + 1}.csv`;
    a.click();
  };

  return (
    <div className="flex flex-col gap-4 p-4 min-h-screen bg-slate-50/50">

      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-normal text-slate-800 tracking-tight flex items-center gap-2">
            <CalendarDays size={20} className="text-indigo-500" />
            Fleet Planning
          </h1>
          <p className="text-[11px] text-slate-400 font-normal mt-0.5 uppercase tracking-widest">
            {MONTHS[month]} {year} · {totalThisMonth} scheduled events
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="flex bg-white border border-slate-200 rounded-lg p-0.5 gap-0.5">
            <button onClick={() => setViewMode('month')} className={`p-1.5 rounded-md transition-all ${viewMode === 'month' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}><LayoutGrid size={14} /></button>
            <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}><List size={14} /></button>
          </div>
          <button onClick={() => setShowAddModal(true)} className="flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 text-slate-700 text-[11px] font-normal rounded-lg hover:bg-slate-50 transition-all">
            <Plus size={14} /> Add Event
          </button>
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-[11px] font-normal rounded-lg hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200">
            <Download size={14} /> Export
          </button>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Object.entries(typeCounts).slice(0, 4).map(([type, count]) => {
          const c = getColor(type);
          return (
            <div key={type} className={`flex items-center gap-3 p-3 rounded-xl border ${c.light} cursor-pointer transition-all hover:shadow-sm`} onClick={() => setTypeFilter(typeFilter === type ? 'All' : type)}>
              <div className={`w-2 h-2 rounded-full ${c.dot} flex-shrink-0`} />
              <div>
                <p className="text-[10px] font-normal text-slate-500 uppercase tracking-widest">{type}</p>
                <p className={`text-[18px] font-normal ${c.text} leading-tight`}>{count}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col xl:flex-row gap-4">

        {/* Calendar / List Panel */}
        <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

          {/* Calendar Nav */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-all"><ChevronLeft size={16} /></button>
              <h3 className="text-[14px] font-normal text-slate-800 min-w-[140px] text-center">{MONTHS[month]} {year}</h3>
              <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-all"><ChevronRight size={16} /></button>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setCurrentDate(new Date())} className="px-3 py-1.5 text-[10px] font-normal text-indigo-600 border border-indigo-200 rounded-lg hover:bg-indigo-50 transition-all uppercase tracking-widest">Today</button>
              {/* Type filter */}
              <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="text-[11px] font-normal text-slate-600 border border-slate-200 rounded-lg px-2 py-1.5 outline-none bg-white">
                {allTypes.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>

          {viewMode === 'month' ? (
            <>
              {/* Weekday headers */}
              <div className="grid grid-cols-7 border-b border-slate-100">
                {WEEKDAYS.map(d => (
                  <div key={d} className="py-2.5 text-center text-[10px] font-normal text-slate-400 uppercase tracking-widest">{d}</div>
                ))}
              </div>

              {/* Days grid */}
              <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
                {calendarDays.map((cell, idx) => {
                  const dayEvents = cell.current ? (filteredEventsMap[cell.day] || []) : [];
                  const selected = cell.current && selectedDay === cell.day;
                  const todayCell = cell.current && isToday(cell.day);
                  return (
                    <div
                      key={idx}
                      onClick={() => cell.current && setSelectedDay(cell.day)}
                      className={`min-h-[90px] p-2 cursor-pointer transition-all ${!cell.current ? 'bg-slate-50/50' : 'hover:bg-indigo-50/30'} ${selected ? 'bg-indigo-50/60 ring-1 ring-inset ring-indigo-200' : ''}`}
                    >
                      <div className={`w-6 h-6 flex items-center justify-center rounded-full text-[12px] font-normal mb-1 transition-all
                        ${todayCell ? 'bg-indigo-600 text-white' : selected ? 'bg-indigo-100 text-indigo-700' : cell.current ? 'text-slate-700' : 'text-slate-300'}`}>
                        {cell.day}
                      </div>
                      <div className="flex flex-col gap-0.5">
                        {dayEvents.slice(0, 2).map((ev, i) => {
                          const c = getColor(ev.type);
                          return (
                            <div key={i} className={`px-1.5 py-0.5 rounded text-[9px] font-normal truncate border ${c.light} ${c.text}`}>
                              {ev.vehicleRef} · {ev.type}
                            </div>
                          );
                        })}
                        {dayEvents.length > 2 && (
                          <span className="text-[9px] text-slate-400 font-normal pl-1">+{dayEvents.length - 2} more</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            /* List view */
            <div className="divide-y divide-slate-100">
              {loading ? (
                <div className="py-20 text-center text-[12px] text-slate-400 font-normal">Loading events...</div>
              ) : events.length === 0 ? (
                <div className="py-20 text-center">
                  <CalendarDays size={32} className="text-slate-200 mx-auto mb-2" />
                  <p className="text-[12px] text-slate-400 font-normal uppercase tracking-widest">No events this month</p>
                </div>
              ) : (
                Object.entries(filteredEventsMap).sort(([a], [b]) => Number(a) - Number(b)).map(([day, evs]) => (
                  <div key={day} className="px-5 py-3">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[11px] font-normal text-slate-500 uppercase tracking-widest">{MONTHS[month].slice(0,3)} {day}</span>
                      <div className="h-px flex-1 bg-slate-100" />
                      <span className="text-[10px] text-slate-400">{evs.length} event{evs.length > 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {evs.map((ev, i) => {
                        const c = getColor(ev.type);
                        return (
                          <div key={i} className={`flex items-center gap-3 px-3 py-2 rounded-lg border ${c.light}`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${c.dot} flex-shrink-0`} />
                            <span className="text-[11px] font-normal text-slate-700 flex-1">{ev.vehicleRef}</span>
                            <span className={`text-[10px] font-normal uppercase tracking-widest ${c.text}`}>{ev.type}</span>
                            <span className="text-[10px] text-slate-400">{ev.time}</span>
                            <span className="text-[10px] text-slate-400">{ev.vehicleType}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Right Panel — Selected Day Events */}
        <div className="w-full xl:w-72 flex flex-col gap-3">

          {/* Legend */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <h4 className="text-[10px] font-normal text-slate-400 uppercase tracking-widest mb-3">Event Types</h4>
            <div className="flex flex-col gap-1.5">
              {Object.entries(EVENT_COLORS).slice(0, 8).map(([type, c]) => (
                <button key={type} onClick={() => setTypeFilter(typeFilter === type ? 'All' : type)}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-left transition-all ${typeFilter === type ? c.light + ' border' : 'hover:bg-slate-50'}`}>
                  <div className={`w-2 h-2 rounded-full ${c.dot} flex-shrink-0`} />
                  <span className="text-[11px] font-normal text-slate-600 flex-1">{type}</span>
                  {typeCounts[type] && <span className="text-[10px] text-slate-400">{typeCounts[type]}</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Day detail */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex-1">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-[10px] font-normal text-slate-400 uppercase tracking-widest">
                {selectedDay ? `${MONTHS[month].slice(0,3)} ${selectedDay}` : 'Select a day'}
              </h4>
              {selectedEvents.length > 0 && (
                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-normal rounded-full">{selectedEvents.length}</span>
              )}
            </div>

            {selectedEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 opacity-40">
                <CalendarDays size={28} className="text-slate-300 mb-2" />
                <p className="text-[10px] font-normal text-slate-400 uppercase tracking-widest text-center">No events</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {selectedEvents.map((ev, i) => {
                  const c = getColor(ev.type);
                  return (
                    <div key={i} className={`p-3 rounded-xl border ${c.light}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-normal text-slate-500">{ev.time}</span>
                        <span className={`text-[9px] font-normal uppercase tracking-widest px-1.5 py-0.5 rounded ${c.bg} text-white`}>{ev.type}</span>
                      </div>
                      <p className="text-[13px] font-normal text-slate-800">{ev.vehicleRef}</p>
                      <p className="text-[10px] font-normal text-slate-400 uppercase tracking-widest mt-0.5">{ev.vehicleType}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Event Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 flex flex-col gap-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-normal text-slate-800">Add Event</h2>
              <button onClick={() => setShowAddModal(false)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-all"><X size={16} /></button>
            </div>
            <div className="flex flex-col gap-3">
              {[
                { label: 'Vehicle Ref *', key: 'vehicleRef', type: 'text', placeholder: 'e.g. AB12GF' },
                { label: 'Vehicle Type', key: 'vehicleType', type: 'text', placeholder: 'e.g. Box Van' },
                { label: 'Time *', key: 'time', type: 'time', placeholder: '' },
                { label: 'Day of Month', key: 'date', type: 'number', placeholder: `e.g. ${selectedDay || 1}` },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-[10px] font-normal text-slate-400 uppercase tracking-widest mb-1 block">{f.label}</label>
                  <input type={f.type} value={(newEvent as any)[f.key]} placeholder={f.placeholder}
                    onChange={e => setNewEvent({ ...newEvent, [f.key]: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] font-normal text-slate-700 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-100 transition-all" />
                </div>
              ))}
              <div>
                <label className="text-[10px] font-normal text-slate-400 uppercase tracking-widest mb-1 block">Event Type</label>
                <select value={newEvent.type} onChange={e => setNewEvent({ ...newEvent, type: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] font-normal text-slate-700 outline-none focus:border-indigo-400 transition-all bg-white">
                  {Object.keys(EVENT_COLORS).map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button onClick={() => setShowAddModal(false)} className="flex-1 py-2 text-[11px] font-normal text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-all uppercase tracking-widest">Cancel</button>
              <button onClick={handleAddEvent} className="flex-1 py-2 text-[11px] font-normal text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-all uppercase tracking-widest shadow-sm shadow-indigo-200">Add</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FleetPlanning;
