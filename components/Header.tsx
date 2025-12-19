
import React from 'react';
import { Bell, Zap, Menu } from 'lucide-react';

interface HeaderProps {
  onToggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  return (
    <header className="h-16 border-b border-slate-800 flex items-center justify-between px-4 md:px-6 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50 shrink-0">
      <div className="flex items-center gap-4 w-1/3">
        <button 
          onClick={onToggleSidebar}
          className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 flex items-center justify-center"
          aria-label="Toggle Menu"
        >
          {/* Show Menu icon on desktop, Bell icon on mobile */}
          <Menu size={20} className="hidden md:block" />
          <Bell size={20} className="md:hidden" />
        </button>
      </div>

      <div className="flex items-center justify-center gap-2 w-1/3">
        <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/20 shrink-0">
          <Zap size={18} className="text-white fill-current" />
        </div>
        <h1 className="text-lg md:text-xl font-bold tracking-tight text-white whitespace-nowrap">
          Echo<span className="text-blue-500">Mind</span>
        </h1>
      </div>
      
      <div className="flex items-center justify-end gap-3 w-1/3">
        <div className="hidden md:flex flex-col items-end">
          <span className="text-[10px] text-emerald-500 flex items-center gap-1 font-bold uppercase tracking-widest">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
            Live
          </span>
        </div>
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-slate-800 border border-slate-700 overflow-hidden cursor-pointer hover:border-blue-500 transition-all">
            <img src="https://picsum.photos/seed/user1/100/100" alt="Avatar" className="w-full h-full object-cover" />
        </div>
      </div>
    </header>
  );
};

export default Header;
