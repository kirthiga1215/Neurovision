
import React from 'react';
import { Activity, Bell, User, Zap } from 'lucide-react';
import { Page } from '../App';

interface HeaderProps {
  activePage: Page;
}

const Header: React.FC<HeaderProps> = ({ activePage }) => {
  return (
    <header className="h-16 glass-panel border-b border-cyan-500/20 px-6 flex items-center justify-between z-20">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-cyan-500 rounded-lg flex items-center justify-center cyan-glow animate-pulse-glow">
          <Activity className="text-slate-950 w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold font-['Poppins'] tracking-tight flex items-center gap-2">
            NeuroVision <span className="text-cyan-400">AI</span>
          </h1>
          <p className="text-[10px] uppercase tracking-widest text-cyan-400 font-bold opacity-80">
            {activePage} Panel
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-xs text-cyan-400">
          <Zap size={14} className="animate-pulse" />
          <span>Neural Engine Active</span>
        </div>
        
        <div className="flex items-center gap-4">
          <button className="p-2 text-slate-400 hover:text-cyan-400 transition-colors relative">
            <Bell size={20} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-slate-950"></span>
          </button>
          
          <div className="flex items-center gap-3 pl-4 border-l border-slate-800">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold">Dr. Sarah Chen</p>
              <p className="text-[10px] text-slate-400 uppercase">Neuro-Ophthalmologist</p>
            </div>
            <div className="w-10 h-10 rounded-full border-2 border-cyan-500/50 p-0.5">
              <img 
                src="https://picsum.photos/seed/doctor/100/100" 
                alt="Profile" 
                className="w-full h-full rounded-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
