"use client";

import { useTranslations } from "next-intl";
import React, { useState } from "react";
import { usePicks } from "@/hooks/usePicks";
import { PredictionPick } from "@/lib/types";
import { PickCard } from "@/components/dashboard/PickCard";
import PicksTable from "@/components/dashboard/PicksTable";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  RefreshCcw, 
  Sparkles, 
  LayoutGrid,
  List,
  ChevronRight,
  Activity,
  Zap,
  Target
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/hooks/useAuth";
import { AIAnalysisModal } from "@/components/ai/AIAnalysisModal";
import { cn } from "@/lib/utils";
import Mounted from "@/components/Mounted";

export default function PicksPage() {
  const t = useTranslations('picks');
  const [activeTab, setActiveTab] = useState<'featured' | 'private' | 'latest'>('featured');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const { picks, isLoading, mutate } = usePicks(activeTab);
  const user = useAuthStore((state) => state.user);
  const isPro = user?.current_plan === 'pro' || user?.current_plan === 'elite' || user?.role === 'admin';

  const [analysisMatchId, setAnalysisMatchId] = useState<number | null>(null);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);

  const handleOpenAnalysis = (matchId: number) => {
    setAnalysisMatchId(matchId);
    setIsAnalysisOpen(true);
  };

  return (
    <div className="font-body pb-24 relative bg-white min-h-screen pt-32 overflow-x-hidden">
      {/* Background System - Pristine Canvas */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-slate-50/30" />
        <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-primary/[0.02] rounded-full blur-[150px]" />
      </div>

      <Mounted>
        {/* 🚀 Zen Elite Hero Header */}
        <section className="relative z-10 px-4 lg:px-12 pb-20 border-b border-slate-100">
          <div className="container max-w-[1400px] mx-auto">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12">
              <div className="space-y-10 max-w-4xl">
                <div className="flex items-center gap-6">
                   <div className="flex items-center gap-3 px-5 py-2 bg-slate-100 border border-slate-200 rounded-full shadow-sm group">
                      <Sparkles size={16} className="text-primary animate-pulse" />
                      <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600 group-hover:text-primary transition-colors">{t('engine_version')}</span>
                 </div>
                 <div className="h-px w-20 bg-slate-100 hidden md:block" />
                 <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 hidden sm:block">{t('algo_modeling')}</span>
              </div>
              
              <h1 className="text-6xl md:text-8xl lg:text-9xl text-slate-900 leading-[0.9] tracking-tighter uppercase font-black">
                {t.rich('title', {
                  br: () => <br />,
                  elite: (chunks) => <span className="text-primary italic font-display">{chunks}</span>
                })}
              </h1>
              
              <p className="text-slate-400 font-medium text-xl lg:text-2xl leading-relaxed max-w-3xl">
                {t.rich('subtitle', {
                  highlight: (chunks) => (
                    <span className="text-slate-900 font-black underline decoration-primary/20 decoration-8 underline-offset-[12px]">
                      {chunks}
                    </span>
                  )
                })}
              </p>
            </div>

            <div className="flex flex-wrap gap-6">
               <button 
                onClick={() => mutate()}
                className="group h-24 px-12 bg-white border border-slate-200 rounded-3xl flex items-center justify-center gap-5 font-display font-black text-2xl tracking-widest hover:bg-primary hover:text-white hover:border-primary transition-all shadow-xl shadow-slate-200 active:scale-95"
               >
                  <RefreshCcw className={cn("w-6 h-6 text-primary group-hover:text-white transition-colors", isLoading && "animate-spin")} /> 
                  {t('sync_net')}
               </button>
               
               <div className="flex bg-slate-50 border border-slate-200 rounded-3xl overflow-hidden p-2 shadow-inner">
                  <button 
                    onClick={() => setViewMode('table')}
                    className={cn(
                      "h-20 w-20 flex items-center justify-center transition-all rounded-2xl",
                      viewMode === 'table' ? "bg-white text-primary shadow-xl border border-slate-100" : "text-slate-300 hover:text-slate-900"
                    )}
                  >
                    <List size={28} />
                  </button>
                  <button 
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      "h-20 w-20 flex items-center justify-center transition-all rounded-2xl",
                      viewMode === 'grid' ? "bg-white text-primary shadow-xl border border-slate-100" : "text-slate-300 hover:text-slate-900"
                    )}
                  >
                    <LayoutGrid size={28} />
                  </button>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* 📊 Intelligence Control Panel */}
      <section className="relative z-10 px-4 lg:px-12 pt-24">
        <div className="container max-w-[1400px] mx-auto">
          <Tabs defaultValue="featured" value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full space-y-20">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-12 border-b border-slate-100 pb-2 overflow-x-auto no-scrollbar">
              <TabsList className="bg-transparent h-auto p-0 gap-16 justify-start">
                {[
                  { id: 'featured', label: t('tabs.featured') },
                  { id: 'private', label: t('tabs.pro_signals'), icon: Zap },
                  { id: 'latest', label: t('tabs.full_strategy') },
                ].map((tab) => (
                  <TabsTrigger 
                    key={tab.id}
                    value={tab.id} 
                    className={cn(
                      "px-0 py-8 data-[state=active]:bg-transparent rounded-none bg-transparent font-display font-black text-4xl lg:text-5xl uppercase tracking-tighter text-slate-200 transition-all border-b-8 border-transparent hover:text-slate-400 whitespace-nowrap",
                      tab.id === activeTab ? "text-slate-900 border-primary" : ""
                    )}
                  >
                    {tab.label} {tab.icon && <tab.icon className="w-8 h-8 ml-4 inline-block text-primary" />}
                  </TabsTrigger>
                ))}
              </TabsList>

              <div className="flex-shrink-0 flex items-center gap-12 bg-white border border-slate-200 rounded-[2.5rem] px-12 py-8 shadow-sm group hover:shadow-2xl transition-all duration-700">
                 <div className="flex flex-col items-end">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.4em]">{t('metrics.avg_winrate')}</span>
                    <div className="flex items-center gap-4">
                      <div className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse shadow-[0_0_12px_rgba(29,158,117,0.5)]" />
                      <span className="text-4xl lg:text-5xl font-display font-black text-slate-900">{t('avg_winrate_val')}</span>
                    </div>
                 </div>
                 <div className="w-px h-16 bg-slate-100" />
                 <div className="flex flex-col items-end">
                    <span className="text-[10px] font-black uppercase text-primary tracking-[0.4em]">{t('metrics.roi_target')}</span>
                    <span className="text-4xl lg:text-5xl font-display font-black text-primary tracking-widest">{t('roi_target_val')}</span>
                 </div>
              </div>
              </div>

              <TabsContent value={activeTab} className="mt-0 outline-none">
                <div className="overflow-x-auto no-scrollbar pb-8">
                  <AnimatePresence mode="wait">
                    {isLoading ? (
                      <motion.div 
                        key="loading"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12"
                      >
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                          <div key={i} className="h-[520px] bg-slate-50 border border-slate-100 rounded-[3rem] animate-pulse" />
                        ))}
                      </motion.div>
                    ) : picks.length > 0 ? (
                      <motion.div 
                        key={`${activeTab}-${viewMode}`}
                        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }}
                        transition={{ duration: 0.6, ease: "circOut" }}
                      >
                        {viewMode === 'table' ? (
                          <PicksTable 
                            initialPicks={picks} 
                            onAnalysisClick={handleOpenAnalysis} 
                          />
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                            {picks.map((pick: PredictionPick, idx: number) => (
                              <PickCard 
                                key={pick.id} 
                                pick={pick} 
                                isPremium={isPro} 
                                onAnalysisClick={() => handleOpenAnalysis(pick.match_id)}
                                index={idx}
                              />
                            ))}
                          </div>
                        )}
                      </motion.div>
                    ) : (
                      <motion.div 
                        key="empty"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="bg-slate-50 rounded-[4rem] p-32 text-center space-y-10 border border-slate-200 relative overflow-hidden"
                      >
                        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/[0.02] rounded-full blur-[100px]" />
                        <div className="relative z-10 w-32 h-32 bg-white rounded-3xl text-slate-900 mx-auto flex items-center justify-center shadow-2xl border border-slate-100 group">
                           <Activity className="w-16 h-16 text-primary group-hover:scale-110 transition-transform" />
                        </div>
                        <div className="relative z-10 space-y-4">
                          <h3 className="text-6xl font-display font-black uppercase tracking-tight text-slate-900">{t('empty.title')}</h3>
                          <p className="text-slate-400 font-black text-xl uppercase tracking-[0.4em] max-w-xl mx-auto">
                            {t('empty.subtitle')}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </section>

        {/* 🛠️ Tactical Operations CTA */}
        <section className="px-4 lg:px-12 pt-32 pb-24">
          <div className="container max-w-[1400px] mx-auto">
            <div className="bg-slate-900 p-12 lg:p-24 rounded-[4rem] relative overflow-hidden group shadow-2xl shadow-slate-200 border border-slate-800">
              <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-primary/[0.05] rounded-full blur-[150px] -translate-y-1/2 translate-x-1/2" />
              
              <div className="relative z-10 flex flex-col xl:flex-row items-center justify-between gap-16 lg:gap-20">
                <div className="flex flex-col md:flex-row items-center gap-12 lg:gap-20 text-center md:text-left">
                   <div className="w-32 h-32 lg:w-48 lg:h-48 bg-white/5 border border-white/10 rounded-[3rem] flex items-center justify-center shadow-2xl relative group-hover:scale-105 transition-transform duration-700 flex-shrink-0">
                      <div className="absolute inset-0 bg-primary blur-3xl opacity-20" />
                      <Target className="w-16 h-16 lg:w-24 h-24 text-primary relative z-10" />
                   </div>
                   <div className="space-y-6 lg:space-y-8">
                      <div className="flex flex-col md:flex-row items-center md:items-start gap-4 lg:gap-6">
                        <div className="px-5 py-2 bg-primary text-white font-black text-[10px] uppercase tracking-[0.3em] rounded-xl shadow-lg shadow-primary/20">{t('cta.badge')}</div>
                        <h4 className="text-5xl md:text-6xl lg:text-8xl font-display font-black text-white leading-none uppercase tracking-tight">{t('cta.title')}</h4>
                      </div>
                      <p className="text-slate-400 font-medium text-lg lg:text-2xl max-w-4xl leading-relaxed">
                        {t.rich('cta.subtitle', {
                          highlight: (chunks) => (
                            <span className="text-white font-black underline decoration-primary decoration-8 underline-offset-[12px]">
                              {chunks}
                            </span>
                          )
                        })}
                      </p>
                   </div>
                </div>
                
                <button className="w-full xl:w-auto h-24 lg:h-28 px-12 lg:px-16 bg-primary text-white font-display font-black text-xl lg:text-2xl tracking-wider rounded-3xl flex items-center justify-center gap-6 shadow-2xl shadow-primary/30 hover:bg-white hover:text-slate-900 transition-all active:scale-95 group/btn flex-shrink-0">
                   {t('cta.button')} <ChevronRight size={28} className="group-hover/btn:translate-x-4 transition-transform duration-500" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </Mounted>

      <AIAnalysisModal 
        matchId={analysisMatchId?.toString() || ""}
        isOpen={isAnalysisOpen}
        onClose={() => setIsAnalysisOpen(false)}
        userTier={(user?.role === 'admin' ? 'admin' : (user?.current_plan as any) || 'free')}
      />

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
