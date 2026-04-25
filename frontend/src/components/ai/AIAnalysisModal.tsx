// frontend/src/components/ai/AIAnalysisModal.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePrediction } from './hooks/usePrediction';
import { ConfidenceGauge } from './ConfidenceGauge';
import { ProbabilityMatrix } from './ProbabilityMatrix';
import { FeatureInsights } from './FeatureInsights';
import { ValueBetBadge } from './ValueBetBadge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Sparkles, TrendingUp, X, MessageSquareQuote, Terminal, Cpu, ShieldAlert, Zap } from 'lucide-react';
import { AINarrative } from './AINarrative';
import { cn } from '@/lib/utils';

interface AIAnalysisModalProps {
  matchId: string;
  isOpen: boolean;
  onClose: () => void;
  userTier: 'free' | 'pro' | 'elite' | 'admin';
}

export const AIAnalysisModal = ({ 
  matchId, 
  isOpen, 
  onClose, 
  userTier 
}: AIAnalysisModalProps) => {
  const { data: prediction, isLoading, error } = usePrediction(matchId, userTier);
  const [activeTab, setActiveTab] = useState<'overview' | 'probabilities' | 'insights'>('overview');

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <ModalOverlay onClose={onClose}>
        <motion.div 
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.9 }}
          className="bg-card dark:bg-slate-950 border-4 border-slate-950 dark:border-slate-800 
                     w-full max-w-3xl max-h-[90vh] overflow-hidden
                     shadow-[12px_12px_0px_0px_#1D9E75] relative flex flex-col"
        >
          {/* Elite Background Textures */}
          <div className="elite-scanline opacity-10 pointer-events-none" />
          <div className="elite-radar-bg absolute inset-0 opacity-10 pointer-events-none" />

          {/* Tactical Header */}
          <div className="bg-slate-950 px-8 py-6 border-b-4 border-slate-950 flex items-center justify-between relative z-10">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-primary/20 border border-primary/30">
                <Cpu size={20} className="text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-2xl elite-heading text-white leading-none tracking-wider">
                    AI_ANALYSIS_TERMINAL
                  </h3>
                  <Badge variant="outline" className="rounded-none border-primary/30 text-primary text-[8px] tracking-[0.2em] font-black uppercase">
                    v4.5_STABLE
                  </Badge>
                </div>
                <p className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.4em] mt-1">
                  Target_ID: 0x{matchId.toString().substring(0, 6).toUpperCase()} // Status: Processing...
                </p>
              </div>
            </div>
            
            <button 
              onClick={onClose}
              className="w-10 h-10 bg-white/5 border border-white/10 hover:bg-red-500/20 hover:border-red-500/50 transition-all flex items-center justify-center text-white/50 hover:text-red-500"
            >
              <X size={20} />
            </button>
          </div>

          {/* Sub-Header: Match Metadata */}
          {!isLoading && prediction && (
            <div className="px-8 py-4 bg-slate-900 border-b-2 border-slate-950 flex justify-between items-center relative z-10">
              <div className="flex items-center gap-4">
                <span className="elite-label text-[9px] text-white/40">FIXTURE:</span>
                <span className="elite-heading text-lg text-white">{prediction.match_name}</span>
              </div>
              {(userTier === 'elite' || userTier === 'admin') && prediction.value_bet && (
                <div className="flex items-center gap-3">
                  <div className="flex gap-0.5">
                    {[1, 2, 3].map(i => <div key={i} className="w-1 h-3 bg-blue-500 animate-pulse" />)}
                  </div>
                  <ValueBetBadge evPlus={prediction.ev_plus} />
                </div>
              )}
            </div>
          )}

          <div className="flex-1 overflow-y-auto custom-scrollbar relative z-10">
            {error ? (
              <div className="p-20 text-center">
                <div className="inline-flex flex-col items-center gap-6">
                  <div className="w-20 h-20 border-2 border-dashed border-red-500/30 flex items-center justify-center">
                    <ShieldAlert size={40} className="text-red-500 opacity-50" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="elite-heading text-4xl text-red-500/50">SYSTEM_ERROR_0x404</h3>
                    <p className="elite-label text-[10px] opacity-40 max-w-xs mx-auto">
                      LA CONEXIÓN CON EL MOTOR HÍBRIDO SE HA INTERRUMPIDO. REINTENTE LA CONSULTA.
                    </p>
                  </div>
                </div>
              </div>
            ) : isLoading ? (
              <div className="p-32 flex flex-col items-center justify-center">
                <div className="relative mb-8">
                  <div className="w-20 h-20 border-4 border-primary/20 animate-spin border-t-primary" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Zap className="text-primary animate-pulse" size={24} />
                  </div>
                </div>
                <div className="text-center space-y-2">
                  <p className="elite-heading text-3xl text-primary animate-pulse tracking-widest">BOOTING_INFERENCE_ENGINE</p>
                  <p className="elite-label text-[10px] text-muted-foreground opacity-40 tracking-[0.3em]">
                    CALIBRATING DIXON-COLES + XGBOOST LAYERS...
                  </p>
                </div>
              </div>
            ) : (
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="h-full flex flex-col">
                <div className="px-8 pt-8">
                  <TabsList className="w-full bg-slate-900 border-2 border-slate-950 p-1 rounded-none h-14">
                    <TabsTrigger 
                      value="overview" 
                      className="flex-1 rounded-none data-[state=active]:bg-primary data-[state=active]:text-slate-950 elite-heading text-lg"
                    >
                      OVERVIEW
                    </TabsTrigger>
                    <TabsTrigger 
                      value="probabilities" 
                      className="flex-1 rounded-none data-[state=active]:bg-primary data-[state=active]:text-slate-950 elite-heading text-lg"
                    >
                      PROB_MATRIX
                    </TabsTrigger>
                    <TabsTrigger 
                      value="insights" 
                      disabled={userTier !== 'elite' && userTier !== 'admin'}
                      className="flex-1 rounded-none data-[state=active]:bg-primary data-[state=active]:text-slate-950 elite-heading text-lg disabled:opacity-30"
                    >
                      INSIGHTS_IA {(userTier !== 'elite' && userTier !== 'admin') && '🔒'}
                    </TabsTrigger>
                  </TabsList>
                </div>

                {/* Tab: Overview */}
                <TabsContent value="overview" className="flex-1 p-8 space-y-10 mt-0 focus-visible:outline-none overflow-y-visible">
                  <div className="relative p-6 border-2 border-slate-950 dark:border-white/5 bg-slate-100 dark:bg-slate-900/40">
                    <div className="elite-scanline opacity-10" />
                    <ConfidenceGauge 
                      confidence={prediction?.confidence || 0} 
                      outcome={prediction?.outcome || ''}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <IndustrialStatCard 
                      label="CONFIDENCE_SCORE" 
                      value={`${((prediction?.confidence || 0) * 100).toFixed(1)}%`}
                      icon={TrendingUp}
                      subtext="SYSTEM_RELIABILITY_V4"
                    />
                    <IndustrialStatCard 
                      label="EXPECTED_VALUE" 
                      value={prediction?.value_bet ? `+${prediction.ev_plus}%` : 'ADJUSTED'}
                      subtext={prediction?.value_bet ? 'VALUE_DETECTED' : 'MARKET_EFFICIENT'}
                      highlight={!!prediction?.value_bet}
                    />
                  </div>

                  {/* AI Narrative Section */}
                  <div className="pt-10 border-t-2 border-slate-950/5">
                    <div className="flex items-center gap-3 mb-8">
                      <div className="w-1 h-4 bg-primary" />
                      <h4 className="elite-label text-foreground font-black tracking-[0.3em]">
                        NARRATIVA_DE_INTELIGENCIA
                      </h4>
                    </div>
                    
                    <div className="relative p-8 bg-slate-950 text-white border-l-8 border-primary shadow-[8px_8px_0px_0px_rgba(29,158,117,0.1)]">
                      <div className="elite-scanline opacity-20" />
                      <AINarrative 
                        narrative={prediction?.narrative} 
                        isLoading={isLoading} 
                      />
                    </div>

                    {(!prediction?.narrative && !isLoading && userTier !== 'elite' && userTier !== 'admin') && (
                      <div className="mt-8 p-10 border-2 border-dashed border-primary/20 bg-primary/5 text-center space-y-6">
                        <Sparkles className="w-8 h-8 text-primary mx-auto opacity-50" />
                        <div className="space-y-2">
                          <p className="elite-heading text-2xl tracking-widest">ENCRYPTED_INSIGHTS</p>
                          <p className="elite-label text-[10px] opacity-60">LAS EXPLICACIONES DETALLADAS ESTÁN RESERVADAS PARA ANALISTAS ELITE</p>
                        </div>
                        <button className="elite-button-brutalist text-sm px-6 py-3">
                          UPGRADE_CLEARANCE
                        </button>
                      </div>
                    )}
                  </div>
                </TabsContent>

                {/* Tab: Probabilities */}
                <TabsContent value="probabilities" className="flex-1 p-8 mt-0 focus-visible:outline-none">
                  <div className="h-full border-2 border-slate-950 dark:border-white/5 p-6 bg-slate-100 dark:bg-slate-900/40 relative overflow-hidden">
                    <div className="elite-scanline opacity-10" />
                    <ProbabilityMatrix 
                      probabilities={prediction?.probs || { home_win: 0.33, draw: 0.33, away_win: 0.34 }} 
                      poissonMatrix={prediction?.poisson_score_matrix}
                    />
                  </div>
                </TabsContent>

                {/* Tab: Insights (Solo Elite) */}
                <TabsContent value="insights" className="flex-1 p-8 mt-0 focus-visible:outline-none">
                  {(userTier === 'elite' || userTier === 'admin') ? (
                    prediction?.explainability && (
                      <div className="h-full border-2 border-slate-950 dark:border-white/5 p-6 bg-slate-100 dark:bg-slate-900/40">
                         <FeatureInsights explainability={prediction.explainability} />
                      </div>
                    )
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-primary/20">
                      <Lock className="w-12 h-12 text-primary opacity-20 mb-6" />
                      <h4 className="elite-heading text-4xl mb-4">ACCESS_RESTRICTED</h4>
                      <p className="elite-label text-xs opacity-60 mb-10 max-w-md">
                        LOS INSIGHTS SHAP Y LA EXPLICABILIDAD DEL MODELO REQUIEREN NIVEL DE ACCESO ELITE.
                      </p>
                      <button className="elite-button-brutalist">UNLOCK_INTEL</button>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            )}
          </div>
          
          {/* Tactical Footer Accent */}
          <div className="h-4 bg-slate-950 flex items-center px-8">
            <div className="w-full flex justify-between items-center">
              <div className="flex gap-4">
                {[1, 2, 3].map(i => <div key={i} className="w-1 h-1 bg-primary/40 rounded-full" />)}
              </div>
              <span className="text-[7px] font-mono text-white/20 uppercase tracking-[0.5em]">COMMAND_CENTER_v4.5 // SECURE_LINK</span>
            </div>
          </div>
        </motion.div>
      </ModalOverlay>
    </AnimatePresence>
  );
};

