import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  ArrowLeft, Edit, ClipboardList, AlertTriangle
} from 'lucide-react';
import { api } from '../utils/api';

// Tab Components
import SummaryTab from '../components/AssetDetails/SummaryTab';
import AdministrationTab from '../components/AssetDetails/AdministrationTab';
import ChecksTab from '../components/AssetDetails/ChecksTab';
import PlanningTab from '../components/AssetDetails/PlanningTab';
import MaintenanceTab from '../components/AssetDetails/MaintenanceTab';
import AssignmentTab from '../components/AssetDetails/AssignmentTab';
import DocumentsTab from '../components/AssetDetails/DocumentsTab';
import HistoryTab from '../components/AssetDetails/HistoryTab';
import StatusTab from '../components/AssetDetails/StatusTab';

const dv = (v: any) => { if (v === null || v === undefined) return ''; const s = String(v).trim(); return (!s || s === 'undefined' || s === 'null' || s === '-' || s === 'N/A') ? '' : s; };

const AssetDetails: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [asset, setAsset] = useState<any>(null);
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTab = (searchParams.get('tab') || 'summary') as any;
    const setActiveTab = (tab: string) => setSearchParams({ tab });

    const [checks, setChecks] = useState<any[]>([]);
    const [planningComments, setPlanningComments] = useState<any[]>([]);
    const [maintenanceRecords, setMaintenanceRecords] = useState<any[]>([]);
    const [assignments, setAssignments] = useState<any[]>([]);
    const [documents, setDocuments] = useState<any[]>([]);
    const [nominatedUsers, setNominatedUsers] = useState<any[]>([]);
    const [statusHistory, setStatusHistory] = useState<any[]>([]);

    const load = async (silent = false) => {
        if (!id) return;
        if (!silent) setLoading(true);
        try {
            const data = await api.get(`/asset-search/${id}`);
            if (data) {
                let s = (data.status || '').trim();
                if (!s) s = 'Roadworthy';
                if (s.toLowerCase() === 'off road' || s.toLowerCase() === 'off-road') s = 'VOR';
                data.status = s;

                let av = (data.availability || '').trim();
                if (!av) av = 'Available';
                data.availability = av;
            }
            setAsset(data);
            // Load profile: by ID first, then by type as fallback
            if (data.assetProfileId) {
                api.get(`/asset-profiles/${data.assetProfileId}`).then(p => setProfile(p)).catch(() => {});
            } else if (data.type) {
                api.get(`/asset-profiles?type=${encodeURIComponent(data.type)}`)
                  .then(profiles => { if (Array.isArray(profiles) && profiles.length > 0) setProfile(profiles[0]); })
                  .catch(() => {});
            }
            if (data.assetNumber) {
                Promise.all([
                    api.get(`/asset-checks?assetNumber=${data.assetNumber}`).catch(() => []),
                    api.get(`/asset-checks?assetId=${data._id}`).catch(() => []),
                ]).then(([byNumber, byId]) => {
                    const combined = [...(Array.isArray(byNumber) ? byNumber : []), ...(Array.isArray(byId) ? byId : [])];
                    const seen = new Set();
                    const unique = combined.filter(c => { if (seen.has(c._id)) return false; seen.add(c._id); return true; });
                    setChecks(unique);
                });
                
                // History (Nominated Users)
                Promise.all([
                    api.get(`/asset-nominated-users?assetNumber=${data.assetNumber}`).catch(() => []),
                    api.get(`/asset-nominated-users?assetId=${id}`).catch(() => []),
                ]).then(([byNumber, byId]) => {
                    const combined = [...(Array.isArray(byNumber) ? byNumber : []), ...(Array.isArray(byId) ? byId : [])];
                    const seen = new Set();
                    const unique = combined.filter(c => { if (seen.has(c._id)) return false; seen.add(c._id); return true; });
                    setNominatedUsers(unique);
                });

                // Status History
                Promise.all([
                    api.get(`/asset-status-history?assetNumber=${data.assetNumber}`).catch(() => []),
                    api.get(`/asset-status-history?assetId=${id}`).catch(() => []),
                ]).then(([byNumber, byId]) => {
                    const combined = [...(Array.isArray(byNumber) ? byNumber : []), ...(Array.isArray(byId) ? byId : [])];
                    const seen = new Set();
                    const unique = combined.filter(c => { if (seen.has(c._id)) return false; seen.add(c._id); return true; });
                    setStatusHistory(unique);
                });
            }
            api.get(`/asset-planning/${id}/comments`).then(c => setPlanningComments(Array.isArray(c) ? c : [])).catch(() => {});
            api.get(`/asset-maintenance?assetId=${id}`).then(d => setMaintenanceRecords(Array.isArray(d) ? d : [])).catch(() => {});
            api.get(`/asset-assignments?assetId=${id}`).then(d => setAssignments(Array.isArray(d) ? d : [])).catch(() => {});
            api.get(`/asset-documents?assetId=${id}`).then(d => setDocuments(Array.isArray(d) ? d : [])).catch(() => {});
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(false); }, [id]);

    if (loading) return <div className="p-8 text-center text-slate-500 font-medium font-sans">Loading asset details...</div>;
    if (!asset) return <div className="p-8 text-center text-slate-500 font-medium font-sans">Asset not found</div>;

    const tabs: { key: string; label: string }[] = [
        { key: 'summary', label: 'Summary' },
        { key: 'administration', label: 'Administration' },
        { key: 'checks', label: 'Checks' },
        { key: 'planning', label: 'Planning' },
        { key: 'maintenance', label: 'Maintenance' },
        { key: 'assignment', label: 'Assignment' },
        { key: 'documents', label: 'Documents' },
        { key: 'history', label: 'History' },
        { key: 'status', label: 'Status' }
    ];

    const vs = (asset.status || '').toLowerCase();

    return (
        <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">

            {/* Toolbar */}
            <div className="bg-white px-5 py-3 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-2">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-3">
                        <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-500 transition-all">
                            <ArrowLeft size={16} />
                        </button>
                        <p className="text-[11px] font-normal text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                            <span onClick={() => navigate('/')} className="cursor-pointer hover:text-indigo-500 transition-colors">Home</span>
                            <span className="text-zinc-300">›</span>
                            <span onClick={() => navigate('/asset-profiles')} className="cursor-pointer hover:text-indigo-500 transition-colors">Asset Profiles</span>
                            <span className="text-zinc-300">›</span>
                            <span className="text-zinc-600">{dv(asset.assetNumber)}</span>
                        </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        <button onClick={() => navigate(`/asset-search/edit/${id}`)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white text-[13px] font-normal rounded-lg hover:bg-indigo-700 transition-all shadow-sm">
                            <Edit size={13} /> Edit Asset
                        </button>
                        <button onClick={() => navigate(`/asset-checks?assetId=${id}`)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-[13px] font-normal rounded-lg hover:bg-slate-50 transition-all">
                            <ClipboardList size={13} /> Asset Checks
                        </button>
                        <button onClick={() => navigate(`/asset-defects?assetId=${id}`)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-[13px] font-normal rounded-lg hover:bg-slate-50 transition-all">
                            <AlertTriangle size={13} /> Asset Defects
                        </button>
                    </div>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                    { label: 'Asset Number', value: dv(asset.assetNumber), color: 'from-indigo-600 to-indigo-700' },
                    { label: 'Status', value: dv(asset.status), color: vs === 'vor' ? 'from-rose-500 to-rose-600' : vs === 'maintenance' ? 'from-amber-500 to-amber-600' : 'from-emerald-500 to-emerald-600' },
                    { label: 'Category', value: dv(asset.category), color: 'from-slate-600 to-slate-700' },
                    { label: 'Availability', value: dv(asset.availability), color: 'from-blue-600 to-indigo-600' },
                ].map((c, i) => (
                    <div key={i} className={`bg-gradient-to-br ${c.color} rounded-xl px-4 py-3 text-white shadow-lg`}>
                        <p className="text-[10px] font-normal uppercase tracking-widest opacity-70 mb-1">{c.label}</p>
                        <p className="text-[15px] font-normal">{c.value || 'N/A'}</p>
                    </div>
                ))}
            </div>

            {/* Main Container with Tabs */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
                <div className="flex border-b border-slate-200 bg-slate-50 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
                    {tabs.map(t => (
                        <button key={t.key} onClick={() => setActiveTab(t.key)}
                            className={`px-4 py-4 text-[13px] font-normal transition-all border-b-2 whitespace-nowrap ${
                                activeTab === t.key ? 'bg-indigo-600 text-white border-indigo-600' : 'text-indigo-600 border-transparent hover:bg-indigo-50'
                            }`}>
                            {t.label}
                        </button>
                    ))}
                </div>

                <div className="p-5 flex gap-5">
                    {/* Tab content */}
                    <div className="flex-1 min-w-0">
                        {activeTab === 'summary' && <SummaryTab asset={asset} profile={profile} />}
                        {activeTab === 'administration' && <AdministrationTab asset={asset} profile={profile} />}
                        {activeTab === 'checks' && <ChecksTab asset={asset} checks={checks} navigate={navigate} load={load} />}
                        {activeTab === 'planning' && <PlanningTab asset={asset} planningComments={planningComments} load={load} assetId={id || ''} />}
                        {activeTab === 'maintenance' && <MaintenanceTab asset={asset} maintenanceRecords={maintenanceRecords} load={load} assetId={id || ''} />}
                        {activeTab === 'assignment' && <AssignmentTab asset={asset} assignments={assignments} load={load} assetId={id || ''} />}
                        {activeTab === 'documents' && <DocumentsTab asset={asset} documents={documents} load={load} assetId={id || ''} />}
                        {activeTab === 'history' && <HistoryTab asset={asset} nominatedUsers={nominatedUsers} load={load} assetId={id || ''} />}
                        {activeTab === 'status' && <StatusTab asset={asset} statusHistory={statusHistory} load={load} assetId={id || ''} />}
                    </div>

                    {/* Right sidebar — asset number + images */}
                    <div className="w-[220px] shrink-0 flex flex-col gap-3 self-start">
                        <div className="bg-yellow-400 border-4 border-yellow-500 rounded-lg px-3 py-2.5 text-center shadow-md">
                            <span className="text-[16px] font-black tracking-widest text-black font-mono uppercase">
                                {dv(asset.assetNumber)}
                            </span>
                        </div>
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50">
                                <p className="text-[13px] font-normal text-slate-600">Asset Images</p>
                            </div>
                            <div className="p-3 flex flex-col gap-3">
                                {[
                                    { label: 'Front view', key: 'frontViewImage' },
                                    { label: 'Back view',  key: 'backViewImage' },
                                    { label: 'Left view',  key: 'leftViewImage' },
                                    { label: 'Right view', key: 'rightViewImage' },
                                ].map(img => (
                                    <div key={img.key} className="flex flex-col gap-1">
                                        {profile?.[img.key] ? (
                                            <img src={profile[img.key]} alt={img.label}
                                                className="w-full h-28 object-cover rounded-lg border border-slate-200 cursor-pointer hover:opacity-90 transition-all"
                                                onClick={() => window.open(profile[img.key], '_blank')} />
                                        ) : (
                                            <div className="w-full h-28 bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center">
                                                <span className="text-[11px] text-slate-400">No image</span>
                                            </div>
                                        )}
                                        <p className="text-[11px] text-center text-slate-500 font-normal">{img.label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AssetDetails;