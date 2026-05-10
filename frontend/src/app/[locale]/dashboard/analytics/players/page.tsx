'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ChevronLeft, Users, Flame, Snowflake, 
  Activity, Target, Search, TrendingUp,
  Zap, Info
} from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/hooks/useAuth';
import { useBettingSlip } from '@/hooks/useBettingSlip';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { analyticsApi, playersApi } from '@/lib/api';
import { Player, PlayerPerformance } from '@/lib/types';
import { ResilientImage } from '@/components/ui/ResilientImage';

// ─── Componentes Auxiliares ───────────────────────────────────────────────────

const StatBox = ({ label, value, subLabel, highlight = false }: { 
  label: string; 
  value: string | number; 
  subLabel?: string;
  highlight?: boolean 
}) => (
  <div className={cn(
    "p-4 rounded-xl border transition-all duration-300",
    highlight 
      ? "bg-emerald-500/10 border-emerald-500/20" 
      : "bg-slate-900/50 border-slate-800/50 hover:border-slate-700/50"
  )}>
    <p className={cn(
      "text-[10px] font-bold uppercase tracking-widest mb-1",
      highlight ? "text-emerald-400" : "text-slate-500"
    )}>
      {label}
    </p>
    <p className={cn(
      "text-2xl font-black font-bebas tracking-tight",
      highlight ? "text-emerald-400" : "text-slate-200"
    )}>
      {value}
      {subLabel && <span className="text-xs ml-1 opacity-60 font-sans">{subLabel}</span>}
    </p>
  </div>
);

// ─── Página Principal ─────────────────────────────────────────────────────────

