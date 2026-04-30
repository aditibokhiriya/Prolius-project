import React from 'react';
import { Search, CheckSquare, Users as UsersIcon } from 'lucide-react';

interface User {
  _id: string;
  username: string;
  email: string;
  role: string;
}

interface GroupFormProps {
  name: string;
  setName: (name: string) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  users: User[];
  selectedMembers: string[];
  onToggleMember: (id: string) => void;
  isEditing: boolean;
  isSending: boolean;
  onSubmit: () => void;
  onClear: () => void;
}

export const GroupForm = ({
  name, setName, searchTerm, setSearchTerm, users, selectedMembers, onToggleMember, isEditing, isSending, onSubmit, onClear
}: GroupFormProps) => {
  const filteredUsers = users.filter(u =>
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100">
      <div className="flex items-center justify-between mb-6">
        <h4 className="text-sm font-normal text-black uppercase tracking-wider">
          {isEditing ? 'Edit Group' : 'Add New Group'}
        </h4>
        {isEditing && (
          <button onClick={onClear} className="text-xs font-normal text-rose-500 hover:bg-rose-50 px-3 py-1 rounded-lg transition-colors">Cancel</button>
        )}
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <label className="block text-xs font-normal text-black uppercase tracking-wider">Group Name</label>
          <input
            type="text"
            placeholder="Enter group name..."
            className="w-full h-11 px-4 text-sm bg-white border border-slate-200 rounded-xl outline-none focus:border-indigo-500 transition-all"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-normal text-black uppercase tracking-wider">Manage Members</label>
          <div className="relative mb-3">
            <input
              type="text"
              placeholder="Search users..."
              className="w-full h-11 px-4 text-sm bg-white border border-slate-200 rounded-xl outline-none focus:border-indigo-500 transition-all pr-12"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className="absolute right-0 top-0 h-full w-10 flex items-center justify-center text-slate-300">
              <Search size={16} />
            </div>
          </div>

          <div className="border border-neutral-200 rounded-xl overflow-hidden bg-neutral-50/30">
            <div className="px-4 py-2 border-b border-slate-100 flex items-center gap-3 bg-white">
              <input
                type="checkbox"
                className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                checked={filteredUsers.length > 0 && filteredUsers.every(u => selectedMembers.includes(u._id))}
                onChange={(e) => {
                  const allIds = filteredUsers.map(u => u._id);
                  if (e.target.checked) {
                    allIds.forEach(id => { if (!selectedMembers.includes(id)) onToggleMember(id); });
                  } else {
                    allIds.forEach(id => { if (selectedMembers.includes(id)) onToggleMember(id); });
                  }
                }}
              />
              <span className="text-[10px] font-normal text-black uppercase tracking-wider">Select All</span>
            </div>
            <div className="h-48 overflow-y-auto bg-white custom-scrollbar">
              {filteredUsers.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full py-8 opacity-40">
                  <UsersIcon size={24} className="text-slate-700 mb-2" />
                  <span className="text-[10px] font-normal uppercase">No users found</span>
                </div>
              ) : (
                filteredUsers.map(user => (
                  <div key={user._id} onClick={() => onToggleMember(user._id)} className="px-4 py-3 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 pointer-events-none"
                      checked={selectedMembers.includes(user._id)}
                      onChange={() => { }}
                    />
                    <div className="flex flex-col flex-1 min-w-0">
                      <span className="text-xs font-normal text-black truncate">{user.username}</span>
                      <span className="text-[10px] text-slate-500 truncate">{user.email}</span>
                    </div>
                    <span className="text-[9px] font-normal text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wider">{user.role}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={onSubmit}
            disabled={isSending || !name.trim()}
            className="flex-1 h-11 bg-indigo-600 text-white rounded-xl font-normal text-xs hover:bg-indigo-700 transition-all uppercase tracking-widest disabled:opacity-50">
            {isSending ? 'Saving...' : (isEditing ? 'Update Group' : 'Create Group')}
          </button>
          <button
            onClick={onClear}
            className="px-6 h-11 bg-slate-50 text-slate-700 border border-slate-100 rounded-xl font-normal text-xs hover:bg-slate-100 transition-all uppercase tracking-widest">
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};

export default GroupForm;
