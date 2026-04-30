import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, 
  History as HistoryIcon, 
  ShieldCheck,
  ShieldAlert,
  Activity,
  ArrowLeft,
  Calendar,
  User,
  Zap,
  Tag,
  AlertCircle,
  ClipboardCheck,
  ChevronRight,
  Eye
} from 'lucide-react';
import { api } from '../../utils/api';

interface AssetDetailViewProps {
  assetId: string;
  showBackButton?: boolean;
}

const AssetDetailView: React.FC<AssetDetailViewProps> = ({ assetId, showBackButton = true }) => {
  const navigate = useNavigate();
  const [asset, setAsset] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (assetId) {
      fetchAssetDetails();
    }
  }, [assetId]);

  const fetchAssetDetails = async () => {
    setIsLoading(true);
    try {
      const response = await api.get(`/assets/${assetId}`);
      setAsset(response);
    } catch (error) {
      console.error('Error fetching asset details:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-primary rounded-full animate-spin" />
          <p className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">Synchronizing Asset Data...</p>
        </div>
      </div>
    );
  }

  if (!asset) return (
    <div className="p-8 text-center bg-white rounded-2xl border border-transparent">
      <AlertCircle size={48} className="mx-auto text-rose-500 mb-4" />
      <h3 className="text-lg font-black text-slate-900 uppercase">Asset Not Found</h3>
      <p className="text-black mt-2">The requested asset record could not be retrieved from the system.</p>
    </div>
  );

  const assetInfo = [
    { label: 'Asset number', value: asset.assetNumber || 'N/A', highlight: true },
    { label: 'Serial Number', value: asset.serialNumber || 'N/A' },
    { label: 'Category', value: asset.category || 'N/A' },
    { label: 'Manufacturer', value: asset.manufacturer || 'N/A', highlight: true },
    { label: 'Model', value: asset.model || 'N/A' },
    { label: 'Asset status', value: asset.status || 'Roadworthy', status: true },
    { label: 'Availability', value: asset.availability || 'In use', alert: true },
  ];

  return (
    <div className="flex-1 flex flex-col gap-4 w-full font-sans relative">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white px-5 py-3 rounded-2xl border border-transparent shadow-sm relative z-10">
        <div className="flex items-center gap-4">
          {showBackButton && (
            <button onClick={() => navigate(-1)} className="p-2.5 rounded-xl bg-slate-50 text-slate-600 hover:text-indigo-600 border border-slate-200 transition-all">
              <ArrowLeft size={18} strokeWidth={2.5} />
            </button>
          )}
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <h1 className="text-[16px] font-normal text-slate-900 uppercase tracking-tight">Asset Profile</h1>
              <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest text-white bg-indigo-500">{asset.assetNumber || 'N/A'}</span>
            </div>
            <span className="text-[10px] font-normal text-slate-700 uppercase tracking-widest mt-0.5">{asset.name}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => navigate(`/asset-defects?asset=${asset._id}`)}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 flex items-center gap-2"
          >
            <ShieldAlert size={14} /> View Defects
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 relative z-10 items-start">
        {/* Left Column */}
        <div className="flex flex-col gap-4">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
            <div className="px-5 py-3.5 border-b border-transparent flex items-center gap-2 bg-white">
              <Activity size={16} className="text-indigo-600" />
              <h2 className="text-[12px] font-normal text-slate-900 uppercase tracking-[0.1em]">Asset Intelligence</h2>
            </div>
            <div className="flex flex-col p-1">
              {assetInfo.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between px-4 py-2.5 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-all">
                  <span className="text-[10px] font-normal text-slate-700 uppercase tracking-widest">{item.label}</span>
                  <span className={`text-[12px] font-normal tracking-tight ${item.highlight ? 'text-indigo-600 font-medium' : item.status ? (asset.status === 'Roadworthy' ? 'text-emerald-500 font-medium' : 'text-rose-500 font-medium') : item.alert ? 'text-orange-500 font-medium' : 'text-black'}`}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
            <div className="px-5 py-3.5 border-b border-transparent flex items-center gap-2 bg-white">
              <Zap size={16} className="text-indigo-600" />
              <h2 className="text-[12px] font-black text-slate-900 uppercase tracking-[0.1em]">Technical Specs</h2>
            </div>
            <div className="flex flex-col p-1">
              {[
                { label: 'Manufacturer', value: asset.manufacturer || 'N/A' },
                { label: 'Model', value: asset.model || 'N/A' },
                { label: 'Serial Number', value: asset.serialNumber || 'N/A' },
                { label: 'Odometer', value: `${asset.odometer || 0} KM` },
                { label: 'Sub Category', value: asset.subCategory || 'N/A' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between px-4 py-2.5 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-all">
                  <span className="text-[10px] font-normal text-slate-700 uppercase tracking-widest">{item.label}</span>
                  <span className="text-[12px] font-normal tracking-tight text-black">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-4">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
            <div className="px-5 py-3.5 border-b border-transparent flex items-center gap-2 bg-white">
              <ClipboardCheck size={16} className="text-emerald-600" />
              <h2 className="text-[12px] font-black text-slate-900 uppercase tracking-[0.1em]">Recent Asset Checks</h2>
            </div>
            <div className="p-4 space-y-3">
              {asset.recentChecks?.length > 0 ? (
                asset.recentChecks.map((check: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-slate-700 tracking-widest">{new Date(check.checkDate).toLocaleDateString()}</span>
                      <span className="text-[11px] font-black text-slate-800 uppercase">{check.checkId}</span>
                    </div>
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded ${check.result === 'Pass' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>{check.result.toUpperCase()}</span>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-slate-700 text-[10px] font-normal uppercase tracking-widest">No recent checks found</div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
            <div className="px-5 py-3.5 border-b border-transparent flex items-center gap-2 bg-white">
              <ShieldAlert size={16} className="text-rose-500" />
              <h2 className="text-[12px] font-black text-slate-900 uppercase tracking-[0.1em]">Recent Reported Defects</h2>
            </div>
            <div className="p-4 space-y-3">
              {asset.recentDefects?.length > 0 ? (
                asset.recentDefects.map((defect: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0 group cursor-pointer" onClick={() => navigate(`/asset-defects/${defect._id}`)}>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-slate-700 tracking-widest">{new Date(defect.createdAt).toLocaleDateString()}</span>
                      <span className="text-[11px] font-black text-slate-800 uppercase group-hover:text-indigo-600 transition-colors">{defect.dfId}</span>
                    </div>
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded ${defect.status === 'Resolved' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>{defect.status.toUpperCase()}</span>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-slate-700 text-[10px] font-normal uppercase tracking-widest">No recent defects found</div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
            <div className="px-5 py-3.5 border-b border-transparent flex items-center gap-2 bg-white">
              <ShieldCheck size={16} className="text-indigo-600" />
              <h2 className="text-[12px] font-black text-slate-900 uppercase tracking-[0.1em]">Lifecycle Metadata</h2>
            </div>
            <div className="grid grid-cols-2 p-3 gap-3">
              <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 shadow-sm">
                <div className="text-[9px] font-black text-slate-700 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Tag size={12} /> Total Defects</div>
                <div className="text-[16px] font-black text-slate-800 tracking-tight leading-none">{asset.defectCount || 0}</div>
              </div>
              <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 shadow-sm">
                <div className="text-[9px] font-black text-slate-700 uppercase tracking-widest mb-1 flex items-center gap-1.5"><HistoryIcon size={12} /> Total Checks</div>
                <div className="text-[16px] font-black text-slate-800 tracking-tight leading-none">{asset.checkCount || 0}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssetDetailView;
