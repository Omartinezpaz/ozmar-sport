'use client';

import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Target, 
  ShieldCheck, 
  AlertCircle, 
  ArrowUpRight, 
  Info,
  Filter,
  BarChart3,
  Dna,
  Zap,
  Activity,
  Sparkles,
  Lock,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  ZAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  CartesianGrid
} from 'recharts';
import { useAuthStore } from "@/hooks/useAuth";
import { useT } from '@/hooks/useTranslations';
import { apiClient } from '@/lib/api';
import useSWR from 'swr';
import Link from 'next/link';

import { DataCard } from '@/components/ui/DataCard';
import { DataTable } from '@/components/ui/DataTable';
import RadarFilters, { FilterState } from '@/components/value-bets/RadarFilters';
import Mounted from '@/components/Mounted';

const fetcher = (url: string) => apiClient.get(url).then(res => res.data.data);

export default function ValueBetsPage() {
  const t = useT('dashboard');
  const [filters, setFilters] = useState<FilterState>({
    league: null,
    minEv: 5,
    minOdds: 1.1,
    maxOdds: null,
    lineupConfirmed: false
  });

  const queryParams = new URLSearchParams();
  if (filters.league) queryParams.set('league', filters.league);
  queryParams.set('min_ev', (filters.minEv / 100).toString());
  queryParams.set('min_odds', filters.minOdds.toString());
  if (filters.lineupConfirmed) queryParams.set('lineup_confirmed', 'true');

  const { data: valueData, isLoading } = useSWR(`/value-bets/active?${queryParams.toString()}`, fetcher, {
    refreshInterval: 60000 
  });
  
  const user = useAuthStore((state) => state.user);
  const isPro = user?.role === 'pro' || user?.role === 'elite' || user?.role === 'admin';

  const columns = [
    { 
      key: 'teams', 
      header: t('value_bets.table.match_id'),
      render: (val: string, row: any) => (
        <div className="flex flex-col gap-2 py-4">
          <span className="text-2xl font-display font-black text-slate-900 group-hover:text-primary transition-colors tracking-tight uppercase leading-none">{val}</span>
          <div className="flex items-center gap-4">
            <span className="text-[9px] text-slate-400 uppercase font-black tracking-[0.3em] bg-slate-50 px-3 py-1 rounded-lg border border-slate-100">{row.competition}</span>
            {row.advanced_context?.lineup_confirmed && (
              <span className="text-[9px] bg-primary text-white px-3 py-1 rounded-lg font-black tracking-widest shadow-lg shadow-primary/20">{t('value_bets.table.lineup_ok')}</span>
            )}
          </div>
        </div>
      )
    },
    { 
      key: 'pick', 
      header: t('value_bets.table.market_algo'),
      render: (val: string) => (
        <div className="bg-slate-50 border border-slate-100 px-6 py-3 rounded-2xl group-hover:bg-white transition-colors">
          <span className="text-slate-900 text-xs font-display font-black uppercase tracking-widest">
            {val}
          </span>
        </div>
      )
    },
    { 
      key: 'market_odds', 
      header: t('value_bets.table.market_odds'), 
      align: 'center' as const,
      render: (val: number) => (
        <div className="flex flex-col items-center gap-2">
          <span className="text-3xl font-display font-black text-slate-900">@{val.toFixed(2)}</span>
          <div className="w-20 h-1 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-slate-300" style={{ width: `${(1/val) * 100}%` }} />
          </div>
        </div>
      )
    },
    { 
      key: 'model_prob', 
      header: t('value_bets.table.prob_ia'), 
      align: 'center' as const,
      render: (val: number) => (
        <div className="flex flex-col items-center gap-2">
          <span className="text-3xl font-display font-black text-primary italic">{val}%</span>
          <div className="w-20 h-1 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-primary" style={{ width: `${val}%` }} />
          </div>
        </div>
      )
    },
    { 
      key: 'ev', 
      header: t('value_bets.table.ev'), 
      align: 'center' as const,
      render: (val: number) => (
        <div className="flex flex-col items-center gap-1">
          <div className={cn(
            "font-display font-black text-5xl leading-none tracking-tighter",
            val > 10 ? 'text-emerald-500' : val > 5 ? 'text-primary' : 'text-slate-300'
          )}>
            {val > 0 ? '+' : ''}{val}%
          </div>
          <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{t('value_bets.table.alpha_edge')}</span>
        </div>
      )
    },
    { 
      key: 'staking', 
      header: t('value_bets.table.stake'), 
      align: 'center' as const,
      render: (val: any) => (
        <div className="flex flex-col items-center gap-2 bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-xl shadow-slate-200 group-hover:bg-primary transition-all duration-500">
          <span className="font-display font-black text-3xl leading-none">{val?.stake_units}U</span>
          <span className="text-[8px] font-black uppercase tracking-widest opacity-60">
            {val?.strategy?.replace('_', ' ') || t('value_bets.table.kelly_mod')}
          </span>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-16 lg:space-y-24 pb-24 font-body bg-white min-h-screen pt-12">
      {/* Background System - Pristine Canvas */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-slate-50/30" />
        <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-primary/[0.02] rounded-full blur-[150px]" />
      </div>

      <Mounted>
        {/* 🚀 Zen Elite Header */}
        <section className="relative z-10 px-2 lg:px-6 pb-20 border-b border-slate-100">
          <div className="container max-w-[1400px] mx-auto">
            <header className="flex flex-col xl:flex-row xl:items-end justify-between gap-16">
              <div className="space-y-10 max-w-4xl">
                <div className="flex items-center gap-6">
                   <div className="flex items-center gap-3 px-5 py-2 bg-slate-100 border border-slate-200 rounded-full shadow-sm group">
                      <Zap size={16} className="text-primary animate-pulse" />
                      <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600 group-hover:text-primary transition-colors">{t('value_bets.engine_version')}</span>
                   </div>
                   <div className="h-px w-20 bg-slate-100" />
                   <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">{t('value_bets.market_radar')}</span>
                </div>
                
                <h1 className="text-h1 text-slate-900 leading-[0.9] tracking-tighter uppercase">
                  {t.rich('value_bets.title', { 
                    accent: (chunks) => <span className="text-primary italic">{chunks}</span> 
                  })}
                </h1>
                
                <p className="text-slate-400 font-medium text-xl lg:text-3xl leading-relaxed max-w-3xl">
                  {t.rich('value_bets.subtitle', {
                    accent: (chunks) => <span className="text-slate-900 font-black underline decoration-primary/20 decoration-8 underline-offset-[12px]">{chunks}</span>
                  })}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-8">
                 <div className="bg-white border border-slate-200 p-8 rounded-[2.5rem] min-w-[220px] shadow-sm hover:shadow-xl transition-all duration-700 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-primary" />
                    <div className="space-y-3">
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-3">
                          <ShieldCheck size={14} className="text-primary" /> {t('value_bets.system_status')}
                       </p>
                       <p className="text-3xl font-display font-black text-slate-900 uppercase">
                          {isPro ? t('value_bets.access_elite') : t('value_bets.free_level')}
                       </p>
                    </div>
                 </div>
              </div>
            </header>
          </div>
        </section>

        {/* 📊 Radar Controls */}
        <section className="relative z-10 px-2 lg:px-6">
          <div className="container max-w-[1400px] mx-auto">
             <RadarFilters 
                leagues={Array.from(new Set((valueData?.bets || []).map((b: any) => b.competition)))} 
                onFilterChange={setFilters} 
             />
          </div>
        </section>

        {/* 📈 Intelligence Analytics Matrix */}
        <section className="relative z-10 px-2 lg:px-6">
          <div className="container max-w-[1400px] mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
               <DataCard 
                 title={t('value_bets.yield_alpha')}
                 value={valueData?.scan?.yield || "+14.2%"}
                 icon={<TrendingUp className="w-6 h-6 text-primary" />}
                 className="bg-white border-slate-200 rounded-[3rem] p-10 shadow-sm hover:shadow-2xl transition-all duration-700"
               />
               <DataCard 
                 title={t('value_bets.avg_value')}
                 value={valueData?.scan?.avg_ev ? `+${valueData.scan.avg_ev}%` : '+8.4%'}
                 icon={<Zap className="w-6 h-6 text-amber-500" />}
                 variant="highlight"
                 className="bg-slate-900 border-slate-800 rounded-[3rem] p-10 shadow-2xl transition-all duration-700 group"
               />
               <DataCard 
                 title={t('value_bets.value_alerts')}
                 value={valueData?.bets?.length || 0}
                 icon={<Activity className="w-6 h-6 text-blue-500" />}
                 className="bg-white border-slate-200 rounded-[3rem] p-10 shadow-sm hover:shadow-2xl transition-all duration-700"
               />
            </div>
          </div>
        </section>

        {/* 🎯 High-Fidelity Visualizations */}
        <section className="relative z-10 px-2 lg:px-6">
          <div className="container max-w-[1400px] mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
              
              {/* Scatter Matrix (Zen Elite) */}
              <div className="bg-white border border-slate-200 rounded-[3rem] p-12 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-700 group relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                    <Target size={120} className="text-primary" />
                 </div>
                 <div className="flex items-center justify-between mb-16 border-b border-slate-50 pb-8">
                    <div className="space-y-3">
                       <h3 className="text-3xl font-display font-black text-slate-900 flex items-center gap-6 uppercase tracking-tight leading-none">
                          <Target className="text-primary animate-pulse" size={28} /> {t('value_bets.dispersion')}
                       </h3>
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">{t('value_bets.mapping_edge')}</p>
                    </div>
                 </div>
                 
                  <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                       <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: -20 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" vertical={true} strokeOpacity={0.6} />
                          <XAxis 
                             type="number" 
                             dataKey="model_prob" 
                             name={t('value_bets.table.prob_ia')} 
                             unit="%" 
                             stroke="#334155" 
                             fontSize={11} 
                             fontWeight="900"
                             tickLine={true} 
                             axisLine={{ stroke: '#475569', strokeWidth: 2 }}
                          />
                          <YAxis 
                             type="number" 
                             dataKey="ev" 
                             name={t('value_bets.table.ev')} 
                             unit="%" 
                             stroke="#334155" 
                             fontSize={11} 
                             fontWeight="900"
                             tickLine={true} 
                             axisLine={{ stroke: '#475569', strokeWidth: 2 }}
                          />
                          <ZAxis type="number" dataKey="market_odds" range={[100, 800]} name={t('pick_card.odds')} />
                          <Tooltip 
                             cursor={{ strokeDasharray: '3 3', stroke: '#1D9E75' }}
                             content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                   const item = payload[0].payload;
                                   return (
                                      <div className="bg-white border border-slate-200 p-8 rounded-[2rem] shadow-2xl space-y-4">
                                         <div className="space-y-1">
                                            <p className="text-slate-900 font-display font-black text-2xl uppercase tracking-tight">{item.teams}</p>
                                            <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest">{item.competition}</p>
                                         </div>
                                         <div className="h-px bg-slate-100" />
                                         <div className="grid grid-cols-2 gap-8">
                                            <div className="space-y-1">
                                               <span className="text-slate-400 font-black uppercase tracking-widest text-[8px]">{t('value_bets.edge_value')}</span>
                                               <p className="text-primary font-display font-black text-2xl">+{item.ev}%</p>
                                            </div>
                                            <div className="space-y-1">
                                               <span className="text-slate-400 font-black uppercase tracking-widest text-[8px]">{t('value_bets.market_odds_short')}</span>
                                               <p className="text-slate-900 font-display font-black text-2xl">@{item.market_odds}</p>
                                            </div>
                                         </div>
                                      </div>
                                   );
                                }
                                return null;
                             }}
                          />
                          <Scatter name="ValueBets" data={valueData?.bets || []}>
                             {valueData?.bets?.map((entry: any, index: number) => (
                                <Cell key={`cell-${index}`} fill={entry.ev > 12 ? '#10b981' : '#1D9E75'} fillOpacity={0.6} stroke="#fff" strokeWidth={2} />
                             ))}
                          </Scatter>
                       </ScatterChart>
                    </ResponsiveContainer>
                 </div>
              </div>

              {/* Advanced Intelligence Terminal */}
              <div className="bg-slate-50 border border-slate-200 rounded-[4rem] p-16 flex flex-col items-center justify-center text-center space-y-10 group hover:shadow-2xl hover:border-primary/20 transition-all duration-700 relative overflow-hidden">
                 <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                 <div className="w-32 h-32 bg-white rounded-[2.5rem] flex items-center justify-center text-slate-300 shadow-xl border border-slate-100 group-hover:rotate-12 transition-all duration-700">
                    <BarChart3 className="text-primary/20 group-hover:text-primary transition-colors" size={56} />
                 </div>
                 <div className="space-y-6">
                    <h3 className="text-4xl font-display font-black text-slate-900 uppercase tracking-tight">{t('value_bets.optimized_curve')}</h3>
                    <p className="text-slate-500 font-medium text-xl max-w-sm mx-auto leading-relaxed uppercase opacity-60 italic">
                       {t('value_bets.processing_history')}
                    </p>
                 </div>
                 <div className="px-10 py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.4em] shadow-xl group-hover:bg-primary transition-colors duration-500">
                    {t('value_bets.syncing_alpha')}
                 </div>
              </div>
            </div>
          </div>
        </section>

        {/* ⚡ Operation Signals Table */}
        <section className="relative z-10 px-2 lg:px-6 pt-24 pb-20">
          <div className="container max-w-[1400px] mx-auto space-y-16">
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-10 px-4">
                <div className="flex items-center gap-6">
                   <div className="w-2 h-10 bg-primary rounded-full shadow-[0_0_15px_rgba(29,158,117,0.5)]" />
                   <h2 className="text-4xl lg:text-6xl font-display font-black text-slate-900 uppercase tracking-tight leading-none">
                     {t.rich('value_bets.value_signals', { 
                        accent: (chunks) => <span className="text-primary italic">{chunks}</span> 
                     })}
                   </h2>
                </div>
                <div className="flex items-center gap-6 bg-slate-50 border border-slate-200 rounded-3xl px-10 py-5 shadow-sm">
                   <Dna size={24} className="text-primary animate-pulse" />
                   <span className="text-[10px] text-slate-400 font-black uppercase tracking-[0.4em]">{t('value_bets.radar_scanning')}</span>
                </div>
             </div>
             
             <div className="bg-white border border-slate-200 rounded-[4rem] p-4 lg:p-8 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-1000 overflow-hidden">
                <DataTable 
                   columns={columns} 
                   data={valueData?.bets || []}
                   className="zen-elite-table"
                />
             </div>
          </div>
        </section>
        
        {/* 🚨 Tactical Risk Management */}
        <section className="px-2 lg:px-6 pb-24">
          <div className="container max-w-[1400px] mx-auto">
             <div className="bg-slate-900 rounded-[4rem] p-16 lg:p-24 relative overflow-hidden group border border-slate-800 shadow-2xl">
                <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-primary/[0.05] rounded-full blur-[150px] -translate-y-1/2 translate-x-1/2" />
                <div className="flex flex-col md:flex-row items-center gap-12 relative z-10">
                   <div className="w-24 h-24 bg-white/5 border border-white/10 rounded-[2rem] flex items-center justify-center text-primary shadow-2xl group-hover:scale-110 transition-transform duration-700">
                      <AlertCircle size={48} />
                   </div>
                   <div className="space-y-6 text-center md:text-left">
                      <h4 className="text-5xl font-display font-black text-white uppercase tracking-tight leading-none">{t('value_bets.risk_protocol')}</h4>
                      <p className="text-slate-400 font-black text-xs lg:text-sm uppercase leading-relaxed tracking-[0.3em] max-w-5xl">
                         {t.rich('value_bets.risk_desc', {
                            white: (chunks) => <span className="text-white">{chunks}</span>,
                            accent: (chunks) => <span className="text-primary">{chunks}</span>
                         })}
                      </p>
                   </div>
                </div>
             </div>
          </div>
        </section>
      </Mounted>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .zen-elite-table thead th { 
          @apply bg-slate-50 text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 py-10 px-8 border-b border-slate-100;
        }
        .zen-elite-table tbody td {
          @apply py-8 px-8 border-b border-slate-50 transition-all duration-300;
        }
        .zen-elite-table tbody tr:hover td {
          @apply bg-slate-50/50;
        }
      `}</style>
    </div>
  );
}
