import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import DataTable from '../components/DataTable';
import Filters from '../components/Filters';
import Button from '../components/common/Button';
import { 
  Users, 
  Search, 
  Download, 
  Plus, 
  Settings2, 
  ChevronRight, 
  ShieldCheck, 
  AlertCircle,
  Mail,
  Phone,
  CreditCard
} from 'lucide-react';
import Card from '../components/Card';
import GenericEditModal from '../components/common/GenericEditModal';
import ConfirmationModal from '../components/ConfirmationModal';

const Drivers: React.FC = () => {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingItem, setEditingItem] = useState<any>(null);
  const [itemToDelete, setItemToDelete] = useState<any>(null);

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    setIsLoading(true);
    try {
      const data = await api.get('/drivers');
      setDrivers(data);
    } catch (error) {
      console.error('Error fetching drivers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const columns = [
    { key: 'name', label: 'DRIVER NAME', sortable: true },
    { key: 'licenseNumber', label: 'LICENSE NO.', sortable: true },
    { key: 'contactNumber', label: 'CONTACT', sortable: true },
    { key: 'email', label: 'EMAIL', sortable: true },
    { key: 'region', label: 'REGION', sortable: true },
    { 
      key: 'status', 
      label: 'STATUS', 
      render: (val: string) => (
        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-normal tracking-wider ${
          val?.toLowerCase() === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
        }`}>
          {val || 'ACTIVE'}
        </span>
      )
    },
    { 
      key: 'licenseExpiry', 
      label: 'LICENSE EXPIRY', 
      render: (val: string) => (
        <span className={`text-[11px] font-normal ${new Date(val) < new Date() ? 'text-rose-600' : 'text-slate-600'}`}>
          {val ? new Date(val).toLocaleDateString() : 'N/A'}
        </span>
      )
    }
  ];

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const filteredDrivers = drivers.filter(d => 
    d.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.licenseNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSaveEdit = async (updatedItem: any) => {
    try {
      const id = updatedItem._id || updatedItem.id;
      await api.put(`/drivers/${id}`, updatedItem);
      fetchDrivers();
    } catch (err) {
      console.error('Edit failed:', err);
    }
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await api.delete(`/drivers/${itemToDelete._id || itemToDelete.id}`);
      fetchDrivers();
    } catch (err) {
      console.error('Delete failed:', err);
    } finally {
      setItemToDelete(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-2 mx-auto w-full max-w-[1604px] animate-in fade-in duration-700">
      {/* Header Area */}
      <div className="flex items-center justify-between bg-white px-5 py-4 rounded-sm shadow-sm border border-blue-100">
        <div>
          <h1 className="text-[14px] font-normal text-indigo-600 uppercase tracking-widest">Driver Hub</h1>
          <p className="text-[10px] font-medium text-blue-400 uppercase tracking-[0.2em] mt-0.5">Personnel Compliance & Performance</p>
        </div>

        <div className="flex items-center gap-1.5 relative">
          <Button variant="primary" size="sm" className="h-[40px] px-6 rounded-sm text-[10px] font-normal uppercase tracking-widest" onClick={() => alert('Add Driver form coming soon')}>
            <Plus size={14} />
            Add Driver
          </Button>
          <button className="h-[40px] px-4 rounded-sm border border-blue-100 text-blue-500 hover:bg-blue-50 transition-all flex items-center justify-center bg-white">
            <Download size={16} />
          </button>
        </div>
      </div>

      {/* Stats Area */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <Card 
          title="TOTAL DRIVERS" 
          value={drivers.length} 
          gradient="blue" 
          icon={<Users size={20} />} 
          trend={{ value: 'Live', isPositive: true }}
          isDashboard={true}
        />
        <Card 
          title="ACTIVE" 
          value={drivers.filter(d => d.status?.toLowerCase() === 'active').length} 
          gradient="emerald" 
          icon={<ShieldCheck size={20} />} 
          trend={{ value: 'Compliant', isPositive: true }}
          isDashboard={true}
        />
        <Card 
          title="EXPIRING SOON" 
          value={drivers.filter(d => d.licenseExpiry && new Date(d.licenseExpiry) < new Date(Date.now() + 30*24*60*60*1000)).length} 
          gradient="amber" 
          icon={<AlertCircle size={20} />} 
          trend={{ value: 'Action Required', isPositive: false }}
          isDashboard={true}
        />
        <Card 
          title="TRAINING GAPS" 
          value={0} 
          gradient="blue" 
          icon={<Settings2 size={20} />} 
          trend={{ value: 'Monitor', isPositive: true }}
          isDashboard={true}
        />
      </div>

      {/* Control Bar */}
      <Filters 
        filterConfigs={[
          { id: 'region', label: 'ANY REGION', options: ['Hebburn', 'Newport', 'Selby', 'West Thurrock', 'Widnes'] },
          { id: 'status', label: 'ANY STATUS', options: ['Active', 'On Leave', 'Suspended'] }
        ]}
        onSearch={handleSearch}
        onFilterChange={() => {}} 
        searchPlaceholder="SEARCH BY NAME, LICENSE OR EMAIL..."
        searchButtonText="SEARCH DRIVERS"
      />

      {/* Table Section */}
      <div className="bg-white rounded-lg shadow-sm border border-blue-100 overflow-hidden">
        <DataTable 
          variant="vehicle"
          columns={columns}
          data={filteredDrivers}
          isLoading={isLoading}
          onEditClick={setEditingItem}
          onDeleteClick={setItemToDelete}
          onViewClick={(item) => {}}
        />
      </div>

      <GenericEditModal 
        isOpen={!!editingItem} 
        onClose={() => setEditingItem(null)} 
        item={editingItem} 
        onSave={handleSaveEdit} 
        title="Edit Driver Profile" 
      />

      <ConfirmationModal 
        isOpen={!!itemToDelete} 
        onClose={() => setItemToDelete(null)} 
        onConfirm={confirmDelete} 
        title="Delete Driver?" 
        message="Are you sure you want to remove this driver from the system? Compliance logs will be preserved."
        confirmText="Delete"
      />
    </div>
  );
};

export default Drivers;
