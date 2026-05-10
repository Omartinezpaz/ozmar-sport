'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { StatCardGradient } from '@/components/stats/StatCardGradient';
import { FormationBuilder } from '@/components/tactics/FormationBuilder';
import { DetailedStatsTable } from '@/components/stats/DetailedStatsTable';
import { PrecisionCard } from '@/components/stats/PrecisionCard';
import { DataCard } from '@/components/ui/DataCard';
import { useT } from '@/hooks/useTranslations';
import { 
  Trophy, 
  Target, 
  Activity, 
  TrendingUp, 
  Shield, 
  Zap 
} from 'lucide-react';

export default function StatsPage() {
  const t = useT('analytics');
  return (
    <div className="space-y-16 lg:space-y-24 pb-24 font-body bg-slate-950 min-h-screen pt-12 text-slate-100">
      {/* Background System - Elite Canvas */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-slate-950" />
        <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-primary/[0.05] rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 container max-w-[1400px] mx-auto px-2 lg:px-6 space-y-16 lg:space-y-24">
        {/* Header Seccion */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 border-b border-slate-800 pb-12">
          <div className="space-y-6">
            <div className="flex items-center gap-6">
               <div className="flex items-center gap-3 px-5 py-2 bg-slate-900 border border-slate-800 rounded-full shadow-sm">
                  <Activity size={16} className="text-primary animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">{t('metrics.badge')}</span>
               </div>
               <div className="h-px w-20 bg-slate-800" />
               <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-600">{t('metrics.neural_analytics')}</span>
            </div>
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-h1 text-white leading-none uppercase tracking-tighter"
            >
              {t.rich('metrics.title', {
                elite: (chunks) => <span className="text-primary italic">{chunks}</span>
              })}
            </motion.h1>
            <p className="text-xl font-medium text-slate-400 max-w-2xl leading-relaxed uppercase opacity-80 italic">
              {t.rich('metrics.subtitle', {
                big_data: (chunks) => <span className="text-white font-black underline decoration-primary/20 decoration-8 underline-offset-[12px]">{chunks}</span>
              })}
            </p>
          </div>
          <div className="flex items-center gap-6 bg-slate-900 border border-slate-800 rounded-3xl px-10 py-6">
            <div className="px-4 py-2 bg-primary/10 rounded-xl border border-primary/20">
              <span className="text-[10px] font-black text-primary uppercase tracking-widest">{t('metrics.live_sync')}</span>
            </div>
            <div className="w-3 h-3 bg-primary rounded-full animate-pulse shadow-[0_0_12px_rgba(29,158,117,0.5)]" />
          </div>
        </div>

        {/* Grid de KPIs Principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <DataCard 
            title={t('metrics.kpis.precision')}
            value="87.4%"
            trend={{ value: 2.1, direction: 'up', label: t('metrics.kpis.vs_yesterday') }}
            icon={<Target className="w-5 h-5" />}
          />
          <DataCard 
            title={t('metrics.kpis.value_bets')}
            value="142"
            subtitle={t('metrics.kpis.last_24h')}
            icon={<TrendingUp className="w-5 h-5" />}
          />
          <DataCard 
            title={t('metrics.kpis.roi')}
            value="+12.5%"
            variant="highlight"
            trend={{ value: 0.8, direction: 'up', label: t('metrics.kpis.this_month') }}
            icon={<Zap className="w-5 h-5" />}
          />
          <DataCard 
            title={t('metrics.kpis.alerts')}
            value="08"
            subtitle={t('metrics.kpis.require_attention')}
            icon={<Activity className="w-5 h-5" />}
          />
        </div>

        {/* Seccion Mixta: XI Ideal + Precisión */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2">
            <FormationBuilder />
          </div>
          <div className="space-y-8">
            <PrecisionCard 
              percentage={92}
              label={t('metrics.precision_card.winner')}
              sublabel={t('metrics.precision_card.winner_desc')}
            />
            <PrecisionCard 
              percentage={78}
              label={t('metrics.precision_card.over_25')}
              sublabel={t('metrics.precision_card.over_25_desc')}
              color="blue"
            />
          </div>
        </div>

        {/* Seccion Estadísticas Detalladas (H2H) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <DetailedStatsTable 
            title="REAL MADRID VS FC BARCELONA"
            stats={[
              { label: t('metrics.tables.possession'), teamA: 52, teamB: 48, percentage: true },
              { label: t('metrics.tables.shots'), teamA: 14, teamB: 12 },
              { label: t('metrics.tables.xg'), teamA: 2.14, teamB: 1.85 },
              { label: t('metrics.tables.pass_accuracy'), teamA: 88, teamB: 86, percentage: true },
              { label: t('metrics.tables.corners'), teamA: 6, teamB: 4 },
            ]}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <StatCardGradient 
              title={t('metrics.tables.top_scorers')}
              icon="⚽"
              gradient="green"
              players={[
                { rank: 1, name: 'Robert Lewandowski', team: 'BARCELONA', value: 12 },
                { rank: 2, name: 'Kylian Mbappé', team: 'REAL MADRID', value: 9 },
                { rank: 3, name: 'Vinícius Júnior', team: 'REAL MADRID', value: 8 },
              ]}
            />
            <StatCardGradient 
              title={t('metrics.tables.top_assists')}
              icon="🎯"
              gradient="blue"
              players={[
                { rank: 1, name: 'Lamine Yamal', team: 'BARCELONA', value: 7 },
                { rank: 2, name: 'Jude Bellingham', team: 'REAL MADRID', value: 5 },
                { rank: 3, name: 'Raphinha', team: 'BARCELONA', value: 5 },
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
