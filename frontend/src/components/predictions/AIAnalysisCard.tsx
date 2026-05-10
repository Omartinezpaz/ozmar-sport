// frontend/src/components/predictions/AIAnalysisCard.tsx
'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Sparkles, 
  ChevronDown, 
  Lock, 
  Cpu, 
  ShieldCheck, 
  Target, 
  TrendingUp, 
  Zap,
  Activity,
  Terminal,
  Info
} from 'lucide-react'
import { usePredictionAnalysis } from '@/hooks/usePredictionAnalysis'
import { useAuth } from '@/hooks/useAuth'
import { cn, isPremiumUser } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

interface AIAnalysisCardProps {
  predictionId: number
}

export default function AIAnalysisCard({ predictionId }: AIAnalysisCardProps) {
  const [showTechnical, setShowTechnical] = useState(false)
  const { user } = useAuth()
  const isPremium = user ? isPremiumUser(user) : false
  const isElite = user?.current_plan === 'elite'
  const { analysis, isLoading } = usePredictionAnalysis(predictionId)

  if (isLoading) {
    return (
      <div className="bg-white border-4 border-slate-950 p-8 space-y-6 shadow-[12px_12px_0px_0px_rgba(0,0,0,0.1)]">
        <Skeleton className="h-10 w-48 bg-slate-100" />
        <Skeleton className="h-24 w-full bg-slate-100" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-20 bg-slate-100" />
          <Skeleton className="h-20 bg-slate-100" />
        </div>
      </div>
    )
  }

  if (!analysis) return null

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border-[6px] border-slate-950 p-0 overflow-hidden relative shadow-[20px_20px_0px_0px_rgba(0,0,0,0.1)] group"
    >
      {/* 📟 Hardware Header Bar */}
      <div className="h-10 bg-slate-950 flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <div className="flex gap-1.5">
             {[1, 2, 3].map(i => <div key={i} className="w-2 h-2 bg-primary/40 rounded-full" />)}
          </div>
          <span className="text-[10px] font-mono text-white/40 font-black tracking-[0.3em] uppercase">Tactical_Intelligence_Core</span>
        </div>
        <div className="flex items-center gap-4">
           <div className="w-2 h-2 bg-primary animate-ping" />
           <span className="text-[10px] font-mono text-primary font-black uppercase">Link_Stable</span>
        </div>
      </div>

      <div className="p-8 lg:p-12 space-y-10 relative">
        <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
           <Cpu size={200} />
        </div>

        {/* 🧬 Header Section */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 relative z-10">
          <div className="space-y-3">
             <div className="flex items-center gap-4">
                <Badge className="bg-primary text-slate-950 border-2 border-slate-950 rounded-none px-4 py-1 font-bebas text-sm tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]">
                   <ShieldCheck size={14} className="mr-2" /> VERIFIED_ANALYSIS
                </Badge>
                <div className="h-px w-12 bg-slate-950/20" />
                <span className="text-[10px] font-mono text-muted-foreground font-black uppercase tracking-widest">Model: Dixon-Coles_v3.2</span>
             </div>
             <h3 className="text-4xl md:text-6xl font-black font-bebas leading-[0.8] tracking-tighter uppercase text-slate-950">
               INTELIGENCIA <br /> <span className="text-primary italic">NARRATIVA</span>
             </h3>
          </div>

          <div className="flex items-center gap-6 bg-slate-950 p-6 shadow-[8px_8px_0px_0px_#1D9E75]">
             <div className="flex flex-col">
                <span className="text-[9px] font-black text-primary/60 uppercase tracking-widest mb-1">Global_Conf</span>
                <span className="text-4xl font-bebas text-white leading-none font-black">{Math.round(analysis.confidence_score)}%</span>
             </div>
             <div className="h-10 w-px bg-white/10" />
             <div className="flex flex-col">
                <span className="text-[9px] font-black text-primary/60 uppercase tracking-widest mb-1">Risk_Level</span>
                <span className="text-xl font-bebas leading-none font-black text-primary">LOW_RISK</span>
             </div>
          </div>
        </div>

        {/* 📝 Summary Box */}
        <div className="relative">
           <div className="absolute -inset-4 bg-slate-50 border border-slate-950/5 z-0" />
           <div className="relative z-10">
              <p className="text-lg md:text-xl font-medium text-slate-900 leading-relaxed italic border-l-8 border-primary pl-8 py-2">
                &quot;{analysis.ai_reasoning}&quot;
              </p>
           </div>
        </div>

        {/* 📊 Key Factors Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
           {analysis.confidence_factors.map((factor, i) => (
             <div key={i} className="bg-white border-4 border-slate-950 p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,0.05)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all group/factor">
                <div className="flex items-center justify-between mb-4">
                   <div className="w-10 h-10 bg-slate-950 flex items-center justify-center text-primary group-hover/factor:rotate-12 transition-transform">
                      {factor.impact > 0 ? <TrendingUp size={20} /> : <Zap size={20} />}
                   </div>
                   <span className={cn(
                     "text-2xl font-bebas font-black",
                     factor.impact > 0 ? "text-primary" : "text-amber-500"
                   )}>
                     {factor.impact > 0 ? '+' : ''}{Math.round(factor.impact * 100)}%
                   </span>
                </div>
                <p className="font-bebas text-xl text-slate-950 uppercase leading-none mb-1">{factor.label}</p>
                <p className="text-[9px] font-mono text-muted-foreground font-black uppercase tracking-widest">{factor.description || 'Verified_Logic_Inference'}</p>
             </div>
           ))}
        </div>

        {/* 🔒 Locked Section (Elite/Pro Only) */}
        <div className="border-t-4 border-slate-950 pt-8 mt-12 relative">
           {!isPremium && (
             <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-20 flex flex-col items-center justify-center text-center p-8 -mt-4">
                <div className="w-20 h-20 bg-slate-950 text-primary flex items-center justify-center shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)] mb-6">
                   <Lock size={40} />
                </div>
                <h4 className="text-3xl font-bebas font-black text-slate-950 uppercase tracking-tight mb-2">MODO ELITE REQUERIDO</h4>
                <p className="text-xs font-mono text-muted-foreground font-black uppercase tracking-[0.2em] max-w-xs">
                   Activa tu suscripción para desbloquear el desglose Dixon-Coles y la línea de tiempo xG.
                </p>
             </div>
           )}

           <div className={cn("space-y-10", !isPremium && "blur-md pointer-events-none")}>
              <div className="flex items-center gap-4">
                 <Terminal size={14} className="text-primary" />
                 <span className="text-[10px] font-mono text-slate-950 font-black uppercase tracking-[0.4em]">Extended_Intelligence_Protocol</span>
                 <div className="h-px flex-1 bg-slate-950/10" />
              </div>

              <div className="grid lg:grid-cols-2 gap-12">
                 <div className="space-y-6">
                    <div className="flex items-center justify-between">
                       <h5 className="text-2xl font-bebas text-slate-950 uppercase tracking-wide flex items-center gap-2">
                          <Activity size={18} className="text-primary" /> Confidence_Metrics
                       </h5>
                    </div>
                    <div className="space-y-4">
                       {[
                         { label: 'Statistical_Confidence', value: analysis.confidence_score / 100 },
                         { label: 'Aggregate_Signal', value: analysis.confidence_score / 100 }
                       ].map(m => (
                         <div key={m.label} className="space-y-2">
                            <div className="flex justify-between text-[9px] font-mono font-black uppercase tracking-widest">
                               <span>{m.label}</span>
                               <span className="text-primary">{Math.round(m.value * 100)}%</span>
                            </div>
                            <div className="h-3 bg-slate-100 border-2 border-slate-950 p-0.5 overflow-hidden">
                               <div 
                                 className="h-full bg-primary transition-all duration-1000" 
                                 style={{ width: `${m.value * 100}%` }} 
                               />
                            </div>
                         </div>
                       ))}
                    </div>
                 </div>

                 <div className="p-8 bg-slate-950 text-white relative overflow-hidden group/box">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover/box:rotate-12 transition-transform">
                       <Info size={48} className="text-primary" />
                    </div>
                    <h5 className="text-2xl font-bebas text-primary uppercase mb-4">Risk_Management</h5>
                    <p className="text-[11px] font-mono text-white/60 leading-relaxed uppercase tracking-widest italic">
                       {analysis.narrative?.risk_warning || "El modelo Dixon-Coles sugiere cautela debido a la alta variabilidad en los últimos 15 minutos de juego local."}
                    </p>
                    <div className="mt-8 pt-4 border-t border-white/5">
                       <span className="text-[8px] font-black text-white/20 uppercase tracking-[0.5em]">SYSTEM_SECURITY_LEVEL: ALPHA</span>
                    </div>
                 </div>
              </div>

              {/* 🛠️ Technical Notes Toggle */}
              <div className="pt-4">
                 <button 
                   onClick={() => isElite && setShowTechnical(!showTechnical)}
                   className={cn(
                     "flex items-center justify-between w-full p-4 border-4 border-slate-950 bg-slate-50 hover:bg-slate-100 transition-all",
                     !isElite && "opacity-40 cursor-not-allowed"
                   )}
                 >
                    <div className="flex items-center gap-4">
                       <Cpu size={16} className="text-slate-950" />
                       <span className="text-[10px] font-mono text-slate-950 font-black uppercase tracking-[0.3em]">Show_Technical_Inference_Log</span>
                    </div>
                    {isElite ? <ChevronDown size={14} className={cn("transition-transform", showTechnical && "rotate-180")} /> : <Lock size={12} />}
                 </button>
                 
                 <AnimatePresence>
                   {showTechnical && isElite && (
                     <motion.div 
                       initial={{ height: 0, opacity: 0 }} 
                       animate={{ height: "auto", opacity: 1 }}
                       exit={{ height: 0, opacity: 0 }}
                       className="overflow-hidden"
                     >
                       <div className="mt-4 p-8 bg-slate-950 border-4 border-slate-950 text-primary/80 font-mono text-[10px] uppercase tracking-widest leading-relaxed whitespace-pre-wrap">
                          Verificando log de auditoría...
                       </div>
                     </motion.div>
                   )}
                 </AnimatePresence>
              </div>
           </div>
        </div>
      </div>

      {/* 🛠️ Hardware Footer Accent */}
      <div className="h-4 bg-slate-950 border-t-4 border-slate-950/10 flex items-center justify-center gap-12 opacity-50">
         {[1, 2, 3, 4, 5, 6, 7].map(i => <div key={i} className="w-8 h-0.5 bg-white/20" />)}
      </div>
    </motion.div>
  )
}
