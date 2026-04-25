'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { 
  TrendingUp, 
  Users, 
  Target, 
  Zap, 
  ChevronRight,
  Activity,
  Clock,
  Swords,
  Trophy,
  ArrowUpRight,
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

import { matchesApi, predictionsApi, quinielasApi } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/hooks/useAuth';
import { RotatingAdBanner } from '@/components/ads/RotatingAdBanner';
import { cn } from '@/lib/utils';
import PageTransition, { useRevealAnimation } from '@/components/ui/PageTransition';
import Mounted from '@/components/Mounted';

// Elite Components
import { EliteStatsCard } from '@/components/dashboard/Elite/EliteStatsCard';
import { EliteProToolkit } from '@/components/dashboard/Elite/EliteProToolkit';
import { EliteQuinielaTracker } from '@/components/dashboard/Elite/EliteQuinielaTracker';
import { MonthlyPerformanceChart } from '@/components/dashboard/Elite/EliteMonthlyPerformanceChart';
import { EliteRadarTable } from '@/components/dashboard/Elite/EliteRadarTable';
import { ElitePredictionCard } from '@/components/dashboard/Elite/ElitePredictionCard';

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  
  // Fetch real data
  const { data: todayMatches, isLoading: isLoadingMatches } = useSWR('matches/today', matchesApi.getToday);
  const { data: featuredPredictions, isLoading: isLoadingPredictions } = useSWR('predictions/featured', predictionsApi.getFeatured);
  const { data: myQuinielas } = useSWR('quinielas/me', quinielasApi.getMyQuinielas);
  const { data: trackRecord, isLoading: isLoadingStats } = useSWR('stats/track-record/public', statsApi.getPublic);

  const stats = [
    { 
      title: 'ROI (90d)', 
      value: isLoadingStats ? '---' : `${trackRecord?.roi > 0 ? '+' : ''}${trackRecord?.roi || '0'}%`, 
      icon: TrendingUp, 
      color: 'text-primary', 
      bg: 'bg-primary/5', 
      trend: (trackRecord?.roi > 0 ? 'up' : 'neutral') as any
    },
    { 
      title: 'Accuracy IA', 
      value: isLoadingStats ? '---' : `${trackRecord?.win_rate || '0'}%`, 
      icon: Target, 
      color: 'text-blue-500', 
      bg: 'bg-blue-500/5', 
      trend: 'up' as any
    },
    { 
      title: 'Picks Ganados', 
      value: isLoadingStats ? '---' : (trackRecord?.total_predictions || '0').toString(), 
      icon: Trophy, 
      color: 'text-amber-500', 
      bg: 'bg-amber-500/5', 
      trend: 'up' as any
    },
    { 
      title: 'Racha Actual', 
      value: isLoadingStats ? '---' : `${trackRecord?.current_streak || '0'} W`, 
      icon: Activity, 
      color: 'text-slate-400', 
      bg: 'bg-slate-400/5', 
      trend: 'neutral' as any
    },
  ];

  const heroReveal = useRevealAnimation(0.1);

  return (
    <PageTransition className="font-barlow pb-24 relative overflow-hidden">
      <Mounted>
        {/* 🧩 Content Wrapper */}
        <div className="relative z-10 space-y-12 lg:space-y-20">
          
          {/* 🚀 Refined Premium Hero */}
          <motion.section {...heroReveal} className="pt-2 lg:pt-4 px-2 relative">
            {/* Technical Deco */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden opacity-10">
              <div className="absolute top-0 right-0 w-[400px] h-[400px] elite-radar-bg -translate-y-1/2 translate-x-1/2" />
            </div>

            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10">
              <div className="space-y-4 max-w-4xl relative z-10">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 px-3 py-1 bg-slate-950 text-white border border-slate-950 shadow-[2px_2px_0px_0px_#1D9E75]">
                     <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                     <span className="text-[9px] font-black uppercase tracking-[0.3em]">System v4.2 // Inteligencia Activa</span>
                  </div>
                  <div className="h-px w-12 bg-slate-950/10 dark:bg-white/10" />
                </div>
                
                <h1 className="text-5xl md:text-7xl lg:text-9xl elite-heading leading-[0.8] tracking-tighter">
                  PANEL DE <br />
                  <span className="text-primary">CONTROL</span>
                </h1>
                
                <p className="text-muted-foreground font-medium text-lg lg:text-2xl max-w-2xl leading-relaxed">
                  Bienvenido, <span className="text-foreground font-bold underline decoration-primary decoration-4 underline-offset-8">{user?.username?.split(' ')[0] || 'ANALISTA'}</span>. 
                  Los modelos de <span className="text-foreground font-bold italic">Dixon-Coles</span> y <span className="text-foreground font-bold italic">XGBoost</span> están sincronizados.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-6 w-full lg:w-auto relative z-10">
                <Link href="/dashboard/picks" className="group h-20 px-10 bg-primary text-slate-950 font-black font-bebas text-2xl flex items-center justify-center gap-4 shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all">
                  EXPLORAR_PICKS <Zap size={24} className="fill-current" />
                </Link>
                
                <div className="h-20 px-8 border-2 border-slate-950 dark:border-white/10 flex flex-col justify-center bg-card shadow-[4px_4px_0px_0px_rgba(0,0,0,0.05)]">
                  <span className="text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground leading-none mb-2">Auth_Status</span>
                  <span className="text-3xl elite-heading leading-none">
                    {user?.current_plan === 'pro' ? 'ELITE_ACCESS' : 'FREE_ANALYST'}
                  </span>
                </div>
              </div>
            </div>
          </motion.section>

          {/* 📊 Key Performance Metrics */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 px-2">
            {stats.map((stat, idx) => (
              <EliteStatsCard key={idx} {...stat} index={idx} />
            ))}
          </section>

          <div className="grid lg:grid-cols-12 gap-12 lg:gap-20 px-2">
            
            {/* Main Column */}
            <div className="lg:col-span-8 space-y-20 lg:space-y-32">
              
              {/* 📈 Analytics Performance */}
              <MonthlyPerformanceChart />

              {/* 💎 Premium Predictions */}
              <section className="space-y-12">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-8 border-b-2 border-slate-950/10 dark:border-white/5 pb-10">
                  <div className="space-y-2">
                    <h2 className="text-5xl elite-heading">Predicciones <span className="text-primary">Destacadas</span></h2>
                    <p className="elite-label text-muted-foreground">Algoritmos de alta confianza // Dixon-Coles Engine</p>
                  </div>
                  <Link href="/dashboard/picks" className="group flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors">
                    VER_TODOS_LOS_MODELOS <ChevronRight size={14} className="group-hover:translate-x-2 transition-transform" />
                  </Link>
                </div>
                
                <div className="grid md:grid-cols-2 gap-10">
                  {isLoadingPredictions ? (
                    Array(2).fill(0).map((_, i) => (
                      <div key={i} className="elite-card-brutalist h-full min-h-[420px] bg-card animate-pulse relative overflow-hidden flex flex-col justify-between !p-0">
                         <div className="absolute inset-0 elite-scanline opacity-10" />
                         <div className="bg-slate-950/10 dark:bg-white/5 h-20 border-b-[6px] border-slate-950" />
                         <div className="p-8 space-y-4">
                           <div className="h-12 bg-slate-950/10 dark:bg-white/10 w-3/4" />
                           <div className="h-12 bg-slate-950/10 dark:bg-white/10 w-1/2" />
                         </div>
                         <div className="bg-slate-950/5 dark:bg-white/5 h-24 mt-auto border-t-[6px] border-slate-950/5" />
                      </div>
                    ))
                  ) : featuredPredictions && featuredPredictions.length > 0 ? (
                    featuredPredictions.slice(0, 2).map((pred, idx) => (
                      <ElitePredictionCard key={pred.id} prediction={pred as any} index={idx} />
                    ))
                  ) : (
                    <div className="col-span-2 py-32 text-center border-2 border-dashed border-slate-950/20 bg-card relative overflow-hidden">
                      <div className="absolute inset-0 elite-radar-bg opacity-10" />
                      <Activity className="text-primary/20 mx-auto mb-8 animate-pulse" size={64} />
                      <p className="font-bebas text-4xl text-muted-foreground uppercase tracking-widest relative z-10">Sincronizando flujo de inteligencia...</p>
                    </div>
                  )}
                </div>
              </section>

              {/* 🛰️ Live Market Radar */}
              <EliteRadarTable matches={todayMatches || []} isLoading={isLoadingMatches} />
            </div>

            {/* Sidebar Column */}
            <div className="lg:col-span-4 space-y-16 lg:space-y-24">
              
              {/* 🏁 Quiniela Mini-Tracker */}
              <EliteQuinielaTracker quinielas={myQuinielas} />

              {/* 🛠️ Pro Toolkit */}
              <EliteProToolkit />
              
              {/* 📢 Dynamic Context Banner */}
              <div className="bg-card border-2 border-slate-950/10 dark:border-white/5 p-10 relative overflow-hidden shadow-[8px_8px_0px_0px_rgba(0,0,0,0.02)]">
                 <div className="absolute top-0 left-0 w-1.5 h-full bg-primary/20" />
                 <div className="absolute top-0 right-0 p-2 opacity-10">
                    <Activity size={12} className="animate-pulse" />
                 </div>
                 <RotatingAdBanner 
                    slotName="dashboard_sidebar" 
                    variant="sidebar"
                    intervalSeconds={20}
                    freeOnly={true}
                    userPlan={user?.current_plan}
                    dismissible={false}
                 />
                 <div className="flex flex-col items-center mt-10 gap-2">
                    <div className="h-px w-full bg-slate-950/5 dark:bg-white/5" />
                    <p className="text-[8px] font-black elite-label text-center italic opacity-30 uppercase tracking-[0.4em]">Publicidad Institucional // System Broadcast</p>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </Mounted>
    </PageTransition>

  );
}
