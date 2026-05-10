"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Target, Clock, Zap, ArrowUpRight, Terminal, Radio, Activity, ShieldCheck, Lock } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useT, useLocale } from "@/hooks/useTranslations";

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
  index?: number;
}

export const PickCard: React.FC<PickCardProps> = ({ pick, isPremium = false, onAnalysisClick, index = 0 }) => {
  const t = useT('dashboard');
  const { locale } = useLocale();
  const [mounted, setMounted] = React.useState(false);
  
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isHighConfidence = pick.confidence.toUpperCase() === "HIGH" || pick.confidence === "alta";
  const isValue = pick.confidence.toUpperCase() === "VALUE" || pick.confidence === "value";
  
  const confidenceConfig = {
    high: { label: t('pick_card.confidence.high'), color: "bg-foreground", accent: "text-primary", border: "border-primary/30" },
    value: { label: t('pick_card.confidence.value'), color: "bg-blue-600", accent: "text-white", border: "border-blue-400" },
    medium: { label: t('pick_card.confidence.medium'), color: "bg-muted", accent: "text-muted-foreground", border: "border-border" }
  };

  const config = isHighConfidence ? confidenceConfig.high : isValue ? confidenceConfig.value : confidenceConfig.medium;

  if (!mounted) return <div className="h-[580px] bg-muted animate-pulse rounded-[4rem] border border-border shadow-sm" />;

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 1, ease: "circOut" }}
      className="relative bg-card border border-border rounded-[4rem] p-12 flex flex-col h-full min-h-[580px] group overflow-hidden transition-all duration-1000 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5"
    >
      {/* 🚀 Institutional Zen Accents */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/[0.01] -translate-y-1/2 translate-x-1/2 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-10 left-10 opacity-[0.02] group-hover:opacity-[0.08] transition-all duration-1000 pointer-events-none group-hover:scale-110">
         <Target size={300} className="text-primary" />
      </div>
      
      {/* Header Section: Neural ID & Protocol */}
      <div className="relative z-10 flex justify-between items-start mb-16">
        <div className="space-y-6">
          <div className="flex items-center gap-5">
            <div className="w-12 h-12 rounded-[1.25rem] bg-foreground text-primary flex items-center justify-center shadow-xl group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-700">
              <Terminal size={22} />
            </div>
            <div className="space-y-1">
               <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.6em]">{t('pick_card.neural_node')}</p>
               <p className="text-[11px] font-black text-foreground uppercase tracking-[0.2em]">{t('pick_card.id_prefix')}{pick.id.toString().padStart(4, '0')}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
             <div className="px-5 py-2 bg-muted border border-border rounded-2xl flex items-center gap-3">
                <Radio size={14} className="text-primary animate-pulse" />
                <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest truncate max-w-[180px]">
                  {pick.league.replace(/_/g, ' ')}
                </span>
             </div>
          </div>
        </div>
        
        <div className={cn(
          "px-8 py-3.5 rounded-2xl border font-black text-[10px] uppercase tracking-[0.4em] shadow-sm transition-all duration-700 group-hover:shadow-xl",
          isHighConfidence ? "bg-primary text-primary-foreground border-primary shadow-primary/20" : 
          isValue ? "bg-blue-600 text-white border-blue-500 shadow-blue-500/20" : 
          "bg-muted text-muted-foreground border-border"
        )}>
          {config.label}
        </div>
      </div>

      {/* Matchup Monument */}
      <div className="relative z-10 mb-16 border-l-[12px] border-primary pl-12 py-6 space-y-4">
        <div className="flex items-center gap-3 text-[10px] font-black text-muted-foreground uppercase tracking-[0.5em] mb-4">
           <Clock size={16} className="text-primary" /> {t('pick_card.start_time')}{formatTime(pick.kickoff_at)}
        </div>
        <h3 className="text-6xl lg:text-7xl font-display font-black leading-[0.85] uppercase text-foreground group-hover:tracking-tighter transition-all duration-1000">
          {pick.home_team} <br />
          <span className="text-muted-foreground/30 font-medium text-5xl italic mx-1 font-body lowercase leading-none block my-2">{t('prediction_card.vs')}</span>
          {pick.away_team}
        </h3>
      </div>

      {/* High-Performance Data Matrix */}
      <div className="relative z-10 grid grid-cols-3 bg-muted border border-border rounded-[2.5rem] mb-16 divide-x divide-border overflow-hidden transition-all duration-1000 group-hover:bg-card group-hover:border-primary/20 group-hover:shadow-2xl group-hover:shadow-primary/5 shadow-inner">
        <div className="p-8 text-center space-y-4">
          <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.3em] flex items-center justify-center gap-3">
             <Target size={14} className="text-primary" /> {t('pick_card.pick')}
          </p>
          <p className="font-display text-4xl text-primary font-black uppercase tracking-widest leading-none">{pick.pick}</p>
        </div>
        <div className="p-8 text-center space-y-4">
          <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.3em] flex items-center justify-center gap-3">
             <TrendingUp size={14} className="text-primary" /> {t('pick_card.odds')}
          </p>
          <p className="font-display text-4xl font-black text-foreground leading-none">@{pick.odds.toFixed(2)}</p>
        </div>
        <div className="p-8 text-center space-y-4">
          <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.3em] flex items-center justify-center gap-3">
             <Activity size={14} className="text-primary" /> {t('pick_card.stake')}
          </p>
          <p className="font-display text-4xl font-black text-foreground leading-none">{pick.stake_unit}U</p>
        </div>
      </div>

      {/* Operational Analytics Footer */}
      <div className="relative z-10 mt-auto flex items-center justify-between pt-12 border-t border-border">
        <div className="flex items-center gap-6 group/ev">
          <div className={cn(
            "w-20 h-20 flex items-center justify-center rounded-[1.5rem] border transition-all duration-700",
            pick.ev > 0 ? "bg-foreground text-primary shadow-2xl shadow-foreground/20 border-border" : "bg-muted text-muted-foreground/50 border-border"
          )}>
            <Zap size={32} fill={pick.ev > 0 ? "currentColor" : "none"} className={cn(pick.ev > 0 && "animate-pulse")} />
          </div>
          <div className="space-y-1">
            <span className="text-[10px] text-muted-foreground font-black tracking-[0.4em] uppercase">{t('pick_card.ev')}</span>
            <div className="flex items-end gap-2">
               <span className={cn(
                "font-display text-5xl leading-none font-black",
                pick.ev > 0 ? "text-primary" : "text-muted-foreground/30"
              )}>
                {pick.ev > 0 ? `+${pick.ev.toFixed(1)}` : '0.0'}%
              </span>
              <div className="w-2 h-2 bg-primary rounded-full mb-1 opacity-0 group-hover/ev:opacity-100 transition-opacity" />
            </div>
          </div>
        </div>
        
        <button 
          onClick={onAnalysisClick}
          className="group/btn relative h-20 px-12 bg-foreground text-background rounded-[1.5rem] font-display font-black text-2xl hover:bg-primary hover:text-primary-foreground transition-all flex items-center gap-6 overflow-hidden shadow-2xl shadow-foreground/10 active:scale-95"
        >
          <span className="relative z-10 tracking-[0.2em]">{t('pick_card.analysis')}</span>
          <ArrowUpRight size={28} className="relative z-10 group-hover/btn:translate-x-2 group-hover/btn:-translate-y-2 transition-transform duration-700" />
        </button>
      </div>

      {/* 🔐 High-Security Elite Lock Overlay */}
      {!isPremium && (pick.confidence.toUpperCase() === "HIGH" || pick.confidence === "alta") && (
         <div className="absolute inset-0 z-20 bg-background/95 backdrop-blur-2xl flex flex-col items-center justify-center p-16 text-center animate-in fade-in zoom-in duration-700">
            <div className="relative mb-12">
              <div className="w-32 h-32 rounded-[2.5rem] bg-foreground border border-border flex items-center justify-center shadow-2xl">
                <Zap className="w-16 h-16 text-primary animate-pulse" />
              </div>
              <div className="absolute inset-0 bg-primary blur-[80px] opacity-20 animate-pulse" />
            </div>
            <div className="space-y-4 mb-12">
               <p className="text-[11px] text-primary font-black uppercase tracking-[0.8em]">{t('pick_card.lock.encrypted')}</p>
               <h4 className="text-7xl font-display font-black text-foreground tracking-tighter uppercase leading-none">{t('pick_card.lock.elite_access')}</h4>
               <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.4em]">{t('pick_card.lock.requires_pro')}</p>
            </div>
            <button className="w-full bg-foreground text-background font-display font-black text-3xl px-16 py-7 rounded-[2rem] shadow-2xl shadow-foreground/20 hover:bg-primary hover:text-primary-foreground hover:scale-105 transition-all uppercase tracking-widest flex items-center justify-center gap-6">
               {t('pick_card.lock.unlock')} <ShieldCheck size={28} className="text-primary" />
            </button>
            <div className="mt-12 flex gap-4">
              {[1, 2, 3, 4, 5].map(i => <div key={i} className="w-2.5 h-2.5 bg-primary/20 rounded-full" />)}
            </div>
         </div>
      )}

      {/* 🏁 Industrial Design Corner Details */}
      <div className="absolute bottom-0 right-0 p-8 opacity-5 group-hover:opacity-40 transition-opacity flex gap-4 pointer-events-none">
        <div className="w-1.5 h-12 bg-primary rounded-full" />
        <div className="w-12 h-1.5 bg-primary rounded-full" />
      </div>
    </motion.div>
  );
};
