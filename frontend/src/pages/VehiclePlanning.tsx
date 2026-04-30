import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Truck, 
  Search, 
  Download,
  Filter,
  Calendar as CalendarIcon,
  Plus,
  CalendarDays,
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  LayoutGrid,
  List,
  RotateCcw
} from 'lucide-react';
import Table from '../components/Table';
import DatePicker from '../components/DatePicker';
import { DayData, CalendarView } from '../components/CalendarTypes';
import { api } from '../utils/api';
import SearchableSelect from '../components/SearchableSelect';
import AddAssetModal from '../components/AddAssetModal';
import AddNoteModal from '../components/AddNoteModal';


const EVENT_COLORS: Record<string, any> = {
  'Annual service': { bg: 'bg-blue-600', dot: 'bg-blue-600', text: 'text-blue-600', light: 'bg-blue-50 border-blue-100' },
  'Laden brake test': { bg: 'bg-amber-500', dot: 'bg-amber-500', text: 'text-amber-600', light: 'bg-amber-50 border-amber-100' },
  'MOT': { bg: 'bg-emerald-500', dot: 'bg-emerald-500', text: 'text-emerald-600', light: 'bg-emerald-50 border-emerald-100' },
  'PMI': { bg: 'bg-blue-500', dot: 'bg-blue-500', text: 'text-blue-600', light: 'bg-blue-50 border-blue-100' },
  'ADR': { bg: 'bg-rose-500', dot: 'bg-rose-500', text: 'text-rose-600', light: 'bg-rose-50 border-rose-100' },
  'Tacho calibration':  { bg: 'bg-cyan-500',    text: 'text-cyan-700',    dot: 'bg-cyan-500',    light: 'bg-cyan-50 border-cyan-200' },
  'Tank test':          { bg: 'bg-orange-500',  text: 'text-orange-700',  dot: 'bg-orange-500',  light: 'bg-orange-50 border-orange-200' },
  'Compressor service': { bg: 'bg-teal-500',    text: 'text-teal-700',    dot: 'bg-teal-500',    light: 'bg-teal-50 border-teal-200' },
  'LOLER test':         { bg: 'bg-pink-500',    text: 'text-pink-700',    dot: 'bg-pink-500',    light: 'bg-pink-50 border-pink-200' },
  'Tax':                { bg: 'bg-blue-500',    text: 'text-blue-700',    dot: 'bg-blue-500',    light: 'bg-blue-50 border-blue-200' },
};

const VEHICLE_REF_MAP: Record<string, string> = {
  'TK01': 'AST-0001',
  'BX44': 'AST-0002',
  'VK22': 'AST-0003',
  'ST11': 'AST-0004'
};

const getEventColor = (type: string) => EVENT_COLORS[type] || { bg: 'bg-slate-400', text: 'text-slate-600', dot: 'bg-slate-400', light: 'bg-slate-50 border-slate-200' };
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

// Reusable EventCard Component
interface EventCardData {
  _id?: string;
  time: string;
  type: string;
  vehicleRef: string;
  vehicleType: string;
  date: number;
  eventDate?: string | Date;
}

