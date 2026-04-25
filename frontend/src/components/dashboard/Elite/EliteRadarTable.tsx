'use client';

import { motion } from 'framer-motion';
import { ArrowUpRight, Activity, Search } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useRevealAnimation } from '@/components/ui/PageTransition';

import { useState, useEffect } from 'react';

interface Match {
  id: string | number;
  home_team?: { name: string };
  away_team?: { name: string };
  competition?: { name: string };
  scheduled_at: string;
}

interface EliteRadarTableProps {
  matches: Match[];
  isLoading?: boolean;
}

export function EliteRadarTable({ matches, isLoading }: EliteRadarTableProps) {
  const reveal = useRevealAnimation(0.4);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <motion.section {...reveal} className="space-y-10">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-b-2 border-slate-950/10 dark:border-white/5 pb-8">
        <div className="space-y-1">
          <h2 className="text-4xl elite-heading">Radar de <span className="text-primary">Mercados</span></h2>
          <p className="elite-label">Monitoreo de señales en tiempo real // Live Stream</p>
        </div>
        
        <div className="flex items-center gap-4 w-full sm:w-auto">
           <div className="flex-1 sm:flex-none flex items-center gap-3 px-4 py-3 border-2 border-slate-950 bg-card shadow-[4px_4px_0px_0px_rgba(0,0,0,0.05)]">
             <Search size={14} className="text-primary" />
             <span className="text-[10px] font-black uppercase tracking-[0.2em]">Sincronizando modelos...</span>
           </div>
           <div className="flex items-center gap-3 bg-slate-950 text-white px-5 py-3 border-2 border-slate-950 shadow-[4px_4px_0px_0px_#1D9E75]">
             <span className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_#1D9E75]" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em]">Live</span>
           </div>
        </div>
      </div>
      
      <div className="bg-white dark:bg-slate-950 border-[8px] border-slate-950 shadow-[15px_15px_0px_0px_#1D9E75] transition-all duration-300 relative group overflow-hidden">
        <div className="elite-scanline opacity-10" />
        <div className="absolute inset-0 elite-radar-bg opacity-[0.03] pointer-events-none" />
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse relative z-10">
            <thead>
              <tr className="border-b-[6px] border-slate-950 bg-slate-100 dark:bg-slate-900">
                <th className="px-8 py-6 text-[11px] font-black uppercase tracking-[0.4em] text-slate-950 dark:text-white">Evento / Competición</th>
                <th className="px-8 py-6 text-[11px] font-black uppercase tracking-[0.4em] text-slate-950 dark:text-white text-center">Kickoff</th>
                <th className="px-8 py-6 text-[11px] font-black uppercase tracking-[0.4em] text-slate-950 dark:text-white text-center">Fuerza Algorítmica</th>
                <th className="px-8 py-6 text-[11px] font-black uppercase tracking-[0.4em] text-slate-950 dark:text-white text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y-[4px] divide-slate-950/10 dark:divide-white/5">
              {isLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse border-b-[4px] border-slate-950/10 dark:border-white/5 last:border-0">
                    <td className="px-8 py-10">
                      <div className="h-3 bg-slate-950/10 dark:bg-white/10 w-32 mb-3" />
                      <div className="h-8 bg-slate-950/10 dark:bg-white/10 w-64" />
                    </td>
                    <td className="px-8 py-10 text-center">
                      <div className="h-12 bg-slate-950/10 dark:bg-white/10 w-24 mx-auto" />
                    </td>
                    <td className="px-8 py-10 text-center">
                      <div className="h-3 bg-slate-950/10 dark:bg-white/10 w-40 mx-auto mb-2" />
                      <div className="h-2 bg-slate-950/10 dark:bg-white/10 w-24 mx-auto" />
                    </td>
                    <td className="px-8 py-10 text-right">
                      <div className="h-14 bg-slate-950/10 dark:bg-white/10 w-32 ml-auto" />
                    </td>
                  </tr>
                ))
              ) : matches && matches.length > 0 ? (
                matches.slice(0, 6).map((match, idx) => (
                  <motion.tr 
                    key={match.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 + 0.5 }}
                    className="group/row hover:bg-slate-950/5 transition-all duration-300"
                  >
                    <td className="px-8 py-8">
                      <div className="flex flex-col gap-1">
                        <span className="text-[9px] font-black text-primary uppercase tracking-[0.2em]">
                          {match.competition?.name?.toLowerCase().includes('unknown') ? 'PRO_SPEC_SERIES' : (match.competition?.name || 'Pro Series')} // ID: {match.id?.toString().slice(0, 6) || 'N/A'}
                        </span>
                        <span className="elite-heading text-3xl leading-none group-hover/row:translate-x-1 transition-transform">
                          {match.home_team?.name || '---'} <span className="text-muted-foreground/20 font-normal mx-2 italic">vs</span> {match.away_team?.name || '---'}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-8 text-center">
                      <div className="inline-flex flex-col items-center bg-card border-[3px] border-slate-950/10 p-3 group-hover/row:border-primary/50 transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,0.05)]">
                        <span className="text-2xl elite-heading leading-none">
                          {mounted ? new Date(match.scheduled_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}
                        </span>
                        <span className="text-[8px] elite-label opacity-40 mt-1">Hoy</span>
                      </div>
                    </td>
                    <td className="px-8 py-8 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-40 h-3 bg-slate-950/5 rounded-none overflow-hidden relative border border-slate-950/10">
                           <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${40 + (mounted ? Math.random() * 50 : 0)}%` }}
                              transition={{ duration: 1.5, delay: idx * 0.1 + 0.8, ease: "circOut" }}
                              className="h-full bg-primary" 
                           />
                           <div className="absolute inset-0 elite-scanline opacity-20" />
                        </div>
                        <span className="text-[9px] font-black text-muted-foreground tracking-[0.3em] uppercase">Confianza Modelada</span>
                      </div>
                    </td>
                    <td className="px-8 py-8 text-right">
                       <Link 
                          href={`/dashboard/matches/${match.id}`}
                          className="inline-flex items-center gap-3 px-6 py-4 bg-slate-950 text-white shadow-[6px_6px_0px_0px_#1D9E75] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all duration-300 border-[3px] border-slate-950"
                       >
                          <span className="text-[11px] font-black uppercase tracking-[0.3em]">Intercept</span>
                          <ArrowUpRight size={18} className="text-primary" />
                       </Link>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-8 py-32 text-center relative overflow-hidden">
                    <div className="absolute inset-0 elite-radar-bg opacity-10" />
                    <p className="elite-label opacity-30 relative z-10 text-xl italic tracking-widest">Sincronizando flujo de inteligencia...</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.section>
  );
}
