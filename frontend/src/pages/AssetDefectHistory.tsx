import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import DataTable from '../components/DataTable';
import GenericEditModal from '../components/common/GenericEditModal';
import ConfirmationModal from '../components/ConfirmationModal';
import { ArrowLeft, History, AlertCircle, User, Calendar, ShieldAlert, CheckCircle2, Info } from 'lucide-react';

const AssetDefectHistory: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [defectInfo, setDefectInfo] = useState<any>(null);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [itemToDelete, setItemToDelete] = useState<any>(null);

  const columns = [
    { key: 'date', label: 'DATE', sortable: true },
    { key: 'issue', label: 'ISSUE', sortable: true },
    { key: 'status', label: 'STATUS', sortable: true },
    { key: 'remarks', label: 'REMARKS', sortable: true },
  ];

  useEffect(() => {
    const fetchHistory = async () => {
      setIsLoading(true);
      try {
        const historyResponse = await api.get(`/asset-defect/history/${id}`);
        setData(historyResponse);
        
        // Fetch specific defect details for the summary section
        const defectResponse = await api.get(`/asset-defect/${id}`);
        if (defectResponse) {
          setDefectInfo({
            asset: defectResponse.asset?.name || 'Forklift (FL-08)', // Adjust based on your Asset model
            id: defectResponse.dfId || id,
            reporter: defectResponse.reporter || 'Operator',
            date: new Date(defectResponse.createdAt).toLocaleDateString(),
            priority: defectResponse.priority || 'Normal',
            status: defectResponse.status || 'Reported'
          });
        }
      } catch (error) {
        console.error('Error fetching asset defect history:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchHistory();
    }
  }, [id]);

  const handleDelete = (item: any) => {
    setItemToDelete(item);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await api.delete(`/asset-defect/history/${itemToDelete._id || itemToDelete.id}`);
      setData(prev => prev.filter(v => (v._id || v.id) !== (itemToDelete._id || itemToDelete.id)));
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete item.');
    } finally {
      setItemToDelete(null);
    }
  };

  const handleSaveEdit = async (updatedItem: any) => {
    try {
      const itemId = updatedItem._id || updatedItem.id;
      await api.put(`/asset-defect/history/${itemId}`, updatedItem);
      setData(prev => prev.map(v => (v._id || v.id) === itemId ? { ...v, ...updatedItem } : v));
    } catch (err) {
      console.error('Edit failed:', err);
      alert('Failed to edit item.');
      throw err;
    }
  };

  // Mini Detail Card for the summary section
  const MiniDetailCard = ({ icon: Icon, label, value, color }: any) => (
    <div className="flex items-center gap-3 bg-white p-3 rounded-xl shadow-sm hover:shadow-md transition-all">
      <div className={`p-2 rounded-lg ${color} bg-opacity-10`}>
        <Icon size={18} className={color.replace('bg-', 'text-')} />
      </div>
      <div>
        <p className="text-[10px] font-medium text-slate-700 uppercase tracking-widest">{label}</p>
        <p className="text-sm font-medium text-slate-700 tracking-tight">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col gap-3 mx-auto w-full max-w-[1604px] animate-in fade-in slide-in-from-bottom-2 duration-500 py-2 px-2 lg:px-4">
      
      {/* Compact Header */}
      <div className="flex items-center justify-between bg-white p-3 rounded-2xl shadow-lg shadow-indigo-50/50">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-2.5 rounded-xl bg-slate-50 text-black hover:bg-indigo-50 hover:text-indigo-600 transition-all shadow-sm"
          >
            <ArrowLeft size={20} strokeWidth={2.5} />
          </button>
          <div className="flex flex-col">
            <h1 className="text-lg font-medium text-slate-900 tracking-tight flex items-center gap-2">
              <History size={18} className="text-indigo-500" />
              Asset Defect History
            </h1>
            <span className="text-[10px] font-medium px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-md tracking-widest uppercase self-start mt-0.5">
              ID: {id}
            </span>
          </div>
        </div>
        
        <div className="hidden sm:flex items-center gap-2">
           <div className="flex -space-x-2">
             {[1,2,3].map(i => (
               <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-medium text-slate-700">
                 {String.fromCharCode(64 + i)}
               </div>
             ))}
           </div>
           <span className="text-[10px] font-medium text-slate-700 uppercase tracking-widest ml-2">Team Activity</span>
        </div>
      </div>

      {/* Summary Section - Compact Grid */}
      {defectInfo && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <MiniDetailCard icon={Info} label="Asset" value={defectInfo.asset} color="bg-blue-500" />
          <MiniDetailCard icon={AlertCircle} label="Defect ID" value={defectInfo.id} color="bg-indigo-500" />
          <MiniDetailCard icon={User} label="Reporter" value={defectInfo.reporter} color="bg-emerald-500" />
          <MiniDetailCard icon={Calendar} label="Reported" value={defectInfo.date} color="bg-amber-500" />
          <MiniDetailCard icon={ShieldAlert} label="Priority" value={defectInfo.priority} color="bg-rose-500" />
          <MiniDetailCard icon={CheckCircle2} label="Status" value={defectInfo.status} color="bg-sky-500" />
        </div>
      )}

      {/* Main Content - History Timeline/Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-x-auto flex flex-col">
        <div className="px-6 py-4 flex items-center justify-between bg-slate-50/30">
          <h2 className="text-sm font-medium text-slate-800 uppercase tracking-widest">History Timeline</h2>
          <div className="flex items-center gap-2">
             <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
             <span className="text-[10px] font-medium text-slate-700 uppercase tracking-widest">Live Updates Enabled</span>
          </div>
        </div>
        <div className="px-1 py-1">
          <DataTable variant="asset" 
            columns={columns} 
            data={data} 
            isLoading={isLoading}
            onViewClick={(item) => alert('View details not fully implemented for history items')}
            onEditClick={(item) => setEditingItem(item)}
            onDeleteClick={handleDelete}
          />
        </div>
      </div>

      {/* Footer Info Area - Small Gap Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="bg-indigo-600 rounded-2xl p-3 text-white flex items-center justify-between overflow-hidden relative group">
          <div className="relative z-10">
            <h3 className="text-xs font-medium uppercase tracking-widest opacity-80 mb-0.5">Total Updates</h3>
            <p className="text-2xl font-medium">{data.length}</p>
          </div>
          <History size={48} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform duration-500" />
        </div>
        
        <div className="bg-white rounded-2xl p-3 flex items-center gap-3">
           <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-500 shrink-0">
             <AlertCircle size={20} />
           </div>
           <div>
             <h3 className="text-xs font-medium text-slate-800 uppercase tracking-tight">Need Support?</h3>
             <p className="text-[10px] text-black leading-tight">Contact maintenance team for technical queries regarding this asset.</p>
           </div>
        </div>
      </div>

      <GenericEditModal
        isOpen={!!editingItem}
        onClose={() => setEditingItem(null)}
        item={editingItem}
        onSave={handleSaveEdit}
        title="Edit History Record"
      />

      <ConfirmationModal
        isOpen={!!itemToDelete}
        onClose={() => setItemToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Record?"
        message="Are you sure you want to permanently delete this record? This action cannot be undone."
        confirmText="Delete"
      />
    </div>
  );
};

export default AssetDefectHistory;
