const fs = require('fs');
const path = 'c:/Users/ASUS/Downloads/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc (1)/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc/frontend/src/pages/VehicleSearchDetail.tsx';

let content = fs.readFileSync(path, 'utf8');
const componentStart = 'const VehicleSearchDetail: React.FC = () => {';
const componentHeader = content.split(componentStart)[0] + componentStart;

// Reconstructing the component body with Indigo-themed tabs and persistent sidebar.
// ALL BACKTICKS AND DOLLAR SIGNS INSIDE THE TEMPLATE MUST BE ESCAPED.
const body = `
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'summary';
  const [form, setForm] = useState<any>({});
  const [showEditModal, setShowEditModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const setActiveTab = (tab: string) => setSearchParams(prev => { prev.set('tab', tab); return prev; });

  const [maintEvents, setMaintEvents] = useState<any[]>([]);
  const [maintSummary, setMaintSummary] = useState<any>(null);
  const [show12Month, setShow12Month] = useState(false);
  const [showAddMaint, setShowAddMaint] = useState(false);
  const [maintEventFilter, setMaintEventFilter] = useState('');
  const [maintReportDate, setMaintReportDate] = useState('');
  const [maintSort, setMaintSort] = useState<{ col: string; dir: 'asc' | 'desc' }>({ col: 'plannedEvent', dir: 'desc' });

  const [showAddAssign, setShowAddAssign] = useState(false);
  const [assignForm, setAssignForm] = useState({ division: '', region: '', location: '', fromDate: '', toDate: '' });
  const [savingAssign, setSavingAssign] = useState(false);
  const [assignSearchDate, setAssignSearchDate] = useState('');
  const [filteredAssignments, setFilteredAssignments] = useState<any[]>([]);
  const [assignSort, setAssignSort] = useState<{ col: string; dir: 'asc' | 'desc' }>({ col: 'fromDate', dir: 'desc' });
  const [showRegionSearch, setShowRegionSearch] = useState(false);
  const [regionFilter, setRegionFilter] = useState('');

  const [showAddDoc, setShowAddDoc] = useState(false);
  const [docSearch, setDocSearch] = useState('');
  const [docCategory, setDocCategory] = useState('All');
  const [filteredDocs, setFilteredDocs] = useState<any[]>([]);
  const [isSavingDoc, setIsSavingDoc] = useState(false);
  const [showDocCatSearch, setShowDocCatSearch] = useState(false);
  const [docCatFilter, setDocCatFilter] = useState('');
  const docFileInputRef = useRef<HTMLInputElement>(null);
  const [docForm, setDocForm] = useState({ section: '', expiryDate: '', file: null as File | null, fileName: '' });

  const [showAddNominated, setShowAddNominated] = useState(false);
  const [histSearchDate, setHistSearchDate] = useState('');
  const [histPrivateFilter, setHistPrivateFilter] = useState('All');
  const [filteredHistory, setFilteredHistory] = useState<any[]>([]);
  const [nominatedForm, setNominatedForm] = useState({ driverName: '', fromDate: '', toDate: '', privateUse: 'No' });
  const [showDriverSearch, setShowDriverSearch] = useState(false);
  const [driverSearchQuery, setDriverSearchQuery] = useState('');
  const [savingNominated, setSavingNominated] = useState(false);
  const [drivers, setDrivers] = useState<any[]>([]);

  const planningFileInputRef = useRef<HTMLInputElement>(null);
  const [selectedPlanningFile, setSelectedPlanningFile] = useState<File | null>(null);
  const [planningFileName, setPlanningFileName] = useState('');
  const [isSavingPlanning, setIsSavingPlanning] = useState(false);

  const [statusToolbarDate, setStatusToolbarDate] = useState('');
  const [filteredStatusHistory, setFilteredStatusHistory] = useState<any[]>([]);
  const [showEditStatusHistory, setShowEditStatusHistory] = useState(false);
  const [statusHistoryForm, setStatusHistoryForm] = useState({ fromDate: '', toDate: '', comments: '', index: -1 });
  const [isSavingStatus, setIsSavingStatus] = useState(false);

  const load = async () => {
    setIsLoading(true);
    api.get(\\\`/vehicle-search/\\\${id}\\\`)
      .then(data => {
        setVehicle(data);
        setForm(data);
        setFilteredAssignments(data.assignments || []);
        setFilteredDocs(data.vehicleDocuments || []);
        setFilteredHistory(data.driverHistory || []);
        setFilteredStatusHistory(data.statusHistory || []);
      })
      .catch(err => console.error(err));

    api.get('/drivers')
      .then(data => setDrivers(Array.isArray(data) ? data : []))
      .catch(() => setDrivers([]))
      .finally(() => setIsLoading(false));
  };

  const loadMaintenance = async () => {
    if (!id) return;
    try {
      const [events, summary] = await Promise.all([
        api.get(\\\`/vehicle-maintenance?vehicleId=\\\${id}\\\`),
        api.get(\\\`/vehicle-maintenance/summary/\\\${id}\\\`),
      ]);
      setMaintEvents(Array.isArray(events) ? events : []);
      setMaintSummary(summary);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { load(); }, [id]);
  useEffect(() => { if (activeTab === 'maintenance' || activeTab === 'planning') loadMaintenance(); }, [activeTab, id]);

  const setF = (name: string, value: string) => setForm((p: any) => ({ ...p, [name]: value }));

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await api.put(\\\`/vehicle-search/update/\\\${id}\\\`, form);
      await load();
      setShowEditModal(false);
    } catch (err) { console.error('Save failed', err); }
    finally { setIsSaving(false); }
  };

  const exportExcel = () => {
    const rows = maintEvents.map(e => ({
      'Maintenance Event': e.maintenanceEvent || '',
      'Booking Date':      e.bookingDate ? df(e.bookingDate) : '',
      'Booking Time':      e.bookingTime || '',
      'Planned Event':     e.plannedEvent ? df(e.plannedEvent) : '',
      'Event Date':        e.eventDate ? df(e.eventDate) : '',
      'Total Cost':        e.totalCost || '',
      'Odometer':          e.odometer || '',
      'Workshop':          e.workshop || '',
      'Added By':          e.addedBy || '',
      'Status':            e.status || '',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Maintenance history');
    XLSX.writeFile(wb, \\\`\\\${vehicle?.registrationNumber || 'vehicle'}_maintenance.xlsx\\\`);
  };

  const exportPDF = () => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const margin = 10;
    let y = 25;
    doc.setFontSize(14);
    doc.text(\\\`Maintenance History - \\\${vehicle?.registrationNumber || ''}\\\`, margin, 15);
    doc.setFontSize(8);
    const cols = ['Event','Booking Date','Planned','Event Date','Cost','Odometer','Status'];
    const colW = (pageW - margin*2) / cols.length;
    cols.forEach((c, i) => doc.text(c, margin + i*colW, y));
    y += 5;
    doc.line(margin, y, pageW - margin, y);
    y += 5;
    maintEvents.forEach(e => {
      const row = [e.maintenanceEvent || '', df(e.bookingDate), df(e.plannedEvent), df(e.eventDate), e.totalCost || '', e.odometer || '', e.status || ''];
      row.forEach((v, i) => doc.text(String(v), margin + i*colW, y));
      y += 6;
      if (y > 180) { doc.addPage(); y = 20; }
    });
    doc.save(\\\`\\\${vehicle?.registrationNumber || 'vehicle'}_maintenance.pdf\\\`);
  };

  if (isLoading) return <div className="flex-1 flex items-center justify-center min-h-[400px]"><Loader2 size={28} className="animate-spin text-indigo-400" /></div>;
  if (!vehicle) return <div className="flex-1 flex items-center justify-center min-h-[400px]"><p className="text-[13px] text-zinc-400">Vehicle not found.</p></div>;

  const vs = (vehicle.vehicleStatus || vehicle.status || '').toLowerCase();
  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: 'summary',        label: 'Summary' },
    { key: 'administration', label: 'Administration' },
    { key: 'planning',       label: 'Planning' },
    { key: 'maintenance',    label: 'Maintenance' },
    { key: 'assignment',     label: 'Assignment' },
    { key: 'insurance',      label: 'Insurance' },
    { key: 'documents',      label: 'Documents' },
    { key: 'profile',        label: 'Profile' },
    { key: 'history',        label: 'History', count: (vehicle.driverHistory || []).length },
    { key: 'status',         label: 'Status' },
  ];

  return (
    <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">
      <div className="bg-white px-5 py-3 rounded-xl border border-zinc-200 shadow-sm flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-500 transition-all"><ArrowLeft size={16} /></button>
          <p className="text-[10px] font-normal text-zinc-400 uppercase tracking-widest">Home &rsaquo; Vehicle Search &rsaquo; {vehicle.registrationNumber}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowEditModal(true)} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-[11px] uppercase tracking-widest rounded-lg hover:bg-indigo-700 transition-all shadow-md"><Edit size={13} /> Edit Vehicle</button>
          <button onClick={() => navigate('/checks')} className="flex items-center gap-2 px-4 py-2 bg-white border border-zinc-200 text-slate-700 text-[11px] uppercase tracking-widest rounded-lg hover:bg-zinc-50 transition-all"><ClipboardList size={13} className="text-indigo-500" /> View Checks</button>
          <button onClick={() => navigate('/defects')} className="flex items-center gap-2 px-4 py-2 bg-white border border-zinc-200 text-slate-700 text-[11px] uppercase tracking-widest rounded-lg hover:bg-zinc-50 transition-all"><AlertTriangle size={13} className="text-amber-500" /> View Defects</button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Registration', value: vehicle.registrationNumber, color: 'from-indigo-600 to-indigo-700' },
          { label: 'Status',       value: vehicle.vehicleStatus || vehicle.status, color: vs === 'vor' ? 'from-rose-500 to-rose-600' : vs === 'maintenance' ? 'from-amber-500 to-amber-600' : 'from-emerald-500 to-emerald-600' },
          { label: 'Make / Model', value: \\\`\\\${vehicle.make} \\\${vehicle.model}\\\`, color: 'from-slate-600 to-slate-700' },
          { label: 'Odometer',     value: vehicle.mileage ? \\\`\\\${vehicle.mileage.toLocaleString()} mi\\\` : '-', color: 'from-blue-600 to-indigo-600' },
        ].map((c, i) => (
          <div key={i} className={\\\`bg-gradient-to-br \\\${c.color} rounded-xl px-4 py-3 text-white shadow-lg\\\`}>
            <p className="text-[10px] font-medium uppercase tracking-widest opacity-70 mb-1">{c.label}</p>
            <p className="text-[14px] font-semibold">{c.value || 'N/A'}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="flex border-b border-slate-200 bg-slate-50 overflow-x-auto">
          {tabs.map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={\\\`px-6 py-4 text-[11px] font-bold uppercase tracking-widest transition-all border-b-2 whitespace-nowrap flex items-center gap-2 \\\${activeTab === tab.key ? 'bg-white text-indigo-600 border-indigo-600 shadow-sm' : 'text-slate-500 border-transparent hover:text-slate-700 hover:bg-white'}\\\`}>
              {tab.label}
              {tab.count !== undefined && <span className={\\\`text-[10px] px-2 py-0.5 rounded-full \\\${activeTab === tab.key ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-500'}\\\`}>{tab.count}</span>}
            </button>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row gap-4 p-5">
          <div className="flex-1 flex flex-col gap-4 min-w-0">
            {activeTab === 'summary' && (
              <div className="flex flex-col gap-4 animate-in fade-in duration-300">
                <Sec title="Vehicle Information">
                  <Row label="Registration Date" value={df(vehicle.registrationDate)} idx={0} />
                  <Row label="Manufacturer" value={vehicle.make} idx={1} />
                  <Row label="Model" value={vehicle.model} idx={2} />
                  <Row label="Year" value={vehicle.year} idx={3} />
                  <Row label="Fuel Type" value={vehicle.fuelType} idx={4} />
                  <Row label="Transmission" value={vehicle.transmissionType} idx={5} />
                  <Row label="Category" value={vehicle.category} idx={6} />
                </Sec>
              </div>
            )}
            {activeTab === 'planning' && (
              <div className="flex flex-col gap-6 animate-in fade-in duration-300">
                <div className="flex items-center justify-between">
                   <p className="text-[12px] text-slate-600">Maintenance location: <span className="font-bold text-slate-800">{vehicle.repairMaintenanceLocation || '-'}</span></p>
                   <button onClick={() => setShow12Month(true)} className="px-4 py-2 bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-lg text-[11px] font-bold uppercase tracking-widest hover:bg-indigo-100 transition-all flex items-center gap-2"><ClipboardList size={14} /> 12 Month Schedule</button>
                </div>
                <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Event Type</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-widest">Next Due</th>
                        <th className="px-6 py-3 text-[11px] font-bold text-slate-500 uppercase tracking-widest text-right">Last Done</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {maintSummary?.summary?.map((ev: any, i: number) => (
                        <tr key={i} className="hover:bg-indigo-50/30 transition-colors">
                          <td className="px-6 py-4 text-[12px] font-medium text-slate-700">{ev.label}</td>
                          <td className={\\\`px-6 py-4 text-[12px] \\\${ev.status === 'overdue' ? 'text-rose-600 font-bold' : 'text-slate-600'}\\\`}>{ev.nextEvent}</td>
                          <td className="px-6 py-4 text-[12px] text-slate-400 text-right">{ev.lastEvent}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {activeTab === 'maintenance' && (
              <div className="flex flex-col gap-4 animate-in fade-in duration-300">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-2">
                    <input type="date" id="maint_date" value={maintReportDate} onChange={e => setMaintReportDate(e.target.value)} className="pl-3 pr-10 h-[42px] border border-slate-200 rounded-lg text-[12px] outline-none" />
                    <button className="h-[42px] w-[42px] bg-indigo-600 text-white rounded-lg flex items-center justify-center shadow-md"><Search size={18} /></button>
                  </div>
                  <button onClick={() => setShowAddMaint(true)} className="px-4 h-[42px] bg-indigo-600 text-white rounded-lg text-[11px] font-bold uppercase tracking-widest hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-md"><Plus size={14} /> Add Entry</button>
                </div>
                <div className="border border-slate-200 rounded-xl overflow-x-auto shadow-sm">
                  <table className="w-full text-left">
                    <thead className="bg-indigo-50/50 border-b border-slate-200">
                      <tr>{['Event','Booking','Planned','Executed','Cost','Status','Actions'].map(h => <th key={h} className="px-4 py-3.5 text-[11px] font-bold text-slate-600 uppercase tracking-widest">{h}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {maintEvents.map((e, i) => (
                        <tr key={i} className="hover:bg-indigo-50/30 transition-colors">
                          <td className="px-4 py-4 text-[12px] font-bold text-slate-700">{e.maintenanceEvent}</td>
                          <td className="px-4 py-4 text-[12px] text-slate-600">{df(e.bookingDate)}</td>
                          <td className="px-4 py-4 text-[12px] text-slate-600">{df(e.plannedEvent)}</td>
                          <td className="px-4 py-4 text-[12px] text-indigo-600 font-medium">{df(e.eventDate)}</td>
                          <td className="px-4 py-4 text-[12px] text-slate-600">{e.totalCost ? \\\`£\\\${e.totalCost}\\\` : '-'}</td>
                          <td className="px-4 py-4"><SBadge value={e.status} /></td>
                          <td className="px-4 py-4"><Trash2 size={16} className="text-slate-300 hover:text-rose-600 cursor-pointer" /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
          <div className="w-full lg:w-[320px] shrink-0">
             <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                <div className="bg-indigo-700 px-5 py-3"><h4 className="text-[11px] font-bold text-white uppercase tracking-widest">Vehicle Images</h4></div>
                {[
                  { label: 'Front View', key: 'frontViewImage' },
                  { label: 'Back View', key: 'backViewImage' }
                ].map((img, i) => (
                  <div key={i} className="p-4 border-b border-slate-50 last:border-0">
                     <p className="text-[10px] font-bold text-slate-400 mb-2 uppercase">{img.label}</p>
                     {vehicle[img.key] ? <img src={vehicle[img.key]} className="w-full h-40 object-cover rounded-lg border border-slate-200 shadow-sm" /> : <div className="w-full h-24 bg-slate-50 rounded fle items-center justify-center text-slate-200 border border-dashed"><Eye size={20} /></div>}
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>

      {showEditModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in duration-200">
             <div className="flex items-center justify-between px-6 py-4 bg-indigo-700"><h3 className="text-[13px] font-bold text-white uppercase tracking-widest">Edit Vehicle</h3><button onClick={() => setShowEditModal(false)} className="text-white/70 hover:text-white"><X size={20} /></button></div>
             <div className="p-8 max-h-[70vh] overflow-y-auto grid md:grid-cols-2 gap-8"><div className="flex flex-col gap-4"><EF label="Registration" name="registrationNumber" value={form.registrationNumber} onChange={setF} /><EF label="Make" name="make" value={form.make} onChange={setF} /></div></div>
             <div className="p-6 bg-slate-50 flex justify-end gap-3"><button onClick={() => setShowEditModal(false)} className="px-6 py-2.5 text-[11px] font-bold uppercase text-slate-500 hover:text-slate-700 tracking-widest">Cancel</button><button onClick={handleSave} disabled={isSaving} className="px-8 py-2.5 bg-indigo-600 text-white rounded-lg text-[11px] font-bold uppercase tracking-widest hover:bg-indigo-700 shadow-lg flex items-center gap-2">{isSaving && <Loader2 size={13} className="animate-spin" />} Save Changes</button></div>
          </div>
        </div>
      )}
      {show12Month && vehicle && <TwelveMonthModal vehicleId={vehicle._id} onClose={() => setShow12Month(false)} />}
      {showAddMaint && vehicle && <AddMaintenanceModal vehicleId={vehicle._id} registration={vehicle.registrationNumber} onClose={() => setShowAddMaint(false)} onSaved={loadMaintenance} />}
    </div>
  );
};
export default VehicleSearchDetail;
`;

fs.writeFileSync(path, componentHeader + body, 'utf8');
console.log('Successfully reconstructed VehicleSearchDetail.tsx component with escaped characters.');
