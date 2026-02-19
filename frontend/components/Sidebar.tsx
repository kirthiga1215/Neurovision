
import React from 'react';
import { 
  LayoutDashboard, 
  Brain, 
  Wind, 
  Eye, 
  FileText, 
  Settings, 
  LogOut,
  ChevronRight
} from 'lucide-react';
import { Page } from '../App';

interface SidebarProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage }) => {
  const menuItems = [
    { name: Page.DASHBOARD, icon: LayoutDashboard },
    { name: Page.ADHD, icon: Brain },
    { name: Page.STRESS, icon: Wind },
    { name: Page.NYSTAGMUS, icon: Eye },
    { name: Page.REPORTS, icon: FileText },
  ];

  return (
    <aside className="w-64 glass-panel border-r border-cyan-500/10 flex flex-col h-full z-20">
      <div className="flex-1 py-6 px-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.name}
            onClick={() => setActivePage(item.name)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 group ${
              activePage === item.name 
                ? 'bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 cyan-glow' 
                : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <item.icon size={20} className={activePage === item.name ? 'text-cyan-400' : 'group-hover:text-cyan-300'} />
              <span className="text-sm font-medium">{item.name}</span>
            </div>
            {activePage === item.name && <ChevronRight size={16} />}
          </button>
        ))}
      </div>

      <div className="p-4 space-y-2 border-t border-slate-800">
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-white/5 hover:text-slate-100 transition-all text-sm">
          <Settings size={20} />
          <span>Settings</span>
        </button>
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all text-sm">
          <LogOut size={20} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
