
import React, { useEffect, useState } from 'react';
import { FileText, Download, Filter, Search, MoreVertical, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { getHistory, HistoryEntry } from '../api';

const Reports: React.FC = () => {
  const [sessions, setSessions] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getHistory().then(data => { setSessions(data); setLoading(false); }).catch(() => setLoading(false));
  }, []);
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Clinical Reports</h2>
          <p className="text-sm text-slate-400">View and manage all patient neuro-analysis data</p>
        </div>
        
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-lg text-sm font-medium hover:bg-slate-700 transition-colors">
            <Filter size={16} /> Filters
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-cyan-500 text-slate-950 rounded-lg text-sm font-bold hover:bg-cyan-400 transition-colors">
            <Download size={16} /> Bulk Export
          </button>
        </div>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/30">
           <div className="relative flex-1 max-w-md">
             <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
             <input 
              type="text" 
              placeholder="Search by Patient ID or Name..." 
              className="w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-cyan-500/50"
             />
           </div>
           <div className="flex gap-2 ml-4">
             <span className="text-xs text-slate-400 font-medium">Total: {sessions.length} Sessions</span>
           </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-900/50 text-[10px] uppercase tracking-widest text-slate-500 font-bold border-b border-slate-800">
                <th className="px-6 py-4">Report ID</th>
                <th className="px-6 py-4">Subject</th>
                <th className="px-6 py-4">Analysis Type</th>
                <th className="px-6 py-4">Risk Level</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Generated</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" /> Loading sessions...
                </td></tr>
              ) : sessions.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">No screening sessions recorded yet. Run a screening from the Dashboard.</td></tr>
              ) : (
                sessions.map((s) => {
                  const adhdRisk = s.risk_summary?.adhd_risk_level || 'N/A';
                  const stressRisk = s.risk_summary?.stress_risk_level || 'N/A';
                  const worstRisk = adhdRisk === 'High' || stressRisk === 'High' ? 'High' : adhdRisk === 'Moderate' || stressRisk === 'Moderate' ? 'Moderate' : 'Low';
                  return (
                    <tr key={s._id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4 text-sm font-mono text-cyan-400">{s._id.slice(-6).toUpperCase()}</td>
                      <td className="px-6 py-4 text-sm font-medium">Session</td>
                      <td className="px-6 py-4 text-sm">
                        <span className="flex items-center gap-2">
                          <FileText size={14} className="text-slate-500" />
                          ADHD + Stress
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          worstRisk === 'High' ? 'bg-red-500/10 text-red-400' :
                          worstRisk === 'Moderate' ? 'bg-yellow-500/10 text-yellow-400' :
                          'bg-green-500/10 text-green-400'
                        }`}>
                          {worstRisk}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="flex items-center gap-1.5 text-xs text-slate-300">
                          <CheckCircle2 size={14} className="text-green-500" />
                          ADHD: {(s.adhd_probability * 100).toFixed(1)}% | Stress: {(s.stress_probability * 100).toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">{new Date(s.timestamp).toLocaleString()}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                           <button className="p-2 hover:bg-cyan-500/10 hover:text-cyan-400 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                             <Download size={16} />
                           </button>
                           <button className="p-2 hover:bg-slate-700 rounded-lg transition-colors">
                             <MoreVertical size={16} />
                           </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-slate-900/30 flex items-center justify-between border-t border-slate-800">
           <span className="text-xs text-slate-500">Showing {sessions.length} session{sessions.length !== 1 ? 's' : ''}</span>
           <div className="flex gap-2">
             <button className="px-3 py-1 bg-slate-800 border border-slate-700 rounded text-xs disabled:opacity-50" disabled>Previous</button>
             <button className="px-3 py-1 bg-slate-800 border border-slate-700 rounded text-xs hover:bg-slate-700 transition-colors">Next</button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
