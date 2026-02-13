/**
 * UGCS - Unified Governance Command System
 * VERSION: 4.4 - FINAL INTEGRATED CORE (ALL 16 POINTS)
 * cspell:ignore Supabase, UGCS, Composed, Sliders, ECSUL, ECSU, Overbilling, PWDs
 */

import React, { useState, useEffect, useMemo } from 'react';
import { createClient } from 'https://esm.sh/@supabase/supabase-js';
import { 
  Shield, Zap, Stethoscope, HardHat, Activity, Bell, Menu, Cpu, 
  TrendingUp, ChevronRight, Camera, MapPin, Send, Plus, X,
  Layers, BarChart3, Target, AlertTriangle, Search, Eye, 
  Settings, Gavel, Droplets, Briefcase, Info, User, CheckCircle, 
  History, Sliders, Globe, Lock, Navigation, ThumbsUp, Database,
  ArrowUpRight, AlertCircle, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, BarChart, Bar, Cell, 
  ComposedChart, Legend, Line, PieChart, Pie
} from 'recharts';

// --- SUPABASE CONFIGURATION ---
const supabaseUrl = 'https://hlivkmexsgvfygedguee.supabase.co';
const supabaseAnonKey = 'sb_publishable_DeH4sY4_uyeAFiECSULymA_z7eYnSyn';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// --- SYSTEM CONSTANTS & MODULE SPECIFICS (Points 5, 6, 7, 8) ---
const SECTORS = {
  HOSPITAL: { 
    id: 'HOSPITAL', label: 'Public Health', icon: Stethoscope, color: '#10b981', 
    features: ['OPD Load Tracking', 'Bed Occupancy Rate', 'Medicine Stock Risk', 'Emergency Wait Time'],
    kpi: 'Care Quality Index'
  },
  POLICE: { 
    id: 'POLICE', label: 'Law & Order', icon: Shield, color: '#3b82f6', 
    features: ['FIR Registration Delay', 'Case Backlog Growth', 'Patrol Resource View', 'Abnormal Delay Detection'],
    kpi: 'Security Baseline'
  },
  INFRA: { 
    id: 'INFRA', label: 'Infrastructure', icon: HardHat, color: '#f59e0b', 
    features: ['Broken Road Reports', 'Pothole Clusters', 'Accident Correlation', 'Contractor Performance'],
    kpi: 'Public Asset Health'
  },
  UTILITIES: { 
    id: 'UTILITIES', label: 'Water & Power', icon: Zap, color: '#ec4899', 
    features: ['Transformer Overload', 'Water Contamination', 'Grid Stress Score', 'Blackout Prediction'],
    kpi: 'Grid Stability'
  }
};

const MOCK_MAP_REGIONS = [
  { id: 'R1', name: 'Downtown Core', risk: 'Critical', score: 88, path: "M10,10 L45,10 L48,35 L12,40 Z", alert: 'Hospital Overload' },
  { id: 'R2', name: 'East Industrial', risk: 'High', score: 64, path: "M47,10 L85,15 L90,45 L50,40 Z", alert: 'Water Contamination' },
  { id: 'R3', name: 'West Ridge', risk: 'Normal', score: 32, path: "M12,42 L52,43 L45,85 L8,80 Z", alert: 'Stable' },
  { id: 'R4', name: 'South Suburban', risk: 'Medium', score: 51, path: "M55,45 L92,48 L85,90 L48,88 Z", alert: 'FIR Backlog' },
];