// Internal Components
const ModalOverlay = ({ children, onClose }: { children: React.ReactNode; onClose: () => void }) => (
  <motion.div 
    initial={{ opacity: 0 }} 
    animate={{ opacity: 1 }} 
    exit={{ opacity: 0 }}
    className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
    onClick={onClose}
  >
    <div onClick={(e) => e.stopPropagation()} className="w-full max-w-3xl">
      {children}
    </div>
  </motion.div>
);

const IndustrialStatCard = ({ label, value, subtext, icon: Icon, highlight = false }: any) => (
  <div className={cn(
    "p-6 border-2 transition-all duration-300 relative overflow-hidden",
    highlight 
    ? 'border-primary bg-primary/5 shadow-[4px_4px_0px_0px_#1D9E75]' 
    : 'border-slate-950/10 dark:border-white/5 bg-slate-100 dark:bg-white/[0.02] hover:bg-white/[0.05]'
  )}>
    <div className="flex items-center gap-3 mb-4">
      <div className={cn(
        "p-1.5 border",
        highlight ? 'bg-primary text-slate-950 border-primary' : 'bg-slate-900 text-primary border-slate-800'
      )}>
        {Icon && <Icon size={14} />}
      </div>
      <p className="elite-label text-[9px] text-foreground font-black tracking-widest">{label}</p>
    </div>
    <p className={cn(
      "text-4xl elite-heading leading-none",
      highlight ? 'text-primary' : 'text-foreground'
    )}>{value}</p>
    {subtext && <p className="text-[8px] font-mono text-muted-foreground mt-3 font-black tracking-wider uppercase opacity-40">{subtext}</p>}
  </div>
);
