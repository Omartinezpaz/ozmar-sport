'use client';

import React from 'react';
import { ArrowUpRight, Activity, Search, Sparkles, TrendingUp, Zap, Gauge, Plus } from 'lucide-react';
import { useRevealAnimation } from '@/components/ui/PageTransition';
import { Match } from '@/lib/types';
import { useHydration } from '@/hooks/useHydration';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

import { useT, useLocale } from '@/hooks/useTranslations';

interface EliteRadarTableProps {
  matches: Match[];
  isLoading?: boolean;
}

export function EliteRadarTable({ matches, isLoading }: EliteRadarTableProps) {
  const t = useT('dashboard');
  const { locale } = useLocale();
  const reveal = useRevealAnimation(0.4);
  const mounted = useHydration();

  const handleAddToQuiniela = async (matchId: string | number) => {
    try {
      toast.success(t('radar.toast_added'));
    } catch (error) {
      toast.error(t('radar.toast_error'));
    }
  };

  if (!mounted) return null;

  return (
    <div className="space-y-12">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-10 border-b border-border pb-10">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="w-1.5 h-10 bg-primary rounded-full shadow-[0_0_20px_rgba(29,158,117,0.3)]" />
             <h2 className="text-3xl lg:text-4xl font-display font-black uppercase tracking-tight text-slate-900">
               {t.rich('radar.title', {
                 elite: (chunks) => <span className="text-primary italic">{chunks}</span>
               })}
             </h2>
          </div>
          <p className="text-[10px] font-black uppercase text-slate-500 tracking-[0.4em] pl-4">{t('radar.subtitle')}</p>
        </div>

        <div className="flex items-center gap-5 w-full lg:w-auto overflow-x-auto no-scrollbar pb-2 lg:pb-0">
           <div className="flex-shrink-0 flex items-center gap-4 px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl group hover:bg-white hover:shadow-lg transition-all duration-300">
             <Search size={18} className="text-primary animate-pulse" />
             <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">{t('radar.models_sync')}</span>
           </div>
           <div className="flex-shrink-0 flex items-center gap-4 bg-slate-900 text-white px-8 py-4 rounded-2xl shadow-xl shadow-slate-900/10">
             <Zap size={18} className="text-primary" />
             <span className="text-[11px] font-black uppercase tracking-[0.3em]">{t('radar.precision_badge')}</span>
           </div>
        </div>
      </div>
      
      <div className="relative group/radar-container">
        <div className="relative overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent hover:scrollbar-thumb-primary/40 transition-all">
          <table className="w-full text-left border-collapse relative z-10 min-w-[1200px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="sticky left-0 z-30 bg-slate-50/95 backdrop-blur-sm px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 border-r border-slate-200">{t('radar.table.strategy')}</th>
                <th className="px-6 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 text-center">{t('radar.table.time')}</th>
                <th className="px-6 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 text-center">{t('radar.table.prob')}</th>
                <th className="px-6 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 text-center">{t('radar.table.goals')}</th>
                <th className="px-6 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 text-center">{t('radar.table.status')}</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 text-right">{t('radar.table.actions')}</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-8 py-10"><div className="h-10 bg-slate-100 w-64 rounded-xl" /></td>
                    <td className="px-6 py-10"><div className="h-10 bg-slate-100 w-20 mx-auto rounded-xl" /></td>
                    <td className="px-6 py-10"><div className="h-10 bg-slate-100 w-56 mx-auto rounded-xl" /></td>
                    <td className="px-6 py-10"><div className="h-10 bg-slate-100 w-40 mx-auto rounded-xl" /></td>
                    <td className="px-6 py-10"><div className="h-10 bg-slate-100 w-32 mx-auto rounded-xl" /></td>
                    <td className="px-8 py-10 text-right"><div className="h-10 bg-slate-100 w-40 ml-auto rounded-xl" /></td>
                  </tr>
                ))
              ) : (matches && matches.length > 0) ? (
                matches.map((match) => {
                  const p = match.prediction;
                  const matchTime = match.start_time || match.scheduled_at;
                  
                  return (
                    <tr 
                      key={match.id}
                      className="group/row hover:bg-slate-50/80 transition-all duration-300"
                    >
                      <td className="sticky left-0 z-20 bg-white group-hover/row:bg-slate-50/95 backdrop-blur-sm px-8 py-8 border-r border-slate-100 transition-colors">
                        <div className="flex items-center gap-6">
                           <div className="flex flex-col gap-2">
                              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100 group-hover/row:bg-white group-hover/row:shadow-md transition-all">
                                 <Activity size={16} className="text-primary/40 group-hover/row:text-primary transition-colors" />
                              </div>
                           </div>
                           <div className="flex flex-col gap-1.5">
                             <span className="text-[10px] font-black text-primary uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full w-fit">
                               {match.competition?.name || t('radar.default_competition')}
                             </span>
                             <span className="text-2xl font-display font-black text-slate-900 leading-none group-hover/row:text-primary transition-colors whitespace-nowrap">
                               {match.home_team?.name} <span className="text-slate-300 font-medium px-1">/</span> {match.away_team?.name}
                             </span>
                           </div>
                        </div>
                      </td>

                      <td className="px-6 py-8 text-center">
                         <span className="text-sm font-black text-slate-400 font-mono tracking-tighter">
                           {matchTime ? new Date(matchTime).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                         </span>
                      </td>

                      <td className="px-6 py-8">
                         <div className="flex items-center justify-center gap-3">
                            {[
                              { label: '1', prob: p?.prob_home || p?.home_win_prob, color: 'bg-emerald-500' },
                              { label: 'X', prob: p?.prob_draw || p?.draw_prob, color: 'bg-slate-300' },
                              { label: '2', prob: p?.prob_away || p?.away_win_prob, color: 'bg-rose-500' }
                            ].map((item) => (
                              <div key={item.label} className="flex flex-col items-center gap-2">
                                <div className="w-16 bg-slate-100 h-2 rounded-full overflow-hidden">
                                   <div 
                                     className={cn("h-full transition-all duration-1000", item.color)} 
                                     style={{ width: `${(item.prob || 0) * 100}%` }} 
                                   />
                                </div>
                                <span className="text-[10px] font-black text-slate-500">{item.label} <span className="text-slate-900">{Math.round((item.prob || 0) * 100)}%</span></span>
                              </div>
                            ))}
                         </div>
                      </td>

                      <td className="px-6 py-8">
                        <div className="flex flex-col items-center gap-2">
                           <div className="flex items-center gap-2 text-slate-400">
                              <span className="text-[10px] font-black uppercase tracking-widest">{t('radar.table.over_under')}</span>
                           </div>
                           <div className="flex items-center gap-3">
                              <Gauge size={14} className={(p?.over_25_prob || 0) > 0.6 ? "text-primary" : "text-slate-300"} />
                              <span className={cn(
                                "text-sm font-display font-black",
                                (p?.over_25_prob || 0) > 0.6 ? "text-primary" : "text-slate-900"
                              )}>{Math.round((p?.over_25_prob || 0) * 100)}%</span>
                           </div>
                        </div>
                      </td>

                      <td className="px-6 py-8 text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-full">
                           <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                           <span className="text-[10px] font-black uppercase tracking-widest">{t('radar.live_signal')}</span>
                        </div>
                      </td>

                      <td className="px-8 py-8 text-right">
                         <button 
                           onClick={() => handleAddToQuiniela(match.id)}
                           className="p-4 bg-primary text-white rounded-2xl hover:scale-110 active:scale-95 transition-all shadow-lg shadow-primary/20 group/btn"
                         >
                            <Plus size={20} className="group-hover/btn:rotate-90 transition-transform duration-300" />
                         </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-32 text-center">
                    <div className="flex flex-col items-center gap-6">
                       <Activity className="text-slate-200 animate-pulse" size={80} />
                      <div className="space-y-2">
                         <h3 className="text-3xl font-display font-black text-slate-400 uppercase">{t('radar.syncing')}</h3>
                         <p className="text-[10px] font-black text-slate-400/70 uppercase tracking-[0.4em]">{t('radar.waiting_data')}</p>
                      </div>
                    </div>
                  </td>
                </tr>
              )}

            </tbody>
          </table>
          
          <div className="absolute top-0 right-0 bottom-0 w-20 bg-gradient-to-l from-white to-transparent pointer-events-none z-30 opacity-0 group-hover/radar-container:opacity-100 transition-opacity duration-500 hidden lg:block" />
        </div>
      </div>
    </div>
  );
}
