"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Target, Clock, Zap, ArrowUpRight, BarChart3, ShieldCheck, Terminal, Radio, Activity } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Team {
  name: string;
  logo_url?: string;
}

export interface Pick {
  id: number;
  match_id: number;
  home_team: string;
  away_team: string;
  league: string;
  kickoff_at: string;
  pick: string;
  odds: number;
  ev: number;
  confidence: string; // HIGH, MEDIUM, LOW or alta, media, value
  stake_unit: number;
  ai_reasoning: string;
  status: string;
}

interface PickCardProps {
  pick: Pick;
  isPremium?: boolean;
  onAnalysisClick?: () => void;
}

export const PickCard: React.FC<PickCardProps> = ({ pick, isPremium = false, onAnalysisClick }) => {
  const [mounted, setMounted] = React.useState(false);
  
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isHighConfidence = pick.confidence.toUpperCase() === "HIGH" || pick.confidence === "alta";
  const isValue = pick.confidence.toUpperCase() === "VALUE" || pick.confidence === "value";
  
  const confidenceConfig = {
    high: { label: "ALTA_PRECISIÓN", color: "bg-emerald-500", shadow: "shadow-[6px_6px_0px_0px_#064e3b]" },
    value: { label: "VALOR_DETECTADO", color: "bg-blue-600", shadow: "shadow-[6px_6px_0px_0px_#1e3a8a]" },
    medium: { label: "ESTRETEGIA_STD", color: "bg-amber-500", shadow: "shadow-[6px_6px_0px_0px_#78350f]" }
  };

  const config = isHighConfidence ? confidenceConfig.high : isValue ? confidenceConfig.value : confidenceConfig.medium;

  if (!mounted) return <div className="h-64 bg-slate-900/10 animate-pulse border-[6px] border-slate-950 shadow-[12px_12px_0px_0px_#1D9E75]" />;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5 }}
      className="relative elite-card-brutalist group border-[6px] border-slate-950 shadow-[12px_12px_0px_0px_#1D9E75] bg-card p-8 overflow-hidden transition-all duration-300"
    >
      {/* 📡 Radar Background & Scanline */}
      <div className="elite-radar-bg absolute inset-0 opacity-[0.1] group-hover:opacity-[0.15] transition-opacity pointer-events-none" />
      <div className="elite-scanline opacity-10 group-hover:opacity-20 transition-opacity" />
      
      {/* Decorative mechanical accents */}
      <div className="absolute top-0 left-0 w-12 h-1 bg-primary/20" />
      <div className="absolute top-0 left-0 w-1 h-12 bg-primary/20" />

      {/* Header: Signal ID & League */}
      <div className="relative z-10 flex justify-between items-start mb-10">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-4">
            <div className="p-1.5 bg-slate-950 text-white dark:bg-primary dark:text-slate-950 border-2 border-slate-950 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]">
               <Terminal size={14} />
            </div>
            <span className="text-[11px] font-black text-foreground uppercase tracking-[0.4em] font-mono">
              SIG_ID: {pick.id.toString().padStart(4, '0')}
            </span>
          </div>
          <div className="flex items-center gap-3 mt-3">
             <div className="px-3 py-1 bg-slate-100 dark:bg-white/5 border-2 border-slate-950/10 dark:border-white/10 flex items-center gap-2">
                <Radio size={10} className="text-primary animate-pulse" />
                <span className="elite-label text-[10px] opacity-60 uppercase tracking-widest truncate max-w-[150px] font-black">
                  {pick.league.replace(/_/g, ' ')}
                </span>
             </div>
             <div className="flex items-center gap-2 px-3 py-1 bg-primary/5 border-2 border-primary/20">
                <Clock size={10} className="text-primary" />
                <span className="elite-label text-[10px] text-primary font-black uppercase">
                  T-{new Date(pick.kickoff_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
             </div>
          </div>
        </div>
        
        <Badge className={cn(
          "rounded-none border-4 border-slate-950 px-5 py-2.5 elite-heading text-xs tracking-[0.2em] uppercase transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,0.3)] group-hover:translate-x-1 group-hover:translate-y-1 group-hover:shadow-none duration-300",
          config.color,
          "text-white",
          config.shadow
        )}>
          {config.label}
        </Badge>
      </div>

      {/* Matchup Section */}
      <div className="relative z-10 mb-12 border-l-[10px] border-primary pl-8 py-2">
        <h3 className="text-5xl elite-heading leading-[0.8] group-hover:tracking-tighter transition-all duration-500 uppercase">
          {pick.home_team} <br />
          <span className="text-primary/20 font-normal text-3xl italic mx-1 font-sans">vs</span> <br />
          {pick.away_team}
        </h3>
      </div>

      {/* Prediction Data Grid */}
      <div className="relative z-10 grid grid-cols-3 border-[4px] border-slate-950 dark:border-white/10 bg-slate-100 dark:bg-slate-950/60 mb-10 divide-x-[4px] divide-slate-950 dark:divide-white/10 shadow-[10px_10px_0px_0px_rgba(0,0,0,0.1)]">
        <div className="p-6 text-center group-hover:bg-primary/5 transition-colors border-b-[4px] border-transparent hover:border-primary">
          <p className="elite-label text-[9px] mb-3 opacity-50 flex items-center justify-center gap-2 uppercase font-black tracking-widest">
             <Target size={12} className="text-primary" /> Mercado
          </p>
          <p className="elite-heading text-2xl text-primary truncate px-2 font-black uppercase tracking-tighter">{pick.pick}</p>
        </div>
        <div className="p-6 text-center group-hover:bg-primary/5 transition-colors border-b-[4px] border-transparent hover:border-primary">
          <p className="elite-label text-[9px] mb-3 opacity-50 flex items-center justify-center gap-2 uppercase font-black tracking-widest">
             <TrendingUp size={12} className="text-primary" /> Cuota
          </p>
          <p className="elite-heading text-2xl font-black">@{pick.odds.toFixed(2)}</p>
        </div>
        <div className="p-6 text-center group-hover:bg-primary/5 transition-colors border-b-[4px] border-transparent hover:border-primary">
          <p className="elite-label text-[9px] mb-3 opacity-50 flex items-center justify-center gap-2 uppercase font-black tracking-widest">
             <Activity size={12} className="text-primary" /> Stake
          </p>
          <p className="elite-heading text-2xl font-black">{pick.stake_unit}<span className="text-primary text-sm ml-1 font-sans font-normal opacity-50">U</span></p>
        </div>
      </div>

      {/* Bottom Bar: EV & Action */}
      <div className="relative z-10 flex items-center justify-between pt-8 border-t-[4px] border-slate-950/10 dark:border-white/10">
        <div className="flex items-center gap-5">
          <div className={cn(
            "w-14 h-14 flex items-center justify-center border-4 border-slate-950 transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,0.1)]",
            pick.ev > 0 ? "bg-blue-600 text-white shadow-[6px_6px_0px_0px_rgba(37,99,235,0.4)]" : "bg-slate-200 dark:bg-slate-800 text-muted-foreground"
          )}>
            <Zap size={24} fill={pick.ev > 0 ? "currentColor" : "none"} className={cn(pick.ev > 0 && "animate-pulse")} />
          </div>
          <div className="flex flex-col">
            <span className="elite-label text-[10px] mb-1 opacity-50 font-black tracking-widest uppercase">MODEL_EDGE</span>
            <span className={cn(
              "elite-heading text-3xl leading-none font-black",
              pick.ev > 0 ? "text-blue-500" : "text-muted-foreground/30"
            )}>
              {pick.ev > 0 ? '+' : ''}{Math.round(pick.ev * 100)}%
            </span>
          </div>
        </div>
        
        <button 
          onClick={onAnalysisClick}
          className="group/btn relative px-8 py-5 bg-slate-950 text-white dark:bg-white dark:text-slate-950 elite-heading text-xl hover:bg-primary dark:hover:bg-primary transition-all shadow-[8px_8px_0px_0px_#1D9E75] hover:shadow-none hover:translate-x-1 hover:translate-y-1 flex items-center gap-4 overflow-hidden"
        >
          <div className="absolute inset-0 bg-primary/20 -translate-x-full group-hover/btn:translate-x-0 transition-transform duration-500" />
          <span className="relative z-10 font-black tracking-widest">ANALYST</span>
          <ArrowUpRight size={24} className="relative z-10 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform duration-300" />
        </button>
      </div>

      {/* Lock Overlay for non-premium */}
      {!isPremium && (pick.confidence.toUpperCase() === "HIGH" || pick.confidence === "alta") && (
         <div className="absolute inset-0 z-20 bg-slate-950/95 backdrop-blur-sm flex flex-col items-center justify-center p-10 text-center border-[8px] border-slate-950">
            <div className="relative mb-8">
              <ShieldCheck className="w-20 h-20 text-primary animate-pulse" />
              <div className="absolute inset-0 bg-primary blur-3xl opacity-20" />
            </div>
            <p className="elite-label text-white/40 mb-3 uppercase tracking-[0.6em] font-mono text-xs">ENCRYPTED_SIGNAL_LOCK</p>
            <h4 className="text-5xl elite-heading text-white mb-10 tracking-tighter">ELITE_ACCESS_ONLY</h4>
            <button className="relative w-full bg-primary text-slate-950 elite-heading text-2xl px-12 py-5 shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)] hover:shadow-none hover:translate-x-2 hover:translate-y-2 transition-all group/lock font-black uppercase tracking-widest">
               AUTHORIZE_CLEARANCE
            </button>
            <div className="mt-8 flex gap-3">
              {[1, 2, 3, 4].map(i => <div key={i} className="w-2 h-2 bg-primary/20 rounded-none" />)}
            </div>
         </div>
      )}

      {/* Mechanical Corner Details */}
      <div className="absolute top-0 right-0 p-2 opacity-30 group-hover:opacity-100 transition-opacity flex flex-col items-end gap-1">
        <div className="w-6 h-1 bg-primary/40" />
        <div className="w-1 h-6 bg-primary/40" />
      </div>
      <div className="absolute bottom-4 right-4 opacity-10 flex gap-1.5">
        <div className="w-1.5 h-1.5 bg-foreground rounded-none" />
        <div className="w-1.5 h-1.5 bg-foreground rounded-none" />
        <div className="w-1.5 h-1.5 bg-foreground rounded-none" />
      </div>
    </motion.div>
  );
};
