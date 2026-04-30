import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  ArrowLeft, Edit3, ClipboardList, AlertTriangle, Eye, Calendar, 
  LayoutGrid, Shield, CheckCircle2, Sliders, Settings, 
  Users, History, FileText, Activity, Info, ExternalLink, Download,
  Plus, Trash2, Clock, Search, Filter, Truck, X, Save, Edit, FilePlus2
} from 'lucide-react';
import { api } from '../utils/api';
import MiniCalendar from '../components/MiniCalendar';

const dv = (v: any) => { if (v === null || v === undefined) return ''; const s = String(v).trim(); return (!s || s === 'undefined' || s === 'null' || s === '-' || s === 'N/A') ? '' : s; };
const df = (v: any) => { if (!v) return ''; try { const x = new Date(v); return isNaN(x.getTime()) ? '' : x.toLocaleDateString('en-GB'); } catch { return ''; } };

const ReportedIssueDetail: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [issue, setIssue] = useState<any>(null);
    const [asset, setAsset] = useState<any>({});
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTab = (searchParams.get('tab') || 'summary') as any;
    const setActiveTab = (tab: string) => setSearchParams({ tab });
    
    const [issueComments, setIssueComments] = useState<any[]>([]);
    const [checks, setChecks] = useState<any[]>([]);
    const [planningComments, setPlanningComments] = useState<any[]>([]);
    const [maintenanceRecords, setMaintenanceRecords] = useState<any[]>([]);
    const [assignments, setAssignments] = useState<any[]>([]);
    const [documents, setDocuments] = useState<any[]>([]);
    const [nominatedUsers, setNominatedUsers] = useState<any[]>([]);
    const [statusHistory, setStatusHistory] = useState<any[]>([]);

    const [isSaving, setIsSaving] = useState(false);
    const [show12Month, setShow12Month] = useState(false);
    const [showAddMaintModal, setShowAddMaintModal] = useState(false);
    const [showAddDocModal, setShowAddDocModal] = useState(false);
    const [showAddAssignModal, setShowAddAssignModal] = useState(false);
    const [showPdfPreview, setShowPdfPreview] = useState(false);
    const [previewFileUrl, setPreviewFileUrl] = useState('');
    const [previewFileName, setPreviewFileName] = useState('');
    const [issueCommentText, setIssueCommentText] = useState('');
    const [savingIssueComment, setSavingIssueComment] = useState(false);

    // Filter states
    const [maintDateRangeFrom, setMaintDateRangeFrom] = useState('');
    const [assignDateRangeFrom, setAssignDateRangeFrom] = useState('');
    const [showMaintCalendar, setShowMaintCalendar] = useState(false);
    const [showAssignCalendar, setShowAssignCalendar] = useState(false);

    // Planning comment states
    const [planCommentText, setPlanCommentText] = useState('');
    const [planCommentFile, setPlanCommentFile] = useState<File | null>(null);
    const [planCommentFileName, setPlanCommentFileName] = useState('');
    const [savingPlanComment, setSavingPlanComment] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Modal Form States
    const [maintForm, setMaintForm] = useState({ maintenanceEvent: 'MOT', plannedEvent: '', eventDate: '', status: 'Scheduled' });
    const [assignForm, setAssignForm] = useState({ division: 'Transport', region: 'Selby', location: 'Depot A', fromDate: '', toDate: '' });

    const load = async () => {
        if (!id) return;
        setLoading(true);
        try {
            const data = await api.get(`/recognition/issues/${id}`);
            setIssue(data.issue);
            setIssueComments(data.issue.comments || []);
            const assetData = data.asset || {};
            setAsset(assetData);
            
            if (assetData.assetProfileId) {
                api.get(`/asset-profiles/${assetData.assetProfileId}`).then(p => setProfile(p)).catch(() => {});
            }

            if (data.maintenance) setMaintenanceRecords(data.maintenance);
            if (data.assignments) setAssignments(data.assignments);
            if (data.documents) setDocuments(data.documents);
            if (data.statusHistory) setStatusHistory(data.statusHistory);
            if (data.nominatedUsers) setNominatedUsers(data.nominatedUsers);

            if (assetData._id) {
                api.get(`/asset-planning/${assetData._id}/comments`).then(c => setPlanningComments(Array.isArray(c) ? c : [])).catch(() => {});
            }

            const identifier = assetData.assetNumber || assetData.registrationNumber;
            if (identifier) {
                const checkUrl = data.issue.fleetType === 'Asset' ? `/asset-checks?assetNumber=${identifier}` : `/checks?registrationNumber=${identifier}`;
                api.get(checkUrl).then(c => setChecks(Array.isArray(c) ? c : [])).catch(() => {});
            }
        } catch (err) { console.error('Failed to load details', err); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, [id]);

    const handleAddIssueComment = async () => {
        if (!issueCommentText.trim()) return;
        setSavingIssueComment(true);
        try {
            const res = await api.post(`/recognition/details/${issue._id}/comments`, { text: issueCommentText, author: 'System User' });
            setIssueComments(Array.isArray(res) ? res : []);
            setIssueCommentText('');
        } catch (err) { console.error(err); }
        finally { setSavingIssueComment(false); }
    };

    const handleAddMaintenance = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await api.post('/asset-maintenance', { ...maintForm, assetId: asset._id });
            const d = await api.get(`/asset-maintenance?assetId=${asset._id}`);
            setMaintenanceRecords(Array.isArray(d) ? d : []);
            setShowAddMaintModal(false);
        } catch (err) { console.error(err); }
        finally { setIsSaving(false); }
    };

    const handleAddAssignment = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await api.post('/asset-assignments', { ...assignForm, assetId: asset._id });
            const d = await api.get(`/asset-assignments?assetId=${asset._id}`);
            setAssignments(Array.isArray(d) ? d : []);
            setShowAddAssignModal(false);
        } catch (err) { console.error(err); }
        finally { setIsSaving(false); }
    };

    if (loading) return <div className="p-8 text-center text-slate-500 font-medium">Loading issue details...</div>;
    if (!issue) return <div className="p-8 text-center text-slate-500 font-medium">Issue not found</div>;

    return (
        <div className="flex-1 flex flex-col w-full bg-[#f8fafc] text-slate-900 font-sans">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><ArrowLeft size={20} /></button>
                    <div><h1 className="text-lg font-bold text-slate-800">Issue Details</h1><p className="text-xs text-slate-500 font-medium">{asset.assetNumber || asset.registrationNumber} • {issue.code}</p></div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => navigate(`/recognition/issues/${id}/edit`)}
                        className="px-4 py-2 bg-amber-500 text-white rounded-lg text-sm font-bold hover:bg-amber-600 transition-all shadow-sm"
                    >Edit Issue</button>
                    <button 
                        onClick={() => navigate(issue?.fleetType === 'Asset' ? `/asset-search/${asset._id}/edit` : `/vehicle-search/${asset._id}/edit`)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all shadow-sm"
                    >Edit Asset</button>
                    <button onClick={() => setShow12Month(true)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-200 transition-all">Schedule</button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200 sticky top-0 bg-white z-10">
                {['summary','administration','checks','planning','maintenance','assignment','documents','history','status'].map(t => (
                    <button key={t} onClick={() => setActiveTab(t)} className={`px-5 py-4 text-[11px] font-normal transition-all border-b-2 ${activeTab === t ? 'text-blue-600 border-blue-600 bg-blue-50/30' : 'text-slate-400 border-transparent hover:text-slate-600'}`}>{t}</button>
                ))}
            </div>

            {/* Content Area */}
            <div className="flex flex-1 overflow-hidden">
                <div className="flex-1 overflow-y-auto bg-white">
                    <div className="p-0">
                        {activeTab === 'summary' && (
                            <div className="divide-y divide-slate-100">
                                <div className="bg-slate-50 px-6 py-2 font-bold text-[11px] uppercase tracking-widest text-slate-400">Issue Particulars</div>
                                {[
                                    { label: 'Asset Number', value: asset.assetNumber || asset.registrationNumber },
                                    { label: 'Issue Description', value: `${issue.code} - ${issue.description}` },
                                    { label: 'Status', value: issue.pmiStatus || 'Pending' },
                                    { label: 'Planned Date', value: df(issue.plannedDate) }
                                ].map(r => (
                                    <div key={r.label} className="flex px-6 py-4 text-[13px] hover:bg-slate-50/50"><span className="w-1/3 text-slate-400 font-medium">{r.label}:</span><span className="flex-1 font-semibold">{r.value || '—'}</span></div>
                                ))}
                                <div className="px-6 py-8">
                                    <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2"><Activity size={18} className="text-blue-500" /> Comments History</h3>
                                    <div className="space-y-4">
                                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                                            <textarea value={issueCommentText} onChange={e => setIssueCommentText(e.target.value)} placeholder="Type a comment..." className="w-full bg-white border border-slate-200 rounded-lg p-3 text-sm focus:border-blue-400 outline-none h-24" />
                                            <div className="flex justify-end mt-2"><button onClick={handleAddIssueComment} disabled={!issueCommentText.trim() || savingIssueComment} className="px-6 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold uppercase tracking-wider">{savingIssueComment ? '...' : 'Post'}</button></div>
                                        </div>
                                        {issueComments.map((c, i) => (
                                            <div key={i} className="p-4 bg-white border border-slate-100 rounded-xl shadow-sm"><div className="flex justify-between text-xs mb-1"><span className="font-bold text-blue-900">{c.author}</span><span className="text-slate-400">{df(c.createdAt)}</span></div><p className="text-sm text-slate-700">{c.text}</p></div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'planning' && (
                            <div className="animate-in fade-in p-6">
                                <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 mb-8">
                                    <h3 className="text-sm font-bold text-slate-700 mb-4 uppercase tracking-widest">Add New Planning Entry</h3>
                                    <textarea value={planCommentText} onChange={e => setPlanCommentText(e.target.value)} placeholder="Notes..." className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:border-blue-400 outline-none h-24 mb-4" />
                                    <div className="flex items-center gap-3 mb-6">
                                        <input type="text" value={planCommentFileName} onChange={e => setPlanCommentFileName(e.target.value)} placeholder="File name" className="flex-1 px-3 py-2 border border-slate-200 rounded text-sm" />
                                        <button onClick={() => fileInputRef.current?.click()} className="px-4 py-2 bg-slate-100 text-slate-600 rounded text-sm font-bold">Browse</button>
                                        <input ref={fileInputRef} type="file" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) { setPlanCommentFile(f); setPlanCommentFileName(f.name); }}} />
                                    </div>
                                    <button 
                                        onClick={async () => {
                                            if (!planCommentText.trim() && !planCommentFile) return;
                                            setSavingPlanComment(true);
                                            try {
                                                let fileUrl = '';
                                                if (planCommentFile) {
                                                    const formData = new FormData();
                                                    formData.append('file', planCommentFile);
                                                    const uploadRes = await api.post('/upload/file', formData);
                                                    fileUrl = uploadRes.url || '';
                                                }
                                                await api.post(`/asset-planning/${asset._id}/comments`, { 
                                                    comment: planCommentText, 
                                                    fileName: planCommentFileName || planCommentFile?.name, 
                                                    fileUrl, 
                                                    createdBy: 'System User' 
                                                });
                                                const updated = await api.get(`/asset-planning/${asset._id}/comments`);
                                                setPlanningComments(Array.isArray(updated) ? updated : []);
                                                setPlanCommentText(''); setPlanCommentFile(null); setPlanCommentFileName('');
                                            } catch (err) { console.error(err); }
                                            finally { setSavingPlanComment(false); }
                                        }}
                                        className="w-full py-3 bg-blue-600 text-white rounded-lg text-sm font-bold uppercase tracking-widest hover:bg-blue-700 transition-all shadow-md"
                                    >Save Record</button>
                                </div>
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">History</h3>
                                <div className="space-y-3">
                                    {planningComments.map((c: any) => (
                                        <div key={c._id} className="p-4 border border-slate-100 rounded-lg shadow-sm">
                                            <div className="flex justify-between text-xs mb-2 font-bold text-slate-800"><span>{c.createdBy}</span><span className="text-slate-400">{df(c.createdAt)}</span></div>
                                            {c.comment && <p className="text-sm text-slate-600">{c.comment}</p>}
                                            {c.fileUrl && <a href={c.fileUrl} target="_blank" rel="noreferrer" className="text-blue-600 text-xs mt-2 inline-flex items-center gap-1 hover:underline"><FileText size={12} /> {c.fileName}</a>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'maintenance' && (
                            <div className="animate-in fade-in">
                                <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-200">
                                    <div className="relative">
                                        <div className="flex items-center border border-slate-200 rounded overflow-hidden">
                                            <input type="text" readOnly placeholder="Filter date..." value={maintDateRangeFrom} className="px-3 py-1.5 text-xs outline-none w-[120px] cursor-pointer" onClick={() => setShowMaintCalendar(!showMaintCalendar)} />
                                            <button onClick={(e) => { e.stopPropagation(); setShowMaintCalendar(!showMaintCalendar); }} className="px-2 py-1.5 bg-blue-600 text-white"><Calendar size={14} /></button>
                                        </div>
                                        {showMaintCalendar && (
                                            <div className="absolute top-full left-0 z-50 shadow-xl mt-1"><MiniCalendar value={maintDateRangeFrom} onChange={setMaintDateRangeFrom} onClose={() => setShowMaintCalendar(false)} /></div>
                                        )}
                                    </div>
                                    <button onClick={() => setMaintDateRangeFrom('')} className="p-2 text-slate-400 hover:text-red-500"><X size={16} /></button>
                                    <button onClick={() => setShowAddMaintModal(true)} className="ml-auto flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-xs font-bold uppercase tracking-widest rounded shadow-md"><Plus size={14} /> Add Maintenance</button>
                                </div>
                                <table className="w-full border-collapse">
                                    <thead><tr className="bg-slate-50 border-b border-slate-200">{['Event','Description','Date','Status','Action'].map(h => <th key={h} className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-widest">{h}</th>)}</tr></thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {maintenanceRecords.map((r, i) => (
                                            <tr key={i} className="hover:bg-slate-50 transition-colors"><td className="px-4 py-3 text-sm font-bold text-slate-800">{r.maintenanceEvent}</td><td className="px-4 py-3 text-sm text-slate-600">{r.plannedEvent || '—'}</td><td className="px-4 py-3 text-sm text-slate-500">{df(r.eventDate)}</td><td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${r.status === 'Complete' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>{r.status}</span></td><td className="px-4 py-3 text-slate-400"><button className="p-1 hover:text-blue-600"><Eye size={16} /></button></td></tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {activeTab === 'assignment' && (
                            <div className="animate-in fade-in">
                                <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-200">
                                    <div className="relative">
                                        <div className="flex items-center border border-slate-200 rounded overflow-hidden">
                                            <input type="text" readOnly placeholder="Filter date..." value={assignDateRangeFrom} className="px-3 py-1.5 text-xs outline-none w-[120px] cursor-pointer" onClick={() => setShowAssignCalendar(!showAssignCalendar)} />
                                            <button onClick={(e) => { e.stopPropagation(); setShowAssignCalendar(!showAssignCalendar); }} className="px-2 py-1.5 bg-blue-600 text-white"><Calendar size={14} /></button>
                                        </div>
                                        {showAssignCalendar && (
                                            <div className="absolute top-full left-0 z-50 shadow-xl mt-1"><MiniCalendar value={assignDateRangeFrom} onChange={setAssignDateRangeFrom} onClose={() => setShowAssignCalendar(false)} /></div>
                                        )}
                                    </div>
                                    <button onClick={() => setAssignDateRangeFrom('')} className="p-2 text-slate-400 hover:text-red-500"><X size={16} /></button>
                                    <button onClick={() => setShowAddAssignModal(true)} className="ml-auto flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-xs font-bold uppercase tracking-widest rounded shadow-md"><Plus size={14} /> Add Assignment</button>
                                </div>
                                <table className="w-full border-collapse">
                                    <thead><tr className="bg-slate-50 border-b border-slate-200">{['Division','Region','Location','From','To','Action'].map(h => <th key={h} className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-widest">{h}</th>)}</tr></thead>
                                    <tbody>
                                        {assignments.map((a, i) => (
                                            <tr key={i} className="border-b border-slate-100 hover:bg-slate-50 transition-colors"><td className="px-4 py-3 text-sm text-slate-800">{a.division}</td><td className="px-4 py-3 text-sm text-slate-800">{a.region}</td><td className="px-4 py-3 text-sm text-slate-800">{a.location}</td><td className="px-4 py-3 text-sm text-slate-500">{df(a.fromDate)}</td><td className="px-4 py-3 text-sm text-slate-500">{df(a.toDate) || 'On-going'}</td><td className="px-4 py-3"><button onClick={async () => { if(confirm('Delete?')) { await api.delete(`/asset-assignments/${a._id}`); load(); }}} className="text-red-400 hover:text-red-600 transition-all"><Trash2 size={16} /></button></td></tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {activeTab === 'documents' && (
                            <div className="animate-in fade-in p-0 flex flex-col h-full bg-white">
                                <div className="flex items-center gap-4 px-6 py-4 border-b border-slate-200">
                                    <div className="flex items-center border border-slate-200 rounded overflow-hidden flex-1 max-w-sm">
                                        <input type="text" placeholder="Search document" className="px-4 py-2 text-sm outline-none w-full" />
                                    </div>
                                    <div className="flex items-center border border-slate-200 rounded overflow-hidden w-48">
                                        <select className="px-3 py-2 text-sm outline-none w-full bg-white appearance-none">
                                            <option>All</option>
                                        </select>
                                        <div className="bg-slate-500 text-white p-2.5"><Search size={16} /></div>
                                        <div className="bg-slate-300 text-white p-2.5 cursor-pointer"><X size={16} /></div>
                                    </div>
                                    <button onClick={() => setShowAddDocModal(true)} className="ml-auto flex items-center gap-2 px-4 py-2 border border-blue-600 text-blue-600 text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-blue-50 transition-all font-sans"><Plus size={16} /> Add document</button>
                                </div>
                                <table className="w-full border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-200">
                                            {['Preview', 'Document Name', 'Section', 'Size', 'Uploaded By', 'Date Uploaded', 'Actions'].map(h => (
                                                <th key={h} className="px-6 py-4 text-left text-[11px] font-bold text-slate-500 uppercase tracking-widest leading-none">{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {documents.map((d, i) => (
                                            <tr key={i} className={`hover:bg-slate-50 group transition-colors ${i % 2 === 1 ? 'bg-slate-50/30' : 'bg-white'}`}>
                                                <td className="px-6 py-4">
                                                    <div className="w-8 h-8 flex items-center justify-center text-slate-400 group-hover:text-blue-600 cursor-pointer" onClick={() => { if(d.fileUrl?.toLowerCase().endsWith('.pdf')) { setPreviewFileUrl(d.fileUrl); setPreviewFileName(d.documentName); setShowPdfPreview(true); } }}>
                                                        <FileText size={24} />
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <button onClick={() => { if(d.fileUrl?.toLowerCase().endsWith('.pdf')) { setPreviewFileUrl(d.fileUrl); setPreviewFileName(d.documentName); setShowPdfPreview(true); } else if(d.fileUrl) window.open(d.fileUrl, '_blank'); }} className="text-sm font-bold text-blue-600 hover:underline">{d.documentName}</button>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-slate-500">{d.section || 'Maintenance'}</td>
                                                <td className="px-6 py-4 text-sm text-slate-500">{d.fileSize || '0.00 KB'}</td>
                                                <td className="px-6 py-4 text-sm text-slate-500">{d.uploadedBy || 'System User'}</td>
                                                <td className="px-6 py-4 text-sm text-slate-500">{df(d.createdAt)}</td>
                                                <td className="px-6 py-4">
                                                    <button onClick={async () => { if(confirm('Delete document?')) { await api.delete(`/asset-documents/${d._id}`); load(); }}} className="text-slate-300 hover:text-red-500 transition-colors">
                                                        <Trash2 size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {documents.length === 0 && (
                                            <tr><td colSpan={7} className="px-6 py-20 text-center text-slate-400 text-sm font-medium">No documents found for this asset.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {activeTab === 'history' && (
                            <div className="animate-in fade-in p-6">
                                <div className="space-y-6">
                                    {statusHistory.map((h, i) => (
                                        <div key={i} className="flex gap-4 relative before:absolute before:left-2 before:top-4 before:bottom-0 before:w-0.5 before:bg-slate-100 last:before:hidden">
                                            <div className="w-4 h-4 rounded-full bg-blue-600 border-4 border-white shadow-sm mt-1 z-10" />
                                            <div><p className="text-[14px] font-bold">{h.status}</p><p className="text-[11px] text-slate-400">{df(h.createdAt)} by {h.createdBy}</p></div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'status' && (
                            <div className="animate-in fade-in p-8">
                                 <div className="flex items-center gap-4 bg-emerald-50 p-6 rounded-2xl border border-emerald-100">
                                    <div className="p-4 bg-white rounded-xl text-emerald-600"><CheckCircle2 size={32}/></div>
                                    <div><p className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Asset Status</p><p className="text-xl font-black uppercase text-emerald-900">{asset.status || 'Roadworthy'}</p></div>
                                 </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modals */}
            {showAddDocModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6" onClick={() => setShowAddDocModal(false)}>
                    <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl overflow-hidden animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-slate-800">Asset Documents</h3>
                            <button onClick={() => setShowAddDocModal(false)} className="hover:bg-slate-100 p-1.5 rounded-full text-slate-400"><X size={20} /></button>
                        </div>
                        <div className="p-10">
                            <div 
                                className="w-full aspect-[21/9] border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 flex flex-col items-center justify-center cursor-pointer hover:border-blue-300 transition-all group"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Plus size={48} className="text-slate-300 group-hover:text-blue-400 mb-2 transition-colors" />
                                <h4 className="text-4xl font-light text-slate-700 mb-2">Add file</h4>
                                <p className="text-sm text-slate-400">Click or drop your file here to upload</p>
                            </div>
                            <div className="mt-8 text-center bg-white">
                                <p className="text-sm text-slate-400 font-medium italic mb-10">Note: Please add maintenance documents in the maintenance tab</p>
                                <p className="text-xs text-slate-300">(*.gif, *.jpg, *.jpeg, *.png, *.doc, *.docx, *.xls, *.xlsx, *.csv, *.pdf)</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showPdfPreview && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[500] flex items-center justify-center p-4 md:p-10" onClick={() => setShowPdfPreview(false)}>
                    <div className="bg-white w-full h-full max-w-6xl rounded-3xl overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
                        <div className="bg-slate-900 px-8 py-4 flex items-center justify-between text-white border-b border-white/10">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-rose-500 rounded-lg shadow-lg shadow-rose-500/20"><FileText size={20} /></div>
                                <div><h3 className="text-sm font-bold truncate max-w-xs">{previewFileName}</h3><p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Document Preview</p></div>
                            </div>
                            <div className="flex items-center gap-4">
                                <a href={previewFileUrl} download className="p-2.5 hover:bg-white/10 rounded-xl transition-all text-slate-300 hover:text-white" title="Download"><Download size={20}/></a>
                                <button onClick={() => setShowPdfPreview(false)} className="p-2.5 hover:bg-white/10 rounded-xl transition-all text-slate-300 hover:text-white"><X size={20}/></button>
                            </div>
                        </div>
                        <div className="flex-1 bg-slate-800 p-2 md:p-4">
                            <iframe src={`${previewFileUrl}#toolbar=0&view=FitH`} className="w-full h-full rounded-2xl border-none shadow-inner bg-white" title="PDF Preview"></iframe>
                        </div>
                        <div className="bg-slate-900 px-8 py-3 flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-widest border-t border-white/5">
                            <span>Saxon Inspection System • Prolius</span>
                            <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div> System Online</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReportedIssueDetail;