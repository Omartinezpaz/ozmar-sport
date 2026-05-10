'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ChevronLeft, BarChart3, Sparkles, Dna, Activity, 
  Search, ShieldAlert, Zap, TrendingUp, Clock 
} from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useAuthStore } from '@/hooks/useAuth';
import { analyticsApi, teamsApi } from '@/lib/api';
import { Team, GoalTimingData, GoalTimingBucket } from '@/lib/types';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';


export default function GoalTimingPage() {
  const t = useTranslations('dashboard.analytics');
  const user = useAuthStore((state) => state.user);
  const [selectedTeam, setSelectedTeam] = useState<{ id: number, name: string }>({ id: 1, name: 'Manchester City' });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Team[]>([]);

  const { data, isLoading } = useSWR<GoalTimingData>(
    user?.role !== 'free' ? ['analytics/team/goal-timing', selectedTeam.id] : null,
    (key: any) => analyticsApi.getTeamGoalTiming(key[1])
  );

  useEffect(() => {
    if (searchQuery.length >= 2) {
      teamsApi.search(searchQuery).then(setSearchResults).catch(() => setSearchResults([]));
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  if (user?.role === 'free') {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-900/40 border border-slate-800/50 p-16 rounded-[3rem] backdrop-blur-xl max-w-2xl space-y-10 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-amber-500/50" />
          <div className="w-24 h-24 bg-amber-500/10 rounded-3xl flex items-center justify-center text-amber-500 border border-amber-500/20 mx-auto">
             <ShieldAlert size={48} />
          </div>
          <div className="space-y-4">
             <h1 className="text-6xl font-bebas text-slate-100 uppercase tracking-tight leading-none">{t('restricted.title')}</h1>
             <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">{t('restricted.subtitle')}</p>
          </div>
          <Link href="/dashboard/upgrade" className="inline-block bg-emerald-600 text-slate-950 font-bebas font-black uppercase tracking-widest text-xl px-12 py-5 rounded-2xl hover:bg-emerald-500 transition-all shadow-xl shadow-emerald-900/20 active:scale-95">
            {t('restricted.button')}
          </Link>
        </motion.div>
      </div>
    );
  }

  const distribution = data?.distribution || [];
  const maxGoals = Math.max(...distribution.map((d: GoalTimingBucket) => d.conceded), 1);

  return (
    <div className="min-h-screen bg-[#0a1219] text-slate-400 font-barlow pb-24">
      
      {/* Background Decor */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-emerald-500/[0.02] rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500/[0.02] rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 container max-w-[1400px] mx-auto px-4 lg:px-8 space-y-12 pt-12">
        
        {/* Header */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col xl:flex-row xl:items-end justify-between gap-12 border-b border-slate-800/50 pb-12"
        >
          <div className="space-y-8">
            <div className="flex items-center gap-6">
              <Link
                href="/dashboard"
                className="group flex items-center gap-3 px-5 py-2 bg-slate-900/50 border border-slate-800 rounded-full hover:bg-slate-800 transition-all"
              >
                <ChevronLeft size={16} className="text-slate-500 group-hover:text-emerald-500 transition-colors" />
                <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-slate-500">{t('header.back')}</span>
              </Link>
              <div className="h-px w-20 bg-slate-800" />
              <span className="text-[10px] font-bold uppercase tracking-[0.5em] text-slate-600">{t('header.version')}</span>
            </div>

            <h1 className="text-7xl lg:text-8xl font-bebas text-slate-100 leading-[0.85] tracking-tighter uppercase">
              {t.rich('header.title', {
                br: () => <br />,
                elite: (chunks) => <span className="text-emerald-500 italic">{chunks}</span>
              })}
            </h1>

            <p className="text-slate-500 font-bold text-xl lg:text-2xl leading-relaxed max-w-2xl uppercase tracking-tight">
              {t.rich('header.subtitle', {
                highlight: (chunks) => (
                  <span className="text-slate-200 underline decoration-emerald-500/20 decoration-8 underline-offset-[12px]">
                    {chunks}
                  </span>
                )
              })}
            </p>
          </div>

          <div className="w-full xl:w-auto space-y-4">
            <div className="relative group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-emerald-500 transition-colors" size={20} />
              <input 
                type="text"
                placeholder={t('search.placeholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full xl:w-96 bg-slate-950/50 border border-slate-800 rounded-[1.5rem] pl-16 pr-6 py-5 text-slate-100 font-bold placeholder:text-slate-700 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all"
              />
              
              <AnimatePresence>
                {searchResults.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 right-0 mt-4 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-xl"
                  >
                    {searchResults.map((team) => (
                      <button 
                        key={team.id}
                        onClick={() => {
                          setSelectedTeam({ id: team.id, name: team.name });
                          setSearchQuery('');
                          setSearchResults([]);
                        }}
                        className="w-full text-left p-5 hover:bg-emerald-500/10 cursor-pointer text-sm text-slate-300 font-bold border-b border-slate-800/50 last:border-0 transition-colors flex items-center justify-between group/item"
                      >
                        {team.name}
                        <TrendingUp size={14} className="text-slate-600 group-hover/item:text-emerald-500 transition-colors" />
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <div className="flex items-center justify-end gap-3">
              <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{t('search.active_node')}</span>
              <div className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest">
                {selectedTeam.name}
              </div>
            </div>
          </div>
        </motion.header>

        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-32 flex flex-col items-center gap-8"
            >
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 border-4 border-emerald-500/10 rounded-full" />
                <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              </div>
              <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.4em] animate-pulse">
                {t('loading')}
              </p>
            </motion.div>
          ) : (
            <motion.div 
              key="content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid lg:grid-cols-12 gap-12"
            >
              
              {/* Heatmap Area */}
              <div className="lg:col-span-8 space-y-8">
                <Card className="bg-slate-900/40 border-slate-800/50 rounded-[3rem] p-12 lg:p-16 backdrop-blur-md relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500/0 via-emerald-500/40 to-emerald-500/0" />
                  
                  <div className="flex items-center justify-between mb-16">
                    <div className="space-y-3">
                      <h3 className="text-4xl font-bebas font-black text-slate-100 uppercase tracking-tight leading-none flex items-center gap-4">
                        <Activity className="text-emerald-500" size={32} />
                        {t('vulnerability.title')}
                      </h3>
                      <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.3em] pl-12 flex items-center gap-2">
                        <Clock size={12} /> {t('vulnerability.stats', { count: data?.total_conceded || 0 })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-end gap-4 h-80 mt-12 px-4">
                    {distribution.length > 0 ? distribution.map((item: GoalTimingBucket, idx: number) => {
                      const height = `${(item.conceded / maxGoals) * 100}%`;
                      const isHigh = item.conceded_percentage > 30;
                      const isMed = item.conceded_percentage > 15;
                      
                      return (
                        <div key={idx} className="flex-1 flex flex-col items-center justify-end group/bar relative">
                          <div className="absolute bottom-full mb-6 opacity-0 group-hover/bar:opacity-100 transition-all transform translate-y-2 group-hover/bar:translate-y-0 text-center z-20 bg-slate-950 border border-slate-800 text-slate-100 p-4 rounded-2xl shadow-2xl min-w-[80px]">
                            <span className="block text-3xl font-bebas font-black leading-none">{item.conceded}</span>
                            <span className="block text-[8px] font-black uppercase tracking-[0.2em] text-emerald-500 mt-2">{item.conceded_percentage}%</span>
                            <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-slate-800" />
                          </div>

                          <div 
                            className={cn(
                              "w-full rounded-2xl transition-all duration-700 hover:scale-110 shadow-lg relative overflow-hidden",
                              isHigh ? "bg-rose-500 shadow-rose-900/20" : 
                              isMed ? "bg-amber-500 shadow-amber-900/20" : 
                              "bg-emerald-500 shadow-emerald-900/20"
                            )} 
                            style={{ height }}
                          >
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                          </div>

                          <div className="mt-8 text-slate-600 font-bold text-[10px] uppercase tracking-widest whitespace-nowrap group-hover/bar:text-emerald-400 transition-colors">
                            {item.time_bucket}
                          </div>
                        </div>
                      );
                    }) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-800 gap-6 border-2 border-dashed border-slate-800 rounded-3xl">
                         <BarChart3 size={64} className="opacity-20" />
                         <p className="text-[10px] font-black uppercase tracking-[0.4em]">{t('vulnerability.insufficient')}</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-20 pt-12 border-t border-slate-800/50 flex flex-wrap gap-12 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 justify-center">
                    <div className="flex items-center gap-3"><span className="w-5 h-5 bg-emerald-500 rounded-xl shadow-lg shadow-emerald-900/20"></span> {t('vulnerability.legend.solid')}</div>
                    <div className="flex items-center gap-3"><span className="w-5 h-5 bg-amber-500 rounded-xl shadow-lg shadow-amber-900/20"></span> {t('vulnerability.legend.moderate')}</div>
                    <div className="flex items-center gap-3"><span className="w-5 h-5 bg-rose-500 rounded-xl shadow-lg shadow-rose-900/20"></span> {t('vulnerability.legend.critical')}</div>
                  </div>
                </Card>
              </div>

              {/* Insights Panel */}
              <div className="lg:col-span-4 space-y-8">
                <Card className="bg-emerald-500/5 border border-emerald-500/20 rounded-[3rem] p-10 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 -translate-y-1/2 translate-x-1/2 rounded-full blur-[80px]" />
                  <div className="space-y-8 relative z-10">
                    <h3 className="flex items-center gap-4 text-emerald-500 font-bebas font-black text-3xl uppercase tracking-tight">
                      <Zap size={28} className="fill-emerald-500" /> {t('insights.title')}
                    </h3>
                    <p className="text-slate-100 text-xl leading-relaxed font-bold italic uppercase tracking-tight">
                      &quot;{data?.vulnerability_insight || t('insights.fallback')}&quot;
                    </p>
                    <div className="pt-8 border-t border-emerald-500/10 space-y-4">
                      <p className="text-emerald-400 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                        <Activity size={14} /> {t('insights.recommendation_label')}
                      </p>
                      <p className="text-slate-400 text-sm font-bold uppercase leading-relaxed tracking-wide">
                        &quot;{t('insights.recommendation_text')}&quot;
                      </p>
                    </div>
                  </div>
                </Card>

                <Card className="bg-slate-900/40 border border-slate-800/50 rounded-[3rem] p-10 backdrop-blur-md space-y-10">
                  <h3 className="flex items-center gap-4 text-slate-100 font-bebas font-black text-3xl uppercase tracking-tight">
                    <Dna size={28} className="text-blue-400" /> {t('correlations.title')}
                  </h3>
                  <div className="space-y-6">
                    <div className="p-6 bg-slate-950/50 rounded-2xl border border-slate-800/50 group hover:border-blue-500/30 transition-all duration-300">
                      <p className="text-slate-200 text-sm font-bold uppercase tracking-tight group-hover:text-blue-400 transition-colors">{t('correlations.substitutions.title')}</p>
                      <p className="text-slate-600 text-[10px] font-bold uppercase tracking-widest mt-3 leading-relaxed">{t('correlations.substitutions.desc')}</p>
                    </div>
                    <div className="p-6 bg-slate-950/50 rounded-2xl border border-slate-800/50 group hover:border-blue-500/30 transition-all duration-300">
                      <p className="text-slate-200 text-sm font-bold uppercase tracking-tight group-hover:text-blue-400 transition-colors">{t('correlations.fatigue.title')}</p>
                      <p className="text-slate-600 text-[10px] font-bold uppercase tracking-widest mt-3 leading-relaxed">{t('correlations.fatigue.desc')}</p>
                    </div>
                  </div>
                </Card>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