const VehiclePlanning = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'calendar';
  const setActiveTab = (tab: string) => setSearchParams({ tab });
  const [events, setEvents] = useState<EventCardData[]>([]);
  const [yearEvents, setYearEvents] = useState<EventCardData[]>([]);
  const [selectedDay, setSelectedDay] = useState<number | null>(new Date().getDate());
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [loading, setLoading] = useState(true);
  const [calViewMode, setCalViewMode] = useState<'month' | 'list'>('month');
  const [calDisplayMode, setCalDisplayMode] = useState<'month' | 'year'>('month');
  const [showDisplayDropdown, setShowDisplayDropdown] = useState(false);
  const [typeFilter, setTypeFilter] = useState('All');
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isAddNoteModalOpen, setIsAddNoteModalOpen] = useState(false);
  const [detailedEventId, setDetailedEventId] = useState<string | null>(null);
  const [cachedDetails, setCachedDetails] = useState<Record<string, any>>({});
  
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState('All regions');
  const [eventTypeFilter, setEventTypeFilter] = useState('Annual service');
  const [selectedEventTypes, setSelectedEventTypes] = useState<string[]>([]);
  const [selectedEntityTypes, setSelectedEntityTypes] = useState<string[]>(['Vehicles', 'Assets']);
  const [hiddenColumns, setHiddenColumns] = useState<string[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const navigate = useNavigate();
  
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);
  const [regions] = useState<string[]>(['All regions', 'North', 'South', 'Selby', 'West Thurrock', 'Widnes', 'Hebburn', 'Newport']);

  const eventTypesList = [
    'ADR', 'Annual service', 'Cambelt change', 'Compressor service', 
    'Invertor service', 'Laden brake test', 'LOLER test', 'Maintenance expiry', 
    'MOT', 'PMI', 'PTO service', 'Service (distance)', 'Service (time)', 
    'Tacho calibration', 'Tank test', 'Tax'
  ];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = MONTHS[month];

  // Calendar grid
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

  // Events map by day
  const eventsMap = useMemo(() => {
    const map: Record<number, EventCardData[]> = {};
    events.forEach((e: any) => {
      const day = e.date || (e.eventDate ? new Date(e.eventDate).getDate() : null);
      if (day) { if (!map[day]) map[day] = []; map[day].push(e); }
    });
    return map;
  }, [events]);

  const filteredEventsMap = useMemo(() => {
    if (typeFilter === 'All') return eventsMap;
    const filtered: Record<number, EventCardData[]> = {};
    Object.entries(eventsMap).forEach(([day, evs]) => {
      const f = evs.filter(e => e.type === typeFilter);
      if (f.length) filtered[Number(day)] = f;
    });
    return filtered;
  }, [eventsMap, typeFilter]);

  const today = new Date();
  const isToday = (day: number) => day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    fetchData();
  }, [activeTab, debouncedSearch, regionFilter, eventTypeFilter, selectedEventTypes, currentDate]);

  // Fetch all 12 months when in year view
  useEffect(() => {
    if (calDisplayMode !== 'year') return;
    const regionParam = regionFilter === 'All regions' ? '' : `&region=${regionFilter}`;
    Promise.all(
      Array.from({ length: 12 }, (_, i) =>
        api.get(`/planning?month=${i + 1}&year=${year}${regionParam}`).catch(() => [])
      )
    ).then(results => {
      const all: EventCardData[] = [];
      results.forEach(r => { const arr = r.data || r; if (Array.isArray(arr)) all.push(...arr); });
      setYearEvents(all);
    });
  }, [calDisplayMode, year, regionFilter]);

  // Fetch missing details for expanded event
  useEffect(() => {
    if (!detailedEventId) return;
    const findEvent = () => {
      // Search through all days in the filtered map
      for (const dayEvents of Object.values(filteredEventsMap)) {
        const found = dayEvents.find((e: any) => {
          // Re-generate ID using the same logic as in the render
          const day = e.date || (e.eventDate ? new Date(e.eventDate).getDate() : null);
          const id = e._id || `event-${e.vehicleRef}-${e.type}-${day}`;
          return id === detailedEventId;
        });
        if (found) return found;
      }
      return null;
    };
    const ev = findEvent();
    if (!ev) return;

    const refRaw = (ev.vehicleRef || '').trim();
    if (!refRaw) return;

    const isAlreadyLoaded = [...vehicles, ...assets].some(v => 
      (v.registrationNumber || '').trim().toLowerCase() === refRaw.toLowerCase() || 
      (v.assetNumber || '').trim().toLowerCase() === refRaw.toLowerCase()
    ) || cachedDetails[refRaw];

    if (!isAlreadyLoaded) {
      const mappedRef = VEHICLE_REF_MAP[refRaw] || refRaw;
      const isV = ev.type === 'Vehicle' || ev.vehicleType === 'HGV' || ev.vehicleType === 'Non-HGV';
      const url = isV ? `/vehicle-search?registration=${mappedRef}` : `/asset-search?assetNumber=${mappedRef}`;

      api.get(url).then(results => {
        const arr = results.data || results;
        if (Array.isArray(arr) && arr.length > 0) {
          setCachedDetails(prev => ({ ...prev, [refRaw]: arr[0] }));
        }
      }).catch(err => console.error('Cache details failed', err));
    }
  }, [detailedEventId, vehicles, assets, cachedDetails, filteredEventsMap]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const m = month + 1;
      const typeParams = selectedEventTypes.length > 0 ? `&types=${selectedEventTypes.join(',')}` : '';
      const regionParam = regionFilter === 'All regions' ? '' : `&region=${regionFilter}`;
      
      const [eventsData, vehiclesData, assetsData] = await Promise.all([
        api.get(`/planning?month=${m}&year=${year}${regionParam}${typeParams}`),
        api.get(`/vehicles?search=${debouncedSearch}${regionParam}`),
        api.get(`/assets?search=${debouncedSearch}${regionParam}`)
      ]);
      
      setEvents(eventsData.data || eventsData);
      setVehicles((Array.isArray(vehiclesData.data) ? vehiclesData.data : (Array.isArray(vehiclesData) ? vehiclesData : [])).map((v: any) => ({
         ...v,
         contractStartDate: v.contractStartDate || new Date('2023-01-15').toISOString(),
         contractEndDate: v.contractEndDate || new Date('2027-12-31').toISOString(),
         contractOriginalEndDate: v.contractOriginalEndDate || new Date('2027-12-31').toISOString(),
      })));
      setAssets((Array.isArray(assetsData.data) ? assetsData.data : (Array.isArray(assetsData) ? assetsData : [])).map((a: any) => ({
         ...a,
         contractStartDate: a.contractStartDate || new Date('2023-03-10').toISOString(),
         contractEndDate: a.contractEndDate || new Date('2028-06-30').toISOString(),
      })));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (events.length === 0) { alert('No events to export.'); return; }
    const headers = ['Vehicle Ref', 'Vehicle Type', 'Event Type', 'Time', 'Date', 'Region', 'Status'];
    const rows = events.map((e: any) => [e.vehicleRef, e.vehicleType, e.type, e.time, new Date(e.eventDate || Date.now()).toLocaleDateString(), e.region || 'N/A', e.status || 'Scheduled']);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.setAttribute('href', URL.createObjectURL(blob));
    link.setAttribute('download', `fleet_planning_${month + 1}_${year}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatDate = (date: any) => date ? new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '';



  const selectedDayEvents = selectedDay ? (filteredEventsMap[selectedDay] || []) : [];
  const allTypes = ['All', ...Array.from(new Set(events.map((e: any) => e.type)))];
  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    events.forEach((e: any) => { counts[e.type] = (counts[e.type] || 0) + 1; });
    return counts;
  }, [events]);

  const vehicleColumns = [
    { header: 'Registration', accessor: (item: any) => (
      <span 
        onClick={() => navigate(`/vehicle-search/edit/${item._id || item.id}`)}
        className="text-blue-600 font-normal hover:underline cursor-pointer text-[11px]"
      >
        {item.registrationNumber || ''}
      </span>
    )},
    { header: 'Division', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{item.division || ''}</span> },
    { header: 'Region', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{item.region || ''}</span> },
    { header: 'Location', accessor: () => <span className="text-[11px] font-normal text-slate-700"></span> },
    { header: 'Supplier', accessor: () => <span className="text-[11px] font-normal text-slate-700"></span> },
    { header: 'Nominated Driver', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{item.nominatedDriverName || ''}</span> },
    { header: 'Line Manager', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{item.responsibleOfficer || ''}</span> },
    { header: 'ADR Test', accessor: (item: any) => (
      <span className={`text-[11px] font-normal ${item.adrTest && new Date(item.adrTest) < new Date() ? 'text-rose-600' : 'text-slate-700'}`}>
        {formatDate(item.adrTest) || ''}
      </span>
    )},
    { header: 'Annual Service', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{formatDate(item.annualService) || ''}</span> },
    { header: 'Cambelt Change', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{formatDate(item.cambeltChangeDate) || ''}</span> },
    { header: 'Collection Date', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{formatDate(item.collectionDate) || ''}</span> },
    { header: 'Compressor Service', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{formatDate(item.compressorService) || ''}</span> },
    { header: 'Invertor Service', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{formatDate(item.invertorService) || ''}</span> },
    { header: 'Laden Brake Test', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{formatDate(item.ladenBrakeTest) || ''}</span> },
    { header: 'LOLER Test', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{formatDate(item.nextLOLER) || ''}</span> },
    { header: 'Maintenance', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{formatDate(item.maintenanceExpiryDate) || ''}</span> },
    { header: 'MOT', accessor: (item: any) => <span className="text-[11px] font-normal text-rose-600">{formatDate(item.nextMOT) || ''}</span> },
    { header: 'PMI', accessor: (item: any) => <span className="text-[11px] font-normal text-emerald-600">{formatDate(item.pmi) || ''}</span> },
    { header: 'PTO Service', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{formatDate(item.ptoService) || ''}</span> },
    { header: 'Service', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{formatDate(item.service) || ''}</span> },
    { header: 'Tacho Calibration', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{formatDate(item.tachoCalibration) || ''}</span> },
    { header: 'Tank Test', accessor: (item: any) => <span className="text-[11px] font-normal text-orange-600">{formatDate(item.tankTest) || ''}</span> },
    { header: 'Tax', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{formatDate(item.tax) || ''}</span> },
    { header: 'Delivery Date', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{formatDate(item.deliveryDate) || ''}</span> },
    { header: 'Contract Start Date', accessor: () => <span className="text-[11px] font-normal text-slate-700"></span> },
    { header: 'Original End Date', accessor: () => <span className="text-[11px] font-normal text-slate-700"></span> },
  ];

  const assetColumns = [
    { header: 'Asset Number', accessor: (item: any) => (
      <span 
        onClick={() => navigate(`/asset-search/edit/${item._id || item.id}`)}
        className="text-blue-600 font-normal hover:underline cursor-pointer text-[11px]"
      >
        {item.assetNumber || ''}
      </span>
    )},
    { header: 'Division', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{item.division || ''}</span> },
    { header: 'Region', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{item.region || ''}</span> },
    { header: 'Location', accessor: () => <span className="text-[11px] font-normal text-slate-700"></span> },
    { header: 'ADR Test', accessor: (item: any) => (
      <span className={`text-[11px] font-normal ${item.adrTest && new Date(item.adrTest) < new Date() ? 'text-rose-600' : 'text-slate-700'}`}>
        {formatDate(item.adrTest) || ''}
      </span>
    )},
    { header: 'Annual Service', accessor: () => <span className="text-[11px] font-normal text-slate-700"></span> },
    { header: 'Corrosion Inspection', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{formatDate(item.corrosionInspection) || ''}</span> },
    { header: 'Electrical Inspection', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{formatDate(item.electricalInspection) || ''}</span> },
    { header: 'Laden Brake Test', accessor: (item: any) => (
      <span className={`text-[11px] font-normal ${item.ladenBrakeTest && new Date(item.ladenBrakeTest) < new Date() ? 'text-rose-600' : item.ladenBrakeTest && (new Date(item.ladenBrakeTest).getTime() - Date.now()) < 1000*60*60*24*30 ? 'text-amber-500' : 'text-emerald-600'}`}>
        {formatDate(item.ladenBrakeTest) || ''}
      </span>
    )},
    { header: 'LOLER Test', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{formatDate(item.nextLOLER) || ''}</span> },
    { header: 'Major Wheel Service', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{formatDate(item.majorWheelService) || ''}</span> },
    { header: 'MOT', accessor: (item: any) => (
      <span className={`text-[11px] font-normal ${item.mot && new Date(item.mot) < new Date() ? 'text-rose-600' : item.mot && (new Date(item.mot).getTime() - Date.now()) < 1000*60*60*24*30 ? 'text-amber-500' : 'text-emerald-600'}`}>
        {formatDate(item.mot || item.nextMOT) || ''}
      </span>
    )},
    { header: 'PMI', accessor: (item: any) => (
      <span className={`text-[11px] font-normal ${item.pmi && new Date(item.pmi) < new Date() ? 'text-rose-600' : item.pmi && (new Date(item.pmi).getTime() - Date.now()) < 1000*60*60*24*30 ? 'text-amber-500' : 'text-emerald-600'}`}>
        {formatDate(item.pmi) || ''}
      </span>
    )},
    { header: 'Rubber Integrity Test', accessor: (item: any) => <span className="text-[11px] font-normal text-slate-700">{formatDate(item.rubberIntegrityTest) || ''}</span> },
    { header: 'Tank Test', accessor: (item: any) => (
      <span className={`text-[11px] font-normal ${item.tankTest && new Date(item.tankTest) < new Date() ? 'text-rose-600' : 'text-slate-700'}`}>
        {formatDate(item.tankTest) || ''}
      </span>
    )},
  ];


  const tabs = [
    { id: 'calendar', label: 'Calendar', icon: <CalendarIcon size={16} /> },
    { id: 'vehicles', label: 'Fleet Planning', icon: <Truck size={16} /> },
    { id: 'assets', label: 'Asset Planning', icon: <Box size={16} /> }
  ];

  const currentData = activeTab === 'vehicles' ? vehicles : assets;
  const currentColumns = activeTab === 'vehicles' ? vehicleColumns : assetColumns;

  const toggleEventType = (type: string) => {
    setSelectedEventTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
  };
  const toggleEntityType = (type: string) => {
    setSelectedEntityTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-2 border-b border-slate-200">
        <div className="flex flex-wrap border-b border-slate-200 bg-slate-50">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 text-[11px] font-semibold uppercase tracking-widest transition-all whitespace-nowrap outline-none focus:outline-none border-b-2 flex items-center gap-2 ${activeTab === tab.id ? 'bg-blue-600 text-white border-blue-600' : 'text-blue-600 border-transparent hover:bg-blue-50'}`}>
              {tab.icon}{tab.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setIsAddNoteModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-[11px] font-normal uppercase tracking-widest hover:bg-blue-700 transition-all shadow-sm shadow-blue-200">
            <Plus size={14} />Add Note
          </button>
          <button onClick={handleExportCSV} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-[11px] font-normal uppercase tracking-widest hover:bg-blue-700 transition-all shadow-sm shadow-blue-200">
            <Download size={14} />Export Planner
          </button>
        </div>
      </div>

      {activeTab === 'calendar' ? (
        <div className="flex flex-col gap-4 animate-in fade-in duration-300">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.entries(typeCounts).slice(0, 4).map(([type, count]) => {
              const c = getEventColor(type);
              return (
                <div key={type} onClick={() => setTypeFilter(typeFilter === type ? 'All' : type)}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all hover:shadow-sm ${c.light}`}>
                  <div className={`w-2 h-2 rounded-full ${c.dot} flex-shrink-0`} />
                  <div>
                    <p className="text-[10px] font-normal text-slate-500 uppercase tracking-widest">{type}</p>
                    <p className={`text-[18px] font-normal ${c.text} leading-tight`}>{count as number}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col xl:flex-row gap-4">
            <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-all"><ChevronLeft size={16} /></button>
                  <div className="min-w-[160px]">
                    <DatePicker 
                      value={currentDate.toISOString().split('T')[0]}
                      onChange={(n, val) => val && setCurrentDate(new Date(val))}
                      className="border-none !p-0"
                    />
                  </div>
                  <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-all"><ChevronRight size={16} /></button>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => { setCurrentDate(new Date()); setCalDisplayMode('month'); }} className="px-3 py-1.5 text-[10px] font-normal text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-all uppercase tracking-widest">Today</button>
                  <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="text-[11px] font-normal text-slate-600 border border-slate-200 rounded-lg px-2 py-1.5 outline-none bg-white">
                    {allTypes.map(t => <option key={t}>{t}</option>)}
                  </select>

                  {/* Month / Year display mode dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setShowDisplayDropdown(v => !v)}
                      className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-[11px] font-normal text-slate-700 bg-white hover:bg-slate-50 transition-all min-w-[80px] justify-between"
                    >
                      {calDisplayMode === 'month' ? 'Month' : 'Year'}
                      <ChevronDown size={11} className={`text-slate-400 transition-transform ${showDisplayDropdown ? 'rotate-180' : ''}`} />
                    </button>
                    {showDisplayDropdown && (
                      <div className="absolute top-full right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-[200] min-w-[100px] overflow-hidden">
                        {(['month', 'year'] as const).map(mode => (
                          <button
                            key={mode}
                            onClick={() => { setCalDisplayMode(mode); setShowDisplayDropdown(false); }}
                            className={`w-full text-left px-3 py-2 text-[12px] transition-all capitalize ${calDisplayMode === mode ? 'bg-blue-50 text-blue-600 font-medium' : 'text-slate-700 hover:bg-slate-50'}`}
                          >
                            {mode.charAt(0).toUpperCase() + mode.slice(1)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex bg-white border border-slate-200 rounded-lg p-0.5 gap-0.5">
                    <button onClick={() => setCalViewMode('month')} className={`p-1.5 rounded-md transition-all ${calViewMode === 'month' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}><LayoutGrid size={13} /></button>
                    <button onClick={() => setCalViewMode('list')} className={`p-1.5 rounded-md transition-all ${calViewMode === 'list' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}><List size={13} /></button>
                  </div>
                  <button onClick={() => setIsFilterModalOpen(true)} className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 transition-all"><Filter size={14} /></button>
                </div>
              </div>

              {calDisplayMode === 'year' ? (
                /* ── Year view: 12 mini-month grids ── */
                <div className="p-4 overflow-y-auto max-h-[600px]">
                  <div className="grid grid-cols-3 gap-x-8 gap-y-6">
                    {MONTHS.map((mName, mIdx) => {
                      const firstDay = new Date(year, mIdx, 1).getDay();
                      const daysInMonth = new Date(year, mIdx + 1, 0).getDate();
                      const prevDays = new Date(year, mIdx, 0).getDate();
                      const cells: { day: number; current: boolean }[] = [];
                      for (let i = firstDay - 1; i >= 0; i--) cells.push({ day: prevDays - i, current: false });
                      for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, current: true });
                      while (cells.length % 7 !== 0) cells.push({ day: cells.length - daysInMonth - firstDay + 1, current: false });

                      const todayObj = new Date();
                      const isCurrentMonth = mIdx === todayObj.getMonth() && year === todayObj.getFullYear();

                      // Build a set of days that have events in this month — use yearEvents
                      const eventDays = new Set<number>();
                      yearEvents.forEach((ev: any) => {
                        const raw = ev.eventDate || ev.plannedEvent || ev.bookingDate || '';
                        if (!raw) return;
                        const d = new Date(raw);
                        if (!isNaN(d.getTime()) && d.getFullYear() === year && d.getMonth() === mIdx) {
                          eventDays.add(d.getDate());
                        }
                      });

                      return (
                        <div
                          key={mName}
                          className="cursor-pointer"
                          onClick={() => { setCurrentDate(new Date(year, mIdx, 1)); setCalDisplayMode('month'); }}
                        >
                          <h4 className={`text-[13px] font-semibold mb-2 ${isCurrentMonth ? 'text-blue-600' : 'text-slate-700'}`}>{mName}</h4>
                          <div className="grid grid-cols-7 mb-1">
                            {['S','M','T','W','T','F','S'].map((d, i) => (
                              <div key={i} className="text-center text-[9px] font-semibold text-slate-400 py-0.5">{d}</div>
                            ))}
                          </div>
                          <div className="grid grid-cols-7 gap-y-0.5">
                            {cells.map((cell, i) => {
                              const isToday2 = cell.current && cell.day === todayObj.getDate() && mIdx === todayObj.getMonth() && year === todayObj.getFullYear();
                              const hasEvent = cell.current && eventDays.has(cell.day);
                              return (
                                <div key={i} className="flex items-center justify-center h-6 relative">
                                  <span className={[
                                    'text-[10px] w-5 h-5 flex items-center justify-center rounded-full transition-all',
                                    !cell.current ? 'text-slate-200' : 'text-slate-600 hover:bg-indigo-50',
                                    isToday2 ? '!bg-blue-600 !text-white font-bold' : '',
                                    hasEvent && !isToday2 ? 'bg-slate-200 text-slate-700' : '',
                                  ].join(' ')}>
                                    {cell.day}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : calViewMode === 'month' ? (
                <>
                  <div className="grid grid-cols-7 border-b border-slate-100">
                    {WEEKDAYS.map(d => <div key={d} className="py-2.5 text-center text-[11px] font-semibold text-blue-700 uppercase tracking-widest">{d}</div>)}
                  </div>
                  <div className="grid grid-cols-7 divide-x divide-y divide-blue-50">
                    {loading ? (
                      Array.from({ length: 42 }).map((_, idx) => (
                        <div key={idx} className="min-h-[90px] p-2 animate-pulse">
                          <div className="w-6 h-6 rounded-full bg-blue-50 mb-2" />
                          <div className="h-2.5 bg-blue-50 rounded w-3/4 mb-1" />
                          <div className="h-2.5 bg-blue-50 rounded w-1/2" />
                        </div>
                      ))
                    ) : calendarDays.map((cell, idx) => {
                      const dayEvs = cell.current ? (filteredEventsMap[cell.day] || []) : [];
                      const selected = cell.current && selectedDay === cell.day;
                      const todayCell = cell.current && isToday(cell.day);
                      return (
                        <div key={idx} onClick={() => cell.current && setSelectedDay(cell.day)}
                          className={`min-h-[90px] p-2 cursor-pointer transition-all ${!cell.current ? 'bg-blue-50/20' : 'hover:bg-blue-50/30'} ${selected ? 'bg-blue-50/60 ring-1 ring-inset ring-blue-200' : ''}`}>
                          <div className={`w-6 h-6 flex items-center justify-center rounded-full text-[12px] font-normal mb-1 transition-all ${todayCell ? 'bg-blue-600 text-white' : selected ? 'bg-blue-100 text-blue-700' : cell.current ? 'text-slate-700' : 'text-blue-200'}`}>
                            {cell.day}
                          </div>
                          <div className="flex flex-col gap-0.5">
                            {dayEvs.slice(0, 2).map((ev: any, i: number) => {
                              const c = getEventColor(ev.type);
                              const eventId = ev._id || `event-${ev.vehicleRef}-${ev.type}-${cell.day}`;
                              const isDetailed = detailedEventId === eventId;
                              const refRaw = (ev.vehicleRef || '').trim();
                              const vehicleOrAsset = [...vehicles, ...assets].find(v => (v.registrationNumber || '').trim().toLowerCase() === refRaw.toLowerCase() || (v.assetNumber || '').trim().toLowerCase() === refRaw.toLowerCase()) || cachedDetails[refRaw];
                              const canonicalRef = vehicleOrAsset?.registrationNumber || vehicleOrAsset?.assetNumber || ev.vehicleRef;
                              const displayRef = VEHICLE_REF_MAP[canonicalRef] || canonicalRef;

                              return <div key={i} onClick={(e) => { e.stopPropagation(); setDetailedEventId(isDetailed ? null : eventId); setSelectedDay(cell.day); }} className={`px-1.5 py-0.5 rounded text-[9px] font-normal truncate border cursor-pointer transition-all ${isDetailed ? 'ring-1 ring-offset-1 ring-indigo-400 z-10' : ''} ${c.light} ${c.text}`}>{displayRef} · {ev.type}</div>;
                            })}
                            {dayEvs.length > 2 && <span className="text-[9px] text-indigo-400 font-normal pl-1">+{dayEvs.length - 2} more</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="divide-y divide-blue-50">
                  {loading ? (
                    <div className="py-20 text-center">
                      <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-3" />
                      <p className="text-[11px] text-blue-400 font-normal uppercase tracking-widest">Loading events...</p>
                    </div>
                  ) : Object.keys(filteredEventsMap).length === 0 ? (
                    <div className="py-20 text-center">
                      <CalendarDays size={32} className="text-blue-200 mx-auto mb-2" />
                      <p className="text-[12px] text-blue-300 font-normal uppercase tracking-widest">No events available</p>
                    </div>
                  ) : Object.entries(filteredEventsMap).sort(([a], [b]) => Number(a) - Number(b)).map(([day, evs]) => (
                    <div key={day} className="px-5 py-3">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-[11px] font-normal text-slate-500 uppercase tracking-widest">{monthName.slice(0,3)} {day}</span>
                        <div className="h-px flex-1 bg-slate-100" />
                        <span className="text-[10px] text-slate-400">{evs.length} event{evs.length > 1 ? 's' : ''}</span>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {evs.map((ev: any, i: number) => {
                          const c = getEventColor(ev.type);
                          const eventId = ev._id || `event-${ev.vehicleRef}-${ev.type}-${day}`;
                          const isDetailed = detailedEventId === eventId;
                          const refRaw = (ev.vehicleRef || '').trim();
                          const vehicleOrAsset = [...vehicles, ...assets].find(v => (v.registrationNumber || '').trim().toLowerCase() === refRaw.toLowerCase() || (v.assetNumber || '').trim().toLowerCase() === refRaw.toLowerCase()) || cachedDetails[refRaw];
                          const canonicalRef = vehicleOrAsset?.registrationNumber || vehicleOrAsset?.assetNumber || ev.vehicleRef;
                          const displayRef = VEHICLE_REF_MAP[canonicalRef] || canonicalRef;

                          return (
                            <div key={i} onClick={() => { setDetailedEventId(isDetailed ? null : eventId); setSelectedDay(Number(day)); }} className={`flex items-center gap-3 px-3 py-2 rounded-lg border cursor-pointer transition-all ${isDetailed ? 'ring-1 ring-indigo-400' : ''} ${c.light}`}>
                              <div className={`w-1.5 h-1.5 rounded-full ${c.dot} flex-shrink-0`} />
                              <span className="text-[11px] font-normal text-slate-700 flex-1">{displayRef}</span>
                              <span className={`text-[10px] font-normal uppercase tracking-widest ${c.text}`}>{ev.type}</span>
                              <span className="text-[10px] text-slate-400">{ev.time}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={`w-full transition-all duration-300 flex flex-col gap-3 ${detailedEventId ? 'xl:w-[450px]' : 'xl:w-64'}`}>
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
                <h4 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest mb-3">Event Types</h4>
                <div className="flex flex-col gap-1">
                  {Object.entries(EVENT_COLORS).map(([type, c]) => (
                    <button key={type} onClick={() => setTypeFilter(typeFilter === type ? 'All' : type)}
                      className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-left transition-all ${typeFilter === type ? c.light + ' border' : 'hover:bg-slate-50'}`}>
                      <div className={`w-2 h-2 rounded-full ${c.dot} flex-shrink-0`} />
                      <span className="text-[11px] font-normal text-slate-600 flex-1">{type}</span>
                      {typeCounts[type] && <span className="text-[10px] text-slate-400">{typeCounts[type]}</span>}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex-1">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">
                    {selectedDay ? `${monthName.slice(0,3)} ${selectedDay}` : 'Select a day'}
                  </h4>
                  {selectedDayEvents.length > 0 && <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-normal rounded-full">{selectedDayEvents.length}</span>}
                </div>
                {selectedDayEvents.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 opacity-60">
                    <CalendarDays size={24} className="text-blue-200 mb-2" />
                    <p className="text-[10px] font-normal text-blue-300 uppercase tracking-widest text-center">
                      {loading ? 'Loading...' : 'No events available'}
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {selectedDayEvents.map((ev: any, i: number) => {
                      const c = getEventColor(ev.type);
                      const eventId = ev._id || `event-${ev.vehicleRef}-${ev.type}-${selectedDay}`;
                      const isDetailed = detailedEventId === eventId;
                      
                      // Find real data with more robust lookup
                      const refRaw = (ev.vehicleRef || '').trim();
                      const ref = refRaw.toLowerCase();
                      const mappedRef = (VEHICLE_REF_MAP[refRaw] || '').toLowerCase();
                       
                      const vehicleOrAsset = [...vehicles, ...assets].find(v => {
                        const vReg = (v.registrationNumber || '').trim().toLowerCase();
                        const vAsset = (v.assetNumber || '').trim().toLowerCase();
                        return vReg === ref || vAsset === ref || (mappedRef && (vReg === mappedRef || vAsset === mappedRef));
                      }) || cachedDetails[refRaw];
                      
                      const region = vehicleOrAsset?.region || (cachedDetails[refRaw]?.region) || 'N/A';
                      const model = vehicleOrAsset?.model || vehicleOrAsset?.make || (cachedDetails[refRaw]?.model) || 'N/A';
                      const type = vehicleOrAsset?.type || vehicleOrAsset?.profileType || ev.vehicleType || 'N/A';
                      const internalId = vehicleOrAsset?._id || vehicleOrAsset?.id;
                      const isVehicle = !!vehicleOrAsset?.registrationNumber;

                      const handleNavigate = async (e: React.MouseEvent) => {
                        e.stopPropagation();
                        if (internalId) {
                          navigate(isVehicle ? `/vehicle-search/edit/${internalId}` : `/asset-search/edit/${internalId}`);
                        } else {
                          // Try to find ID by calling the search API
                          try {
                            const refRaw = ev.vehicleRef;
                            const mappedRef = VEHICLE_REF_MAP[refRaw] || refRaw;
                            
                            // Better entity type detection
                            const vt = (ev.vehicleType || '').toLowerCase();
                            const isV = vt !== 'asset' && vt !== 'trailer' && vt !== 'plant';
                            
                            // Try exact match first
                            const url = isV 
                              ? `/vehicle-search/by-registration/${encodeURIComponent(mappedRef)}` 
                              : `/asset-search/by-number/${encodeURIComponent(mappedRef)}`;
                            
                            try {
                              const result = await api.get(url);
                              if (result && (result._id || result.id)) {
                                const id = result._id || result.id;
                                return navigate(isV ? `/vehicle-search/edit/${id}` : `/asset-search/edit/${id}`);
                              }
                            } catch (err) {
                              // If mappedRef fails, try refRaw
                              if (mappedRef !== refRaw) {
                                const urlRaw = isV 
                                  ? `/vehicle-search/by-registration/${encodeURIComponent(refRaw)}` 
                                  : `/asset-search/by-number/${encodeURIComponent(refRaw)}`;
                                const resultRaw = await api.get(urlRaw);
                                if (resultRaw && (resultRaw._id || resultRaw.id)) {
                                  const id = resultRaw._id || resultRaw.id;
                                  return navigate(isV ? `/vehicle-search/edit/${id}` : `/asset-search/edit/${id}`);
                                }
                              }
                            }
                            
                            // Final fallback: regex search
                            const searchUrl = isV 
                              ? `/vehicle-search?registration=${encodeURIComponent(mappedRef)}` 
                              : `/asset-search?assetNumber=${encodeURIComponent(mappedRef)}`;
                            const searchResults = await api.get(searchUrl);
                            const arr = searchResults.data || searchResults;
                            if (Array.isArray(arr) && arr.length > 0) {
                              const found = arr[0];
                              const id = found._id || found.id;
                              navigate(isV ? `/vehicle-search/edit/${id}` : `/asset-search/edit/${id}`);
                            } else {
                              console.warn(`Could not find details for ${refRaw}`);
                            }
                          } catch (err) {
                            console.error('Failed to lookup ID', err);
                          }
                        }
                      };

                      return (
                        <div key={i} onClick={() => setDetailedEventId(isDetailed ? null : eventId)} className="transition-all duration-300 cursor-pointer">
                          {!isDetailed ? (
                            <div className={`p-3 rounded-xl border ${c.light} hover:border-indigo-300 transition-all shadow-sm`}>
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-[10px] font-normal text-slate-500">{ev.time}</span>
                                <span className={`text-[9px] font-normal uppercase tracking-widest px-1.5 py-0.5 rounded ${c.bg} text-white`}>{ev.type}</span>
                              </div>
                              <button 
                                onClick={handleNavigate}
                                className="text-[13px] font-semibold text-indigo-600 hover:underline transition-all text-left block w-full"
                              >
                                {VEHICLE_REF_MAP[vehicleOrAsset?.registrationNumber || vehicleOrAsset?.assetNumber || ev.vehicleRef] || (vehicleOrAsset?.registrationNumber || vehicleOrAsset?.assetNumber || ev.vehicleRef)}
                              </button>
                              <p className="text-[11px] font-normal text-slate-400 uppercase tracking-widest mt-0.5">{ev.vehicleType}</p>
                            </div>
                          ) : (
                            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-md animate-in slide-in-from-top-2 duration-300">
                              <table className="w-full text-left border-collapse table-fixed">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                  <tr>
                                    <th className="px-2 py-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
                                      {isVehicle ? 'Registration' : 'Asset Number'}
                                    </th>
                                    <th className="px-2 py-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider">Region</th>
                                    <th className="px-2 py-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider">Type</th>
                                    <th className="px-2 py-3 text-[10px] font-semibold text-slate-600 uppercase tracking-wider">Model</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  <tr className="border-b border-slate-100 last:border-0">
                                    <td className="px-2 py-4">
                                      <button 
                                        onClick={handleNavigate}
                                        className="text-[11px] text-indigo-600 font-semibold hover:underline transition-all truncate block w-full text-left"
                                      >
                                        {VEHICLE_REF_MAP[ev.vehicleRef] || ev.vehicleRef}
                                      </button>
                                    </td>
                                    <td className="px-2 py-4 text-[11px] text-slate-700 truncate">{region}</td>
                                    <td className="px-2 py-4 text-[11px] text-slate-700 truncate">{type}</td>
                                    <td className="px-2 py-4 text-[11px] text-slate-700 truncate">{model}</td>
                                  </tr>
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm flex-1 overflow-hidden flex flex-col">
          <div className="flex flex-col h-full">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-[12px] font-normal text-blue-600 uppercase tracking-widest">
                {activeTab === 'vehicles' ? 'Fleet Planning Repository' : 'Asset Planning Repository'}
              </h3>
              <div className="flex items-center gap-2">
                <button onClick={() => { setHiddenColumns([]); fetchData(); }} className="flex items-center gap-2 px-3 py-1.5 border border-blue-200 rounded-lg text-[10px] font-normal text-blue-600 uppercase tracking-widest hover:bg-white transition-all">
                  <RotateCcw size={12} />Reset
                </button>
                <button onClick={() => activeTab === 'vehicles' ? navigate('/fleet-planning/add-vehicle') : navigate('/fleet-planning/add-asset')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg text-white text-[11px] font-semibold uppercase tracking-widest hover:bg-blue-700 transition-all shadow-sm">
                  <Plus size={14} />{activeTab === 'vehicles' ? 'Add vehicle' : 'Add asset'}
                </button>
              </div>
            </div>
            <div className="p-4 border-b border-slate-200 flex flex-wrap items-center gap-2">
              <SearchableSelect placeholder="All regions" options={regions.map(r => ({ id: r, label: r }))} value={regionFilter} onChange={setRegionFilter} />
              <SearchableSelect
                placeholder={activeTab === 'vehicles' ? 'Vehicle registration' : 'Asset number'}
                options={(activeTab === 'vehicles' ? vehicles : assets).map((item: any) => ({
                  id: activeTab === 'vehicles' ? item.registrationNumber : item.assetNumber,
                  label: activeTab === 'vehicles' ? item.registrationNumber : item.assetNumber
                }))}
                value={searchQuery} onChange={setSearchQuery}
              />
              <SearchableSelect placeholder="All events" options={eventTypesList.map(t => ({ id: t, label: t }))} value={eventTypeFilter} onChange={setEventTypeFilter} />
              <button onClick={fetchData} className="bg-blue-600 text-white p-2.5 rounded-lg hover:bg-blue-700 transition-all flex items-center justify-center min-w-[40px]"><Search size={16} /></button>
              <button onClick={() => { setSearchQuery(''); setRegionFilter('All regions'); setEventTypeFilter('All events'); }} className="bg-slate-100 text-slate-700 p-2.5 rounded-lg hover:bg-slate-200 transition-all flex items-center justify-center min-w-[40px]"><X size={16} /></button>
            </div>
            <div className="flex-1 overflow-x-auto">
              <Table data={currentData} columns={currentColumns.filter(c => !hiddenColumns.includes(c.header)) as any} bordered={false} className="shadow-none border-t border-slate-200" />
            </div>
          </div>
        </div>
      )}

      {isFilterModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[110] flex items-center justify-center animate-in fade-in duration-200">
          <div className="bg-white max-w-sm w-full rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200">
            <div className="px-5 py-4 flex items-center justify-between border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-[12px] font-normal text-slate-800 uppercase tracking-widest">Advanced Filters</h3>
              <button onClick={() => { fetchData(); setIsFilterModalOpen(false); }} className="text-slate-500 text-[11px] font-normal hover:underline uppercase tracking-widest">Reset âœ•</button>
            </div>
            <div className="p-6 space-y-6">
              <div className="space-y-3">
                <h4 className="text-[12px] font-normal text-slate-800 uppercase tracking-tight flex items-center gap-2">
                  <Check size={14} className="text-blue-500" /> Type (all)
                </h4>
                <div className="space-y-2 ml-6">
                  {['Vehicles', 'Assets'].map(t => (
                    <label key={t} className="flex items-center gap-3 cursor-pointer group">
                      <input type="checkbox" checked={selectedEntityTypes.includes(t)} onChange={() => toggleEntityType(t)} className="w-4 h-4 rounded border-slate-200 text-blue-600 focus:ring-blue-400" />
                      <span className="text-[12px] text-slate-700 group-hover:text-slate-900 font-normal">{t}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <h4 className="text-[12px] font-normal text-slate-800 uppercase tracking-tight flex items-center gap-2">
                  <Check size={14} className="text-blue-500" /> Events (all)
                </h4>
                <div className="grid grid-cols-1 gap-2 ml-6 h-40 overflow-y-auto pr-2">
                  {eventTypesList.map(t => (
                    <label key={t} className="flex items-center gap-3 cursor-pointer group">
                      <input type="checkbox" checked={selectedEventTypes.includes(t)} onChange={() => toggleEventType(t)} className="w-4 h-4 rounded border-slate-200 text-blue-600 focus:ring-blue-400" />
                      <span className="text-[12px] text-slate-700 group-hover:text-slate-900 font-normal">{t}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex gap-2">
              <button onClick={() => setIsFilterModalOpen(false)} className="flex-1 py-1.5 border border-slate-200 rounded-lg text-[11px] font-normal text-slate-700 uppercase tracking-widest hover:bg-white transition-all">Cancel</button>
              <button onClick={() => { fetchData(); setIsFilterModalOpen(false); }} className="flex-1 py-1.5 bg-blue-600 text-white rounded-lg text-[11px] font-normal uppercase tracking-widest hover:bg-blue-700 transition-all">Apply</button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'assets' && <AddAssetModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onSuccess={fetchData} />}
      <AddNoteModal isOpen={isAddNoteModalOpen} onClose={() => setIsAddNoteModalOpen(false)} />
    </div>
  );
};

export default VehiclePlanning;