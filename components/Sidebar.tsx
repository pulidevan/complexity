
import React from 'react';
import { Icons } from './Icons';
import { User, Thread } from '../types';

interface SidebarProps {
  isOpen: boolean;
  user: User | null;
  threads: Thread[];
  activeThreadId: string | null;
  onNewThread: () => void;
  onThreadSelect: (threadId: string) => void;
  onLoginClick: () => void;
  onLogoutClick: () => void;
  onDeleteThread: (e: React.MouseEvent, threadId: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, 
  user, 
  threads, 
  activeThreadId,
  onNewThread, 
  onThreadSelect,
  onLoginClick,
  onLogoutClick,
  onDeleteThread
}) => {
  
  // Group threads by date logic could go here, for now simple list
  
  return (
    <div className={`
      fixed inset-y-0 left-0 z-40 w-64 bg-zinc-950 border-r border-zinc-800 transform transition-transform duration-300 ease-in-out flex flex-col
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      md:relative md:translate-x-0
    `}>
      <div className="flex flex-col h-full p-4">
        {/* Logo Area */}
        <div className="flex items-center gap-2 mb-6 px-2 mt-2">
          <Icons.Layers className="w-8 h-8 text-cyan-500" />
          <div className="flex flex-col">
            <span className="text-xl font-semibold tracking-tight leading-none text-zinc-100">Complexity</span>
            <span className="text-[10px] text-zinc-500 font-bold tracking-wider uppercase mt-0.5">by puli</span>
          </div>
        </div>

        {/* New Thread Button */}
        <button 
          onClick={onNewThread}
          className="flex items-center gap-3 px-4 py-3 mb-6 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-full text-zinc-200 transition-colors duration-200 group shadow-sm flex-shrink-0"
        >
          <Icons.Plus className="w-5 h-5 text-zinc-400 group-hover:text-cyan-500 transition-colors" />
          <span className="font-medium text-sm">New Thread</span>
          <div className="flex-1" />
          <div className="hidden md:block text-xs text-zinc-500 border border-zinc-700 px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">Ctrl I</div>
        </button>

        {/* Navigation / History */}
        <div className="flex-1 overflow-y-auto -mx-2 px-2 custom-scrollbar">
          <div className="mb-6">
            <NavItem icon={Icons.Search} label="Home" active={!activeThreadId} onClick={onNewThread} />
            <NavItem icon={Icons.Compass} label="Discover" />
            <NavItem icon={Icons.Library} label="Library" />
          </div>

          {user && threads.length > 0 && (
            <div className="animate-fade-in">
              <div className="px-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                Recent
              </div>
              <div className="space-y-0.5">
                {threads.map((thread) => (
                  <div 
                    key={thread.id}
                    className={`
                      group flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors cursor-pointer relative
                      ${activeThreadId === thread.id ? 'bg-zinc-900 text-zinc-100' : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-zinc-200'}
                    `}
                    onClick={() => onThreadSelect(thread.id)}
                  >
                    <Icons.History className="w-4 h-4 flex-shrink-0 opacity-70" />
                    <span className="truncate pr-6">{thread.title}</span>
                    
                    <button 
                      onClick={(e) => onDeleteThread(e, thread.id)}
                      className="absolute right-2 p-1 text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Icons.Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {user && threads.length === 0 && (
            <div className="text-center py-8 text-zinc-600 text-sm">
              No history yet.
            </div>
          )}
        </div>

        {/* User Footer */}
        <div className="pt-4 mt-2 border-t border-zinc-800 flex-shrink-0">
          {user ? (
             <div className="group relative">
                <div className="flex items-center gap-3 px-2 py-2 hover:bg-zinc-900 rounded-lg cursor-pointer transition-colors">
                  <div className="w-8 h-8 rounded-full bg-cyan-900/20 flex-shrink-0 overflow-hidden">
                     {user.avatar ? (
                       <img src={user.avatar} alt="User" className="w-full h-full object-cover" />
                     ) : (
                       <div className="w-full h-full flex items-center justify-center text-cyan-500 font-bold text-xs">
                          {user.name.charAt(0).toUpperCase()}
                       </div>
                     )}
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-sm font-medium text-zinc-200 truncate">{user.name}</span>
                    <span className="text-xs text-zinc-500 truncate">Pro Plan</span>
                  </div>
                  <button 
                    onClick={onLogoutClick}
                    className="p-1.5 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 rounded-md transition-colors"
                    title="Sign Out"
                  >
                    <Icons.LogOut className="w-4 h-4" />
                  </button>
                </div>
             </div>
          ) : (
             <button 
               onClick={onLoginClick}
               className="w-full flex items-center gap-3 px-2 py-2 hover:bg-zinc-900 rounded-lg cursor-pointer transition-colors group"
             >
               <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-zinc-200 transition-colors">
                 <Icons.LogOut className="w-4 h-4 rotate-180" />
               </div>
               <div className="flex flex-col items-start">
                 <span className="text-sm font-medium text-zinc-200">Sign Up / Log In</span>
                 <span className="text-xs text-zinc-500">Save your history</span>
               </div>
             </button>
          )}
        </div>
      </div>
    </div>
  );
};

const NavItem: React.FC<{ icon: React.ElementType, label: string, active?: boolean, onClick?: () => void }> = ({ icon: Icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`
      w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors
      ${active ? 'bg-zinc-900 text-zinc-100 font-semibold' : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-zinc-200'}
    `}
  >
    <Icon className={`w-5 h-5 ${active ? 'text-cyan-500' : 'text-zinc-500'}`} />
    {label}
  </button>
);
