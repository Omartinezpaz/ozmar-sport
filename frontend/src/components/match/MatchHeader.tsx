'use client';

import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, MapPin, Activity, ShieldCheck, Trophy } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { ResilientImage } from '@/components/ui/ResilientImage';

interface MatchHeaderProps {
  match: any;
}

export default function MatchHeader({ match }: MatchHeaderProps) {
  const isLive = match.status === 'live';
  const isFinished = match.status === 'finished';

  return (
    <div className="relative bg-white border border-slate-200 rounded-[4rem] p-12 md:p-16 lg:p-24 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-1000 group">
      {/* 🚀 Institutional Zen Accents */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_50%_0%,var(--primary)_10%,transparent_60%)] opacity-[0.03] pointer-events-none" />
      <div className="absolute top-0 right-0 p-12 opacity-[0.02] pointer-events-none group-hover:rotate-12 transition-transform duration-1000">
         <Trophy size={300} className="text-primary" />
      </div>
      
      <div className="relative z-10 flex flex-col items-center gap-16 md:gap-24">
        {/* Competition Node */}
        <div className="flex flex-col items-center gap-6">
           <div className="flex items-center gap-4 px-6 py-2.5 bg-slate-100 border border-slate-200 rounded-full shadow-sm group/badge">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse shadow-[0_0_12px_rgba(29,158,117,0.5)]" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600 group-hover/badge:text-primary transition-colors">
                 {match.competition.name.replace(/_/g, ' ')}
              </span>
           </div>
           
           <div className="flex flex-wrap items-center justify-center gap-8 text-slate-400 text-[10px] font-black uppercase tracking-[0.4em]">
              <span className="flex items-center gap-3"><Calendar size={14} className="text-primary"/> {format(new Date(match.scheduled_at), 'PPP', { locale: es }).toUpperCase()}</span>
              <div className="w-1 h-1 bg-slate-200 rounded-full" />
              <span className="flex items-center gap-3"><Clock size={14} className="text-primary"/> {format(new Date(match.scheduled_at), 'p')}</span>
              {match.venue && (
                <>
                  <div className="w-1 h-1 bg-slate-200 rounded-full" />
                  <span className="flex items-center gap-3"><MapPin size={14} className="text-primary"/> {match.venue.toUpperCase()}</span>
                </>
              )}
           </div>
        </div>

        {/* ⚔️ Monumental Score & Teams */}
        <div className="w-full grid grid-cols-1 md:grid-cols-3 items-center gap-12 md:gap-20">
          
          {/* HOME_TEAM_NODE */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col items-center md:items-end gap-10 group/team"
          >
             <div className="w-32 h-32 md:w-56 md:h-56 bg-slate-50 rounded-[3rem] border border-slate-100 flex items-center justify-center p-8 shadow-sm group-hover/team:shadow-2xl group-hover/team:border-primary/20 group-hover/team:-translate-y-2 transition-all duration-700 relative overflow-hidden">
                <div className="absolute inset-0 bg-primary/[0.01] opacity-0 group-hover/team:opacity-100 transition-opacity" />
                <div className="relative w-full h-full">
                  <ResilientImage src={match.home_team.logo_url} alt={match.home_team.name} className="transform group-hover/team:scale-110 transition-transform duration-1000 relative z-10" />
                </div>
             </div>
             <div className="space-y-2 text-center md:text-right">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em] mb-2">OPERADOR_LOCAL</p>
                <h2 className="text-4xl md:text-6xl font-display font-black text-slate-900 uppercase tracking-tighter leading-none group-hover/team:text-primary transition-colors">
                   {match.home_team.name}
                </h2>
             </div>
          </motion.div>

          {/* DYNAMIC_SCORE_ENGINE */}
          <div className="flex flex-col items-center gap-10">
             {isLive || isFinished ? (
               <div className="flex flex-col items-center">
                  <div className="text-8xl md:text-[12rem] font-display font-black text-slate-900 tracking-tighter flex items-center gap-8 leading-none drop-shadow-sm">
                    <motion.span initial={{ scale: 0.8 }} animate={{ scale: 1 }}>{match.score_home}</motion.span>
                    <span className="text-slate-100 text-6xl md:text-9xl font-sans italic opacity-40">:</span>
                    <motion.span initial={{ scale: 0.8 }} animate={{ scale: 1 }}>{match.score_away}</motion.span>
                  </div>
                  
                  {isLive && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-4 bg-slate-950 text-white font-black text-[11px] uppercase tracking-[0.4em] px-8 py-3.5 rounded-2xl mt-12 shadow-2xl shadow-slate-200 border border-slate-800"
                    >
                      <div className="w-2.5 h-2.5 bg-primary rounded-full animate-pulse shadow-[0_0_12px_rgba(29,158,117,0.8)]" />
                      <span className="text-primary italic">{match.minute}&apos;</span> EN_OPERACIÓN_LIVE
                    </motion.div>
                  )}
                  
                  {isFinished && (
                    <div className="bg-slate-50 text-slate-400 font-black text-[11px] uppercase tracking-[0.4em] px-8 py-3.5 rounded-2xl mt-12 border border-slate-200 shadow-inner">
                      EVENTO_FINALIZADO
                    </div>
                  )}
               </div>
             ) : (
               <div className="flex flex-col items-center gap-10">
                  <div className="text-7xl md:text-9xl font-display font-black text-slate-100 uppercase italic tracking-tighter opacity-30 select-none">VS</div>
                  <div className="flex items-center gap-4 px-8 py-3.5 bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-800">
                     <ShieldCheck size={20} className="text-primary" />
                     <span className="text-[11px] font-black uppercase tracking-[0.4em]">CALIBRACIÓN_PRE_MATCH</span>
                  </div>
               </div>
             )}
          </div>

          {/* AWAY_TEAM_NODE */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col items-center md:items-start gap-10 group/team"
          >
             <div className="w-32 h-32 md:w-56 md:h-56 bg-slate-50 rounded-[3rem] border border-slate-100 flex items-center justify-center p-8 shadow-sm group-hover/team:shadow-2xl group-hover/team:border-primary/20 group-hover/team:-translate-y-2 transition-all duration-700 relative overflow-hidden">
                <div className="absolute inset-0 bg-primary/[0.01] opacity-0 group-hover/team:opacity-100 transition-opacity" />
                <div className="relative w-full h-full">
                  <ResilientImage src={match.away_team.logo_url} alt={match.away_team.name} className="transform group-hover/team:scale-110 transition-transform duration-1000 relative z-10" />
                </div>
             </div>
             <div className="space-y-2 text-center md:text-left">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em] mb-2">OPERADOR_VISITA</p>
                <h2 className="text-4xl md:text-6xl font-display font-black text-slate-900 uppercase tracking-tighter leading-none group-hover/team:text-primary transition-colors">
                   {match.away_team.name}
                </h2>
             </div>
          </motion.div>
        </div>

        {/* 📊 Predictive Metrics Bar */}
        {(match.home_xg || match.away_xg) && (
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-8 pt-16 border-t border-slate-100 w-full max-w-6xl relative"
          >
            <div className="flex justify-between items-end px-4">
               <div className="flex flex-col gap-2">
                  <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.5em]">MODEL_EXPECTED_G</span>
                  <span className="text-5xl font-display font-black text-slate-900 italic tracking-tight">{match.home_xg?.toFixed(2)}</span>
               </div>
               <div className="flex flex-col items-center gap-3">
                  <Activity size={24} className="text-primary animate-pulse" />
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">REALTIME_FLOW</span>
               </div>
               <div className="flex flex-col items-end gap-2">
                  <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.5em]">DIXON_COLES_ALPHA</span>
                  <span className="text-5xl font-display font-black text-slate-900 italic tracking-tight">{match.away_xg?.toFixed(2)}</span>
               </div>
            </div>
            <div className="h-4 w-full flex bg-slate-50 rounded-full overflow-hidden border border-slate-100 p-1 shadow-inner relative">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: `${(match.home_xg / (match.home_xg + match.away_xg)) * 100}%` }}
                 transition={{ duration: 1.5, ease: "circOut" }}
                 className="bg-primary h-full rounded-l-full relative overflow-hidden"
               >
                  <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]" />
               </motion.div>
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: `${(match.away_xg / (match.home_xg + match.away_xg)) * 100}%` }}
                 transition={{ duration: 1.5, ease: "circOut" }}
                 className="bg-slate-900 h-full rounded-r-full relative overflow-hidden"
               >
                  <div className="absolute inset-0 bg-white/5 animate-[shimmer_2s_infinite]" />
               </motion.div>
            </div>
          </motion.div>
        )}
      </div>
      
      <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
}
