
import React, { useRef, useEffect, useState } from 'react';
import { 
  Eye, 
  Activity, 
  Zap, 
  Clock, 
  TrendingUp, 
  AlertCircle,
  ScanEye,
  Loader2
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { Page } from '../App';
import { startScreening, ScreeningResult } from '../api';

const data = Array.from({ length: 20 }, (_, i) => ({
  time: i,
  value: Math.random() * 100,
  eyeX: Math.sin(i * 0.5) * 20 + 50,
  eyeY: Math.cos(i * 0.3) * 15 + 50,
}));

interface DashboardProps {
  onScreeningRequested: (page: Page) => void;
  screeningResult: ScreeningResult | null;
  setScreeningResult: (result: ScreeningResult | null) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onScreeningRequested, screeningResult, setScreeningResult }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isScreening, setIsScreening] = useState(false);
  const [screeningError, setScreeningError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsCameraActive(true);
        }
      } catch (err) {
        console.error("Camera error:", err);
      }
    }
    startCamera();
  }, []);

  // Countdown timer during screening
  useEffect(() => {
    if (!isScreening) return;
    setCountdown(31);
    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) { clearInterval(interval); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isScreening]);

  // Release browser camera so the backend can access the webcam via OpenCV
  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const restartCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      console.error("Camera restart error:", err);
    }
  };

  const handleStartScreening = async () => {
    setIsScreening(true);
    setScreeningError(null);

    // Stop browser camera first so backend OpenCV can access it
    stopCamera();
    // Small delay to ensure OS releases the device
    await new Promise(r => setTimeout(r, 500));

    try {
      const result = await startScreening();
      setScreeningResult(result);
      onScreeningRequested(Page.ADHD);
    } catch (err: any) {
      setScreeningError(err.message || 'Screening failed');
    } finally {
      setIsScreening(false);
      // Re-acquire camera for live preview
      restartCamera();
    }
  };

  // Derive displayed values from real results when available
  const attentionScore = screeningResult
    ? Math.round((1 - (screeningResult.adhd_probability + screeningResult.stress_probability) / 2) * 100)
    : 88;
  const attentionLabel = screeningResult
    ? (attentionScore >= 70 ? 'Stable Attention State' : attentionScore >= 40 ? 'Moderate Attention' : 'Attention Deficit Detected')
    : 'Awaiting Screening';
  const attentionColor = attentionScore >= 70 ? 'text-green-400' : attentionScore >= 40 ? 'text-yellow-400' : 'text-red-400';
  const gaugeDashoffset = 440 - (440 * attentionScore / 100);

  const activeRisk = screeningResult ? screeningResult.adhd_risk_level : null;

  const metrics = [
    { label: 'ADHD Risk', value: screeningResult ? `${(screeningResult.adhd_probability * 100).toFixed(1)}%` : '--', unit: 'probability', trend: screeningResult ? screeningResult.adhd_risk_level : 'N/A', icon: Eye },
    { label: 'Stress Risk', value: screeningResult ? `${(screeningResult.stress_probability * 100).toFixed(1)}%` : '--', unit: 'probability', trend: screeningResult ? screeningResult.stress_risk_level : 'N/A', icon: Clock },
    { label: 'ADHD Level', value: screeningResult ? screeningResult.adhd_risk_level : '--', unit: '', trend: '', icon: Zap },
    { label: 'Stress Level', value: screeningResult ? screeningResult.stress_risk_level : '--', unit: '', trend: '', icon: Activity },
  ];

  return (
    <div className="space-y-6">
      {/* Top row: Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <div key={i} className="glass-panel p-5 rounded-2xl border-l-4 border-cyan-500 group hover:scale-[1.02] transition-transform duration-300">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-cyan-500/10 rounded-lg group-hover:bg-cyan-500/20 transition-colors">
                <m.icon className="text-cyan-400" size={20} />
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                m.trend.includes('+') ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
              }`}>
                {m.trend}
              </span>
            </div>
            <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider">{m.label}</h3>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold text-white tracking-tight">{m.value}</span>
              <span className="text-slate-500 text-xs font-medium">{m.unit}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Feed Container */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel rounded-2xl overflow-hidden relative group">
            <div className="absolute top-4 left-4 z-10 flex items-center gap-3">
              <div className="px-3 py-1 bg-red-500/80 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
                <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                Live Eye Tracking
              </div>
              <div className="px-3 py-1 bg-slate-900/80 backdrop-blur rounded-full text-[10px] font-bold uppercase tracking-widest text-cyan-400 border border-cyan-500/30">
                0.04ms Latency
              </div>
            </div>

            <div className="relative aspect-video bg-slate-900 flex items-center justify-center">
              {isCameraActive ? (
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover opacity-60" />
              ) : (
                <div className="text-center space-y-3">
                  <ScanEye className="mx-auto text-slate-700 w-12 h-12" />
                  <p className="text-slate-500">Initializing Optical Sensors...</p>
                </div>
              )}
              
              {/* Eye tracking overlay (SVG simulation) */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <circle cx="45%" cy="40%" r="20" stroke="#22d3ee" strokeWidth="2" fill="none" strokeDasharray="5 5" className="animate-spin-slow" />
                <circle cx="55%" cy="40%" r="20" stroke="#22d3ee" strokeWidth="2" fill="none" strokeDasharray="5 5" className="animate-spin-slow-reverse" />
                <path d="M 10 10 L 100 100" stroke="#22d3ee" strokeWidth="1" strokeOpacity="0.3" className="hidden" />
                {/* Simulated landmarks */}
                <circle cx="45%" cy="40%" r="2" fill="#22d3ee" />
                <circle cx="55%" cy="40%" r="2" fill="#22d3ee" />
                <path d="M 350 200 L 370 200" stroke="#22d3ee" strokeWidth="2" />
              </svg>

              {/* Gaze Indicator */}
              <div className="absolute w-8 h-8 border-2 border-cyan-400 rounded-full top-[42%] left-[48%] animate-ping" />

              {/* Screening overlay */}
              {isScreening && (
                <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                  <Loader2 className="w-12 h-12 text-cyan-400 animate-spin mb-4" />
                  <p className="text-lg font-bold text-cyan-400">Capturing Eye Data...</p>
                  <p className="text-sm text-slate-400 mt-1">Please look at the camera — {countdown}s remaining</p>
                </div>
              )}

              {/* Error overlay */}
              {screeningError && (
                <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                  <AlertCircle className="w-12 h-12 text-red-400 mb-4" />
                  <p className="text-lg font-bold text-red-400">Screening Error</p>
                  <p className="text-sm text-slate-400 mt-1">{screeningError}</p>
                  <button onClick={() => setScreeningError(null)} className="mt-4 px-4 py-2 bg-slate-800 rounded-lg text-sm hover:bg-slate-700">Dismiss</button>
                </div>
              )}
            </div>

            {/* Bottom Bar overlay */}
            <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-slate-950/80 to-transparent flex items-center px-6 justify-between">
               <div className="flex gap-4">
                  <div className="text-center">
                    <p className="text-[10px] text-slate-400 uppercase">Focus Confidence</p>
                    <p className="text-sm font-bold text-cyan-400">98.4%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] text-slate-400 uppercase">Detection Lock</p>
                    <p className="text-sm font-bold text-green-400">VERIFIED</p>
                  </div>
               </div>
               <button 
                  onClick={handleStartScreening}
                  disabled={isScreening}
                  className="px-6 py-2 bg-cyan-500 text-slate-950 font-bold rounded-lg text-sm hover:bg-cyan-400 transition-colors shadow-lg shadow-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                 {isScreening ? `Screening... ${countdown}s` : 'Start Full Screening'}
               </button>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl">
             <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-sm flex items-center gap-2">
                  <TrendingUp size={18} className="text-cyan-400" />
                  Real-Time Gaze Velocity
                </h3>
                <select className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs">
                  <option>Last 60 seconds</option>
                  <option>Last 5 minutes</option>
                </select>
             </div>
             <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                    <XAxis dataKey="time" hide />
                    <YAxis hide />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #22d3ee' }}
                      itemStyle={{ color: '#22d3ee' }}
                    />
                    <Area type="monotone" dataKey="value" stroke="#22d3ee" fillOpacity={1} fill="url(#colorValue)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
             </div>
          </div>
        </div>

        {/* Sidebar Info Panel */}
        <div className="space-y-6">
          {/* Attention Gauge */}
          <div className="glass-panel p-6 rounded-2xl text-center">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Attention Stability</h3>
            <div className="relative w-40 h-40 mx-auto">
               <svg className="w-full h-full transform -rotate-90">
                 <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-800" />
                 <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray="440" strokeDashoffset={gaugeDashoffset} className="text-cyan-500 cyan-glow transition-all duration-1000" />
               </svg>
               <div className="absolute inset-0 flex flex-col items-center justify-center">
                 <span className="text-4xl font-bold">{attentionScore}</span>
                 <span className="text-[10px] text-slate-400">SCALED SCORE</span>
               </div>
            </div>
            <p className={`mt-4 text-sm font-medium ${attentionColor}`}>{attentionLabel}</p>
          </div>

          {/* Risk Level Panel */}
          <div className="glass-panel p-6 rounded-2xl bg-gradient-to-br from-cyan-900/10 to-transparent">
             <div className="flex items-center gap-2 mb-4">
                <AlertCircle className="text-cyan-400" size={18} />
                <h3 className="font-semibold text-sm">Clinical Risk Level</h3>
             </div>
             
             <div className="space-y-4">
               <div className="flex flex-col gap-2">
                 {/* ADHD Risk */}
                 <div className={`flex justify-between items-center px-4 py-3 rounded-xl relative overflow-hidden group ${
                   screeningResult
                     ? screeningResult.adhd_risk_level === 'High'
                       ? 'bg-red-500/10 border border-red-500/30'
                       : screeningResult.adhd_risk_level === 'Moderate'
                       ? 'bg-yellow-500/10 border border-yellow-500/30'
                       : 'bg-green-500/10 border border-green-500/30'
                     : 'bg-slate-800/50 border border-slate-700/50'
                 }`}>
                   <div className="flex items-center gap-3">
                     <div className={`w-3 h-3 rounded-full ${
                       screeningResult
                         ? screeningResult.adhd_risk_level === 'High' ? 'bg-red-500 animate-pulse' : screeningResult.adhd_risk_level === 'Moderate' ? 'bg-yellow-500' : 'bg-green-500'
                         : 'bg-slate-500'
                     }`}></div>
                     <span className="font-bold uppercase tracking-wider text-sm">ADHD</span>
                   </div>
                   <span className="text-[10px] font-bold px-2 py-0.5 rounded">
                     {screeningResult ? `${(screeningResult.adhd_probability * 100).toFixed(1)}% — ${screeningResult.adhd_risk_level}` : 'Awaiting'}
                   </span>
                 </div>

                 {/* Stress Risk */}
                 <div className={`flex justify-between items-center px-4 py-3 rounded-xl relative overflow-hidden group ${
                   screeningResult
                     ? screeningResult.stress_risk_level === 'High'
                       ? 'bg-red-500/10 border border-red-500/30'
                       : screeningResult.stress_risk_level === 'Moderate'
                       ? 'bg-yellow-500/10 border border-yellow-500/30'
                       : 'bg-green-500/10 border border-green-500/30'
                     : 'bg-slate-800/50 border border-slate-700/50'
                 }`}>
                   <div className="flex items-center gap-3">
                     <div className={`w-3 h-3 rounded-full ${
                       screeningResult
                         ? screeningResult.stress_risk_level === 'High' ? 'bg-red-500 animate-pulse' : screeningResult.stress_risk_level === 'Moderate' ? 'bg-yellow-500' : 'bg-green-500'
                         : 'bg-slate-500'
                     }`}></div>
                     <span className="font-bold uppercase tracking-wider text-sm">Stress</span>
                   </div>
                   <span className="text-[10px] font-bold px-2 py-0.5 rounded">
                     {screeningResult ? `${(screeningResult.stress_probability * 100).toFixed(1)}% — ${screeningResult.stress_risk_level}` : 'Awaiting'}
                   </span>
                 </div>
               </div>
             </div>

             <div className="mt-6 pt-6 border-t border-slate-800">
               <p className="text-xs text-slate-400 leading-relaxed italic">
                 {screeningResult
                   ? `Screening complete. ADHD: ${screeningResult.adhd_risk_level} risk (${(screeningResult.adhd_probability * 100).toFixed(1)}%). Stress: ${screeningResult.stress_risk_level} risk (${(screeningResult.stress_probability * 100).toFixed(1)}%).`
                   : 'Press "Start Full Screening" to begin a 30-second eye-tracking analysis session.'
                 }
               </p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
