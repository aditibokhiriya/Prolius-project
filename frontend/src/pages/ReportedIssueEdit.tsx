import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, Eye, Calendar, FileText, Activity,
  Plus, Trash2, X, Save, Loader2, Download, Edit2, CheckCircle2
} from 'lucide-react';
import { api } from '../utils/api';
import MiniCalendar from '../components/MiniCalendar';

// â”€â”€ helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const df = (v: any) => {
  if (!v) return '';
  try { const x = new Date(v); return isNaN(x.getTime()) ? '' : x.toLocaleDateString('en-GB'); } catch { return ''; }
};
const dateVal = (v: any) => v ? new Date(v).toISOString().split('T')[0] : '';

// â”€â”€ constants â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const METRIC_CODES = ['M1', 'M2', 'M3', 'M4', 'M5'];
const METRIC_DESC: Record<string, string> = {
  M1: 'Completed records', M2: 'Sign off', M3: 'Frequency', M4: 'Defects', M5: 'MOT'
};
const PMI_STATUSES = ['Complete', 'Incomplete', 'Actioned'];
const FLEET_TYPES  = ['Asset', 'Vehicle'];
const EVENTS = ['PMI','MOT','ADR test','Annual service','Corrosion Inspection','Laden brake test','Major wheel service','Rubber Integrity test','Service','Tank test','Defect Report'];
const PERIODS = Array.from({ length: 13 }, (_, i) => i + 1);
const YEARS   = [2024, 2025, 2026, 2027];
const DIVISIONS = ['Transport','Logistics','Operations','Maintenance','Admin'];
const REGIONS   = ['Selby','Hebburn','Newport','West Thurrock','Widnes'];
const LOCATIONS = ['Depot A','Depot B','Yard 1','Yard 2','Workshop'];
const MAINT_EVENTS = ['ADR test','Annual service','Corrosion Inspection','Laden brake test','Major wheel service','MOT','PMI','Rubber Integrity test','Service','Tank test'];
const MAINT_STATUSES = ['Scheduled','Complete','Incomplete','Overdue','Cancelled'];

