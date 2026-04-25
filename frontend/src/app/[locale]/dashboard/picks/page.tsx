"use client";

import React, { useState } from "react";
import { usePicks } from "@/hooks/usePicks";
import { PredictionPick } from "@/lib/types";
import { PickCard } from "@/components/dashboard/PickCard";
import PicksTable from "@/components/dashboard/PicksTable";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  RefreshCcw, 
  Sparkles, 
  Layers,
  Search,
  LayoutGrid,
  List,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/hooks/useAuth";
import { AIAnalysisModal } from "@/components/ai/AIAnalysisModal";
import { cn } from "@/lib/utils";
import PageTransition from "@/components/ui/PageTransition";

export default function PicksPage() {
  const [activeTab, setActiveTab] = useState<'featured' | 'private' | 'latest'>('featured');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const { picks, isLoading, mutate } = usePicks(activeTab);
  const user = useAuthStore((state) => state.user);
  const isPro = user?.current_plan === 'pro' || user?.current_plan === 'elite' || user?.role === 'admin';

  // State for Analysis Modal
  const [analysisMatchId, setAnalysisMatchId] = useState<number | null>(null);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);

  const handleOpenAnalysis = (matchId: number) => {
    setAnalysisMatchId(matchId);
    setIsAnalysisOpen(true);
  };

  return (
    <PageTransition className="space-y-12 lg:space-y-20 pb-24 font-barlow relative overflow-hidden">
      {/* 📡 Radar Background Deco */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] elite-radar-bg opacity-10 -translate-y-1/2 translate-x-1/4 pointer-events-none" />

      {/* 🚀 Industrial Header Section */}
      <section className="relative z-10 px-2">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 border-b-2 border-slate-950/10 dark:border-white/5 pb-12">
          <div className="space-y-6 max-w-3xl">
            <div className="flex items-center gap-4">
               <div className="flex items-center gap-2 px-3 py-1 bg-slate-950 text-white border border-slate-950 shadow-[2px_2px_0px_0px_#1D9E75]">
                  <Sparkles size={12} className="text-primary fill-primary" />
                  <span className="text-[9px] font-black uppercase tracking-[0.3em]">Neural Stream v4.2</span>
               </div>
               <div className="h-px w-12 bg-slate-950/10 dark:bg-white/10" />
               <span className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground">POWER_PICKS_ENGINE</span>
            </div>
            
            <h1 className="text-6xl md:text-8xl elite-heading leading-[0.85] tracking-tighter">
              PREDICCIONES <br />
              <span className="text-primary">DE ELITE</span>
            </h1>
            
            <p className="text-muted-foreground font-medium text-lg leading-relaxed max-w-xl">
              Algoritmos avanzados con <span className="text-foreground font-bold">EV+ verificado</span> en tiempo real. 
              Sincronización total con los modelos de momentum y probabilidad inversa.
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
             <button 
              onClick={() => mutate()}
              className="group h-16 px-8 bg-card border-2 border-slate-950 flex items-center justify-center gap-3 font-black uppercase text-[10px] tracking-widest hover:bg-slate-950 hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5"
             >
                <RefreshCcw className={cn("w-4 h-4 text-primary", isLoading && "animate-spin")} /> 
                SINCRONIZAR
             </button>
             
             {/* View Toggle */}
             <div className="flex border-2 border-slate-950 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]">
                <button 
                  onClick={() => setViewMode('table')}
                  className={cn(
                    "h-16 px-6 flex items-center justify-center transition-all",
                    viewMode === 'table' ? "bg-slate-950 text-white" : "bg-card text-muted-foreground hover:bg-slate-100"
                  )}
                >
                  <List size={20} />
                </button>
                <button 
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    "h-16 px-6 flex items-center justify-center border-l-2 border-slate-950 transition-all",
                    viewMode === 'grid' ? "bg-slate-950 text-white" : "bg-card text-muted-foreground hover:bg-slate-100"
                  )}
                >
                  <LayoutGrid size={20} />
                </button>
             </div>
          </div>
        </div>
      </section>

      {/* 📊 Tabs & Intelligence Feed */}
      <section className="relative z-10 px-2">
        <Tabs defaultValue="featured" value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full space-y-12">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-8 border-b-2 border-slate-950/10 dark:border-white/5 pb-4">
            <TabsList className="bg-transparent h-auto p-0 gap-10 overflow-x-auto justify-start no-scrollbar">
              {[
                { id: 'featured', label: 'DESTACADOS', color: 'text-primary', border: 'border-primary' },
                { id: 'private', label: 'SEÑALES PRO', color: 'text-blue-500', border: 'border-blue-500', icon: Sparkles },
                { id: 'latest', label: 'ESTRATEGIA_FULL', color: 'text-foreground', border: 'border-foreground' },
              ].map((tab) => (
                <TabsTrigger 
                  key={tab.id}
                  value={tab.id} 
                  className={cn(
                    "px-0 py-4 data-[state=active]:bg-transparent rounded-none bg-transparent font-black font-bebas text-3xl uppercase tracking-[0.1em] text-muted-foreground transition-all border-b-4 border-transparent",
                    tab.id === activeTab ? `${tab.color} ${tab.border}` : ""
                  )}
                >
                  {tab.label} {tab.icon && <tab.icon className="w-5 h-5 ml-3 inline-block fill-current" />}
                </TabsTrigger>
              ))}
            </TabsList>

            <div className="flex items-center gap-10 bg-slate-950 text-white px-8 py-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,0.1)]">
               <div className="flex flex-col items-end">
                  <span className="text-[8px] font-black uppercase text-primary tracking-[0.3em]">WIN_RATE_SYSTEM</span>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                    <span className="text-2xl elite-heading">74.8%</span>
                  </div>
               </div>
               <div className="w-px h-10 bg-white/10" />
               <div className="flex flex-col items-end">
                  <span className="text-[8px] font-black uppercase text-blue-400 tracking-[0.3em]">ROI_TARGET</span>
                  <span className="text-2xl elite-heading text-blue-400">+12.4%</span>
               </div>
            </div>
          </div>

          <TabsContent value={activeTab} className="mt-0 outline-none">
            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10"
                >
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="h-[450px] bg-card border-2 border-slate-950/10 dark:border-white/5 relative overflow-hidden">
                       <div className="absolute inset-0 elite-radar-bg opacity-5 animate-pulse" />
                       <div className="absolute inset-0 elite-scanline" />
                    </div>
                  ))}
                </motion.div>
              ) : picks.length > 0 ? (
                <motion.div 
                  key={`${activeTab}-${viewMode}`}
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                >
                  {viewMode === 'table' ? (
                    <PicksTable 
                      initialPicks={picks} 
                      onAnalysisClick={handleOpenAnalysis} 
                    />
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                      {picks.map((pick: PredictionPick) => (
                        <PickCard 
                          key={pick.id} 
                          pick={pick} 
                          isPremium={isPro} 
                          onAnalysisClick={() => handleOpenAnalysis(pick.match_id)}
                        />
                      ))}
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="elite-card-brutalist !p-24 text-center space-y-8 relative overflow-hidden"
                >
                  <div className="absolute inset-0 elite-radar-bg opacity-10" />
                  <div className="relative z-10 w-28 h-28 bg-slate-950 text-white mx-auto flex items-center justify-center shadow-[6px_6px_0px_0px_#1D9E75]">
                     <Search className="w-12 h-12 text-primary" />
                  </div>
                  <div className="relative z-10">
                    <h3 className="text-5xl elite-heading uppercase tracking-tight">Zona en Análisis</h3>
                    <p className="elite-label text-muted-foreground mt-4 max-w-sm mx-auto">
                      Los algoritmos están procesando los mercados. Sincronización en curso.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </TabsContent>
        </Tabs>
      </section>

      {/* 🛠️ Technical Footer CTA */}
      <section className="px-2">
        <div className="bg-slate-950 p-12 lg:p-16 relative overflow-hidden group shadow-[16px_16px_0px_0px_#1D9E75]">
          <div className="absolute inset-0 elite-scanline opacity-10" />
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
          
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-16">
            <div className="flex flex-col md:flex-row items-center gap-12 text-center md:text-left">
               <div className="w-32 h-32 bg-white/5 border-2 border-white/10 flex items-center justify-center shadow-[8px_8px_0px_0px_rgba(29,158,117,0.3)] rotate-3 group-hover:rotate-0 transition-all duration-500">
                  <Sparkles className="w-16 h-16 text-primary" />
               </div>
               <div className="space-y-4">
                  <div className="flex items-center justify-center md:justify-start gap-4">
                    <div className="px-3 py-1 bg-amber-500 text-slate-950 font-black text-[9px] uppercase tracking-[0.2em]">ELITE_MODULE_X3</div>
                    <h4 className="text-4xl lg:text-5xl elite-heading text-white leading-none">STAKE_MANAGEMENT</h4>
                  </div>
                  <p className="text-white/40 font-medium text-lg max-w-2xl leading-relaxed">
                    Optimización dinámica basada en el <span className="text-white font-bold underline decoration-primary decoration-2 underline-offset-4">Criterio de Kelly</span>. 
                    Nuestra IA recalibra el riesgo exacto por operación analizando la volatilidad del mercado en tiempo real.
                  </p>
               </div>
            </div>
            
            <button className="w-full lg:w-auto h-20 px-12 bg-primary text-slate-950 font-black font-bebas text-2xl tracking-[0.1em] flex items-center justify-center gap-4 shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all group/btn">
               CONFIGURAR_BANKROLL <ChevronRight size={24} className="group-hover/btn:translate-x-2 transition-transform" />
            </button>
          </div>
        </div>
      </section>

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
    </PageTransition>
  );
}
