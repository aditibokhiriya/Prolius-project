import React from 'react';
import { LogOut } from 'lucide-react';

interface UserProfileProps {
  isCollapsed: boolean;
}

const UserProfile: React.FC<UserProfileProps> = ({ isCollapsed }) => {
  return (
    <div className={`mt-auto p-4 transition-all duration-300 ${isCollapsed ? 'px-2' : 'px-4'}`}>
      <div className={`
        flex items-center gap-3 p-2 rounded-2xl
        bg-white/10 backdrop-blur-md border border-white/20
        shadow-[0_8px_32px_rgba(0,0,0,0.1)]
        group cursor-pointer hover:bg-white/20 transition-all duration-300
      `}>
        <div className="relative">
          <img 
            src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" 
            alt="User" 
            className="w-10 h-10 rounded-xl object-cover border-2 border-white/50"
          />
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full shadow-sm"></div>
        </div>
        
        {!isCollapsed && (
          <>
            <div className="flex-1 overflow-hidden">
              <p className="text-white font-medium text-sm truncate">Alex Rivera</p>
              <p className="text-white/60 text-[10px] font-medium uppercase tracking-wider truncate">Fleet Manager</p>
            </div>
            <button className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors">
              <LogOut size={16} />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default UserProfile;
