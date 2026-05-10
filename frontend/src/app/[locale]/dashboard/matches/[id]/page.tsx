'use client';

import { useParams } from 'next/navigation';
import { useMatchData } from '@/hooks/useMatchData';
import { 
  MatchHeader, 
  PoissonDistribution, 
  AINarrative, 
  QuickBetPanel, 
  MatchTimeline,
  H2HSnapshot
} from '@/components/match';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, Clock, History, Target, ShieldAlert, Activity, Sparkles, Terminal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import Mounted from '@/components/Mounted';
import { useT } from '@/hooks/useTranslations';

export default function MatchDetailPage() {
  const params = useParams();
  const matchId = parseInt(params.id as string);
  const t = useT('dashboard');
  
  const { match, prediction, homeTiming, h2h, isLoading, isError } = useMatchData(matchId);

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-12">
        <div className="relative">
           <div className="w-32 h-32 bg-rose-50 rounded-[2.5rem] flex items-center justify-center text-rose-500 animate-pulse border border-rose-100">
              <ShieldAlert size={64} />
           </div>
           <div className="absolute inset-0 bg-rose-500 blur-[60px] opacity-10" />
        </div>
        <div className="space-y-4">
           <h2 className="text-6xl font-display font-black text-slate-900 uppercase tracking-tight">{t('match_detail.error_sync')}</h2>
           <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px] max-w-sm mx-auto">{t('match_detail.error_sync_desc')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pb-32 pt-32">
      {/* Background Zen Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-slate-50 opacity-40" />
        <div className="absolute top-0 right-0 w-[1200px] h-[1200px] bg-primary/[0.02] rounded-full blur-[180px]" />
      </div>

      <Mounted>
        <div className="container max-w-[1400px] mx-auto px-6 relative z-10 space-y-24 lg:space-y-32">
          
          {/* 🚀 Zen Elite Match Header Section */}
          <section className="relative">
            {isLoading ? (
              <div className="h-[500px] bg-slate-50 border border-slate-100 rounded-[4rem] animate-pulse" />
            ) : (
              <motion.div
                initial={{ opacity: 0, y: -40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: "circOut" }}
              >
                <MatchHeader match={match} />
              </motion.div>
            )}
          </section>

          {/* 📊 Intelligence Hub Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 items-start">
            
            {/* Left Column (Analytics & Cognitive Feed) */}
            <div className="lg:col-span-8 space-y-20 lg:space-y-32">
               
               {isLoading ? (
                 <div className="space-y-20">
                    <div className="h-64 bg-slate-50 border border-slate-100 rounded-[3rem] animate-pulse" />
                    <div className="h-[600px] bg-slate-50 border border-slate-100 rounded-[4rem] animate-pulse" />
                 </div>
               ) : (
                 <motion.div
                   initial={{ opacity: 0, x: -30 }}
                   animate={{ opacity: 1, x: 0 }}
                   transition={{ duration: 1, delay: 0.2 }}
                   className="space-y-20 lg:space-y-32"
                 >
                   {/* Cognitive Analysis Narrative */}
                   <AINarrative prediction={prediction} />
                   
                   {/* Tactical Information Tabs */}
                   <Tabs defaultValue="overview" className="w-full space-y-16">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-10 border-b border-slate-100 pb-2 overflow-x-auto no-scrollbar">
                         <TabsList className="bg-transparent h-auto p-0 gap-12 justify-start">
                           {[
                             { id: 'overview', label: t('match_detail.tabs.overview'), icon: Target },
                             { id: 'history', label: t('match_detail.tabs.history'), icon: History },
                             { id: 'timeline', label: t('match_detail.tabs.timeline'), icon: Clock }
                           ].map((tab) => (
                             <TabsTrigger 
                               key={tab.id}
                               value={tab.id} 
                               className={cn(
                                 "px-0 py-8 data-[state=active]:bg-transparent rounded-none bg-transparent font-display font-black text-4xl uppercase tracking-tighter text-slate-200 transition-all border-b-8 border-transparent hover:text-slate-400",
                                 "data-[state=active]:text-slate-900 data-[state=active]:border-primary"
                               )}
                             >
                               {tab.label}
                             </TabsTrigger>
                           ))}
                         </TabsList>
                         
                         <div className="flex items-center gap-6 bg-slate-50 border border-slate-100 rounded-2xl px-6 py-3 shadow-inner">
                            <Terminal size={18} className="text-primary" />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">{t('match_detail.sync_model', { version: 'v5.0' })}</span>
                         </div>
                      </div>

                      <AnimatePresence mode="wait">
                        <TabsContent value="overview" className="space-y-20 lg:space-y-32 outline-none">
                           <motion.div
                             initial={{ opacity: 0, y: 30 }}
                             animate={{ opacity: 1, y: 0 }}
                             transition={{ duration: 0.8 }}
                             className="space-y-20 lg:space-y-32"
                           >
                              <PoissonDistribution prediction={prediction} />
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20">
                                 <H2HSnapshot h2h={h2h} homeTeam={match?.home_team?.name} awayTeam={match?.away_team?.name} />
                                 
                                 <div className="bg-slate-900 border border-slate-800 rounded-[4rem] p-12 lg:p-16 flex flex-col items-center justify-center text-center shadow-2xl relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/[0.05] rounded-full blur-[100px] pointer-events-none" />
                                    <div className="w-24 h-24 bg-white/5 border border-white/10 rounded-3xl flex items-center justify-center text-primary mb-10 group-hover:scale-110 transition-transform duration-700 relative">
                                       <div className="absolute inset-0 bg-primary rounded-3xl animate-ping opacity-10" />
                                       <Sparkles size={48} className="relative z-10" />
                                    </div>
                                    <h4 className="text-4xl font-display font-black text-white uppercase tracking-tight mb-4">{t('match_detail.defensive_security')}</h4>
                                    <p className="text-slate-400 text-xl font-medium uppercase tracking-[0.2em] leading-relaxed max-w-[280px]">
                                      {t('match_detail.conceded_stat', { 
                                          team: match?.home_team?.name, 
                                          percentage: homeTiming?.distribution?.find((d: any) => d.time_bucket === "76-90'")?.conceded_percentage || 0 
                                       })}
                                    </p>
                                    <div className="mt-10 flex gap-2 opacity-20">
                                       {[1,2,3].map(i => <div key={i} className="w-2 h-2 bg-white rounded-full" />)}
                                    </div>
                                 </div>
                              </div>
                           </motion.div>
                        </TabsContent>

                        <TabsContent value="history" className="outline-none">
                           <motion.div
                             initial={{ opacity: 0, y: 30 }}
                             animate={{ opacity: 1, y: 0 }}
                             className="space-y-16"
                           >
                              <H2HSnapshot h2h={h2h} homeTeam={match?.home_team?.name} awayTeam={match?.away_team?.name} />
                           </motion.div>
                        </TabsContent>

                        <TabsContent value="timeline" className="outline-none">
                           <motion.div
                             initial={{ opacity: 0, y: 30 }}
                             animate={{ opacity: 1, y: 0 }}
                             className="bg-white border border-slate-200 rounded-[4rem] p-12 lg:p-16 shadow-sm"
                           >
                              <MatchTimeline events={match?.events || []} homeTeamId={match?.home_team?.id} />
                           </motion.div>
                        </TabsContent>
                      </AnimatePresence>
                   </Tabs>
                 </motion.div>
               )}
            </div>

            {/* Right Column (Betting Panel Node) */}
            <aside className="lg:col-span-4 sticky top-40 space-y-12">
               {isLoading ? (
                 <div className="h-[800px] bg-slate-50 border border-slate-100 rounded-[4rem] animate-pulse" />
               ) : (
                 <motion.div
                   initial={{ opacity: 0, x: 30 }}
                   animate={{ opacity: 1, x: 0 }}
                   transition={{ duration: 1, delay: 0.4 }}
                 >
                    <QuickBetPanel match={match} prediction={prediction} />
                 </motion.div>
               )}
               
               <div className="bg-slate-50 border border-slate-200 rounded-[3rem] p-10 flex items-center gap-6 shadow-inner">
                  <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-primary shadow-sm border border-slate-100">
                     <ShieldAlert size={24} />
                  </div>
                  <div className="space-y-1">
                     <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{t('match_detail.responsible_gaming')}</p>
                     <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{t('match_detail.protocol_oz', { version: 'v1.0' })}</p>
                  </div>
               </div>
            </aside>

          </div>

          {/* 🏁 Bottom Security & Information Layer */}
          <footer className="bg-slate-950 rounded-[4rem] p-16 lg:p-24 relative overflow-hidden group border border-slate-800 shadow-2xl">
             <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/[0.05] rounded-full blur-[150px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
             <div className="flex flex-col md:flex-row items-center gap-16 relative z-10">
                <div className="w-24 h-24 bg-white/5 border border-white/10 rounded-[2.5rem] flex items-center justify-center text-primary shadow-2xl group-hover:scale-110 transition-transform duration-700 relative">
                   <div className="absolute inset-0 bg-primary/20 rounded-[2.5rem] animate-ping" />
                   <ShieldAlert size={48} className="relative z-10" />
                </div>
                <div className="space-y-6 text-center md:text-left flex-1">
                   <h4 className="text-6xl font-display font-black text-white uppercase tracking-tight leading-none">{t('match_detail.data_verification')}</h4>
                   <p className="text-slate-400 font-medium text-2xl lg:text-3xl uppercase tracking-tight leading-relaxed max-w-6xl">
                      {t.rich('match_detail.verification_desc', {
                          elite: (chunks: any) => <span className="text-primary italic">{chunks}</span>,
                          highlight: (chunks: any) => <span className="text-white font-black underline decoration-primary decoration-8 underline-offset-[12px]">{chunks}</span>
                       })}
                   </p>
                </div>
                <div className="flex flex-col items-end gap-2 opacity-40">
                   <Activity className="text-primary" size={32} />
                   <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{t('match_detail.verified_data')}</span>
                </div>
             </div>
          </footer>

        </div>
      </Mounted>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