// â”€â”€ shared input style (matches old detail page inputs) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const inp = 'w-full px-3 py-2 border border-slate-200 rounded text-sm text-slate-800 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all bg-white';
const sel = inp + ' cursor-pointer appearance-none';

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const ReportedIssueEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'summary';
  const setActiveTab = (t: string) => setSearchParams({ tab: t });

  // â”€â”€ data state â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const [issue,    setIssue]    = useState<any>(null);
  const [asset,    setAsset]    = useState<any>({});
  const [checks,   setChecks]   = useState<any[]>([]);
  const [maint,    setMaint]    = useState<any[]>([]);
  const [assigns,  setAssigns]  = useState<any[]>([]);
  const [docs,     setDocs]     = useState<any[]>([]);
  const [planComments, setPlanComments] = useState<any[]>([]);
  const [issueComments, setIssueComments] = useState<any[]>([]);

  // â”€â”€ ui state â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState('');
  const [saved,    setSaved]    = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // calendar dropdowns
  const [showMaintCal,  setShowMaintCal]  = useState(false);
  const [showAssignCal, setShowAssignCal] = useState(false);
  const [maintDateFilter,  setMaintDateFilter]  = useState('');
  const [assignDateFilter, setAssignDateFilter] = useState('');

  // add-maintenance modal
  const [showAddMaint, setShowAddMaint] = useState(false);
  const [maintForm, setMaintForm] = useState({ maintenanceEvent: 'MOT', plannedEvent: '', eventDate: '', status: 'Scheduled' });

  // add-assignment modal
  const [showAddAssign, setShowAddAssign] = useState(false);
  const [assignForm, setAssignForm] = useState({ division: 'Transport', region: 'Selby', location: 'Depot A', fromDate: '', toDate: '' });

  // add-document modal
  const [showAddDoc, setShowAddDoc] = useState(false);
  const [docForm, setDocForm] = useState({ documentName: '', section: 'Maintenance', fileSize: '' });
  const docFileRef = useRef<HTMLInputElement>(null);
  const [docFile, setDocFile] = useState<File | null>(null);

  // planning comment
  const [planText, setPlanText] = useState('');
  const [planFile, setPlanFile] = useState<File | null>(null);
  const [planFileName, setPlanFileName] = useState('');
  const [savingPlan, setSavingPlan] = useState(false);
  const planFileRef = useRef<HTMLInputElement>(null);

  // issue comment
  const [commentText, setCommentText] = useState('');
  const [savingComment, setSavingComment] = useState(false);

  // edit-maintenance inline
  const [editMaintId, setEditMaintId] = useState<string | null>(null);
  const [editMaintForm, setEditMaintForm] = useState<any>({});

  // â”€â”€ issue form (editable fields) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const [form, setForm] = useState({
    code: '', description: '', event: '', plannedDate: '', eventDate: '',
    document: false, signOff: false, pmiStatus: 'Incomplete',
    fleetType: 'Asset', registrationNumber: '', details: '',
    period: '1', year: '2026',
  });

  // â”€â”€ load â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const load = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await api.get(`/recognition/issues/${id}`);
      const iss  = data.issue;
      setIssue(iss);
      setIssueComments(iss.comments || []);
      const assetData = data.asset || {};
      setAsset(assetData);
      if (data.maintenance) setMaint(data.maintenance);
      if (data.assignments) setAssigns(data.assignments);
      if (data.documents)   setDocs(data.documents);

      if (assetData._id) {
        api.get(`/asset-planning/${assetData._id}/comments`).then(c => setPlanComments(Array.isArray(c) ? c : [])).catch(() => {});
      }
      const identifier = assetData.assetNumber || assetData.registrationNumber;
      if (identifier) {
        const url = iss.fleetType === 'Asset' ? `/asset-checks?assetNumber=${identifier}` : `/checks?registrationNumber=${identifier}`;
        api.get(url).then(c => setChecks(Array.isArray(c) ? c : [])).catch(() => {});
      }

      setForm({
        code:               iss.code               || '',
        description:        iss.description        || '',
        event:              iss.event              || '',
        plannedDate:        dateVal(iss.plannedDate),
        eventDate:          dateVal(iss.eventDate),
        document:           !!iss.document,
        signOff:            !!iss.signOff,
        pmiStatus:          iss.pmiStatus          || 'Incomplete',
        fleetType:          iss.fleetType          || 'Asset',
        registrationNumber: iss.registrationNumber || '',
        details:            iss.details            || '',
        period:             String(iss.period      || 1),
        year:               String(iss.year        || 2026),
      });
    } catch (e: any) { setError(e.message || 'Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const setF = (k: string, v: any) => { setForm(f => ({ ...f, [k]: v })); setSaved(false); };

  // â”€â”€ save issue â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleSave = async () => {
    setSaving(true); setError(''); setSaved(false);
    try {
      await api.put(`/recognition/issues/${id}`, {
        ...form, period: parseInt(form.period), year: parseInt(form.year),
        eventDate: form.eventDate || null,
      });
      setSaved(true);
      setTimeout(() => navigate(`/recognition/issues/${id}`), 1000);
    } catch (e: any) { setError(e.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  // â”€â”€ add maintenance â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleAddMaint = async (e: React.FormEvent) => {
    e.preventDefault(); setIsSaving(true);
    try {
      await api.post('/asset-maintenance', { ...maintForm, assetId: asset._id });
      const d = await api.get(`/asset-maintenance?assetId=${asset._id}`);
      setMaint(Array.isArray(d) ? d : []);
      setShowAddMaint(false);
      setMaintForm({ maintenanceEvent: 'MOT', plannedEvent: '', eventDate: '', status: 'Scheduled' });
    } catch (err) { console.error(err); }
    finally { setIsSaving(false); }
  };

  // â”€â”€ delete maintenance â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleDeleteMaint = async (mid: string) => {
    if (!confirm('Delete this maintenance record?')) return;
    try {
      await api.delete(`/asset-maintenance/${mid}`);
      setMaint(prev => prev.filter(r => r._id !== mid));
    } catch (err) { console.error(err); }
  };

  // â”€â”€ edit maintenance inline save â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleSaveMaint = async (mid: string) => {
    try {
      await api.put(`/asset-maintenance/${mid}`, editMaintForm);
      const d = await api.get(`/asset-maintenance?assetId=${asset._id}`);
      setMaint(Array.isArray(d) ? d : []);
      setEditMaintId(null);
    } catch (err) { console.error(err); }
  };

  // â”€â”€ add assignment â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleAddAssign = async (e: React.FormEvent) => {
    e.preventDefault(); setIsSaving(true);
    try {
      await api.post('/asset-assignments', { ...assignForm, assetId: asset._id });
      const d = await api.get(`/asset-assignments?assetId=${asset._id}`);
      setAssigns(Array.isArray(d) ? d : []);
      setShowAddAssign(false);
      setAssignForm({ division: 'Transport', region: 'Selby', location: 'Depot A', fromDate: '', toDate: '' });
    } catch (err) { console.error(err); }
    finally { setIsSaving(false); }
  };

  // â”€â”€ delete assignment â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleDeleteAssign = async (aid: string) => {
    if (!confirm('Delete this assignment?')) return;
    try {
      await api.delete(`/asset-assignments/${aid}`);
      setAssigns(prev => prev.filter(a => a._id !== aid));
    } catch (err) { console.error(err); }
  };

  // â”€â”€ add document â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleAddDoc = async (e: React.FormEvent) => {
    e.preventDefault(); setIsSaving(true);
    try {
      let fileUrl = ''; let fileSize = docForm.fileSize;
      if (docFile) {
        const fd = new FormData(); fd.append('file', docFile);
        const res = await api.post('/upload', fd);
        fileUrl = res.url || '';
        fileSize = `${(docFile.size / 1024).toFixed(0)} KB`;
      }
      await api.post('/asset-documents', { ...docForm, assetId: asset._id, fileUrl, fileSize, uploadedBy: 'System User' });
      const d = await api.get(`/asset-documents?assetId=${asset._id}`);
      setDocs(Array.isArray(d) ? d : []);
      setShowAddDoc(false);
      setDocForm({ documentName: '', section: 'Maintenance', fileSize: '' });
      setDocFile(null);
    } catch (err) { console.error(err); }
    finally { setIsSaving(false); }
  };

  // â”€â”€ delete document â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleDeleteDoc = async (did: string) => {
    if (!confirm('Delete this document?')) return;
    try {
      await api.delete(`/asset-documents/${did}`);
      setDocs(prev => prev.filter(d => d._id !== did));
    } catch (err) { console.error(err); }
  };

  // â”€â”€ add planning comment â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleAddPlanComment = async () => {
    if (!planText.trim() && !planFile) return;
    setSavingPlan(true);
    try {
      let fileUrl = '';
      if (planFile) {
        const fd = new FormData(); fd.append('file', planFile);
        const res = await api.post('/upload', fd);
        fileUrl = res.url || '';
      }
      await api.post(`/asset-planning/${asset._id}/comments`, {
        comment: planText, fileName: planFileName || planFile?.name, fileUrl, createdBy: 'System User'
      });
      const updated = await api.get(`/asset-planning/${asset._id}/comments`);
      setPlanComments(Array.isArray(updated) ? updated : []);
      setPlanText(''); setPlanFile(null); setPlanFileName('');
    } catch (err) { console.error(err); }
    finally { setSavingPlan(false); }
  };

  // â”€â”€ add issue comment â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    setSavingComment(true);
    try {
      const res = await api.post(`/recognition/details/${issue._id}/comments`, { text: commentText, author: 'System User' });
      setIssueComments(Array.isArray(res) ? res : []);
      setCommentText('');
    } catch (err) { console.error(err); }
    finally { setSavingComment(false); }
  };

  // â”€â”€ download document â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleDownload = (fileUrl: string, fileName: string) => {
    if (!fileUrl) return;
    const a = document.createElement('a');
    a.href = fileUrl; a.download = fileName || 'document'; a.click();
  };

  // â”€â”€ loading / error â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (loading) return (
    <div className="flex-1 flex items-center justify-center min-h-[400px]">
      <div className="flex flex-col items-center gap-3">
        <Loader2 size={28} className="animate-spin text-blue-500" />
        <p className="text-[12px] text-slate-500 uppercase tracking-widest">Loading...</p>
      </div>
    </div>
  );
  if (!issue) return <div className="p-8 text-center text-slate-500">Issue not found</div>;

  const tabs = ['summary', 'administration', 'checks', 'planning', 'maintenance', 'assignment'];

  return (
    <div className="flex-1 flex flex-col w-full bg-[#f8fafc] text-slate-900 font-sans">

      {/* â”€â”€ Header â€” exact same as ReportedIssueDetail â”€â”€ */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-lg font-bold text-slate-800">Edit Issue</h1>
            <p className="text-xs text-slate-500 font-medium">
              {asset.assetNumber || asset.registrationNumber} &bull; {issue.code}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {saved  && <span className="text-[11px] text-emerald-600 font-semibold">Saved!</span>}
          {error  && <span className="text-[11px] text-rose-600 font-semibold">{error}</span>}
          <button onClick={() => navigate(-1)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-200 transition-all">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all shadow-sm flex items-center gap-1.5 disabled:opacity-60">
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* â”€â”€ Tabs â€” exact same style as ReportedIssueDetail â”€â”€ */}
      <div className="flex border-b border-slate-200 sticky top-0 bg-white z-10 overflow-x-auto">
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-5 py-4 text-[11px] font-bold uppercase tracking-widest transition-all border-b-2 whitespace-nowrap ${
              activeTab === t ? 'text-blue-600 border-blue-600 bg-blue-50/30' : 'text-slate-400 border-transparent hover:text-slate-600'
            }`}>
            {t}
          </button>
        ))}
      </div>

      {/* â”€â”€ Content â”€â”€ */}
      <div className="flex-1 overflow-y-auto bg-white">

        {/* -- SUMMARY TAB -- */}
        {activeTab === 'summary' && (
          <div className="divide-y divide-slate-100">
            <div className="bg-slate-50 px-6 py-2 font-bold text-[11px] uppercase tracking-widest text-slate-400">Issue Particulars</div>
            {/* Code */}
            <div className="flex items-center px-6 py-3 hover:bg-slate-50/40">
              <span className="w-1/3 text-slate-400 font-medium text-[13px] shrink-0">Metric Code:</span>
              <select value={form.code} onChange={e => { setF('code', e.target.value); setF('description', METRIC_DESC[e.target.value] || form.description); }} className={sel + ' max-w-xs'}>
                <option value="">— Select —</option>
                {METRIC_CODES.map(c => <option key={c} value={c}>{c} — {METRIC_DESC[c]}</option>)}
              </select>
            </div>
            {/* Description */}
            <div className="flex items-center px-6 py-3 hover:bg-slate-50/40">
              <span className="w-1/3 text-slate-400 font-medium text-[13px] shrink-0">Description:</span>
              <input value={form.description} onChange={e => setF('description', e.target.value)} className={inp + ' max-w-xs'} placeholder="e.g. Completed records" />
            </div>
            {/* Event */}
            <div className="flex items-center px-6 py-3 hover:bg-slate-50/40">
              <span className="w-1/3 text-slate-400 font-medium text-[13px] shrink-0">Event:</span>
              <select value={form.event} onChange={e => setF('event', e.target.value)} className={sel + ' max-w-xs'}>
                <option value="">— Select —</option>
                {EVENTS.map(ev => <option key={ev} value={ev}>{ev}</option>)}
              </select>
            </div>
            {/* PMI Status */}
            <div className="flex items-center px-6 py-3 hover:bg-slate-50/40">
              <span className="w-1/3 text-slate-400 font-medium text-[13px] shrink-0">PMI Status:</span>
              <select value={form.pmiStatus} onChange={e => setF('pmiStatus', e.target.value)} className={sel + ' max-w-xs'}>
                {PMI_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {/* Planned Date */}
            <div className="flex items-center px-6 py-3 hover:bg-slate-50/40">
              <span className="w-1/3 text-slate-400 font-medium text-[13px] shrink-0">Planned Date:</span>
              <input type="date" value={form.plannedDate} onChange={e => setF('plannedDate', e.target.value)} className={inp + ' max-w-xs'} />
            </div>
            {/* Event Date */}
            <div className="flex items-center px-6 py-3 hover:bg-slate-50/40">
              <span className="w-1/3 text-slate-400 font-medium text-[13px] shrink-0">Event Date:</span>
              <input type="date" value={form.eventDate} onChange={e => setF('eventDate', e.target.value)} className={inp + ' max-w-xs'} />
            </div>
            {/* Document */}
            <div className="flex items-center px-6 py-3 hover:bg-slate-50/40">
              <span className="w-1/3 text-slate-400 font-medium text-[13px] shrink-0">Document:</span>
              <div className="flex items-center gap-6">
                {[true, false].map(v => (
                  <label key={String(v)} className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
                    <input type="radio" name="document" checked={form.document === v} onChange={() => setF('document', v)} className="accent-blue-600 w-3.5 h-3.5" />
                    {v ? 'Yes' : 'No'}
                  </label>
                ))}
              </div>
            </div>
            {/* Sign Off */}
            <div className="flex items-center px-6 py-3 hover:bg-slate-50/40">
              <span className="w-1/3 text-slate-400 font-medium text-[13px] shrink-0">Sign Off:</span>
              <div className="flex items-center gap-6">
                {[true, false].map(v => (
                  <label key={String(v)} className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
                    <input type="radio" name="signOff" checked={form.signOff === v} onChange={() => setF('signOff', v)} className="accent-blue-600 w-3.5 h-3.5" />
                    {v ? 'Yes' : 'No'}
                  </label>
                ))}
              </div>
            </div>
            {/* Details */}
            <div className="flex items-start px-6 py-3 hover:bg-slate-50/40">
              <span className="w-1/3 text-slate-400 font-medium text-[13px] shrink-0 pt-1">Details / Notes:</span>
              <textarea value={form.details} onChange={e => setF('details', e.target.value)} rows={4} placeholder="Additional details..." className={inp + ' resize-y'} />
            </div>
            {/* Comments */}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportedIssueEdit;
