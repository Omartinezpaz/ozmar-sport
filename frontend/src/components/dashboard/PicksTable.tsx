'use client';

import { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  ArrowUpRight, 
  Terminal, 
  Activity, 
  Target, 
  Layers,
  Calendar,
  Zap,
  ChevronRight,
  Gauge,
  Wifi,
  Database,
  Cpu,
  Lock,
  Box,
  Hash,
  Globe,
  Settings,
  ShieldCheck,
  Binary,
  Radio,
  Signal,
  LayoutGrid,
  BarChart3,
  Microscope,
  BoxSelect,
  MonitorCheck
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { PredictionPick } from '@/lib/types';

interface PicksTableProps {
  initialPicks: PredictionPick[];
  onAnalysisClick?: (matchId: number) => void;
}

export default function PicksTable({ initialPicks, onAnalysisClick }: PicksTableProps) {
  const [search, setSearch] = useState('');
  const [leagueFilter, setLeagueFilter] = useState('all');
  const [confFilter, setConfFilter] = useState('all');
  const [mounted, setMounted] = useState(false);
  const [handshakeId, setHandshakeId] = useState('');
  const [checksum, setChecksum] = useState('');
  const [isSyncing, setIsSyncing] = useState(true);
  const [timestamp, setTimestamp] = useState('');

  useEffect(() => {
    setMounted(true);
    setHandshakeId(Math.random().toString(16).toUpperCase().substring(2, 10));
    setChecksum(Math.random().toString(36).substring(7).toUpperCase());
    setTimestamp(new Date().toISOString());
    
    const timer = setTimeout(() => setIsSyncing(false), 1200);
    const interval = setInterval(() => setTimestamp(new Date().toISOString()), 5000);
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  const leagues = useMemo(() => Array.from(new Set(initialPicks.map(p => p.league))), [initialPicks]);

  const filtered = useMemo(() => {
    return initialPicks.filter(p => {
      const matchesSearch = p.home_team.toLowerCase().includes(search.toLowerCase()) || 
                            p.away_team.toLowerCase().includes(search.toLowerCase()) ||
                            p.pick.toLowerCase().includes(search.toLowerCase());
      const matchesLeague = leagueFilter === 'all' || p.league === leagueFilter;
      
      const pConf = p.confidence.toLowerCase();
      const matchesConf = confFilter === 'all' || 
                          (confFilter === 'alta' && pConf === 'high') ||
                          (confFilter === 'media' && pConf === 'medium') ||
                          (confFilter === 'value' && p.ev > 5);
      
      return matchesSearch && matchesLeague && matchesConf;
    }).sort((a, b) => new Date(b.kickoff_at).getTime() - new Date(a.kickoff_at).getTime());
  }, [initialPicks, search, leagueFilter, confFilter]);

  return (
    <div className="space-y-12">
      {/* 🖥️ ELITE CONTROL TERMINAL: FILTER_MODULE_v4.0 */}
      <div className="relative group">
        <div className="absolute -inset-2 bg-primary/5 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
        
        <div className="relative bg-white dark:bg-slate-950 border-[8px] border-slate-950 shadow-[15px_15px_0px_0px_#1D9E75] overflow-hidden transition-all group-hover:shadow-[20px_20px_0px_0px_#1D9E75]">
          <div className="elite-scanline opacity-[0.08]" />
          <div className="elite-radar-bg absolute inset-0 opacity-[0.12]" />
          
          {/* Module Header */}
          <div className="bg-slate-950 dark:bg-slate-900 px-10 py-8 border-b-[8px] border-slate-950 flex items-center justify-between relative z-10">
            <div className="flex items-center gap-6">
              <div className="p-4 bg-primary/20 border-4 border-primary/30 relative">
                <Terminal size={24} className="text-primary" />
                <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-primary animate-pulse" />
              </div>
              <div className="flex flex-col">
                <h2 className="elite-heading text-3xl text-white tracking-[0.2em] leading-none uppercase">SIGNAL_INTERCEPT_CONTROLLER</h2>
                <div className="flex items-center gap-4 mt-2">
                  <div className="w-2 h-2 bg-primary rounded-full animate-ping" />
                  <span className="text-[9px] font-mono text-primary uppercase tracking-[0.3em] font-black">SCANNING_MODES: [ACTIVE]</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-8">
              <div className="hidden xl:flex flex-col items-end">
                <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">OPERATIONAL_LOAD</span>
                <div className="flex gap-1.5 mt-1">
                  {[1, 2, 3, 4, 5, 6].map(i => (
                    <div key={i} className={cn("w-2 h-4 border-2 border-primary/20", i <= 4 ? "bg-primary/40" : "bg-transparent")} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="p-10 relative z-10">
            <div className="flex flex-col xl:flex-row gap-12 items-end">
              {/* SEARCH MODULE */}
              <div className="flex-1 w-full space-y-4">
                <label className="flex items-center gap-4 px-2">
                  <div className="w-3 h-3 bg-primary animate-pulse shadow-[0_0_8px_#1D9E75] rotate-45" />
                  <span className="elite-label text-[11px] tracking-[0.4em] text-foreground font-black">
                    QUERY_OVERRIDE_01
                  </span>
                </label>
                
                <div className="relative group/input">
                  <div className="absolute inset-y-0 left-8 flex items-center pointer-events-none text-primary/30 group-focus-within/input:text-primary transition-colors">
                    <Search size={32} />
                  </div>
                  <input 
                    type="text" 
                    placeholder="ENTER_SEARCH_PARAMS..." 
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full pl-24 pr-10 py-8 bg-slate-100 dark:bg-slate-900 border-[6px] border-slate-950 focus:border-primary transition-all elite-heading text-4xl lg:text-5xl placeholder:text-muted-foreground/10 outline-none uppercase tracking-tighter shadow-inner"
                  />
                  <div className="absolute right-0 top-0 h-full flex flex-col justify-center gap-1.5 pr-4 pointer-events-none opacity-20">
                    <div className="w-8 h-1 bg-primary" />
                    <div className="w-4 h-1 bg-primary" />
                    <div className="w-6 h-1 bg-primary" />
                  </div>
                </div>
              </div>
              
              {/* FILTER MODULES */}
              <div className="flex flex-wrap gap-8 w-full xl:w-auto">
                <div className="flex-1 min-w-[260px] space-y-4">
                  <label className="flex items-center gap-3 px-2">
                    <Globe size={16} className="text-primary" />
                    <span className="elite-label text-[11px] tracking-[0.3em] font-black uppercase">SECTOR_COORD</span>
                  </label>
                  <div className="relative group/select">
                    <select 
                      value={leagueFilter}
                      onChange={e => setLeagueFilter(e.target.value)}
                      className="w-full px-8 py-7 bg-slate-100 dark:bg-slate-900 border-[6px] border-slate-950 elite-heading text-2xl focus:border-primary outline-none cursor-pointer appearance-none uppercase tracking-widest transition-all shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)] group-hover/select:shadow-none"
                    >
                      <option value="all">ALL_ACTIVE_SECTORS</option>
                      {leagues.map(l => <option key={l} value={l}>{l.replace(/_/g, ' ').toUpperCase()}</option>)}
                    </select>
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none flex flex-col gap-1.5 opacity-40">
                      <ChevronRight size={20} className="text-primary -rotate-90" />
                      <ChevronRight size={20} className="text-primary rotate-90" />
                    </div>
                  </div>
                </div>

                <div className="flex-1 min-w-[260px] space-y-4">
                  <label className="flex items-center gap-3 px-2">
                    <Settings size={16} className="text-primary" />
                    <span className="elite-label text-[11px] tracking-[0.3em] font-black uppercase">SIGNAL_FILTER</span>
                  </label>
                  <div className="relative group/select">
                    <select 
                      value={confFilter}
                      onChange={e => setConfFilter(e.target.value)}
                      className="w-full px-8 py-7 bg-slate-100 dark:bg-slate-900 border-[6px] border-slate-950 elite-heading text-2xl focus:border-primary outline-none cursor-pointer appearance-none uppercase tracking-widest transition-all shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)] group-hover/select:shadow-none"
                    >
                      <option value="all">BROADCAST_ALL</option>
                      <option value="alta">ELITE_PRECISION</option>
                      <option value="media">TACTICAL_STRENGTH</option>
                      <option value="value">MARKET_INEFFICIENCY (EV+)</option>
                    </select>
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none flex flex-col gap-1.5 opacity-40">
                      <ChevronRight size={20} className="text-primary -rotate-90" />
                      <ChevronRight size={20} className="text-primary rotate-90" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 📡 REAL-TIME DATA STREAM (HIGH-FIDELITY MARQUEE) */}
      <div className="bg-slate-950 text-white py-10 px-12 border-l-[25px] border-primary flex items-center justify-between relative overflow-hidden group shadow-[15px_15px_30px_-10px_rgba(0,0,0,0.5)]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(29,158,117,0.2)_0%,transparent_100%)]" />
        <div className="elite-scanline opacity-30" />
        
        <div className="flex items-center gap-12 overflow-hidden relative z-10 w-full">
          <div className="flex items-center gap-8 shrink-0 border-r-4 border-white/10 pr-12">
            <div className="relative">
              <Activity size={32} className="text-primary" />
              <motion.div 
                animate={{ scale: [1, 2.5, 1], opacity: [0.8, 0, 0.8] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 bg-primary rounded-full blur-lg"
              />
            </div>
            <div className="flex flex-col">
              <span className="elite-heading text-3xl tracking-[0.4em] font-black leading-none">STREAM_v5.8</span>
              <div className="flex items-center gap-3 mt-2">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                <span className="text-[10px] font-mono text-primary/80 font-black tracking-widest uppercase leading-none">SYNC_MODE: NOMINAL</span>
              </div>
            </div>
          </div>
          
          <div className="animate-marquee whitespace-nowrap elite-label text-[14px] opacity-90 flex gap-28 items-center font-black">
            <span className="flex items-center gap-6"><div className="w-3 h-3 bg-primary rotate-45" /> [CALIBRATION]: ENGINE_XGB_v2.1 // DIXON_COLES_v4.8 // xG_ACC: 0.991</span>
            <span className="flex items-center gap-6"><div className="w-3 h-3 bg-primary rotate-45" /> [MARKET]: SCANNING_LIQUIDITY // NODES_ACTIVE: {filtered.length.toString().padStart(3, '0')} // LATENCY: 0.4MS</span>
            <span className="flex items-center gap-6"><div className="w-3 h-3 bg-primary rotate-45" /> [SECURITY]: SESSION_ID: 0x{timestamp.substring(11, 19).replace(/:/g, '')} // ACCESS_ELITE</span>
            <span className="flex items-center gap-6"><div className="w-3 h-3 bg-primary rotate-45" /> [NARRATIVE]: AI_INSIGHT_ENGINE_STABLE // GENERATING_TACTICAL_DATA...</span>
          </div>
        </div>
        
        <div className="flex items-center gap-10 shrink-0 ml-12 pl-12 border-l-4 border-white/10 relative z-10">
          <div className="flex flex-col items-end">
            <span className="text-[11px] font-black text-primary uppercase tracking-[0.5em]">SIGNALS</span>
            <span className="elite-heading text-6xl text-primary font-black leading-none">{filtered.length.toString().padStart(2, '0')}</span>
          </div>
        </div>
      </div>

      {/* 🎯 TACTICAL INTELLIGENCE GRID (THE TABLE) */}
      <div className="relative group/table">
        <div className="absolute -inset-1 bg-primary/5 blur-xl opacity-0 group-hover/table:opacity-100 transition-opacity duration-1000" />
        
        <div className="relative bg-white dark:bg-slate-950 border-[8px] border-slate-950 shadow-[15px_15px_0px_0px_#1D9E75] overflow-hidden">
          <div className="elite-scanline opacity-[0.03] pointer-events-none" />
          <div className="elite-radar-bg absolute inset-0 opacity-[0.08] pointer-events-none" />
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse relative z-10 min-w-[1250px]">
              <thead>
                <tr className="border-b-[8px] border-slate-950 bg-slate-950/5 dark:bg-white/[0.03]">
                  <th className="px-12 py-12">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 flex items-center justify-center bg-slate-950 text-white border-4 border-slate-950 shadow-[6px_6px_0px_0px_#1D9E75]">
                        <LayoutGrid size={24} />
                      </div>
                      <div className="flex flex-col">
                        <span className="elite-label text-[13px] tracking-[0.4em] text-foreground font-black uppercase">TACTICAL_FIXTURE</span>
                        <span className="text-[10px] font-mono text-muted-foreground uppercase mt-1.5 font-black tracking-widest">SECTOR_COORD_NODE_01</span>
                      </div>
                    </div>
                  </th>
                  <th className="px-12 py-12 text-center border-x-[6px] border-slate-950/10 dark:border-white/5">
                    <div className="flex items-center justify-center gap-6">
                      <div className="w-16 h-16 flex items-center justify-center bg-slate-950 text-white border-4 border-slate-950 shadow-[6px_6px_0px_0px_#1D9E75]">
                        <MonitorCheck size={24} />
                      </div>
                      <div className="flex flex-col items-start">
                        <span className="elite-label text-[13px] tracking-[0.4em] text-foreground font-black uppercase">COMMAND_SIGNAL</span>
                        <span className="text-[10px] font-mono text-muted-foreground uppercase mt-1.5 font-black tracking-widest">ALGO_STRAT_v5.8</span>
                      </div>
                    </div>
                  </th>
                  <th className="px-12 py-12 text-center">
                    <div className="flex items-center justify-center gap-6">
                      <div className="w-16 h-16 flex items-center justify-center bg-slate-950 text-white border-4 border-slate-950 shadow-[6px_6px_0px_0px_#1D9E75]">
                        <Gauge size={24} />
                      </div>
                      <div className="flex flex-col items-start">
                        <span className="elite-label text-[13px] tracking-[0.4em] text-foreground font-black uppercase">ENGINE_METRICS</span>
                        <span className="text-[10px] font-mono text-muted-foreground uppercase mt-1.5 font-black tracking-widest">SYSTEM_DIAG_PROB</span>
                      </div>
                    </div>
                  </th>
                  <th className="px-12 py-12 text-right">
                    <div className="flex items-center justify-end gap-6">
                      <div className="w-16 h-16 flex items-center justify-center bg-slate-950 text-white border-4 border-slate-950 shadow-[6px_6px_0px_0px_#1D9E75]">
                        <Microscope size={24} />
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="elite-label text-[13px] tracking-[0.4em] text-foreground font-black uppercase">INTERCEPT</span>
                        <span className="text-[10px] font-mono text-muted-foreground uppercase mt-1.5 font-black tracking-widest">EXEC_SCAN_0XFF</span>
                      </div>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y-[8px] divide-slate-950/5 dark:divide-white/[0.05]">
                <AnimatePresence mode="popLayout">
                  {isSyncing ? (
                    <motion.tr
                      key="syncing"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <td colSpan={4} className="px-14 py-64 text-center bg-slate-100/30 dark:bg-slate-900/10">
                        <div className="flex flex-col items-center gap-12">
                          <div className="relative">
                            <div className="w-64 h-3 bg-slate-200 dark:bg-slate-800 relative overflow-hidden border-2 border-slate-950">
                              <motion.div 
                                animate={{ left: ["-100%", "100%"] }}
                                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                                className="absolute inset-0 bg-primary w-1/2 shadow-[0_0_25px_#1D9E75]"
                              />
                            </div>
                            <div className="absolute -top-16 left-1/2 -translate-x-1/2 flex gap-6">
                               {[1, 2, 3, 4].map(i => (
                                 <motion.div 
                                   key={i}
                                   animate={{ opacity: [0, 1, 0], scale: [1, 1.2, 1] }}
                                   transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                                   className="w-6 h-6 bg-primary/20 border-4 border-primary"
                                 />
                               ))}
                            </div>
                          </div>
                          <div className="space-y-6">
                            <h3 className="elite-heading text-6xl lg:text-7xl tracking-[0.8em] text-primary animate-pulse">ESTABLISHING_ENCRYPTED_LINK...</h3>
                            <p className="text-[14px] font-mono opacity-60 uppercase tracking-[0.4em] font-black">HANDSHAKE_ID: 0x{handshakeId || '........'}</p>
                          </div>
                        </div>
                      </td>
                    </motion.tr>
                  ) : filtered.length === 0 ? (
                    <motion.tr
                      key="no-results"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <td colSpan={4} className="px-14 py-64 text-center">
                        <div className="flex flex-col items-center gap-12 opacity-30">
                          <div className="w-48 h-48 border-[8px] border-dashed border-primary flex items-center justify-center relative">
                            <div className="absolute inset-0 elite-radar-bg opacity-30" />
                            <Search size={80} className="text-primary" />
                          </div>
                          <div className="space-y-6">
                            <h3 className="elite-heading text-8xl tracking-tighter uppercase">SIGNAL_VOID</h3>
                            <p className="elite-label text-lg tracking-[1em] uppercase font-black">RECALIBRATE_QUERY_PARAMETERS</p>
                          </div>
                        </div>
                      </td>
                    </motion.tr>
                  ) : (
                    filtered.map((p, idx) => {
                      const pConf = p.confidence.toLowerCase();
                      return (
                        <motion.tr 
                          key={p.id}
                          initial={{ opacity: 0, x: -40 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.04, ease: [0.23, 1, 0.32, 1] }}
                          className="group/row hover:bg-primary/[0.08] transition-all relative border-l-[15px] border-transparent hover:border-primary"
                        >
                          {/* Fixture Identity cell */}
                          <td className="px-12 py-14">
                            <div className="flex items-center gap-10">
                              <div className="relative group/id shrink-0">
                                <div className="absolute -inset-10 bg-primary/20 scale-0 group-hover/row:scale-100 transition-transform blur-3xl rounded-full" />
                                <div className="relative flex flex-col items-center justify-center w-28 h-28 bg-slate-950 text-white dark:bg-white dark:text-slate-950 border-[6px] border-slate-950 shadow-[8px_8px_0px_0px_#1D9E75] group-hover/row:translate-x-1 group-hover/row:translate-y-1 group-hover/row:shadow-none transition-all duration-500">
                                  <span className="text-[10px] font-mono leading-none mb-1.5 opacity-50 uppercase font-black tracking-widest">ID_CH</span>
                                  <span className="text-4xl elite-heading leading-none">{(p.id % 999).toString().padStart(3, '0')}</span>
                                  <div className="absolute -top-3 -right-3 w-6 h-6 bg-primary border-4 border-slate-950 shadow-xl group-hover/row:animate-spin-slow" />
                                </div>
                              </div>
                              
                              <div className="flex flex-col gap-5 min-w-0">
                                <div className="flex items-center gap-4">
                                  <div className="flex items-center gap-3 px-5 py-2 bg-primary/15 border-4 border-primary/30">
                                    <Globe size={14} className="text-primary" />
                                    <span className="text-[11px] font-black text-primary uppercase tracking-[0.3em] leading-none">
                                      {p.league?.toLowerCase().includes('unknown') ? 'GLOBAL_ELITE_DIV' : p.league.replace(/_/g, ' ')}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-3 px-5 py-2 bg-slate-100 dark:bg-white/5 border-4 border-slate-950/10 dark:border-white/10">
                                    <Calendar size={14} className="text-muted-foreground/60" />
                                    <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-widest font-black leading-none">
                                      {mounted ? new Date(p.kickoff_at).toLocaleString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).toUpperCase() : 'LOADING...'}
                                    </span>
                                  </div>
                                </div>
                                <div className="elite-heading text-5xl lg:text-6xl leading-[0.8] group-hover/row:translate-x-6 transition-transform duration-500 truncate tracking-tighter text-foreground uppercase">
                                  {p.home_team} <span className="text-primary/25 font-normal mx-4 text-4xl font-sans tracking-normal italic">vs</span> {p.away_team}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Pick/Command cell */}
                          <td className="px-12 py-14 text-center border-x-[6px] border-slate-950/10 dark:border-white/5">
                            <div className="inline-flex flex-col items-center gap-5">
                              <div className="relative group/pick">
                                <div className="absolute -inset-6 bg-primary/30 blur-2xl opacity-0 group-hover/row:opacity-100 transition-opacity" />
                                <div className="relative px-14 py-6 border-[8px] border-slate-950 bg-slate-100 dark:bg-slate-900 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.2)] group-hover/row:border-primary group-hover/row:bg-primary/15 group-hover/row:shadow-[10px_10px_0px_0px_#1D9E75] transition-all duration-400">
                                  <div className="elite-scanline opacity-[0.15]" />
                                  <span className="text-5xl elite-heading text-primary leading-none uppercase tracking-tighter">
                                    {p.pick}
                                  </span>
                                </div>
                              </div>
                              <div className={cn(
                                "text-[11px] font-black px-8 py-2.5 tracking-[0.5em] uppercase border-[4px] flex items-center gap-4 transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,0.1)]",
                                pConf === 'high' ? 'text-emerald-500 border-emerald-500/40 bg-emerald-500/10' : 
                                p.ev > 5 ? 'text-blue-500 border-blue-500/40 bg-blue-500/10' : 
                                'text-amber-500 border-amber-500/40 bg-amber-500/10'
                              )}>
                                <div className={cn(
                                  "w-3 h-3 rotate-45",
                                  pConf === 'high' ? 'bg-emerald-500 shadow-[0_0_12px_#10b981]' : 
                                  p.ev > 5 ? 'bg-blue-500 shadow-[0_0_12px_#3b82f6]' : 
                                  'bg-amber-500 shadow-[0_0_12px_#f59e0b]'
                                )} />
                                {pConf === 'high' ? 'PRECISION_LOCKED' : p.ev > 5 ? 'VALUE_DETECTED' : 'STANDARD_OPS'}
                              </div>
                            </div>
                          </td>

                          {/* Metrics cell */}
                          <td className="px-12 py-14">
                            <div className="flex items-center justify-center gap-12 xl:gap-20">
                              {/* Odds */}
                              <div className="text-center group/metric min-w-[110px]">
                                <p className="elite-label text-[11px] tracking-[0.4em] mb-4 group-hover/row:text-primary transition-colors font-black">ODDS_@</p>
                                <p className="text-5xl elite-heading leading-none font-black">{(p.odds || 0).toFixed(2)}</p>
                                <div className="w-full h-2.5 bg-slate-950/15 dark:bg-white/10 mt-5 overflow-hidden relative border-2 border-slate-950/10">
                                  <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${Math.min((p.odds / 5) * 100, 100)}%` }}
                                    className="h-full bg-primary shadow-[0_0_15px_#1D9E75]" 
                                  />
                                </div>
                              </div>
                              
                              <div className="h-24 w-[4px] bg-slate-950/10 dark:border-white/5" />
                              
                              {/* EV+ Edge */}
                              <div className="text-center min-w-[130px]">
                                <p className="elite-label text-[11px] text-primary tracking-[0.4em] mb-4 font-black">EDGE_DELTA</p>
                                <div className="flex items-center justify-center gap-4">
                                  {p.ev > 0 && <ArrowUpRight size={24} className="text-blue-500 animate-bounce" />}
                                  <p className={cn(
                                    "text-5xl elite-heading leading-none font-black",
                                    p.ev > 0 ? "text-blue-500" : "text-muted-foreground/20"
                                  )}>
                                    {p.ev > 0 ? `+${p.ev.toFixed(1)}%` : '0.0%'}
                                  </p>
                                </div>
                                <div className="text-[10px] font-mono text-primary/50 mt-3 uppercase tracking-widest font-black">CORE_v5.8</div>
                              </div>
                              
                              <div className="h-24 w-[4px] bg-slate-950/10 dark:border-white/5" />
                              
                              {/* Stake */}
                              <div className="text-center min-w-[110px]">
                                <p className="elite-label text-[11px] tracking-[0.4em] mb-4 font-black">UNIT_LOAD</p>
                                <p className="text-5xl elite-heading leading-none font-black">{p.stake_unit}<span className="text-primary text-2xl ml-1 font-sans font-normal opacity-50">U</span></p>
                                <div className="flex gap-2 mt-5 justify-center">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <div key={i} className={cn(
                                      "w-3.5 h-3.5 border-[3px] transition-all duration-700 rotate-45",
                                      i < p.stake_unit 
                                        ? "bg-primary border-slate-950 dark:border-white shadow-[0_0_12px_#1D9E75]" 
                                        : "bg-transparent border-slate-950/15 dark:border-white/10"
                                    )} />
                                  ))}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Execution cell */}
                          <td className="px-12 py-14 text-right">
                            <div className="flex flex-col items-end gap-5">
                              <button 
                                onClick={() => onAnalysisClick?.(p.match_id)}
                                className="group/btn relative w-24 h-24 bg-slate-950 text-white dark:bg-white dark:text-slate-950 border-[6px] border-slate-950 shadow-[10px_10px_0px_0px_#1D9E75] hover:shadow-none hover:translate-x-2 hover:translate-y-2 transition-all duration-400 flex items-center justify-center overflow-hidden"
                              >
                                <div className="absolute inset-0 bg-primary/40 -translate-x-full group-hover/btn:translate-x-0 transition-transform duration-600" />
                                <div className="relative z-10">
                                  <ArrowUpRight size={48} className="group-hover/btn:scale-110 group-hover/btn:rotate-45 transition-all duration-600" />
                                </div>
                                <div className="absolute top-0 left-0 p-2 opacity-40 group-hover/btn:opacity-100 transition-opacity">
                                  <Terminal size={16} />
                                </div>
                                
                                <div className="absolute top-1.5 left-1.5 w-3 h-3 bg-primary/50" />
                                <div className="absolute bottom-1.5 right-1.5 w-3 h-3 bg-primary/50" />
                              </button>
                              <span className="elite-label text-[10px] text-primary/70 tracking-[0.5em] group-hover/row:opacity-100 opacity-0 transition-all duration-500 translate-y-2 group-hover/row:translate-y-0 uppercase font-black">
                                RUN_INTEL_SCAN
                              </span>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          
          {/* TACTICAL FOOTER: SYSTEM_DIAGNOSTICS */}
          <div className="bg-slate-950 py-8 px-12 flex items-center justify-between border-t-[8px] border-slate-950 relative z-20">
            <div className="flex items-center gap-16">
              <div className="flex items-center gap-6">
                <div className="w-4 h-4 bg-primary rounded-full animate-pulse shadow-[0_0_15px_#1D9E75]" />
                <span className="text-[11px] font-mono text-white/60 uppercase tracking-[0.6em] font-black">INTEGRITY_VERIFIED: OK</span>
              </div>
              <div className="flex items-center gap-6">
                <Hash size={18} className="text-primary/70" />
                <span className="text-[11px] font-mono text-white/50 uppercase tracking-[0.5em] font-black">
                  CHECKSUM_{timestamp.substring(20, 24).toUpperCase()}_{checksum || '........'}
                </span>
              </div>
              <div className="hidden lg:flex items-center gap-6">
                <Signal size={18} className="text-primary/50" />
                <span className="text-[11px] font-mono text-white/40 uppercase tracking-[0.5em] font-black">
                  LATENCY: 0.12MS // NODES: {filtered.length.toString().padStart(3, '0')}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-10">
              <div className="h-8 w-[2px] bg-white/20" />
              <span className="text-[10px] font-mono text-primary/40 uppercase tracking-[1.2em] font-black">
                STATION_0X44_OPS_v4.0
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