export default function PlayerPerformancePage() {
  const t = useTranslations('dashboard.analytics.players');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlayerId, setSelectedPlayerId] = useState<number | string>(1);
  const [searchResults, setSearchResults] = useState<Player[]>([]);
  const { addPick } = useBettingSlip();

  const { data: player, isLoading } = useSWR(
    ['analytics/player', selectedPlayerId],
    ([, id]: [string, number | string]) => analyticsApi.getPlayerPerformance(id)
  );

  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    if (q.length > 2) {
      try {
        const results = await playersApi.search(q);
        if (results) setSearchResults(results);
      } catch (e) {
        console.error(e);
      }
    } else {
      setSearchResults([]);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a1219] text-slate-400 font-barlow pb-20">
      <div className="max-w-6xl mx-auto px-4 pt-8 space-y-8">
        
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative"
        >
          <Link 
            href="/dashboard" 
            className="group text-slate-500 hover:text-emerald-400 flex items-center gap-2 mb-6 text-xs font-bold uppercase tracking-[0.2em] transition-all"
          >
            <ChevronLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> 
            {t('backToDashboard')}
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-5xl font-black font-bebas text-slate-100 uppercase tracking-tighter flex items-center gap-4">
                <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
                  <Activity className="text-emerald-500" size={32} />
                </div>
                {t.rich('title', {
                  span: (chunks) => <span className="text-emerald-500 italic">{chunks}</span>
                })}
              </h1>
              <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-[10px] mt-3 flex items-center gap-2">
                <Zap size={12} className="text-emerald-500" />
                {t('subtitle')}
              </p>
            </div>
            
            <div className="flex items-center gap-3 bg-slate-900/80 border border-slate-800 p-1 rounded-2xl">
               <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                  <TrendingUp size={14} className="text-emerald-500" />
                  <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Live Sync</span>
               </div>
            </div>
          </div>
        </motion.div>

        {/* Search & Filter Bar */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-slate-900/40 border-slate-800/50 backdrop-blur-md overflow-hidden">
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1 group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-emerald-500 transition-colors" size={18} />
                  <input 
                    type="text" 
                    placeholder={t('searchPlaceholder')} 
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-xl pl-12 pr-4 py-4 text-slate-200 font-bold placeholder:text-slate-600 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all"
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                  />
                  
                  <AnimatePresence>
                    {searchResults.length > 0 && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden"
                      >
                        {searchResults.map((p) => (
                          <button 
                            key={p.id}
                            onClick={() => {
                              setSelectedPlayerId(p.id);
                              setSearchQuery('');
                              setSearchResults([]);
                            }}
                            className="w-full text-left p-4 hover:bg-emerald-500/10 text-sm text-slate-300 font-bold border-b border-slate-800/50 last:border-0 transition-colors flex items-center justify-between group/item"
                          >
                            <span>{p.name} <span className="text-slate-500 text-xs ml-2">{p.team_name}</span></span>
                            <Zap size={14} className="text-slate-600 group-hover/item:text-emerald-500" />
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <button className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black uppercase tracking-widest px-8 py-4 rounded-xl transition-all active:scale-95 shadow-lg shadow-emerald-900/20">
                  {t('analyzeButton')}
                </button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-32 gap-4"
            >
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-emerald-500/10 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
              <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-slate-600 animate-pulse">{t('loadingData')}</p>
            </motion.div>
          ) : player ? (
            <motion.div 
              key="content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid lg:grid-cols-12 gap-8"
            >
              {/* Left Column: Profile & Stats */}
              <div className="lg:col-span-8 space-y-8">
                <Card className="bg-slate-900/40 border-slate-800/50 overflow-hidden relative group">
                  <div className="absolute -top-12 -right-12 p-6 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity duration-700">
                    <Users size={240} />
                  </div>
                  
                  <CardContent className="p-8 relative z-10">
                    <div className="flex flex-col md:flex-row items-center gap-8 mb-10 text-center md:text-left">
                      <div className="relative">
                        <div className="w-32 h-32 rounded-3xl bg-slate-800 border-2 border-slate-700 p-1 rotate-3 group-hover:rotate-0 transition-transform duration-500">
                          <div className="w-full h-full rounded-2xl bg-slate-900 flex items-center justify-center overflow-hidden">
                            {player.player_info.avatar ? (
                              <ResilientImage 
                                src={player.player_info.avatar} 
                                alt={player.player_info.name} 
                                width={128} 
                                height={128} 
                                className="w-full h-full" 
                              />
                            ) : (
                              <Users size={48} className="text-slate-700" />
                            )}
                          </div>
                        </div>
                        <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-slate-950 p-2 rounded-xl border-4 border-[#0a1219]">
                          <Zap size={16} />
                        </div>
                      </div>

                      <div className="flex-1">
                        <h2 className="text-5xl font-black font-bebas text-slate-100 tracking-tight leading-none mb-2">
                          {player.player_info.name}
                        </h2>
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                          <span className="text-emerald-400 font-black uppercase tracking-widest text-sm flex items-center gap-2">
                            <Target size={14} /> {player.player_info.team}
                          </span>
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-700 hidden md:block"></span>
                          <span className="text-slate-500 font-bold uppercase tracking-widest text-xs">
                            {player.player_info.position}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {player.form_trend === 'hot' ? (
                          <div className="flex items-center gap-3 bg-emerald-500/10 text-emerald-500 px-6 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-emerald-500/20 shadow-xl shadow-emerald-900/10">
                            <Flame size={16} className="animate-bounce" /> {t('formTrendHot')}
                          </div>
                        ) : (
                          <div className="flex items-center gap-3 bg-blue-500/10 text-blue-400 px-6 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-blue-500/20">
                            <Snowflake size={16} /> {t('formTrendCold')}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <StatBox label={t('statMinutes')} value={player.averages.avg_minutes} subLabel={t('statAvg')} />
                      <StatBox label={t('statGoals')} value={player.averages.avg_goals} subLabel={t('statAvg')} />
                      <StatBox label={t('statXg')} value={player.averages.avg_xg} highlight />
                      <StatBox label={t('statPrecision')} value={player.averages.pass_accuracy} subLabel="%" />
                    </div>
                  </CardContent>
                </Card>

                {/* Match History */}
                <Card className="bg-slate-900/40 border-slate-800/50">
                  <CardHeader className="border-b border-slate-800/50 px-8 py-6">
                    <CardTitle className="text-xl font-black font-bebas text-slate-200 uppercase tracking-wider flex items-center gap-3">
                      <div className="p-2 bg-blue-500/10 rounded-lg">
                        <Activity size={18} className="text-blue-400" />
                      </div>
                      {t('historyTitle')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-8">
                    <div className="space-y-4">
                      {player.last_matches.map((m, i) => (
                        <div 
                          key={i} 
                          className="flex justify-between items-center p-4 bg-slate-950/40 rounded-2xl border border-slate-800/50 hover:bg-slate-900/60 transition-colors group"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-[10px] font-black text-slate-500 group-hover:text-emerald-500 transition-colors">
                              {i + 1}
                            </div>
                            <span className="font-bold text-sm text-slate-300 tracking-wide">{m.fixture}</span>
                          </div>
                          
                          <div className="flex gap-8 items-center">
                            <div className="text-right">
                              <p className="text-[8px] uppercase tracking-[0.2em] text-slate-600 font-black mb-1">{t('historyGoles')}</p>
                              <p className="font-black text-slate-200 text-xl font-bebas leading-none">{m.goals}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[8px] uppercase tracking-[0.2em] text-emerald-600 font-black mb-1">{t('historyXg')}</p>
                              <p className="font-black text-emerald-400 text-xl font-bebas leading-none">{m.xg}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right Column: Actions & Insight */}
              <div className="lg:col-span-4 space-y-6">
                <Card className="bg-emerald-500/5 border-emerald-500/20 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform duration-700">
                    <Target size={100} />
                  </div>
                  <CardHeader className="pb-2 relative z-10">
                    <CardTitle className="flex items-center gap-2 text-emerald-500 font-black font-bebas text-2xl uppercase tracking-wider">
                      <Zap size={20} className="fill-emerald-500" /> {t('iaPredictorTitle')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6 relative z-10">
                    <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-800/50">
                      <div className="flex gap-2 text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-3">
                        <Info size={12} className="text-emerald-500" /> {t('iaAnalysisLabel')}
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed italic">
                        {t.rich('iaAnalysisDescription', {
                          xg: player.averages.avg_xg,
                          prob: 68,
                          highlight: (chunks) => <span className="text-emerald-400 font-bold">{chunks}</span>
                        })}
                      </p>
                    </div>
                    
                    <div className="space-y-3">
                      <button 
                        onClick={() => {
                          addPick({
                            match_id: 1,
                            pick_type: 'player_prop',
                            selected_outcome: 'anytime_goalscorer',
                            actual_odds: 2.10,
                            notes: `MVP Trend: ${player.player_info.name}`
                          });
                          toast.success(t('toastGoalAdded'));
                        }}
                        className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black text-xs uppercase tracking-[0.2em] rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-emerald-900/40 flex items-center justify-center gap-2"
                      >
                        <Target size={16} /> {t('betGoalButton')}
                      </button>

                      <button 
                        onClick={() => {
                          addPick({
                            match_id: 1,
                            pick_type: 'player_prop',
                            selected_outcome: 'over_0.5_xg',
                            actual_odds: 1.75,
                            notes: `xG Analysis: ${player.player_info.name}`
                          });
                          toast.success(t('toastXgAdded'));
                        }}
                        className="w-full py-4 bg-slate-900/60 hover:bg-slate-800 text-slate-300 font-black text-xs uppercase tracking-[0.2em] rounded-xl transition-all border border-slate-800 hover:border-emerald-500/30 flex items-center justify-center gap-2"
                      >
                        <Activity size={16} /> {t('betXgButton')}
                      </button>
                    </div>
                    
                    <p className="text-[9px] text-slate-600 text-center font-bold uppercase tracking-widest">
                      {t('engineVersion')}
                    </p>
                  </CardContent>
                </Card>

                {/* Secondary Info Card */}
                <Card className="bg-slate-900/40 border-slate-800/50">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="p-2 bg-blue-500/10 rounded-lg">
                        <Info size={16} className="text-blue-400" />
                      </div>
                      <div>
                        <h4 className="text-slate-200 font-black font-bebas uppercase text-sm tracking-wide mb-1">{t('scoutingNoteTitle')}</h4>
                        <p className="text-[11px] text-slate-500 leading-relaxed">
                          {t.rich('scoutingNoteDescription', {
                            accuracy: player.averages.pass_accuracy,
                            highlight: (chunks) => <span className="text-emerald-400 font-bold">{chunks}</span>
                          })}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-32 text-center"
            >
              <div className="inline-flex p-4 bg-red-500/10 rounded-2xl mb-4 border border-red-500/20">
                <Activity className="text-red-500" size={32} />
              </div>
              <h3 className="text-slate-200 font-black font-bebas text-2xl uppercase">{t('errorTitle')}</h3>
              <p className="text-slate-500 text-sm mt-2">{t('errorDescription')}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