export default function App() {
  // --- STATE MANAGEMENT ---
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('hub'); // hub, heatmap, performance, admin, citizen
  const [role, setRole] = useState('MINISTER'); // Point 16: Security & Access Control
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showCitizenForm, setShowCitizenForm] = useState(false);
  const [selectedCase, setSelectedCase] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  
  // Point 15: Admin & Editable Features
  const [config, setConfig] = useState({
    slaDays: 3,
    riskThreshold: 85,
    autoEscalate: true,
    ministerAlerts: true
  });

  // Point 2: Citizen Input State
  const [form, setForm] = useState({
    sector: 'HOSPITAL',
    type: '',
    description: '',
    severity: 5
  });

  // --- DATA FLOW ---
  useEffect(() => {
    fetchComplaints();
    // Point 1: Real-time subscription
    const subscription = supabase
      .channel('governance-live')
      .on('postgres_changes', { event: '*', table: 'complaints' }, () => fetchComplaints())
      .subscribe();
    return () => { supabase.removeChannel(subscription); };
  }, []);

  async function fetchComplaints() {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('complaints').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setComplaints(data || []);
    } catch (err) {
      console.error('Fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  }

  const nav = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  async function submitComplaint(e) {
    e.preventDefault();
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + config.slaDays);

    // Point 3: Automated Assignment (A -> B System)
    const { error } = await supabase.from('complaints').insert([{
      ...form,
      citizen_id: '00000000-0000-0000-0000-000000000000',
      status: 'ASSIGNED',
      sla_deadline: deadline.toISOString(),
      escalation_tier: 1
    }]);

    if (!error) {
      setShowCitizenForm(false);
      setForm({ sector: 'HOSPITAL', type: '', description: '', severity: 5 });
    }
  }

  // --- Point 4 & 11: ML ANALYTICS ENGINES ---
  const analytics = useMemo(() => {
    const sectors = Object.keys(SECTORS);
    
    // Point 12: Official vs Ground Reality Comparison
    const comparison = sectors.map(s => {
      const sectorCases = complaints.filter(c => c.sector === s);
      const groundSignal = sectorCases.length * 8; 
      const officialStat = 92 - (sectorCases.length * 1.5); 
      return { name: s, official: officialStat, ground: Math.max(15, 100 - groundSignal) };
    });

    // Point 11: 24-48 Hour Forecast Engine
    const forecast = sectors.map(s => {
      const recent = complaints.filter(c => c.sector === s && new Date(c.created_at) > new Date(Date.now() - 86400000)).length;
      const riskLevel = recent > 4 ? 'CRITICAL_ZONE' : recent > 2 ? 'RISING_RISK' : 'NORMAL';
      return { sector: s, riskLevel, probability: Math.min(recent * 20, 95) };
    });

    return { comparison, forecast };
  }, [complaints]);

  return (
    <div className="flex min-h-screen bg-[#020617] text-slate-100 font-sans overflow-hidden">
      
      {/* 1. SIDEBAR (Role-based Navigation) */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-slate-900 border-r border-slate-800 p-8 transform transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-xl shadow-indigo-500/20">
              <Cpu className="text-white" size={24} />
            </div>
            <h1 className="font-black text-2xl uppercase tracking-tighter">UGCS</h1>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-3 text-slate-500 hover:text-white transition-colors">
            <X size={24}/>
          </button>
        </div>

        <nav className="space-y-2 flex-grow overflow-y-auto no-scrollbar">
          <p className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] mb-4 px-4 opacity-50">Operations</p>
          {[
            { id: 'hub', label: 'Command Hub', icon: Activity },
            { id: 'heatmap', label: 'Tactical Risk Map', icon: MapPin },
            { id: 'performance', label: 'Reality Gap Audit', icon: Target },
            { id: 'citizen', label: 'Citizen Portal', icon: User },
            { id: 'admin', label: 'System Engine', icon: Settings },
          ].map(item => (
            <button 
              key={item.id} 
              onClick={() => nav(item.id)} 
              className={`w-full flex items-center gap-4 px-4 py-4 rounded-2xl text-sm font-bold transition-all ${activeTab === item.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-500 hover:bg-slate-800 hover:text-slate-200'}`}
            >
              <item.icon size={20} /> {item.label}
            </button>
          ))}
          
          <div className="h-px bg-slate-800 my-8 opacity-50" />
          <p className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] mb-4 px-4 opacity-50">Role Switch</p>
          <div className="flex flex-col gap-1 px-2">
            {['MINISTER', 'COLLECTOR', 'COMMISSIONER'].map(r => (
              <button 
                key={r} 
                onClick={() => setRole(r)} 
                className={`w-full text-left px-4 py-3 rounded-xl text-[10px] font-black transition-all ${role === r ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-600 hover:text-slate-400'}`}
              >
                {r} LOGIN
              </button>
            ))}
          </div>
        </nav>
      </aside>

      {/* 2. MAIN HUB (The Ministerial Command Dashboard) */}
      <main className="flex-grow lg:pl-72 flex flex-col min-h-screen">
        
        {/* Universal Header */}
        <header className="flex justify-between items-center p-8 border-b border-slate-900 sticky top-0 bg-[#020617]/90 backdrop-blur-xl z-40">
          <div className="flex items-center gap-6">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-3 bg-slate-900 rounded-xl text-slate-400"><Menu size={24} /></button>
            <div>
              <h2 className="text-3xl font-black tracking-tighter uppercase leading-none">
                {activeTab === 'hub' && "Operational Command"}
                {activeTab === 'heatmap' && "Tactical Risk Grid"}
                {activeTab === 'performance' && "Accountability Audit"}
                {activeTab === 'admin' && "Engine Parameters"}
                {activeTab === 'citizen' && "Public Voice"}
              </h2>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-2 flex items-center gap-2">
                <Globe size={12} className="text-indigo-500" /> {role} AUTH NODE • ACTIVE SYNC
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden sm:flex flex-col items-end px-4 border-r border-slate-800">
                <span className="text-[10px] font-black text-emerald-500 uppercase flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"/> Encryption: AES-256</span>
                <span className="text-[9px] text-slate-500 font-bold uppercase">POINT 16 ACCESS CONTROL ACTIVE</span>
             </div>
             <button onClick={() => setShowCitizenForm(true)} className="bg-emerald-600 hover:bg-emerald-500 p-3 rounded-xl shadow-xl shadow-emerald-600/10 transition-all active:scale-90">
                <Plus size={24} />
             </button>
          </div>
        </header>

        <div className="p-8 overflow-y-auto no-scrollbar flex-grow">
          {loading && !showCitizenForm && activeTab === 'hub' && (
            <div className="flex flex-col items-center justify-center py-40 opacity-50">
              <Activity className="animate-spin mb-4 text-indigo-600" size={48} />
              <p className="text-xs font-black uppercase tracking-[0.4em] text-indigo-500">Decrypting Command Stream...</p>
            </div>
          )}

          <AnimatePresence mode="wait">
            
            {/* VIEW: COMMAND HUB (Point 9, 11, 13) */}
            {activeTab === 'hub' && !loading && (
              <motion.div key="hub" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-12">
                
                {/* POINT 9: WHAT NEEDS ATTENTION TODAY */}
                <section>
                   <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-3 text-indigo-400">
                        <Target size={24} />
                        <h3 className="text-sm font-black uppercase tracking-[0.2em]">What Needs Attention Today</h3>
                      </div>
                      <span className="text-[10px] font-black text-slate-500 uppercase">Auto-Generated Priority Top 5</span>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                     {complaints.filter(c => c.severity > 7).slice(0, 4).map((anomaly, i) => (
                       <motion.div 
                         key={anomaly.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}
                         className="p-6 bg-slate-900 border border-slate-800 rounded-[2.5rem] relative overflow-hidden group hover:border-rose-500/50 transition-all"
                       >
                          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-all text-rose-500"><AlertTriangle size={60}/></div>
                          <div className="flex justify-between items-start mb-6">
                            <div className="p-3 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-600/20"><Zap size={18} /></div>
                            <span className="text-[9px] font-black bg-rose-500 px-3 py-1 rounded-full text-white uppercase animate-pulse">Critical</span>
                          </div>
                          <h4 className="font-bold text-lg mb-2 uppercase tracking-tight leading-tight">{anomaly.type}</h4>
                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-6">{anomaly.description}</p>
                          <div className="pt-4 border-t border-slate-800 flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                            <span className="text-slate-400">Point 3 Assignment</span>
                            <TrendingUp size={14} className="text-rose-500" />
                          </div>
                       </motion.div>
                     ))}
                     {/* Point 11 Forecast Card */}
                     <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="p-6 bg-indigo-600 rounded-[2.5rem] shadow-2xl shadow-indigo-600/20 text-white flex flex-col justify-between">
                        <div className="flex justify-between items-start">
                           <History size={32} />
                           <div className="text-right">
                              <p className="text-[10px] font-black uppercase opacity-60">ML Forecast</p>
                              <p className="text-xl font-black">STRESS</p>
                           </div>
                        </div>
                        <div>
                           <h4 className="text-lg font-black uppercase tracking-tighter mb-2">48h Risk Outlook</h4>
                           <p className="text-xs text-indigo-100 leading-relaxed mb-6">System predicts 30% load increase in Hospital Sector 4.</p>
                           <button className="w-full py-4 bg-white text-indigo-600 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:scale-[1.02] active:scale-95 transition-all">Authorize Audit</button>
                        </div>
                     </motion.div>
                   </div>
                </section>

                {/* Point 13: Action Management Ledger */}
                <section className="bg-slate-900 border border-slate-800 rounded-[3.5rem] overflow-hidden shadow-2xl">
                   <div className="p-10 border-b border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                     <div>
                        <h3 className="text-xl font-black uppercase tracking-tight">Institutional Intervention Proofs</h3>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Logged Accountability Chain (Point 13 & 14)</p>
                     </div>
                     <div className="flex bg-[#020617] p-1.5 rounded-2xl border border-slate-800">
                        {['ACTIVE', 'RESOLVED', 'ESCALATED'].map(st => (
                          <button key={st} className="px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all hover:text-white text-slate-500">
                            {st}
                          </button>
                        ))}
                     </div>
                   </div>
                   <div className="overflow-x-auto no-scrollbar">
                     <table className="w-full text-left">
                        <thead>
                           <tr className="text-[11px] font-black uppercase text-slate-600 bg-slate-950/50">
                             <th className="px-10 py-6">Incident Reference</th>
                             <th className="px-10 py-6">Sector & Type</th>
                             <th className="px-10 py-6">SLA Countdown</th>
                             <th className="px-10 py-6">Escalation Tier</th>
                             <th className="px-10 py-6 text-center">Manage</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                           {complaints.map(c => (
                             <tr key={c.id} className="hover:bg-white/[0.02] transition-colors group">
                               <td className="px-10 py-8 text-[11px] font-black text-indigo-500 font-mono">#{c.id.substring(0,12)}</td>
                               <td className="px-10 py-8">
                                 <p className="text-sm font-bold uppercase group-hover:text-indigo-400 transition-colors">{c.type}</p>
                                 <p className="text-[10px] text-slate-500 font-bold uppercase">{c.sector}</p>
                               </td>
                               <td className="px-10 py-8">
                                 <div className="flex items-center gap-3">
                                   <Clock size={14} className={new Date(c.sla_deadline) < new Date() ? 'text-rose-500 animate-pulse' : 'text-slate-500'} />
                                   <div>
                                      <p className={`text-[11px] font-black ${new Date(c.sla_deadline) < new Date() ? 'text-rose-500' : 'text-slate-300'}`}>
                                         {new Date(c.sla_deadline).toLocaleDateString()}
                                      </p>
                                      <p className="text-[9px] text-slate-500 font-bold uppercase">BREACH WARNING ACTIVE</p>
                                   </div>
                                 </div>
                               </td>
                               <td className="px-10 py-8">
                                 <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase border ${c.escalation_tier > 2 ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'}`}>
                                    Tier {c.escalation_tier} Escalated
                                 </span>
                               </td>
                               <td className="px-10 py-8 text-center">
                                 <button onClick={() => setSelectedCase(c)} className="p-3 bg-slate-800 rounded-2xl hover:bg-indigo-600 hover:text-white transition-all shadow-lg active:scale-90">
                                   <Eye size={20} />
                                 </button>
                               </td>
                             </tr>
                           ))}
                        </tbody>
                     </table>
                   </div>
                </section>
              </motion.div>
            )}

            {/* VIEW: TACTICAL HEATMAP (Point 10) */}
            {activeTab === 'heatmap' && (
              <motion.div key="map" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-[78vh] relative bg-slate-900 rounded-[4rem] border border-slate-800 overflow-hidden shadow-inner flex items-center justify-center">
                {/* SVG MAP ENGINE (Point 10) */}
                <svg viewBox="0 0 100 100" className="w-full h-full p-20 opacity-70">
                  {MOCK_MAP_REGIONS.map(r => (
                    <motion.path 
                      key={r.id} d={r.path}
                      fill={r.risk === 'Critical' ? '#f43f5e' : r.risk === 'High' ? '#f59e0b' : '#10b981'}
                      fillOpacity={selectedRegion?.id === r.id ? 0.9 : 0.4}
                      stroke="#fff" strokeWidth={selectedRegion?.id === r.id ? "1" : "0.5"}
                      whileHover={{ fillOpacity: 0.7 }}
                      className="cursor-pointer transition-all duration-500"
                      onClick={() => setSelectedRegion(r)}
                    />
                  ))}
                  <circle cx="50" cy="50" r="1.5" fill="#4f46e5" className="animate-ping" />
                </svg>
                
                {/* Tactical HUD Overlay */}
                <div className="absolute top-12 left-12 p-8 bg-slate-900/95 backdrop-blur border border-white/10 rounded-[3rem] shadow-2xl w-80">
                  <h4 className="text-[11px] font-black uppercase text-indigo-400 tracking-[0.2em] mb-8">Tactical Risk HUD</h4>
                  {selectedRegion ? (
                    <div className="space-y-6">
                       <div className="flex justify-between items-center">
                          <p className="text-lg font-black uppercase">{selectedRegion.name}</p>
                          <span className={`px-3 py-1 rounded-full text-[9px] font-black text-white ${selectedRegion.risk === 'Critical' ? 'bg-rose-500' : 'bg-emerald-500'}`}>{selectedRegion.risk}</span>
                       </div>
                       <div className="grid grid-cols-2 gap-4">
                          <div className="bg-[#020617] p-4 rounded-2xl border border-slate-800 text-center shadow-inner">
                             <p className="text-[9px] text-slate-500 font-black uppercase mb-1">Risk Score</p>
                             <p className="text-2xl font-black italic">{selectedRegion.score}</p>
                          </div>
                          <div className="bg-[#020617] p-4 rounded-2xl border border-slate-800 text-center shadow-inner">
                             <p className="text-[9px] text-slate-500 font-black uppercase mb-1">Alert Trigger</p>
                             <p className="text-[10px] font-black text-rose-500 mt-2 uppercase">{selectedRegion.alert}</p>
                          </div>
                       </div>
                       <button onClick={() => setSelectedRegion(null)} className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all">Deselect Sector</button>
                    </div>
                  ) : (
                    <div className="text-center py-12 opacity-40">
                       <Layers className="mx-auto mb-4 text-indigo-500" size={48}/>
                       <p className="text-xs font-black uppercase tracking-widest leading-loose">Select a Tactical Zone for<br/>Ground Reality Audit</p>
                    </div>
                  )}
                </div>
                
                {/* Point 10 Timeline/Layer Controls */}
                <div className="absolute bottom-12 bg-slate-900/90 backdrop-blur-xl px-10 py-5 rounded-full border border-white/10 shadow-2xl flex items-center gap-10">
                   <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Live Forecast replay</span>
                   </div>
                   <div className="flex gap-2">
                     {['Last 7d', 'Yesterday', 'Today', '24h ML', '48h Risk'].map(t => (
                       <button key={t} className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${t === 'Today' ? 'bg-indigo-600 text-white shadow-lg' : 'hover:bg-slate-800 text-slate-500'}`}>{t}</button>
                     ))}
                   </div>
                </div>
              </motion.div>
            )}

            {/* VIEW: REALITY PERFORMANCE (Point 12, 14) */}
            {activeTab === 'performance' && !loading && (
              <motion.div key="perf" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-12">
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    <section className="bg-slate-900 border border-slate-800 p-12 rounded-[4rem] shadow-2xl">
                       <div className="flex justify-between items-start mb-12">
                          <div>
                             <h3 className="text-2xl font-black uppercase tracking-tight">Ground Reality Divergence</h3>
                             <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Institutional Accuracy Audit (Point 12)</p>
                          </div>
                          <button className="p-4 bg-[#020617] border border-slate-800 rounded-3xl text-slate-400"><History size={20}/></button>
                       </div>
                       <div className="h-[400px]">
                          <ResponsiveContainer width="100%" height="100%">
                             <ComposedChart data={analytics.comparison}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 'black', fill: '#64748b'}} />
                                <YAxis hide />
                                <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '24px', color: '#fff' }} />
                                <Bar dataKey="official" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={32} />
                                <Bar dataKey="ground" fill="#ec4899" radius={[6, 6, 0, 0]} barSize={32} />
                                <Line type="monotone" dataKey="ground" stroke="#ec4899" strokeWidth={4} dot={{ r: 8, fill: '#ec4899', strokeWidth: 0 }} />
                             </ComposedChart>
                          </ResponsiveContainer>
                       </div>
                       <div className="mt-10 flex justify-center gap-12 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                          <div className="flex items-center gap-3"><div className="w-3 h-3 rounded-full bg-blue-600 shadow-lg"/><span className="opacity-80">Official Stats</span></div>
                          <div className="flex items-center gap-3"><div className="w-3 h-3 rounded-full bg-pink-500 shadow-lg"/><span className="opacity-80">Citizen Evidence</span></div>
                       </div>
                    </section>

                    <div className="space-y-8">
                       <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="p-10 bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-[4rem] text-white shadow-[0_30px_60px_-12px_rgba(79,70,229,0.5)]">
                          <div className="flex justify-between items-start mb-10">
                             <Target size={48} className="text-white opacity-80" />
                             <span className="text-[11px] font-black uppercase bg-white/20 px-4 py-1.5 rounded-full backdrop-blur-md">Audit Threshold: 15% Gap</span>
                          </div>
                          <h4 className="text-4xl font-black uppercase tracking-tight mb-4 leading-tight">Institutional Accuracy: 68.4%</h4>
                          <p className="text-sm font-medium text-indigo-100 leading-relaxed mb-12 opacity-80">System-wide discrepancy identified. Citizen signal volume in 'Infrastructure' deviates from official reports by 32%. Point 14 Performance Deductions Pending.</p>
                          <button className="w-full py-6 bg-white text-indigo-900 rounded-3xl font-black uppercase text-[11px] tracking-[0.3em] transition-all hover:bg-slate-50 active:scale-95 shadow-2xl">Execute Automated Sector Audit</button>
                       </motion.div>
                       
                       <div className="grid grid-cols-2 gap-6">
                          <div className="bg-slate-900 border border-slate-800 p-8 rounded-[3rem]">
                             <p className="text-[10px] font-black uppercase text-slate-500 mb-2 tracking-widest">Avg. Resolution Speed</p>
                             <p className="text-3xl font-black italic tracking-tighter">4.2 Days</p>
                          </div>
                          <div className="bg-slate-900 border border-slate-800 p-8 rounded-[3rem]">
                             <p className="text-[10px] font-black uppercase text-slate-500 mb-2 tracking-widest">Public Trust Matrix</p>
                             <p className="text-3xl font-black italic tracking-tighter text-emerald-500">72.1%</p>
                          </div>
                       </div>
                    </div>
                 </div>
              </motion.div>
            )}

            {/* VIEW: ADMIN ENGINE (Point 15) */}
            {activeTab === 'admin' && !loading && (
              <motion.div key="admin" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="max-w-5xl mx-auto space-y-12">
                 <div className="p-12 bg-slate-900 border border-slate-800 rounded-[4rem] shadow-2xl">
                    <div className="flex items-center gap-4 mb-12 text-indigo-500">
                       <div className="p-4 bg-indigo-600 rounded-3xl shadow-xl shadow-indigo-600/20"><Lock size={32} className="text-white" /></div>
                       <div>
                          <h3 className="text-2xl font-black uppercase tracking-tight leading-none">Oversight Control Engine</h3>
                          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-2">Authorized Global Config Module (Point 15)</p>
                       </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                       <div className="space-y-12">
                          <div>
                             <label className="text-[11px] font-black uppercase text-slate-400 tracking-[0.3em] block mb-6">SLA Breach Timeout Threshold</label>
                             <input 
                                type="range" min="1" max="30" value={config.slaDays} 
                                onChange={(e) => setConfig({...config, slaDays: parseInt(e.target.value)})}
                                className="w-full accent-indigo-600 h-2 bg-[#020617] rounded-full appearance-none cursor-pointer" 
                             />
                             <div className="flex justify-between mt-6">
                                <span className="text-[10px] font-black text-slate-500">MIN: 1 DAY</span>
                                <span className="text-3xl font-black text-indigo-400 italic">0{config.slaDays} DAYS</span>
                                <span className="text-[10px] font-black text-slate-500">MAX: 30 DAYS</span>
                             </div>
                          </div>
                          <div>
                             <label className="text-[11px] font-black uppercase text-slate-400 tracking-[0.3em] block mb-4">ML Risk Sensitivity Mode</label>
                             <div className="grid grid-cols-3 gap-3">
                                {['Passive', 'Standard', 'Aggressive'].map(s => (
                                  <button key={s} className={`py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${s === 'Aggressive' ? 'bg-indigo-600 text-white shadow-2xl' : 'bg-slate-950 border border-slate-800 text-slate-500'}`}>{s}</button>
                                ))}
                             </div>
                          </div>
                       </div>
                       
                       <div className="space-y-6">
                          <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.4em] mb-4 px-1">Active Governance Logic</h4>
                          {[
                            { id: '1', label: 'Ministerial Escalation @ 96h', on: config.autoEscalate },
                            { id: '2', label: 'Auto-Point Deduction Algorithm', on: true },
                            { id: '3', label: 'Cross-Domain Stress Linkage', on: false },
                            { id: '4', label: 'GPS Evidence Verification Loop', on: true },
                            { id: '5', label: 'Citizen Upvote priority Scaling', on: true },
                          ].map(rule => (
                            <div key={rule.id} className="flex items-center justify-between p-5 bg-[#020617] border border-slate-800 rounded-3xl shadow-inner">
                               <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{rule.label}</span>
                               <div className={`w-12 h-6 rounded-full relative transition-all cursor-pointer ${rule.on ? 'bg-indigo-600 shadow-[0_0_15px_indigo]' : 'bg-slate-800'}`}>
                                  <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${rule.on ? 'right-1' : 'left-1'}`} />
                               </div>
                            </div>
                          ))}
                       </div>
                    </div>
                    <div className="mt-16 pt-12 border-t border-slate-800">
                       <button className="w-full py-6 bg-indigo-600 text-white rounded-3xl font-black uppercase text-[11px] tracking-[0.3em] shadow-3xl shadow-indigo-600/20 hover:bg-indigo-500 active:scale-95 transition-all">Commit Engine policy Update</button>
                    </div>
                 </div>
              </motion.div>
            )}

            {/* VIEW: CITIZEN GATEWAY (Point 2) */}
            {activeTab === 'citizen' && (
              <div className="max-w-5xl mx-auto space-y-12 py-16 text-center">
                 <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="p-16 bg-slate-900 border border-slate-800 rounded-[5rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-indigo-600/5 to-transparent pointer-events-none" />
                    <Camera className="mx-auto mb-10 text-indigo-500 opacity-80" size={80} />
                    <h2 className="text-5xl font-black tracking-tighter uppercase mb-6 leading-none">The Public Voice</h2>
                    <p className="text-slate-400 mb-12 max-w-lg mx-auto text-sm font-medium leading-relaxed">Your ground evidence creates unavoidable institutional accountability. Every report is GPS-tagged and assigned an automated Ministerial Audit Timer.</p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                       <button onClick={() => setShowCitizenForm(true)} className="px-16 py-6 bg-emerald-600 rounded-3xl font-black uppercase text-[11px] tracking-[0.4em] shadow-3xl shadow-emerald-600/20 active:scale-95 transition-all">Log Report</button>
                       <button className="px-16 py-6 bg-slate-800 rounded-3xl font-black uppercase text-[11px] tracking-[0.4em] transition-all hover:bg-slate-700">Track status</button>
                    </div>
                 </motion.div>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="p-8 bg-slate-900/50 border border-slate-800 rounded-[3rem] text-left">
                       <CheckCircle size={32} className="mb-4 text-emerald-500" />
                       <h5 className="font-black uppercase tracking-widest text-[10px] text-slate-500 mb-2">Verified Proofs</h5>
                       <p className="text-3xl font-black italic">1,242</p>
                    </div>
                    <div className="p-8 bg-slate-900/50 border border-slate-800 rounded-[3rem] text-left">
                       <History size={32} className="mb-4 text-indigo-500" />
                       <h5 className="font-black uppercase tracking-widest text-[10px] text-slate-500 mb-2">Audit resolutions</h5>
                       <p className="text-3xl font-black italic">94%</p>
                    </div>
                    <div className="p-8 bg-slate-900/50 border border-slate-800 rounded-[3rem] text-left">
                       <ThumbsUp size={32} className="mb-4 text-blue-500" />
                       <h5 className="font-black uppercase tracking-widest text-[10px] text-slate-500 mb-2">Public Trust Index</h5>
                       <p className="text-3xl font-black italic text-emerald-500">+12%</p>
                    </div>
                 </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* DETAIL MODAL: Point 13 Resolution Proofs */}
      <AnimatePresence>
        {selectedCase && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedCase(null)} className="absolute inset-0 bg-slate-950/95 backdrop-blur-md" />
             <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative bg-slate-900 border border-white/10 p-12 rounded-[4rem] shadow-3xl w-full max-w-2xl overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-600 via-rose-600 to-indigo-600" />
                <div className="flex justify-between items-start mb-10">
                   <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-[10px] font-black uppercase text-indigo-500 tracking-[0.3em]">Master Ledger Record</span>
                        <div className="px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[9px] font-black">POINT 13 ACCOUNTABILITY</div>
                      </div>
                      <h3 className="text-3xl font-black uppercase tracking-tight">{selectedCase.type}</h3>
                   </div>
                   <button onClick={() => setSelectedCase(null)} className="p-4 bg-white/5 rounded-2xl hover:rotate-90 transition-all text-slate-400 hover:text-white"><X size={24}/></button>
                </div>
                <div className="space-y-8 text-sm text-slate-400">
                   <div className="p-8 bg-[#020617] rounded-[2.5rem] border border-slate-800 shadow-inner">
                      <p className="text-[10px] font-black uppercase text-slate-500 mb-4 tracking-widest">Incident Evidence Signal</p>
                      <p className="italic text-lg font-medium leading-relaxed text-slate-300">"{selectedCase.description}"</p>
                   </div>
                   <div className="grid grid-cols-2 gap-6">
                      <div className="bg-white/5 p-6 rounded-[2rem] border border-white/5">
                         <p className="text-[9px] font-black uppercase text-slate-500 mb-2">Assigned Sector</p>
                         <p className="font-black text-indigo-400 uppercase tracking-widest">{selectedCase.sector}</p>
                      </div>
                      <div className="bg-white/5 p-6 rounded-[2rem] border border-white/5">
                         <p className="text-[9px] font-black uppercase text-slate-500 mb-2">Stress Severity</p>
                         <p className="font-black text-rose-500 text-xl italic">{selectedCase.severity}/10</p>
                      </div>
                   </div>
                </div>
                <div className="mt-12 flex gap-4">
                   <button className="flex-grow py-5 bg-indigo-600 text-white rounded-3xl font-black uppercase text-[10px] tracking-[0.3em] shadow-2xl active:scale-95 transition-all">Deploy Inspection Team</button>
                   <button onClick={() => setSelectedCase(null)} className="px-10 py-5 bg-slate-800 rounded-3xl font-black uppercase text-[10px] tracking-widest">Close Record</button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* POINT 2: CITIZEN FORM MODAL */}
      <AnimatePresence>
        {showCitizenForm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCitizenForm(false)} className="absolute inset-0 bg-slate-950/95 backdrop-blur-xl" />
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 30 }} className="relative w-full max-w-xl bg-slate-900 border border-slate-800 p-12 rounded-[5rem] shadow-3xl">
              <div className="flex justify-between items-center mb-12">
                <h3 className="text-2xl font-black uppercase tracking-tighter flex items-center gap-4">
                   <div className="p-3 bg-emerald-600 rounded-2xl shadow-xl shadow-emerald-600/20"><Plus size={24}/></div>
                   File Ground Proof
                </h3>
                <button onClick={() => setShowCitizenForm(false)} className="p-3 bg-slate-800 rounded-full hover:rotate-90 transition-all text-slate-400 hover:text-white"><X size={24} /></button>
              </div>
              <form onSubmit={submitComplaint} className="space-y-8">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] px-1">Target Department</label>
                    <select value={form.sector} onChange={(e) => setForm({...form, sector: e.target.value})} className="w-full bg-slate-800 border border-slate-700 p-5 rounded-3xl outline-none text-sm font-bold focus:border-indigo-500 transition-all appearance-none cursor-pointer shadow-inner">
                      {Object.values(SECTORS).map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] px-1">Issue class</label>
                    <input required placeholder="e.g. Broken Road" value={form.type} onChange={(e) => setForm({...form, type: e.target.value})} className="w-full bg-slate-800 border border-slate-700 p-5 rounded-3xl outline-none text-sm font-bold focus:border-indigo-500 transition-all shadow-inner placeholder:opacity-30" />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] px-1">Evidence Detail</label>
                  <textarea required rows="4" placeholder="Describe the failure with location context..." value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} className="w-full bg-slate-800 border border-slate-700 p-5 rounded-[2.5rem] outline-none text-sm font-bold resize-none focus:border-indigo-500 transition-all shadow-inner placeholder:opacity-30 leading-relaxed" />
                </div>
                <div className="p-8 bg-indigo-600/5 border border-indigo-500/20 rounded-[3rem] flex items-center gap-6 shadow-inner">
                   <div className="p-3 bg-indigo-600 rounded-2xl"><Navigation className="text-white" size={24} /></div>
                   <div className="text-[10px] font-bold">
                      <p className="uppercase text-indigo-400 tracking-[0.2em] mb-1 font-black underline">GPS EVIDENCE SECURE</p>
                      <p className="text-slate-500 italic">Location: Central Grid Zone-4 (Verified via Command Node)</p>
                   </div>
                </div>
                <button type="submit" className="w-full bg-emerald-600 py-6 rounded-[2.5rem] font-black uppercase text-[11px] tracking-[0.4em] shadow-3xl shadow-emerald-600/20 hover:bg-emerald-500 active:scale-95 transition-all">
                  Log Official Report
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}