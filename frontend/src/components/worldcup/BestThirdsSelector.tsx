'use client';

import React from 'react';
import { Trophy, Star, CheckCircle2, TrendingUp, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { WORLD_CUP_2026_GROUPS, WC_Team } from '@/lib/world-cup-data';
import { useBracketPredictions } from '@/store/useBracketPredictions';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';

export const BestThirdsSelector: React.FC = () => {
  const t = useTranslations('dashboard.worldcup');
  const { groupPredictions, bestThirdTeamIds, setBestThirds } = useBracketPredictions();

  // Obtener todos los 3ros lugares actuales según las predicciones del usuario
  const thirdPlaceTeams: WC_Team[] = WORLD_CUP_2026_GROUPS.map(group => {
    const prediction = groupPredictions[group.id];
    if (prediction && prediction.teamIds[2]) {
      const teamId = prediction.teamIds[2];
      return group.teams.find(t => t.id === teamId)!;
    }
    return group.teams[2];
  }).filter(Boolean);

  // Equipos recomendados (Top 8 por ELO)
  const recommendedTeamIds = [...thirdPlaceTeams]
    .sort((a, b) => b.elo - a.elo)
    .slice(0, 8)
    .map(t => t.id);

  const calculateObjectiveBestThirds = () => {
    setBestThirds(recommendedTeamIds);
  };

  const toggleTeam = (teamId: string) => {
    if (bestThirdTeamIds.includes(teamId)) {
      setBestThirds(bestThirdTeamIds.filter(id => id !== teamId));
    } else {
      if (bestThirdTeamIds.length < 8) {
        setBestThirds([...bestThirdTeamIds, teamId]);
      }
    }
  };

  const getProjectedStats = (elo: number) => {
    const sortedElo = [...thirdPlaceTeams].sort((a, b) => b.elo - a.elo);
    const rank = sortedElo.findIndex(t => t.elo === elo);
    
    let pts = 0;
    let gd = 0;
    
    if (rank < 3) { pts = 7 + (2 - rank); gd = 4 - rank; }
    else if (rank < 6) { pts = 4 + (2 - (rank - 3)); gd = 1 - (rank - 3); }
    else if (rank < 9) { pts = 2 + (1 - (rank - 6)); gd = -1 - (rank - 6); }
    else { pts = 0; gd = -3 - (rank - 9); }

    return { pts, gd, rank: rank + 1 };
  };

  const selectedCount = bestThirdTeamIds.length;

  return (
    <div className="mt-32 space-y-12">
      <div className="flex flex-col md:flex-row items-center justify-between gap-8 border-b border-white/5 pb-12">
        <div className="text-left space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.5em]">{t('critical_selection')}</span>
          </div>
          <h3 className="text-5xl md:text-7xl font-bebas font-black tracking-tighter uppercase leading-none" dangerouslySetInnerHTML={{ __html: t.raw('best_thirds') }}>
          </h3>
          <p className={cn(
            "text-[10px] font-black uppercase tracking-[0.4em] transition-colors flex items-center gap-3",
            selectedCount === 8 ? "text-emerald-500" : "text-slate-400"
          )}>
            {selectedCount === 8 ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
            {t('selected_count', { count: selectedCount })}
          </p>
        </div>

        <button
          onClick={calculateObjectiveBestThirds}
          className="group px-10 py-5 bg-slate-900 border-2 border-emerald-500/20 hover:border-emerald-500 rounded-3xl flex items-center gap-4 transition-all hover:bg-emerald-500/5 active:scale-95"
        >
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
            <Star size={18} className="text-emerald-500" />
          </div>
          <div className="text-left">
            <p className="text-[8px] font-black uppercase tracking-widest text-emerald-500/60">{t('predictive_algorithm')}</p>
            <p className="text-xs font-black uppercase tracking-widest text-emerald-500">{t('elo_calculation')}</p>
          </div>
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
        {thirdPlaceTeams.map((team) => {
          const isSelected = bestThirdTeamIds.includes(team.id);
          const isRecommended = recommendedTeamIds.includes(team.id);
          const groupLabel = WORLD_CUP_2026_GROUPS.find(g => g.teams.some(t => t.id === team.id))?.id;
          const stats = getProjectedStats(team.elo);

          return (
            <motion.button
              key={team.id}
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => toggleTeam(team.id)}
              className={cn(
                "group relative p-8 rounded-[2.5rem] border transition-all duration-500 text-left overflow-hidden",
                isSelected 
                  ? "bg-emerald-500 border-emerald-400 shadow-[0_20px_50px_rgba(16,185,129,0.15)]" 
                  : "bg-slate-900/40 border-white/5 hover:border-white/10 hover:bg-slate-900/60"
              )}
            >
              <div className="absolute inset-0 bg-oz-grid opacity-[0.03] pointer-events-none" />
              
              <div className="flex justify-between items-start relative z-10">
                <span className={cn(
                  "text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl border",
                  isSelected ? "bg-black/20 border-black/10 text-slate-950" : "bg-white/5 border-white/5 text-white/30"
                )}>
                  {t('group_label', { label: groupLabel })}
                </span>
                
                {isRecommended && !isSelected && (
                  <div className="flex items-center gap-1.5 text-emerald-500">
                    <TrendingUp size={12} />
                    <span className="text-[8px] font-black uppercase tracking-widest">{t('top_elo')}</span>
                  </div>
                )}
              </div>

              <div className="space-y-6 mt-8 relative z-10">
                <div className="flex items-end justify-between">
                  <span className="text-5xl block filter drop-shadow-[0_10px_10px_rgba(0,0,0,0.3)]">{team.flag}</span>
                  <span className={cn(
                    "text-3xl font-bebas font-black italic",
                    isSelected ? "text-slate-900/30" : "text-white/5"
                  )}>
                    #{stats.rank}
                  </span>
                </div>

                <div className="space-y-4">
                  <h5 className={cn(
                    "text-2xl font-black font-bebas tracking-wide uppercase truncate leading-none",
                    isSelected ? "text-slate-950" : "text-white"
                  )}>
                    {team.name}
                  </h5>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className={cn(
                      "p-3 rounded-2xl border transition-colors",
                      isSelected ? "bg-black/10 border-black/5" : "bg-white/5 border-white/5"
                    )}>
                      <p className={cn("text-[8px] font-black uppercase mb-1", isSelected ? "text-slate-900/60" : "text-white/20")}>{t('pts')}</p>
                      <p className={cn("text-xl font-bebas font-black", isSelected ? "text-slate-950" : "text-emerald-500")}>{stats.pts}</p>
                    </div>
                    <div className={cn(
                      "p-3 rounded-2xl border transition-colors",
                      isSelected ? "bg-black/10 border-black/5" : "bg-white/5 border-white/5"
                    )}>
                      <p className={cn("text-[8px] font-black uppercase mb-1", isSelected ? "text-slate-900/60" : "text-white/20")}>{t('gd')}</p>
                      <p className={cn("text-xl font-bebas font-black", isSelected ? "text-slate-950" : "text-emerald-500")}>{stats.gd > 0 ? `+${stats.gd}` : stats.gd}</p>
                    </div>
                  </div>

                  <div className={cn(
                    "flex items-center justify-between pt-4 border-t",
                    isSelected ? "border-black/10" : "border-white/5"
                  )}>
                    <p className={cn(
                      "text-[9px] font-black uppercase tracking-[0.2em]",
                      isSelected ? "text-slate-900/60" : "text-white/20"
                    )}>
                      {t('confederation', { name: team.confederation })}
                    </p>
                    <p className={cn(
                      "text-[9px] font-black tracking-widest",
                      isSelected ? "text-slate-900/40" : "text-white/10"
                    )}>
                      ELO {team.elo}
                    </p>
                  </div>
                </div>
              </div>

              {isSelected && (
                <motion.div 
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute top-8 right-8"
                >
                  <CheckCircle2 size={24} className="text-slate-950" />
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {selectedCount === 8 && (
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="flex justify-center pt-12"
          >
            <div className="relative group">
              <div className="absolute -inset-1 bg-emerald-500 blur-xl opacity-30 group-hover:opacity-50 transition-opacity rounded-[2.5rem]" />
              <div className="relative px-16 py-8 bg-emerald-500 text-slate-950 rounded-[2.5rem] font-black font-bebas text-3xl tracking-widest flex items-center gap-8 shadow-2xl overflow-hidden">
                <Trophy size={40} className="animate-bounce" />
                <span>{t('bracket_sealed')}</span>
                <div className="flex gap-2">
                  <Star size={20} fill="currentColor" />
                  <Star size={20} fill="currentColor" />
                  <Star size={20} fill="currentColor" />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
