
import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, AreaChart, Area, BarChart, Bar 
} from 'recharts';
import { Activity, Download, ArrowLeft, RefreshCw } from 'lucide-react';

const waveData = Array.from({ length: 100 }, (_, i) => ({
  time: i,
  hPos: Math.sin(i * 0.4) * 20 + (Math.random() * 2),
  vPos: Math.cos(i * 0.4) * 5 + (Math.random() * 1),
}));

const fftData = [
  { freq: '0.1Hz', amp: 12 },
  { freq: '0.5Hz', amp: 24 },
  { freq: '1.2Hz', amp: 85 },
  { freq: '2.4Hz', amp: 140 },
  { freq: '3.6Hz', amp: 65 },
  { freq: '5.0Hz', amp: 32 },
  { freq: '7.5Hz', amp: 10 },
];

interface NystagmusDetectionProps {
  onReportClick: () => void;
}

const NystagmusDetection: React.FC<NystagmusDetectionProps> = ({ onReportClick }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between glass-panel p-4 rounded-xl">
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-white/10 rounded-lg transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-xl font-bold">Nystagmus Waveform Analysis</h2>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-slate-800 rounded-lg text-xs font-semibold hover:bg-slate-700 flex items-center gap-2">
            <RefreshCw size={14} /> Recalibrate
          </button>
          <button onClick={onReportClick} className="px-4 py-2 bg-cyan-500 text-slate-950 rounded-lg text-xs font-bold hover:bg-cyan-400 flex items-center gap-2">
            <Download size={14} /> Download Clinical Data
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Horizontal Eye Movement (X-Axis)</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={waveData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis hide />
                  <YAxis stroke="#475569" fontSize={10} domain={[-30, 30]} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #22d3ee' }} />
                  <Line type="monotone" dataKey="hPos" stroke="#22d3ee" dot={false} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Vertical Eye Movement (Y-Axis)</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={waveData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis hide />
                  <YAxis stroke="#475569" fontSize={10} domain={[-30, 30]} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #c084fc' }} />
                  <Line type="monotone" dataKey="vPos" stroke="#c084fc" dot={false} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">FFT Frequency Spectrum</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fftData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="freq" stroke="#475569" fontSize={10} />
                  <YAxis hide />
                  <Tooltip cursor={{fill: '#22d3ee20'}} contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #22d3ee' }} />
                  <Bar dataKey="amp" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl space-y-6">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Activity className="text-cyan-400" />
              Kinematic Stats
            </h3>
            
            <div className="space-y-4">
              <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800">
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Oscillation Frequency</p>
                <p className="text-2xl font-bold">2.4 Hz</p>
                <div className="w-full bg-slate-800 h-1 mt-2 rounded-full">
                  <div className="bg-cyan-500 h-1 w-3/4 rounded-full"></div>
                </div>
              </div>

              <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800">
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Mean Amplitude</p>
                <p className="text-2xl font-bold">14.2°</p>
                <div className="w-full bg-slate-800 h-1 mt-2 rounded-full">
                  <div className="bg-purple-500 h-1 w-1/2 rounded-full"></div>
                </div>
              </div>

              <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800">
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Phase Linearity</p>
                <p className="text-2xl font-bold text-green-400">94.1%</p>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-800">
              <h4 className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-3">Pattern Detection</h4>
              <div className="px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold rounded-lg mb-2">
                Congenital Motor Nystagmus
              </div>
              <div className="px-3 py-1.5 bg-slate-800 border border-slate-700 text-slate-400 text-xs font-bold rounded-lg opacity-50">
                Vestibular Inbalance
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl border-l-4 border-yellow-500">
            <h4 className="text-xs font-bold text-yellow-500 uppercase tracking-widest mb-2">Automated Clinician Summary</h4>
            <p className="text-xs text-slate-400 leading-relaxed italic">
              "Continuous pendular oscillations detected in both eyes. Slow phase velocity remains constant across tracking intervals. Findings consistent with clinical CMN profile."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NystagmusDetection;
