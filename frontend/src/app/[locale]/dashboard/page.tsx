'use client';

import React from 'react';
import { useAuthStore } from '@/hooks/useAuth';
import { useStats } from '@/hooks/useStats';
import { useMatches } from '@/hooks/useMatches';
import { 
  Trophy, 
  TrendingUp, 
  Activity, 
  Zap, 
  Target, 
  ArrowUpRight,
  ChevronRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import { DataCard } from '@/components/ui/DataCard';
import { EliteRadarTable } from '@/components/dashboard/Elite/EliteRadarTable';
import { EliteMonthlyPerformanceChart } from '@/components/dashboard/Elite/EliteMonthlyPerformanceChart';
import { EliteLeagueQuickAccess } from '@/components/dashboard/Elite/EliteLeagueQuickAccess';
import { EliteQuinielaTracker } from '@/components/dashboard/Elite/EliteQuinielaTracker';
import { EliteProToolkit } from '@/components/dashboard/Elite/EliteProToolkit';
import QuotaProgress from '@/components/quota/QuotaProgress';
import Mounted from '@/components/Mounted';
import { useWorldCupPools } from '@/hooks/useWorldCupPools';
import Link from 'next/link';

import { useT, useLocale } from '@/hooks/useTranslations';

export default function DashboardPage() {
  const t = useT('dashboard');
  const { getLocalizedPath } = useLocale();
  const { user } = useAuthStore();
  const { trackRecord, isLoading: isLoadingStats } = useStats();
  const { matches: todayMatches, isLoading: isLoadingMatches } = useMatches('today');
  const { userPools } = useWorldCupPools();

  const stats = [
    { 
      title: t('stats.roi'), 
      value: isLoadingStats ? '---' : `+${trackRecord?.roi || '0'}%`, 
      icon: TrendingUp, 
      trend: { value: 12, direction: 'up' as const, label: t('stats.roi_trend') }
    },
    { 
      title: t('stats.yield'), 
      value: isLoadingStats ? '---' : `+${trackRecord?.yield || '0'}%`, 
      icon: Target, 
      trend: { value: 5, direction: 'up' as const, label: t('stats.yield_trend') }
    },
    { 
      title: t('stats.picks_won'), 
      value: isLoadingStats ? '---' : (trackRecord?.total_predictions || '0').toString(), 
      icon: Trophy, 
      trend: { value: 8, direction: 'up' as const, label: t('stats.picks_won_trend') }
    },
    { 
      title: t('stats.current_streak'), 
      value: isLoadingStats ? '---' : `${trackRecord?.current_streak || '0'}${t('stats.wins_suffix')}`, 
      icon: Activity, 
      trend: undefined
    },
  ];

  return (
    <div className="pb-24 relative overflow-x-hidden bg-white min-h-screen text-slate-900 pt-32">
      {/* Background System - Pristine Canvas */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-slate-50/30" />
        <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-emerald-500/[0.02] rounded-full blur-[150px]" />
      </div>

      <Mounted>
        {/* Elite Hero Section */}
        <section className="relative z-10 pb-20 border-b border-slate-100">
          <div className="container max-w-[1400px] mx-auto px-6">
            <div className="pt-4 lg:pt-8 relative">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-12">
                <div className="space-y-8 max-w-5xl relative z-10">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3 px-5 py-2 bg-slate-100 border border-slate-200 rounded-full shadow-sm group">
                       <div className="w-2 h-2 bg-primary rounded-full animate-pulse shadow-[0_0_12px_rgba(29,158,117,0.6)]" />
                       <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600 group-hover:text-primary transition-colors">{t('status_active')}</span>
                    </div>
                  </div>
                  
                  <h1 className="text-6xl md:text-8xl font-display text-slate-900 leading-[0.9] tracking-tighter uppercase font-black">
                    {t.rich('title', {
                      br: () => <br />,
                      elite: (chunks) => <span className="text-primary italic">{chunks}</span>
                    })}
                  </h1>

                  <p className="text-slate-500 font-medium text-xl lg:text-3xl max-w-3xl leading-relaxed">
                    {t('subtitle', {
                      username: user?.username?.split(' ')[0] || t('default_username')
                    })}
                  </p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-8 w-full lg:w-auto relative z-10">
                  <Link href={getLocalizedPath("/dashboard/picks")} className="h-28 px-16 bg-slate-900 text-white rounded-[2rem] flex items-center justify-center gap-8 font-display font-black text-4xl tracking-widest hover:bg-primary transition-all shadow-2xl shadow-slate-200 group uppercase">
                     {t('picks_today')} <ArrowUpRight className="group-hover:translate-x-2 group-hover:-translate-y-2 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Intelligence Matrix */}
        <section className="relative z-10 -mt-10 px-6">
          <div className="container max-w-[1400px] mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {stats.map((stat, i) => (
                <DataCard
                  key={stat.title}
                  title={stat.title}
                  value={stat.value}
                  icon={<stat.icon className="w-6 h-6 text-primary" />}
                  trend={stat.trend}
                  className="bg-white border-slate-200 rounded-[2.5rem] p-10 shadow-sm hover:shadow-2xl transition-all duration-700 hover:-translate-y-2"
                />
              ))}
            </div>
          </div>
        </section>

        {/* Core Analysis Hub */}
        <section className="relative z-10 py-24 px-6">
          <div className="container max-w-[1400px] mx-auto">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-16">
              
              <div className="xl:col-span-8 space-y-20">
                <div className="bg-white rounded-[3rem] border border-slate-100 p-2 shadow-sm">
                   <EliteRadarTable matches={todayMatches || []} isLoading={isLoadingMatches} />
                </div>
                
                <div className="bg-white rounded-[3rem] border border-slate-100 p-12 shadow-sm">
                  <div className="flex items-center justify-between mb-12">
                    <h3 className="text-3xl font-display font-black text-slate-900 uppercase">{t('monthly_performance')}</h3>
                    <TrendingUp className="text-primary" />
                  </div>
                  <div className="h-[400px]">
                    <EliteMonthlyPerformanceChart />
                  </div>
                </div>
              </div>

              <div className="xl:col-span-4 space-y-16">
                <QuotaProgress feature="picks" className="shadow-xl" />
                <EliteQuinielaTracker quinielas={userPools} />
                <EliteLeagueQuickAccess />
                <EliteProToolkit />
              </div>

            </div>
          </div>
        </section>
      </Mounted>
    </div>
  );
}

