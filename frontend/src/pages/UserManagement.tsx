import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Edit, Save, Plus, UserPlus, Filter, RotateCcw, ChevronDown, Check, Download, RefreshCw } from 'lucide-react';
import { utils, writeFile } from 'xlsx';
import DataTable from '../components/DataTable';
import { api } from '../utils/api';

const safeDate = (v: any, withTime = false): string => {
  if (!v) return 'No login data recorded';
  try {
    const d = new Date(v);
    if (isNaN(d.getTime())) return 'No login data recorded';
    return d.toLocaleString('en-GB', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  } catch { return 'No login data recorded'; }
};

const statusColor = (status: string) => {
  const s = (status || '').toLowerCase();
  if (s === 'active') return 'text-emerald-600';
  if (s === 'inactive') return 'text-rose-600';
  if (s === 'resend invite') return 'text-amber-500';
  return 'text-slate-600';
};

const REGIONS = ['All regions', 'Hebburn', 'Newport', 'Selby', 'West Thurrock', 'Widnes'];

const UserManagement: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<any[]>([]);
  const [allData, setAllData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCard, setActiveCard] = useState<string | null>(null);

  // Search/filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [driverTag, setDriverTag] = useState('');
  const [region, setRegion] = useState('All regions');
  const [showInactive, setShowInactive] = useState(false);

  // Edit/Add modal state
  const [editingItem, setEditingItem] = useState<any>(null);
  const [isAddMode, setIsAddMode] = useState(false);
  const [form, setForm] = useState<any>({});
  const [isSaving, setIsSaving] = useState(false);

  const AVAILABLE_COLUMNS = [
    'FIRST NAME', 'LAST NAME', 'COMPANY', 'USERNAME', 'EMAIL', 'JOB TITLE', 'DRIVER TAG', 'MOBILE NUMBER', 'LAST LOGIN WEB', 'STATUS'
  ];
  const [visibleColumns, setVisibleColumns] = useState<string[]>(AVAILABLE_COLUMNS);
  const [tempVisibleColumns, setTempVisibleColumns] = useState<string[]>(AVAILABLE_COLUMNS);
  const [showColumnMgmt, setShowColumnMgmt] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const toggleTempColumn = (col: string) => {
    setTempVisibleColumns(prev => 
      prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]
    );
  };

  const handleApplyColumns = () => {
    setVisibleColumns([...tempVisibleColumns]);
    setShowColumnMgmt(false);
  };

  const handleResetColumns = () => {
    setShowResetConfirm(true);
  };

  const confirmReset = () => {
    setVisibleColumns(AVAILABLE_COLUMNS);
    setTempVisibleColumns(AVAILABLE_COLUMNS);
    setShowResetConfirm(false);
  };

  const handleOpenColumnMgmt = () => {
    setTempVisibleColumns([...visibleColumns]);
    setShowColumnMgmt(true);
  };

  const handleExportExcel = () => {
    const dataToExport = data.map(d => ({
      'First Name': d.firstName,
      'Last Name': d.lastName,
      'Company': d.company,
      'Username': d.username,
      'Email': d.email,
      'Job Title': d.jobTitle,
      'Driver Tag': d.driverTag,
      'Mobile Number': d.mobileNumber,
      'Last Login': d.lastLoginDisplay,
      'Status': d.status
    }));

    const ws = utils.json_to_sheet(dataToExport);
    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, 'Users');
    writeFile(wb, `Users_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string> = {};
      if (searchTerm) params.search = searchTerm;
      if (driverTag) params.driverTag = driverTag;
      if (region && region !== 'All regions') params.region = region;
      if (showInactive) params.showInactive = 'true';

      const qs = '?' + new URLSearchParams(params).toString();
      const usersData = await api.get(`/users${qs}`).catch(() => []);
      
      const mapped = usersData.map((u: any) => ({
        ...u,
        id: u._id,
        lastLoginDisplay: safeDate(u.lastLoginWeb),
      }));

      setData(mapped);
      // Always keep full unfiltered list for card stats
      setAllData(prev => {
        if (!searchTerm && !driverTag && region === 'All regions' && !showInactive) return mapped;
        return prev.length > 0 ? prev : mapped;
      });
    } catch (err) {
      console.error('Failed to fetch users', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Always load full list for card stats on mount
    api.get('/users?showInactive=true').then((all: any[]) => {
      const mapped = all.map((u: any) => ({ ...u, id: u._id, lastLoginDisplay: safeDate(u.lastLoginWeb) }));
      setAllData(mapped);
    }).catch(() => {});
    fetchUsers();
  }, [searchTerm, driverTag, region, showInactive]);

  const handleCardClick = (cardKey: string) => {
    if (activeCard === cardKey) { 
        setActiveCard(null); 
        fetchUsers(); 
        return; 
    }
    setActiveCard(cardKey);
    const base = allData.length > 0 ? allData : data;
    if (cardKey === 'total') setData(base);
    else if (cardKey === 'active') setData(base.filter(u => u.status === 'Active'));
    else if (cardKey === 'resend') setData(base.filter(u => u.status === 'Resend invite'));
    else if (cardKey === 'inactive') setData(base.filter(u => u.status === 'Inactive'));
  };

  const resetFilters = () => {
    setSearchTerm('');
    setDriverTag('');
    setRegion('All regions');
    setShowInactive(false);
    setActiveCard(null);
    fetchUsers();
  };

  const openAdd = () => {
    setIsAddMode(true);
    setForm({
      firstName: '',
      lastName: '',
      company: '',
      username: '',
      email: '',
      jobTitle: '',
      driverTag: '',
      mobileNumber: '',
      status: 'Active'
    });
    setEditingItem({}); // Just to trigger modal
  };

  const handleView = (item: any) => {
    navigate(`/user-management/${item.id}/edit`);
  };

  const openEdit = (item: any) => {
    setIsAddMode(false);
    setEditingItem(item);
    setForm({ ...item });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (isAddMode) {
        await api.post('/users', form);
      } else {
        await api.put(`/users/${editingItem.id}`, form);
      }
      await fetchUsers();
      setEditingItem(null);
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (item: any) => {
    if (!window.confirm(`Are you sure you want to delete user ${item.username}?`)) return;
    try {
      await api.delete(`/users/${item.id}`);
      await fetchUsers();
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const columns = [
    { 
      key: 'firstName', 
      label: 'FIRST NAME', 
      sortable: true,
      render: (row: any) => <span className="text-[10px] font-normal text-slate-800 uppercase">{row.firstName}</span>
    },
    { 
      key: 'lastName', 
      label: 'LAST NAME', 
      sortable: true,
      render: (row: any) => <span className="text-[10px] font-normal text-slate-800 uppercase">{row.lastName}</span>
    },
    { key: 'company', label: 'COMPANY', sortable: true },
    { key: 'username', label: 'USERNAME', sortable: true },
    { key: 'email', label: 'EMAIL', sortable: true },
    { key: 'jobTitle', label: 'JOB TITLE', sortable: true },
    { key: 'driverTag', label: 'DRIVER TAG', sortable: true },
    { key: 'mobileNumber', label: 'MOBILE NUMBER', sortable: true },
    { key: 'lastLoginDisplay', label: 'LAST LOGIN WEB', sortable: true },
    { 
      key: 'status', 
      label: 'STATUS', 
      sortable: true,
      render: (row: any) => (
        <span className={`font-normal text-[12px] whitespace-nowrap ${statusColor(row.status)}`}>
          {row.status || 'Active'}
        </span>
      )
    },
  ];

  return (
    <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">
      


      {/* Stats cards (Asset Defects style) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { key: 'total',    label: 'Total Users', value: allData.length, color: 'from-indigo-500 to-indigo-600' },
          { key: 'active',   label: 'Active',      value: allData.filter(u => u.status === 'Active').length, color: 'from-emerald-500 to-emerald-600' },
          { key: 'resend',   label: 'Resend Invite', value: allData.filter(u => u.status === 'Resend invite').length, color: 'from-amber-500 to-amber-600' },
          { key: 'inactive', label: 'Inactive',    value: allData.filter(u => u.status === 'Inactive').length, color: 'from-rose-500 to-rose-600' },
        ].map((c) => (
          <div key={c.key} onClick={() => handleCardClick(c.key)}
            className={`bg-gradient-to-br ${c.color} rounded-xl px-4 py-3 text-white shadow-md cursor-pointer transition-all hover:opacity-90 ${activeCard === c.key ? 'ring-2 ring-white/50 ring-offset-1 scale-[1.02]' : ''}`}>
            <p className="text-[10px] font-normal uppercase tracking-widest text-white/70 mb-0.5">{c.label}</p>
            <p className="text-[20px] font-normal text-white leading-tight">{isLoading ? '...' : c.value}</p>
          </div>
        ))}
      </div>

      {/* Search Panel (Asset Defects style) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden p-3 flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[200px] flex items-center gap-2">
            <select 
                value={region} 
                onChange={e => setRegion(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] text-slate-600 outline-none focus:border-indigo-500 min-w-[140px]"
            >
                {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
            <div className="flex-1 relative">
                <input 
                    value={searchTerm} 
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder="Search by name or email"
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[12px] text-slate-700 outline-none focus:border-blue-600 pl-8"
                    spellCheck={false}
                />
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
            <div className="flex-1 relative">
                <input 
                    value={driverTag} 
                    onChange={e => setDriverTag(e.target.value)}
                    placeholder="Search by driver tag"
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[12px] text-slate-700 outline-none focus:border-blue-600 pl-8"
                    spellCheck={false}
                />
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => fetchUsers()} className="h-8 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all flex items-center justify-center shadow-sm text-[12px]">
                Search
            </button>
          </div>
      </div>

      {/* Standardized Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap mt-1">
        <div className="flex items-center gap-3">
          <h2 className="text-[12px] font-normal text-slate-800 tracking-tight">
            User Management {region !== 'All regions' ? `(${region})` : ''}
          </h2>
        </div>
        <div className="flex items-center gap-1.5">
          <button 
            onClick={openAdd}
            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-[11px] font-semibold rounded-md hover:bg-blue-700 shadow-sm transition-all whitespace-nowrap uppercase tracking-widest"
          >
            <Plus size={12} />
            Add User
          </button>
          <button 
            onClick={handleResetColumns}
            className="px-4 py-1.5 bg-blue-600 text-white text-[11px] font-semibold rounded-md hover:bg-blue-700 shadow-sm transition-all whitespace-nowrap"
          >
            Reset columns
          </button>
          <button onClick={handleOpenColumnMgmt} className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all" title="Column Management">
            <ChevronDown size={14} />
          </button>
          <button onClick={fetchUsers}
            className="p-1 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all" title="Refresh">
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          </button>
          <button onClick={handleExportExcel} className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all" title="Export to Excel">
            <Download size={14} />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden overflow-x-auto">
        <DataTable
            variant="vehicle"
            columns={columns.filter(c => visibleColumns.includes(c.label))}
            data={data}
            isLoading={isLoading}
            onViewClick={handleView}
            onDeleteClick={handleDelete}
            emptyMessage="No users found"
        />
      </div>

      {/* Edit/Add Modal */}
      {editingItem && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[300] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-xl shadow-2xl border border-zinc-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-gradient-to-r from-indigo-600 to-violet-600">
              <div className="flex items-center gap-2">
                <UserPlus size={16} className="text-white" />
                <h3 className="text-[14px] font-normal text-white uppercase tracking-widest">
                  {isAddMode ? 'Add New User' : 'Edit User'}
                </h3>
              </div>
              <button onClick={() => setEditingItem(null)} className="p-1.5 rounded-lg hover:bg-white/20 text-white transition-all"><X size={14} /></button>
            </div>
            
            <div className="p-6 grid grid-cols-2 gap-4 max-h-[70vh] overflow-y-auto">
              {[
                { label: 'First Name',  key: 'firstName',  type: 'text' },
                { label: 'Last Name',   key: 'lastName',   type: 'text' },
                { label: 'Company',     key: 'company',     type: 'text' },
                { label: 'Username',    key: 'username',    type: 'text' },
                { label: 'Email',       key: 'email',       type: 'email' },
                { label: 'Job Title',   key: 'jobTitle',   type: 'text' },
                { label: 'Driver Tag',  key: 'driverTag',  type: 'text' },
                { label: 'Mobile Number', key: 'mobileNumber', type: 'text' },
                { label: 'Status',      key: 'status',      type: 'select', options: ['Active', 'Resend invite', 'Inactive'] },
              ].map(({ label, key, type, options }) => (
                <div key={key} className="space-y-1">
                  <label className="text-[10px] font-normal text-zinc-400 uppercase tracking-widest">{label}</label>
                  {type === 'select' ? (
                    <select 
                      value={form[key] || ''} 
                      onChange={e => setForm((p: any) => ({ ...p, [key]: e.target.value }))}
                      className="w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-[13px] text-slate-700 outline-none focus:border-indigo-500 transition-all appearance-none"
                    >
                      {options?.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input 
                      type={type} 
                      value={form[key] || ''} 
                      onChange={e => setForm((p: any) => ({ ...p, [key]: e.target.value }))}
                      className="w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-[13px] text-slate-700 outline-none focus:border-indigo-500 transition-all" 
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="px-6 py-4 border-t border-zinc-100 flex gap-3 bg-slate-50">
              <button 
                onClick={() => setEditingItem(null)} 
                className="flex-1 h-11 border border-zinc-200 bg-white rounded-lg text-[12px] font-medium text-zinc-600 uppercase tracking-widest hover:bg-zinc-50 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleSave} 
                disabled={isSaving}
                className="flex-1 h-11 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-lg text-[12px] font-medium uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Save size={14} />
                {isSaving ? 'Saving...' : (isAddMode ? 'Create User' : 'Save Changes')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Column Management Modal */}
      {showColumnMgmt && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-[400px] border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-[15px] font-semibold text-slate-800">Column Management</h3>
              <button onClick={() => setShowColumnMgmt(false)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors">
                <X size={18} />
              </button>
            </div>
            
            <div className="p-6 space-y-3 max-h-[450px] overflow-y-auto">
              {AVAILABLE_COLUMNS.map(col => (
                <label key={col} className="flex items-center gap-3 cursor-pointer group">
                  <div 
                    onClick={() => toggleTempColumn(col)}
                    className={`w-[18px] h-[18px] rounded border flex items-center justify-center transition-all ${
                      tempVisibleColumns.includes(col) ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300 bg-white group-hover:border-slate-400'
                    }`}
                  >
                    {tempVisibleColumns.includes(col) && <Check size={12} className="text-white stroke-[3]" />}
                  </div>
                  <span className="text-[13px] text-slate-700 font-normal lowercase first-letter:uppercase">
                    {col.replace(/_/g, ' ')}
                  </span>
                </label>
              ))}
            </div>

            <div className="flex w-full items-stretch h-[56px] border-t border-slate-100">
              <button 
                onClick={() => setShowColumnMgmt(false)}
                className="flex-1 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-[14px] transition-colors border-r border-slate-100"
              >
                Close
              </button>
              <button 
                onClick={handleApplyColumns}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[14px] transition-all"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-[500px] border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-[15px] font-semibold text-slate-800">Confirmation</h3>
              <button onClick={() => setShowResetConfirm(false)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors">
                <X size={18} />
              </button>
            </div>
            
            <div className="p-8">
              <p className="text-[14px] text-slate-600 font-normal">
                Are you sure you would like to reset the columns to the default view on this page?
              </p>
            </div>

            <div className="flex w-full items-stretch h-[56px] border-t border-slate-100">
              <button 
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-[15px] transition-colors border-r border-slate-100"
              >
                Cancel
              </button>
              <button 
                onClick={confirmReset}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[15px] transition-all"
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
