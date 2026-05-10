'use client';
import React, { useState, useEffect } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Zap, 
  TrendingUp, 
  BarChart3, 
  BrainCircuit, 
  ShieldCheck,
  ChevronRight,
  Info,
  Terminal,
  Activity,
  Cpu,
  Target,
  AlertTriangle,
  Radio,
  Box
} from 'lucide-react';
import { PredictionAnalysis } from '@/lib/types';
import { XGTimelineChart } from '@/components/charts/XGTimelineChart';
import { PoissonMatrix } from '@/components/charts/PoissonMatrix';
import { Skeleton } from '@/components/ui/skeleton';
import { cn, isPremiumUser } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';

interface AnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  predictionId: number;
  analysis?: PredictionAnalysis;
  isLoading: boolean;
  teams?: { home: string, away: string };
}

export const AnalysisModal = ({ 
  isOpen, 
  onClose, 
  predictionId, 
  analysis, 
  isLoading,
  teams
}: AnalysisModalProps) => {
  const { user } = useAuth();
  const isPremium = user ? isPremiumUser(user) : false;
  const [activeTab, setActiveTab] = useState('summary');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const getConfidenceColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
    if (score >= 60) return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
    return 'text-red-400 bg-red-500/10 border-red-500/30';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl bg-white dark:bg-slate-950 border-[6px] border-slate-950 p-0 overflow-hidden rounded-none shadow-[20px_20px_0px_0px_rgba(0,0,0,0.3)] dark:shadow-[20px_20px_0px_0px_rgba(29,158,117,0.1)]">
        {/* 📟 HARDWARE HEADER BAR */}
        <div className="h-10 bg-slate-950 flex items-center justify-between px-6 border-b-4 border-slate-950">
          <div className="flex items-center gap-4">
            <div className="flex gap-1.5">
               {[1, 2, 3].map(i => <div key={i} className="w-2 h-2 bg-primary/40 rounded-full" />)}
            </div>
            <span className="text-[10px] font-mono text-white/40 font-black tracking-[0.3em] uppercase">Tactical_Intelligence_Console_v4.2</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 bg-primary animate-ping" />
               <span className="text-[10px] font-mono text-primary font-black uppercase">Link_Stable</span>
            </div>
            <span className="text-[10px] font-mono text-white/20">
              {mounted ? `0x${Math.random().toString(16).substring(2, 6).toUpperCase()}` : '0x----'}
            </span>
          </div>
        </div>

        {/* 🧬 MAIN CONTENT OVERLAY */}
        <div className="relative">
          <div className="absolute inset-0 elite-radar-bg opacity-[0.05] pointer-events-none" />
          <div className="absolute inset-0 elite-scanline opacity-[0.08] pointer-events-none" />
          
          <div className="relative z-10">
            <DialogHeader className="p-10 pb-6 border-b-4 border-slate-950/10 bg-slate-50/50 dark:bg-white/[0.02]">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Badge className="bg-primary text-slate-950 border-2 border-slate-950 rounded-none px-4 py-1 elite-heading text-[10px] tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]">
                      <ShieldCheck size={14} className="mr-2" /> VERIFIED_ANALYSIS
                    </Badge>
                    <div className="h-px w-12 bg-slate-950/20" />
                    <span className="text-[10px] font-mono text-muted-foreground font-black uppercase tracking-widest">Hash_Node_{predictionId}</span>
                  </div>
                  
                  <DialogTitle className="text-5xl lg:text-7xl font-black elite-heading leading-[0.8] tracking-tighter uppercase">
                    {teams ? (
                      <>
                        <span className="text-foreground">{teams.home}</span>
                        <span className="text-primary/30 mx-4 italic">VS</span>
                        <span className="text-foreground">{teams.away}</span>
                      </>
                    ) : `MATCH_ID_${predictionId}`}
                  </DialogTitle>
                  
                  <DialogDescription className="text-muted-foreground font-mono text-xs font-black uppercase tracking-[0.3em] flex items-center gap-3">
                    <Terminal size={14} className="text-primary" />
                    MODEL: DIXON-COLES_CORE // XGBOOST_NARRATIVE // BAYESIAN_INF
                  </DialogDescription>
                </div>

                {!isLoading && analysis && (
                   <div className="flex items-center gap-6 bg-slate-950 p-6 shadow-[8px_8px_0px_0px_#1D9E75]">
                      <div className="flex flex-col">
                         <span className="text-[9px] font-black text-primary/60 uppercase tracking-widest mb-1">Global_Conf</span>
                         <span className="text-4xl elite-heading text-white leading-none font-black">{analysis.confidence_score}%</span>
                      </div>
                      <div className="h-10 w-px bg-white/10" />
                      <div className="flex flex-col">
                         <span className="text-[9px] font-black text-primary/60 uppercase tracking-widest mb-1">Risk_Level</span>
                         <span className={cn(
                           "text-xl elite-heading leading-none font-black",
                           analysis.confidence_score > 75 ? "text-primary" : "text-amber-400"
                         )}>
                            {analysis.confidence_score > 75 ? 'LOW_RISK' : 'MODERATE'}
                         </span>
                      </div>
                   </div>
                )}
              </div>
            </DialogHeader>

            {isLoading ? (
              <div className="p-10 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {Array(3).fill(0).map((_, i) => (
                    <Skeleton key={i} className="h-32 bg-slate-100 dark:bg-white/5 border-4 border-slate-950/10 rounded-none" />
                  ))}
                </div>
                <Skeleton className="h-80 w-full bg-slate-100 dark:bg-white/5 border-4 border-slate-950/10 rounded-none" />
              </div>
            ) : !analysis ? (
              <div className="p-24 text-center space-y-8">
                <div className="w-24 h-24 border-4 border-dashed border-slate-950/20 flex items-center justify-center mx-auto relative">
                   <div className="absolute inset-0 elite-radar-bg opacity-20" />
                   <AlertTriangle className="text-muted-foreground/30" size={48} />
                </div>
                <div className="space-y-2">
                  <p className="text-2xl elite-heading text-muted-foreground uppercase tracking-widest">Data_Stream_Unavailable</p>
                  <p className="text-xs font-mono text-muted-foreground/50">Error_Code: 0x404_NULL_POINTER_IN_ANALYSIS_BUFFER</p>
                </div>
                <Button onClick={onClose} variant="outline" className="border-4 border-slate-950 rounded-none px-10 py-6 elite-heading text-xl shadow-[6px_6px_0px_0px_rgba(0,0,0,0.1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all">TERMINATE_PROCESS</Button>
              </div>
            ) : (
              <div className="p-0">
                <Tabs defaultValue="summary" onValueChange={setActiveTab} className="w-full">
                  <div className="bg-slate-950 px-10 border-b-4 border-slate-950">
                    <TabsList className="bg-transparent h-20 gap-8 p-0 rounded-none border-none">
                      {[
                        { id: 'summary', icon: Zap, label: 'SUMMARY_LOG' },
                        { id: 'xg', icon: TrendingUp, label: 'XG_TIMELINE' },
                        { id: 'poisson', icon: BarChart3, label: 'PROB_MATRIX' },
                        { id: 'ai', icon: BrainCircuit, label: 'AI_INSIGHTS' }
                      ].map(tab => (
                        <TabsTrigger 
                          key={tab.id}
                          value={tab.id} 
                          className={cn(
                            "h-full rounded-none border-b-4 border-transparent px-2 font-mono text-[10px] font-black tracking-[0.3em] uppercase transition-all",
                            "data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-white/5 text-white/40"
                          )}
                        >
                          <tab.icon size={14} className="mr-3" /> {tab.label}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                  </div>

                  <div className="p-10 min-h-[500px]">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                      >
                        <TabsContent value="summary" className="space-y-10 mt-0">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {/* Confidence Card */}
                            <div className="bg-white dark:bg-slate-900 border-4 border-slate-950 p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)] relative group">
                               <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
                                 <Target size={48} />
                               </div>
                               <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                                 <Activity size={12} className="text-primary" /> Confidence_Index
                               </p>
                               <div className="flex items-baseline gap-3">
                                 <span className={cn("text-6xl elite-heading font-black leading-none", getConfidenceColor(analysis.confidence_score).split(' ')[0])}>
                                   {analysis.confidence_score}%
                                 </span>
                                 <div className={cn("px-2 py-0.5 text-[8px] font-black border-2", getConfidenceColor(analysis.confidence_score))}>
                                    {analysis.confidence_score > 75 ? 'ELITE_SIGNAL' : 'STABLE'}
                                 </div>
                               </div>
                            </div>

                            {/* EV Card */}
                            <div className="bg-white dark:bg-slate-900 border-4 border-slate-950 p-8 shadow-[8px_8px_0px_0px_#1D9E75] relative group">
                               <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
                                 <Zap size={48} className="text-primary" />
                               </div>
                               <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                                 <TrendingUp size={12} className="text-primary" /> Market_Efficiency
                               </p>
                               <div className="flex items-baseline gap-3">
                                 <span className="text-6xl elite-heading font-black leading-none text-primary">
                                   {analysis.ev_total > 0 ? '+' : ''}{analysis.ev_total}%
                                 </span>
                                 <div className="px-2 py-0.5 text-[8px] font-black border-2 border-primary text-primary bg-primary/5">
                                    HIGH_VALUE
                                 </div>
                               </div>
                            </div>

                            {/* Projection Card */}
                            <div className="bg-white dark:bg-slate-900 border-4 border-slate-950 p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)] relative group">
                               <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
                                 <Box size={48} />
                               </div>
                               <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                                 <Cpu size={12} className="text-primary" /> Goal_Projection
                               </p>
                               <div className="flex items-baseline gap-4">
                                 <span className="text-5xl elite-heading font-black leading-none">
                                   {analysis.dixon_coles.lambda_home.toFixed(2)}
                                 </span>
                                 <span className="text-2xl text-muted-foreground/30 font-black italic">VS</span>
                                 <span className="text-5xl elite-heading font-black leading-none">
                                   {analysis.dixon_coles.lambda_away.toFixed(2)}
                                 </span>
                               </div>
                            </div>
                          </div>

                          <div className="space-y-6">
                            <div className="flex items-center gap-4">
                               <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground">Decision_Vector_Analysis</h4>
                               <div className="h-px flex-1 bg-slate-950/10" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {analysis.confidence_factors.map((factor, i) => (
                                <div key={i} className="flex items-center justify-between p-6 bg-slate-50 dark:bg-white/[0.02] border-4 border-slate-950/5 hover:border-slate-950 transition-all group/factor">
                                  <div className="flex items-center gap-6">
                                    <div className={cn(
                                      "w-12 h-12 flex items-center justify-center border-4 border-slate-950 relative",
                                      factor.impact > 0 ? "bg-primary/20 text-primary" : "bg-red-500/20 text-red-500"
                                    )}>
                                      <div className="absolute inset-0 elite-radar-bg opacity-30" />
                                      {factor.impact > 0 ? <TrendingUp size={20} /> : <AlertTriangle size={20} />}
                                    </div>
                                    <div>
                                      <p className="font-black elite-heading text-xl uppercase leading-none mb-1 group-hover/factor:text-primary transition-colors">{factor.label}</p>
                                      <p className="text-[9px] font-mono text-muted-foreground font-black uppercase tracking-wider">{factor.description}</p>
                                    </div>
                                  </div>
                                  <div className="flex flex-col items-end">
                                     <span className={cn(
                                       "text-2xl elite-heading font-black leading-none",
                                       factor.impact > 0 ? "text-primary" : "text-red-500"
                                     )}>
                                       {factor.impact > 0 ? '+' : ''}{Math.round(factor.impact * 100)}%
                                     </span>
                                     <span className="text-[8px] font-mono text-muted-foreground/40 mt-1 uppercase">Impact_Weight</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </TabsContent>

                        <TabsContent value="xg" className="space-y-10 mt-0">
                          <div className="flex items-center justify-between">
                            <div className="space-y-1">
                               <h4 className="text-3xl elite-heading uppercase">Dynamic_xG_Trajectory</h4>
                               <p className="text-[10px] font-mono text-muted-foreground font-black uppercase tracking-[0.2em]">Visualizing Dominance Flow and Attack Momentum</p>
                            </div>
                            <div className="flex gap-4">
                               <Badge className="bg-slate-950 text-white border-2 border-slate-950 rounded-none px-4 font-mono text-[9px] tracking-widest uppercase">
                                 Resolution: High_Fid
                               </Badge>
                            </div>
                          </div>
                          
                          <div className="p-8 border-4 border-slate-950 bg-white dark:bg-slate-900 shadow-[12px_12px_0px_0px_rgba(0,0,0,0.05)] relative overflow-hidden">
                             <div className="absolute inset-0 elite-radar-bg opacity-10" />
                             <XGTimelineChart data={analysis.xg_timeline} />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                             <div className="p-6 bg-slate-950 text-white relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4 opacity-10">
                                   <Radio size={48} className="animate-pulse" />
                                </div>
                                <h5 className="text-xl elite-heading text-primary mb-4">Tactical_Intelligence</h5>
                                <p className="text-xs font-mono text-white/60 leading-relaxed uppercase tracking-wider">
                                   La trayectoria de xG muestra un dominio sostenido del equipo local en transiciones rápidas. 
                                   La eficiencia en zona 3 es crítica para la validación del pick.
                                </p>
                             </div>
                             <div className="p-6 border-4 border-slate-950 bg-slate-50 dark:bg-white/5">
                                <h5 className="text-xl elite-heading text-foreground mb-4">Model_Confidence</h5>
                                <div className="space-y-4">
                                   {[
                                     { label: 'ATTACK_MOMENTUM', val: 85 },
                                     { label: 'DEFENSIVE_STABILITY', val: 62 },
                                     { label: 'TRANSITION_SPEED', val: 78 }
                                   ].map(m => (
                                     <div key={m.label} className="space-y-1.5">
                                        <div className="flex justify-between text-[8px] font-mono font-black uppercase">
                                           <span>{m.label}</span>
                                           <span className="text-primary">{m.val}%</span>
                                        </div>
                                        <div className="h-1.5 bg-slate-950/5 dark:bg-white/5 relative border border-slate-950/10">
                                           <div className="h-full bg-primary" style={{ width: `${m.val}%` }} />
                                        </div>
                                     </div>
                                   ))}
                                </div>
                             </div>
                          </div>
                        </TabsContent>

                        <TabsContent value="poisson" className="space-y-8 mt-0">
                           <div className="flex items-center gap-4 mb-4">
                             <h4 className="text-3xl elite-heading uppercase">Probabilistic_Matrix</h4>
                             <div className="h-px flex-1 bg-slate-950/10" />
                             <Badge variant="outline" className="border-4 border-slate-950 rounded-none elite-heading text-[10px]">DIXON_COLES_V2</Badge>
                           </div>
                           
                           <div className="border-4 border-slate-950 bg-white dark:bg-slate-900 shadow-[16px_16px_0px_0px_rgba(29,158,117,0.1)] p-4">
                             <PoissonMatrix 
                               matrix={analysis.dixon_coles.probability_matrix} 
                               homeTeam={teams?.home} 
                               awayTeam={teams?.away}
                             />
                           </div>
                           
                           <div className="flex items-center gap-6 p-6 bg-amber-500/10 border-4 border-amber-500/30 text-amber-600">
                             <AlertTriangle size={24} className="shrink-0" />
                             <p className="text-[10px] font-black font-mono uppercase tracking-widest leading-relaxed">
                               Warning: Probabilidades basadas en distribución de Poisson con ajuste de dependencia. 
                               Cualquier baja de último minuto invalidará los parámetros actuales del kernel.
                             </p>
                           </div>
                        </TabsContent>

                        <TabsContent value="ai" className="space-y-10 mt-0">
                          <div className="bg-slate-950 p-12 relative overflow-hidden group shadow-[20px_20px_0px_0px_#1D9E75]">
                            <div className="elite-scanline opacity-10" />
                            <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:opacity-20 transition-opacity">
                              <BrainCircuit size={140} className="text-primary" />
                            </div>
                            
                            <div className="relative space-y-12">
                              <div className="flex items-center gap-6">
                                 <div className="w-16 h-16 bg-primary/20 border-4 border-primary/40 flex items-center justify-center relative">
                                   <div className="absolute inset-0 elite-radar-bg opacity-30" />
                                   <BrainCircuit className="text-primary" size={32} />
                                 </div>
                                 <div>
                                   <h4 className="text-5xl elite-heading text-white leading-none mb-1 uppercase tracking-tighter">AI_Narrative_Engine</h4>
                                   <p className="text-[10px] font-mono text-primary font-black uppercase tracking-[0.4em]">Advanced Inference Optimization Active</p>
                                 </div>
                              </div>

                              {analysis.narrative ? (
                                <div className="space-y-12">
                                  <div className="space-y-6">
                                     <h3 className="text-4xl lg:text-6xl font-black elite-heading text-white uppercase leading-[0.8] tracking-tighter border-l-8 border-primary pl-8 py-2">
                                        {analysis.narrative.headline}
                                     </h3>
                                     <p className="text-white/60 text-lg lg:text-xl leading-relaxed font-medium font-barlow tracking-wide pl-10 border-l-2 border-white/5 italic">
                                        {analysis.narrative.summary}
                                     </p>
                                  </div>

                                  <div className="grid md:grid-cols-2 gap-12 pt-6">
                                     <div className="space-y-6">
                                        <p className="text-[11px] font-black text-primary uppercase tracking-[0.4em] flex items-center gap-3">
                                           <div className="w-3 h-3 bg-primary" /> Deterministic_Factors
                                        </p>
                                        <ul className="space-y-4">
                                           {analysis.narrative.key_factors.map((factor, i) => (
                                              <li key={i} className="text-sm text-white/80 flex gap-4 items-start font-mono bg-white/5 p-4 border-l-4 border-primary/40">
                                                 <span className="text-primary font-black">[{i+1}]</span>
                                                 <span className="uppercase tracking-wider">{factor}</span>
                                              </li>
                                           ))}
                                        </ul>
                                     </div>
                                     <div className="bg-white/5 p-8 border-4 border-white/10 space-y-6 relative overflow-hidden">
                                        <div className="absolute top-0 right-0 p-4 opacity-10">
                                           <AlertTriangle size={32} />
                                        </div>
                                        <p className="text-[11px] font-black text-amber-500 uppercase tracking-[0.4em] flex items-center gap-3">
                                           <Info size={14} /> Risk_Management_Protocol
                                        </p>
                                        <p className="text-sm text-white/40 italic leading-relaxed font-mono uppercase tracking-widest">
                                           {analysis.narrative.risk_warning}
                                        </p>
                                        <div className="pt-4 border-t border-white/5">
                                           <span className="text-[8px] font-black text-white/20 uppercase tracking-[0.5em]">SYSTEM_SECURITY_LEVEL: ALPHA</span>
                                        </div>
                                     </div>
                                  </div>
                                </div>
                              ) : (
                                <div className="text-white/80 text-lg leading-relaxed font-mono whitespace-pre-wrap uppercase tracking-wider bg-white/5 p-10 border-4 border-white/10 italic">
                                  {analysis.ai_reasoning}
                                </div>
                              )}
                            </div>
                          </div>
                          
                          {/* 📡 CALL TO ACTION */}
                          {!isPremium && (
                            <div className="p-8 bg-primary text-slate-950 border-4 border-slate-950 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden group">
                              <div className="absolute inset-0 bg-white/10 translate-x-full group-hover:translate-x-0 transition-transform duration-1000" />
                              <div className="flex items-center gap-6 relative z-10">
                                <div className="w-20 h-20 bg-slate-950 text-white flex items-center justify-center shadow-[6px_6px_0px_0px_rgba(255,255,255,0.3)] group-hover:rotate-6 transition-transform">
                                   <Radio size={40} className="animate-pulse" />
                                </div>
                                <div>
                                  <p className="text-3xl elite-heading leading-none uppercase mb-1">SUBSCRIBE_TO_STREAM</p>
                                  <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Activa el enlace de Telegram para alertas críticas en tiempo real</p>
                                </div>
                              </div>
                              <Button className="w-full md:w-auto bg-slate-950 text-white hover:bg-slate-900 rounded-none h-20 px-12 elite-heading text-2xl gap-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all relative z-10">
                                 LINK_OPERATOR <ChevronRight size={24} />
                              </Button>
                            </div>
                          )}
                        </TabsContent>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </Tabs>
              </div>
            )}
          </div>
        </div>

        {/* 🛠️ HARDWARE FOOTER ACCENT */}
        <div className="h-6 bg-slate-950/5 border-t-4 border-slate-950 flex items-center justify-center gap-12 opacity-50">
           {[1, 2, 3, 4, 5].map(i => <div key={i} className="w-10 h-1 bg-slate-950/20" />)}
        </div>
      </DialogContent>
    </Dialog>
  );
};

