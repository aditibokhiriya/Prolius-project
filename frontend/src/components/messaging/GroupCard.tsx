import React from 'react';
import { Users as UsersIcon, Trash2 } from 'lucide-react';

interface Group {
  _id: string;
  name: string;
  description: string;
  members: Array<string | { _id: string, username: string, email: string }>;
}

interface GroupCardProps {
  group: Group;
  isActive: boolean;
  onEdit: (group: Group) => void;
  onDelete: (id: string) => void;
}

const GroupCard: React.FC<GroupCardProps> = ({ group, isActive, onEdit, onDelete }) => {
  return (
    <div 
      className={`flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer border ${
        isActive 
          ? 'bg-slate-50 border-indigo-600 text-black ring-1 ring-indigo-50' 
          : 'bg-white border-slate-100 text-black hover:bg-slate-50'
      }`}
      onClick={() => onEdit(group)}
    >
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
        isActive ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-50 text-slate-500'
      }`}>
        <UsersIcon size={18} />
      </div>
      <div className="flex flex-col flex-1 min-w-0">
        <span className={`text-[13px] font-normal truncate ${isActive ? 'text-indigo-600' : 'text-black'}`}>{group.name}</span>
        <span className={`text-[10px] font-normal truncate text-slate-500`}>{group.description || `${group.members?.length || 0} members`}</span>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onDelete(group._id); }}
        className={`p-2 transition-colors flex-shrink-0 ${isActive ? 'text-white/60 hover:text-white' : 'text-neutral-300 hover:text-rose-500'}`}
        title="Delete group"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
};

export default GroupCard;
