
import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip as RechartsTooltip } from 'recharts';
import { ArrowLeft, Download, Info, Zap } from 'lucide-react';
import { ScreeningResult } from '../api';

const radarData = [
  { subject: 'Fixation Stability', A: 120, fullMark: 150 },
  { subject: 'Saccade Latency', A: 98, fullMark: 150 },
  { subject: 'Attention Span', A: 86, fullMark: 150 },
  { subject: 'Blink Frequency', A: 99, fullMark: 150 },
  { subject: 'Pupil Response', A: 85, fullMark: 150 },
  { subject: 'Spatial Gaze', A: 65, fullMark: 150 },
];

// Heatmap data points
const scatterData = Array.from({ length: 50 }, () => ({
  x: Math.random() * 100,
  y: Math.random() * 100,
  z: Math.random() * 100,
}));

interface ADHDScreeningProps {
  onReportClick: () => void;
  screeningResult: ScreeningResult | null;
}

const ADHDScreening: React.FC<ADHDScreeningProps> = ({ onReportClick, screeningResult }) => {
  const adhdProb = screeningResult ? screeningResult.adhd_probability : null;
  const adhdPct = adhdProb !== null ? (adhdProb * 100).toFixed(1) : '--';
  const riskLevel = screeningResult ? screeningResult.adhd_risk_level : 'N/A';
  const riskColor = riskLevel === 'High' ? 'text-red-400' : riskLevel === 'Moderate' ? 'text-yellow-400' : 'text-green-400';
  const gaugeStroke = riskLevel === 'High' ? '#ef4444' : riskLevel === 'Moderate' ? '#fbbf24' : '#22c55e';
  const gaugeDashoffset = adhdProb !== null ? 502 - (502 * adhdProb) : 502;
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between glass-panel p-4 rounded-xl">
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-white/10 rounded-lg transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-xl font-bold">ADHD Screening Analysis</h2>
            <div className="flex gap-4 mt-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Subject: ID-9982</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Duration: 12m 44s</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Task: Continuous Performance</span>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-slate-800 rounded-lg text-xs font-semibold hover:bg-slate-700 flex items-center gap-2">
            <Info size={14} /> Documentation
          </button>
          <button 
            onClick={onReportClick}
            className="px-4 py-2 bg-cyan-500 text-slate-950 rounded-lg text-xs font-bold hover:bg-cyan-400 flex items-center gap-2"
          >
            <Download size={14} /> Generate Full PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel p-8 rounded-2xl flex flex-col items-center">
          <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400 mb-8 self-start">Neural Feature Radar</h3>
          <div className="w-full aspect-square max-h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                <Radar
                  name="Subject Analysis"
                  dataKey="A"
                  stroke="#22d3ee"
                  fill="#22d3ee"
                  fillOpacity={0.4}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-8 rounded-2xl">
          <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400 mb-8">Fixation Dispersion Heatmap</h3>
          <div className="w-full aspect-square max-h-[400px] border border-slate-800 rounded-xl bg-slate-900/50 relative overflow-hidden">
             {/* Heatmap Simulation */}
             <div className="absolute inset-0 medical-grid opacity-20"></div>
             <ResponsiveContainer width="100%" height="100%">
               <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                 <XAxis type="number" dataKey="x" name="H-Axis" hide domain={[0, 100]} />
                 <YAxis type="number" dataKey="y" name="V-Axis" hide domain={[0, 100]} />
                 <ZAxis type="number" dataKey="z" range={[50, 400]} />
                 <Scatter name="Gaze" data={scatterData} fill="#22d3ee" fillOpacity={0.6} />
               </ScatterChart>
             </ResponsiveContainer>
             <div className="absolute bottom-4 left-4 right-4 flex justify-between">
                <div className="flex gap-2">
                  <div className="w-3 h-3 bg-red-500/50 rounded-full"></div>
                  <span className="text-[10px] text-slate-400">High Density</span>
                </div>
                <div className="flex gap-2">
                  <div className="w-3 h-3 bg-cyan-500/50 rounded-full"></div>
                  <span className="text-[10px] text-slate-400">Low Density</span>
                </div>
             </div>
          </div>
        </div>
      </div>

      <div className="glass-panel p-8 rounded-2xl bg-gradient-to-r from-cyan-900/10 to-transparent flex items-center justify-between">
        <div className="space-y-4 max-w-lg">
          <div className="flex items-center gap-3">
             <Zap className="text-cyan-400 animate-pulse" />
             <h3 className="text-lg font-bold">Neural Engine Prediction</h3>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Predictive modeling based on temporal gaze sequences suggests patterns consistent with executive function dysregulation. Confidence is high due to consistent saccadic intrusion during sustained fixation tasks.
          </p>
          <div className="flex gap-6 mt-4">
             <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">ADHD Indicator</p>
                <p className={`text-2xl font-bold ${riskColor}`}>{adhdPct}% Probability</p>
             </div>
             <div className="w-px h-10 bg-slate-800 self-center"></div>
             <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Risk Level</p>
                <p className={`text-2xl font-bold ${riskColor}`}>{riskLevel}</p>
             </div>
          </div>
        </div>
        
        <div className="hidden md:block w-48 h-48 relative">
           <svg className="w-full h-full transform -rotate-90">
              <circle cx="96" cy="96" r="80" stroke="#1e293b" strokeWidth="16" fill="transparent" />
              <circle cx="96" cy="96" r="80" stroke={gaugeStroke} strokeWidth="16" fill="transparent" strokeDasharray="502" strokeDashoffset={gaugeDashoffset} className="transition-all duration-1000" />
           </svg>
           <div className="absolute inset-0 flex flex-col items-center justify-center">
             <span className={`text-3xl font-bold ${riskColor}`}>{riskLevel}</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ADHDScreening;
