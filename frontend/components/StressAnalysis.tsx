
import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, AreaChart, Area
} from 'recharts';
// Added missing 'Activity' import from lucide-react
import { Wind, ShieldAlert, Zap, TrendingUp, ArrowLeft, Activity } from 'lucide-react';
import { ScreeningResult } from '../api';

const stressData = Array.from({ length: 24 }, (_, i) => ({
  time: `${i}:00`,
  stress: 20 + Math.random() * 40 + (i > 18 ? 20 : 0),
  energy: 80 - (i * 3) + (Math.random() * 10),
}));

interface StressAnalysisProps {
  onReportClick: () => void;
  screeningResult: ScreeningResult | null;
}

const StressAnalysis: React.FC<StressAnalysisProps> = ({ onReportClick, screeningResult }) => {
  const stressProb = screeningResult ? screeningResult.stress_probability : null;
  const stressPct = stressProb !== null ? (stressProb * 100).toFixed(1) : '--';
  const riskLevel = screeningResult ? screeningResult.stress_risk_level : 'N/A';
  const riskColor = riskLevel === 'High' ? 'text-red-400' : riskLevel === 'Moderate' ? 'text-yellow-400' : 'text-green-400';
  const fatigueLabel = stressProb !== null ? (stressProb >= 0.6 ? 'High' : stressProb >= 0.3 ? 'Moderate' : 'Low') : '--';
  const fatigueBadge = stressProb !== null ? (stressProb >= 0.6 ? 'text-red-400' : stressProb >= 0.3 ? 'text-yellow-400' : 'text-green-400') : 'text-slate-400';
  const toneLabel = stressProb !== null ? (stressProb >= 0.6 ? 'Elevated' : stressProb >= 0.3 ? 'Moderate' : 'Normal') : '--';
  return (
    <div className="space-y-6">
       <div className="flex items-center justify-between glass-panel p-4 rounded-xl">
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-white/10 rounded-lg transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-xl font-bold">Biometric Stress & Fatigue Profile</h2>
        </div>
        <button onClick={onReportClick} className="px-4 py-2 bg-cyan-500 text-slate-950 rounded-lg text-xs font-bold hover:bg-cyan-400 flex items-center gap-2">
           Export Analysis
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
              <TrendingUp className="text-cyan-400" size={16} />
              Cortisol Approximation (Gaze Proxied)
            </h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stressData}>
                <defs>
                  <linearGradient id="stressGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" stroke="#475569" fontSize={10} />
                <YAxis hide />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #ef4444' }} />
                <Area type="monotone" dataKey="stress" stroke="#ef4444" fillOpacity={1} fill="url(#stressGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
              <Zap className="text-yellow-400" size={16} />
              Cognitive Energy Reserves
            </h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stressData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" stroke="#475569" fontSize={10} />
                <YAxis hide />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #fbbf24' }} />
                <Line type="monotone" dataKey="energy" stroke="#fbbf24" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl flex flex-col items-center text-center">
          <Wind className="text-cyan-400 mb-4" size={32} />
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Stress Probability</h4>
          <p className={`text-2xl font-bold mt-2 ${riskColor}`}>{stressPct}%</p>
          <span className={`text-[10px] font-bold mt-1 ${riskColor}`}>{riskLevel} Risk</span>
        </div>
        
        <div className="glass-panel p-6 rounded-2xl flex flex-col items-center text-center">
          <ShieldAlert className={`${fatigueBadge} mb-4`} size={32} />
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Fatigue Level</h4>
          <p className={`text-2xl font-bold mt-2 ${fatigueBadge}`}>{fatigueLabel}</p>
          <span className={`text-[10px] font-bold mt-1 ${fatigueBadge}`}>{stressProb !== null && stressProb >= 0.6 ? 'Recommend Break' : stressProb !== null && stressProb >= 0.3 ? 'Monitor' : 'Normal Range'}</span>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex flex-col items-center text-center">
          {/* Activity icon is now correctly imported */}
          <Activity className="text-cyan-400 mb-4" size={32} />
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Sympathetic Tone</h4>
          <p className="text-2xl font-bold mt-2">{toneLabel}</p>
          <span className={`text-[10px] font-bold mt-1 ${stressProb !== null && stressProb >= 0.3 ? 'text-yellow-400' : 'text-green-400'}`}>{stressProb !== null && stressProb >= 0.3 ? 'Slight Anxiety Peak' : 'Within Normal'}</span>
        </div>
      </div>
    </div>
  );
};

export default StressAnalysis;
