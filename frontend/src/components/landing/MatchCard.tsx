"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { ValueBetBadge } from '@/components/ai/ValueBetBadge';

import { useTranslations } from "next-intl";

interface MatchCardProps {
  match: any;
}

export const MatchCard: React.FC<MatchCardProps> = ({ match }) => {
  const t = useTranslations('landing.sections.matches.internal.card');
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <motion.article 
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.5 }}
      className="group bg-slate-900/40 backdrop-blur-xl p-8 md:p-10 border border-white/5 hover:border-emerald-500/30 transition-all duration-700 relative overflow-hidden rounded-[2.5rem] shadow-2xl"
    >
      {/* 🚀 Corner tactical decorator */}
      <div className="absolute top-0 right-0 w-24 h-24 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none">
        <div className="absolute top-8 right-8 w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
        <div className="absolute top-8 right-12 w-8 h-px bg-emerald-500/40" />
        <div className="absolute top-12 right-8 w-px h-8 bg-emerald-500/40" />
      </div>

      {/* 💎 Badge de Valor si aplica */}
      {match.prediction?.is_value_bet && (
        <div className="absolute top-0 right-0 p-8">
          <ValueBetBadge 
            value={match.prediction.ev_value} 
            className="scale-110 shadow-[0_0_20px_rgba(16,185,129,0.2)]"
          />
        </div>
      )}

      <div className="flex flex-col gap-8 relative z-10">
        
        {/* ⚽ Info Equipos */}
        <div className="flex-1 min-w-0 space-y-4">
          <div className="flex items-center gap-4">
            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.5em]">
              {match.competition.name}
            </span>
            <div className="h-px flex-1 bg-white/5" />
          </div>
          <h3 className="text-4xl md:text-5xl font-display font-black text-white leading-[0.9] uppercase tracking-tighter group-hover:translate-x-2 transition-transform duration-700">
            {match.home_team.name} <br />
            <span className="text-emerald-500 italic opacity-50 text-2xl md:text-3xl mr-2">vs</span> 
            {match.away_team.name}
          </h3>
        </div>

        {/* 📈 Predicción Block */}
        {match.prediction && (
          <div className="grid grid-cols-2 gap-6 pt-8 border-t border-white/5">
            
            <div className="flex flex-col gap-2">
              <span className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-500">{t('pick_label')}</span>
              <div className="flex items-center gap-3 bg-emerald-500/5 px-5 py-3 rounded-xl border border-emerald-500/10 group-hover:border-emerald-500/30 transition-colors">
                <span className="text-2xl md:text-3xl font-display font-black text-emerald-400 tracking-wider uppercase leading-none">
                  {match.prediction.pick || t('pending')}
                </span>
              </div>
            </div>
            
            <div className="flex flex-col items-end gap-2 text-right">
              <span className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-500">{t('odds_label')}</span>
              <div className="h-[52px] flex items-center justify-end">
                <span className="text-3xl md:text-4xl font-display font-black text-white tracking-widest leading-none">
                  @{match.prediction.market_odds_home ? match.prediction.market_odds_home.toFixed(2) : "1.00"}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 🚀 Hover Action Bar */}
      <div className="mt-10 pt-8 border-t border-white/5 flex items-center justify-between opacity-40 group-hover:opacity-100 transition-all duration-700">
        <div className="flex items-center gap-4">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] group-hover:text-slate-400 transition-colors">
            {match.prediction?.ai_reasoning ? t('analysis_ready') : t('sync_ok')}
          </span>
        </div>
        <button className="text-[10px] font-black uppercase tracking-[0.5em] text-emerald-500 hover:text-emerald-400 transition-all flex items-center gap-4 group/btn">
          {t('details')} 
          <span className="text-lg group-hover/btn:translate-x-2 transition-transform">→</span>
        </button>
      </div>

    </motion.article>

  );
};
