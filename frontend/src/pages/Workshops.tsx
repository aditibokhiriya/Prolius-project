import React, { useState, useEffect, useRef } from 'react';
import { Edit, Trash2, Plus, X, Search, Users, List, ChevronDown, Check, Download, RefreshCw } from 'lucide-react';
import { api } from '../utils/api';
import { utils, writeFile } from 'xlsx';
import DataTable from '../components/DataTable';
import ConfirmationModal from '../components/ConfirmationModal';

interface WorkshopUser {
  _id: string;
  company: string;
  firstName: string;
  lastName: string;
  email: string;
  landlineNumber?: string;
  mobileNumber?: string;
  address1?: string;
  address2?: string;
  townCity?: string;
  postcode?: string;
  enableAccountLogin?: 'Yes' | 'No';
  status: 'Activated' | 'Pending' | 'Re-send invite';
  createdAt: string;
}

const Workshops: React.FC = () => {
  const [users, setUsers] = useState<WorkshopUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const AVAILABLE_COLUMNS = [
    'COMPANY', 'FIRST NAME', 'LAST NAME', 'USERNAME/EMAIL', 'MOBILE', 'STATUS'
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
    const dataToExport = users.map(u => ({
      'Company': u.company,
      'First Name': u.firstName,
      'Last Name': u.lastName,
      'Email': u.email,
      'Mobile': u.mobileNumber || '—',
      'Status': u.status
    }));

    const ws = utils.json_to_sheet(dataToExport);
    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, 'Workshop Users');
    writeFile(wb, `Workshop_Users_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const [companies, setCompanies] = useState<{ _id: string; name: string }[]>([]);
  const [showCompanyDropdown, setShowCompanyDropdown] = useState(false);
  const [companySearch, setCompanySearch] = useState('');
  const companyDropdownRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Add Company Modal
  const [showAddCompany, setShowAddCompany] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [savingCompany, setSavingCompany] = useState(false);
  const [companyError, setCompanyError] = useState('');

  // All Companies Modal
  const [showAllCompanies, setShowAllCompanies] = useState(false);

  const [selectedUser, setSelectedUser] = useState<WorkshopUser | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);
  const [isResendModalOpen, setIsResendModalOpen] = useState(false);
  const [userToResend, setUserToResend] = useState<WorkshopUser | null>(null);
  const [resending, setResending] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Form State
  const [form, setForm] = useState<{
    company: string;
    firstName: string;
    lastName: string;
    email: string;
    landlineNumber: string;
    mobileNumber: string;
    address1: string;
    address2: string;
    townCity: string;
    postcode: string;
    enableAccountLogin: 'Yes' | 'No';
    status: 'Activated' | 'Pending' | 'Re-send invite';
  }>({
    company: '',
    firstName: '',
    lastName: '',
    email: '',
    landlineNumber: '',
    mobileNumber: '',
    address1: '',
    address2: '',
    townCity: '',
    postcode: '',
    enableAccountLogin: 'Yes',
    status: 'Activated'
  });

  useEffect(() => {
    fetchUsers();
    fetchCompanies();
  }, [searchTerm, statusFilter]);

  const fetchCompanies = async () => {
    try {
      const data = await api.get('/workshop-companies');
      setCompanies(data);
    } catch (err) { console.error('Error fetching companies:', err); }
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams();
      if (searchTerm) query.append('search', searchTerm);
      if (statusFilter !== 'All') query.append('status', statusFilter);

      const data = await api.get(`/workshops?${query.toString()}`);
      setUsers(data);
    } catch (error) {
      console.error('Error fetching workshop users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.company.trim()) { setFormError('Please select a company'); return; }
    setFormError('');
    setIsSaving(true);
    try {
      await api.post('/workshops', form);
      setIsCreateModalOpen(false);
      resetForm();
      fetchUsers(); // Refresh the list from backend
      alert('Workshop user created successfully');
    } catch (error: any) {
      setFormError(error.message || 'Failed to create user');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    if (!form.company.trim()) { setFormError('Please select a company'); return; }
    setFormError('');
    setIsSaving(true);
    try {
      await api.put(`/workshops/${selectedUser._id}`, form);
      setIsEditModalOpen(false);
      resetForm();
      fetchUsers(); // Refresh the list from backend
      alert('Workshop user updated successfully');
    } catch (error: any) {
      setFormError(error.message || 'Update failed');
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!userToDelete) return;
    try {
      await api.delete(`/workshops/${userToDelete}`);
      setUsers(users.filter(u => u._id !== userToDelete));
      setIsDeleteModalOpen(false);
      setUserToDelete(null);
    } catch (error) {
      console.error('Error deleting workshop user:', error);
    }
  };

  const confirmResendInvite = async () => {
    if (!userToResend) return;
    setResending(true);
    try {
      const updated = await api.post(`/workshops/${userToResend._id}/resend-invite`, {});
      setUsers(users.map(u => u._id === userToResend._id ? { ...u, status: 'Pending' } : u));
      setIsResendModalOpen(false);
      setUserToResend(null);
    } catch (error) {
      console.error('Error resending invite:', error);
    } finally {
      setResending(false);
    }
  };

  const resetForm = () => {
    setForm({
      company: '',
      firstName: '',
      lastName: '',
      email: '',
      landlineNumber: '',
      mobileNumber: '',
      address1: '',
      address2: '',
      townCity: '',
      postcode: '',
      enableAccountLogin: 'Yes',
      status: 'Activated'
    });
    setSelectedUser(null);
    setCompanySearch('');
    setShowCompanyDropdown(false);
    setFormError('');
    setIsSaving(false);
  };

  const handleCloseModal = () => {
    setIsCreateModalOpen(false);
    setIsEditModalOpen(false);
    resetForm();
  };

  // Close company dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (companyDropdownRef.current && !companyDropdownRef.current.contains(e.target as Node)) {
        setShowCompanyDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleAddCompany = async () => {
    setCompanyError('');
    if (!newCompanyName.trim()) { setCompanyError('Company name is required'); return; }
    setSavingCompany(true);
    try {
      const created = await api.post('/workshop-companies', { name: newCompanyName.trim() });
      setCompanies(prev => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      setNewCompanyName('');
      setShowAddCompany(false);
    } catch (err: any) {
      setCompanyError(err.message || 'Failed to add company');
    } finally { setSavingCompany(false); }
  };

  const handleDeleteCompany = async (id: string) => {
    if (!confirm('Delete this company?')) return;
    try {
      await api.delete(`/workshop-companies/${id}`);
      setCompanies(prev => prev.filter(c => c._id !== id));
    } catch (err) { console.error('Delete failed', err); }
  };


  const openEdit = (user: WorkshopUser) => {
    setSelectedUser(user);
    setForm({
      company: user.company,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      landlineNumber: user.landlineNumber || '',
      mobileNumber: user.mobileNumber || '',
      address1: user.address1 || '',
      address2: user.address2 || '',
      townCity: user.townCity || '',
      postcode: user.postcode || '',
      enableAccountLogin: user.enableAccountLogin || 'Yes',
      status: user.status
    });
    setIsEditModalOpen(true);
  };

  const columns = [
    { key: 'company', label: 'COMPANY', sortable: true },
    { key: 'firstName', label: 'FIRST NAME', sortable: true },
    { key: 'lastName', label: 'LAST NAME', sortable: true },
    { 
      key: 'email', 
      label: 'USERNAME/EMAIL', 
      sortable: true,
      render: (row: WorkshopUser) => <span className="text-indigo-600">{row.email}</span>
    },
    { key: 'mobileNumber', label: 'MOBILE', sortable: true, render: (row: WorkshopUser) => row.mobileNumber || '—' },
    {
      key: 'status',
      label: 'STATUS',
      sortable: true,
      render: (row: WorkshopUser) => (
        <span
          onClick={() => {
            if (row.status === 'Re-send invite') {
              setUserToResend(row);
              setIsResendModalOpen(true);
            }
          }}
          className={`font-normal ${
            row.status === 'Activated'     ? 'text-emerald-600' :
            row.status === 'Pending'       ? 'text-amber-600' :
            'text-rose-600 cursor-pointer hover:underline'
          }`}
        >
          {row.status}
        </span>
      )
    }
  ];

  return (
    <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">

      {/* Colorful Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Users', value: users.length,                                    color: 'from-indigo-500 to-indigo-600', filter: 'All' },
          { label: 'Activated',   value: users.filter(u => u.status === 'Activated').length, color: 'from-emerald-500 to-emerald-600', filter: 'Activated' },
          { label: 'Pending',     value: users.filter(u => u.status === 'Pending').length,   color: 'from-amber-500 to-orange-500',   filter: 'Pending' },
          { label: 'Invitations', value: users.filter(u => u.status === 'Re-send invite').length, color: 'from-rose-500 to-rose-600', filter: 'Re-send invite' },
        ].map((c, i) => (
          <div 
            key={i} 
            onClick={() => setStatusFilter(statusFilter === c.filter ? 'All' : c.filter as any)}
            className={`bg-gradient-to-br ${c.color} rounded-xl px-4 py-4 text-white shadow-md transition-all hover:scale-[1.02] cursor-pointer relative overflow-hidden group`}
          >
            <p className="text-[11px] font-bold uppercase tracking-widest text-white/70 mb-1 group-hover:text-white transition-colors">{c.label}</p>
            <p className="text-[22px] font-bold text-white leading-tight">{loading ? '...' : c.value}</p>
          </div>
        ))}
      </div>

      {/* Standardized Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap mt-1">
        <div className="flex items-center gap-3">
          <h2 className="text-[12px] font-normal text-slate-800 tracking-tight">Workshop Registry</h2>
        </div>
        <div className="flex items-center gap-1.5">
          <button 
            onClick={() => { resetForm(); setIsCreateModalOpen(true); }}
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
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={handleExportExcel} className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all" title="Export to Excel">
            <Download size={14} />
          </button>
        </div>
      </div>

      {/* Results Table */}
      <DataTable
        variant="vehicle"
        columns={columns.filter(c => visibleColumns.includes(c.label))}
        data={users}
        isLoading={loading}
        onEditClick={openEdit}
        onDeleteClick={(user) => { setUserToDelete(user._id); setIsDeleteModalOpen(true); }}
        emptyMessage="No workshop users found"
      />

      {/* Create / Edit Modal */}
      {(isCreateModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 z-[61] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl h-[85vh] overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col border border-slate-200">
            
            {/* Modal Header — VehicleEdit blue style */}
            <div className="px-5 py-2.5 flex items-center justify-between border-b border-blue-100 bg-blue-50">
              <h2 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">
                {isCreateModalOpen ? 'Add Workshop User' : 'Edit Workshop User'}
              </h2>
              <button
                onClick={() => { setIsCreateModalOpen(false); setIsEditModalOpen(false); }}
                className="p-1.5 rounded-lg hover:bg-blue-100 text-blue-600 transition-all"
              >
                <X size={16} />
              </button>
            </div>

            <style>{`
              .no-scrollbar::-webkit-scrollbar { display: none; }
              .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>

            {/* Form Content */}
            <form id="workshop-user-form" ref={formRef} onSubmit={isCreateModalOpen ? handleCreate : handleUpdate} className="flex-1 overflow-y-auto p-5 bg-white flex flex-col no-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
                {/* Left Column */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-5 py-2.5 border-b border-blue-100 bg-blue-50">
                    <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Personal Details</h3>
                  </div>
                  <div className="p-4 flex flex-col gap-3">
                    {[{ label: 'First name *', key: 'firstName', type: 'text' },
                      { label: 'Last name *',  key: 'lastName',  type: 'text' }].map(f => (
                      <div key={f.key} className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-semibold text-slate-800 uppercase tracking-widest">{f.label}</label>
                        <input
                          type={f.type}
                          value={(form as any)[f.key]}
                          onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-900 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all bg-white"
                          required
                        />
                      </div>
                    ))}

                    {/* Company */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-semibold text-slate-800 uppercase tracking-widest">Company *</label>
                      <div className="flex gap-2" ref={companyDropdownRef}>
                        <div className="flex-1 relative">
                          <div
                            onClick={() => { setShowCompanyDropdown(v => !v); setCompanySearch(''); }}
                            className="flex items-center justify-between px-3 py-2 bg-white border border-slate-200 rounded-lg cursor-pointer text-[12px] text-slate-900 min-h-[36px] gap-2 hover:border-blue-400 transition-all"
                          >
                            <span className={form.company ? 'text-slate-900' : 'text-slate-400'}>
                              {form.company || 'Select company...'}
                            </span>
                            <div className="flex items-center gap-1">
                              {form.company && (
                                <button type="button" onClick={e => { e.stopPropagation(); setForm({...form, company: ''}); setCompanySearch(''); }}
                                  className="p-0.5 text-indigo-400 hover:text-rose-500 transition-colors">
                                  <X size={11} />
                                </button>
                              )}
                              <span className="text-indigo-500 text-[10px]">▼</span>
                            </div>
                          </div>
                          {showCompanyDropdown && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-xl z-[200] overflow-hidden">
                              <div className="p-2 border-b border-slate-100">
                                <input autoFocus value={companySearch} onChange={e => setCompanySearch(e.target.value)}
                                  placeholder="Search companies..."
                                  className="w-full px-2 py-1 text-[11px] outline-none border border-slate-200 rounded-lg focus:border-blue-400" />
                              </div>
                              <div className="max-h-48 overflow-y-auto">
                                {companies
                                  .filter(c => c.name.toLowerCase().includes(companySearch.toLowerCase()))
                                  .map(c => (
                                    <div key={c._id}
                                      onClick={() => { setForm({...form, company: c.name}); setShowCompanyDropdown(false); setCompanySearch(''); }}
                                      className={`px-3 py-2 text-[11px] cursor-pointer hover:bg-blue-50 hover:text-blue-700 transition-colors ${
                                        form.company === c.name ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-700'
                                      }`}>
                                      {c.name}
                                    </div>
                                  ))}
                                {companies.filter(c => c.name.toLowerCase().includes(companySearch.toLowerCase())).length === 0 && (
                                  <div className="px-3 py-4 text-[11px] text-slate-400 text-center">No companies found</div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <button type="button" title="Add Company"
                            onClick={() => { setNewCompanyName(''); setCompanyError(''); setShowAddCompany(true); }}
                            className="w-8 h-8 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all shadow-sm flex items-center justify-center">
                            <Plus size={13} />
                          </button>
                          <button type="button" title="All Companies"
                            onClick={() => setShowAllCompanies(true)}
                            className="w-8 h-8 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all shadow-sm flex items-center justify-center">
                            <List size={13} />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Email */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-semibold text-slate-800 uppercase tracking-widest">Username / Email *</label>
                      <input
                        type="email"
                        value={form.email}
                        readOnly={isEditModalOpen}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className={`w-full px-3 py-2 border rounded-lg outline-none transition-all text-[12px] ${isEditModalOpen ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed' : 'bg-white border-slate-200 text-slate-900 focus:border-blue-400 focus:ring-1 focus:ring-blue-100'}`}
                        required
                      />
                    </div>

                    {/* Mobile & Landline */}
                    {[{ label: 'Mobile number',  key: 'mobileNumber' },
                      { label: 'Landline number', key: 'landlineNumber' }].map(f => (
                      <div key={f.key} className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-semibold text-slate-800 uppercase tracking-widest">{f.label}</label>
                        <input
                          type="tel"
                          value={(form as any)[f.key]}
                          onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-900 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all bg-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Column */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-5 py-2.5 border-b border-blue-100 bg-blue-50">
                    <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Address & Settings</h3>
                  </div>
                  <div className="p-4 flex flex-col gap-3">
                    {[{ label: 'Address 1', key: 'address1', required: true },
                      { label: 'Address 2', key: 'address2', required: false },
                      { label: 'Town / City', key: 'townCity', required: true },
                      { label: 'Postcode',  key: 'postcode', required: true }].map(f => (
                      <div key={f.key} className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-semibold text-slate-800 uppercase tracking-widest">{f.label}</label>
                        <input
                          type="text"
                          value={(form as any)[f.key]}
                          onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-900 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all bg-white"
                          required={f.required}
                        />
                      </div>
                    ))}

                    {/* Enable Login */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-semibold text-slate-800 uppercase tracking-widest">Enable account login</label>
                      <select
                        value={form.enableAccountLogin}
                        onChange={(e) => setForm({ ...form, enableAccountLogin: e.target.value as 'Yes' | 'No' })}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-900 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all bg-white appearance-none cursor-pointer"
                      >
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Error message */}
              {formError && (
                <div className="mt-3 px-4 py-2.5 bg-rose-50 border border-rose-200 rounded-lg text-rose-600 text-[11px] font-medium">
                  {formError}
                </div>
              )}
            </form>

            {/* Full-width bottom action bar */}
            <div className="flex border-t border-slate-200 shrink-0">
              <button
                type="button"
                onClick={handleCloseModal}
                disabled={isSaving}
                className="flex-1 py-3 bg-white text-slate-700 text-[11px] font-semibold uppercase tracking-widest hover:bg-slate-50 transition-colors disabled:opacity-50 border-r border-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="workshop-user-form"
                disabled={isSaving}
                className="flex-1 py-3 bg-blue-600 text-white text-[11px] font-semibold uppercase tracking-widest hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {isSaving ? (
                  <>
                    <svg className="animate-spin h-3.5 w-3.5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    {isCreateModalOpen ? 'Creating...' : 'Saving...'}
                  </>
                ) : (
                  isCreateModalOpen ? 'Create User' : 'Save'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Company Modal */}
      {showAddCompany && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">
            <div className="px-5 py-2.5 flex items-center justify-between border-b border-blue-100 bg-blue-50">
              <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Add Company</h3>
              <button onClick={() => setShowAddCompany(false)} className="p-1.5 hover:bg-blue-100 rounded-lg text-blue-600 transition-all"><X size={16}/></button>
            </div>
            <div className="p-5 flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-semibold text-slate-800 uppercase tracking-widest">Company *</label>
                <input autoFocus value={newCompanyName} onChange={e => setNewCompanyName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddCompany()}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-900 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all bg-white" />
              </div>
              {companyError && <p className="text-rose-500 text-[11px]">{companyError}</p>}
            </div>
            <div className="flex gap-3 px-5 pb-5">
              <button onClick={() => setShowAddCompany(false)}
                className="flex-1 py-2 bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold uppercase tracking-widest rounded-lg hover:bg-slate-50 transition-all">
                Cancel
              </button>
              <button onClick={handleAddCompany} disabled={savingCompany || !newCompanyName.trim()}
                className="flex-1 py-2 bg-blue-600 text-white text-[11px] font-semibold uppercase tracking-widest rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50">
                {savingCompany ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* All Companies Modal */}
      {showAllCompanies && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">
            <div className="px-5 py-2.5 flex items-center justify-between border-b border-blue-100 bg-blue-50">
              <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">All Companies</h3>
              <button onClick={() => setShowAllCompanies(false)} className="p-1.5 hover:bg-blue-100 rounded-lg text-blue-600 transition-all"><X size={16}/></button>
            </div>
            <div className="overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="px-5 py-2.5 text-left text-[10px] font-semibold text-slate-600 uppercase tracking-widest">Company Name</th>
                    <th className="px-5 py-2.5 text-right text-[10px] font-semibold text-slate-600 uppercase tracking-widest">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {companies.length === 0 && (
                    <tr><td colSpan={2} className="py-10 text-center text-[12px] text-slate-400">No companies yet</td></tr>
                  )}
                  {companies.map(c => (
                    <tr key={c._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-2.5 text-[12px] text-slate-700">{c.name}</td>
                      <td className="px-5 py-2.5 text-right">
                        <button onClick={() => handleDeleteCompany(c._id)}
                          className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all">
                          <Trash2 size={13}/>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3 border-t border-slate-200 flex justify-end">
              <button onClick={() => setShowAllCompanies(false)}
                className="px-6 py-2 bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold uppercase tracking-widest rounded-lg hover:bg-slate-50 transition-all">
                Close
              </button>
            </div>
          </div>
        </div>
      )}


      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Remove Personnel Record?"
        message="Are you sure you want to permanently remove this user from the workshop registry? This action is irreversible."
        confirmText="Confirm Removal"
      />

      {/* Resend Invite Confirmation Modal */}
      {isResendModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="px-5 py-2.5 flex items-center justify-between border-b border-blue-100 bg-blue-50">
              <h3 className="text-[11px] font-semibold text-blue-700 uppercase tracking-widest">Confirmation</h3>
              <button onClick={() => { setIsResendModalOpen(false); setUserToResend(null); }}
                className="p-1.5 hover:bg-blue-100 rounded-lg text-blue-600 transition-all">
                <X size={16} />
              </button>
            </div>
            <div className="px-5 py-5">
              <p className="text-[12px] text-slate-700">
                Would you like to re-send the account creation email to this user?
              </p>
            </div>
            <div className="flex gap-3 px-5 pb-5">
              <button
                onClick={() => { setIsResendModalOpen(false); setUserToResend(null); }}
                className="flex-1 py-2 bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold uppercase tracking-widest rounded-lg hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={confirmResendInvite}
                disabled={resending}
                className="flex-1 py-2 bg-blue-600 text-white text-[11px] font-semibold uppercase tracking-widest rounded-lg hover:bg-blue-700 transition-all disabled:opacity-60"
              >
                {resending ? 'Sending...' : 'Confirm'}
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

export default Workshops;
