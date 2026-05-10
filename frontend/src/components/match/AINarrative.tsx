'use client';

import { Sparkles, Quote, CheckCircle2, AlertTriangle, Lock, ShieldCheck, Zap, Activity } from 'lucide-react';
import { Prediction } from '@/lib/types';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface AINarrativeProps {
  prediction: Prediction | null;
}

export default function AINarrative({ prediction }: AINarrativeProps) {
  if (!prediction) return null;
  
  const narrative = prediction.narrative;
  const reasoning = prediction.ai_reasoning;

  // Case: Simple Narrative String
  if (typeof narrative === 'string') {
    return (
      <div className="bg-white border border-slate-200 rounded-[3rem] p-12 relative overflow-hidden group shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-1000">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/[0.02] -translate-y-1/2 translate-x-1/2 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-0 left-0 w-2 h-full bg-slate-900" />
        
        <div className="relative z-10 space-y-8">
           <div className="flex items-center gap-6">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-primary shadow-sm group-hover:bg-primary group-hover:text-white transition-all duration-700">
                 <Sparkles size={24} className="animate-pulse" />
              </div>
              <div className="space-y-1">
                 <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.5em]">ANÁLISIS_COGNITIVO_IA</h3>
                 <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">OZMAR_BRAIN_v5.0_ALPHA</p>
              </div>
           </div>
           <div className="flex gap-8 items-start">
              <Quote className="text-primary opacity-10 shrink-0" size={80} />
              <p className="text-slate-600 text-2xl lg:text-3xl leading-relaxed font-medium italic group-hover:text-slate-900 transition-colors duration-700">
                &quot;{narrative}&quot;
              </p>
           </div>
        </div>
      </div>
    );
  }

  // Case: Upgrade Required (Elite Lock)
  if (narrative?.upgrade_required) {
    return (
      <div className="bg-white border border-slate-200 rounded-[4rem] p-16 lg:p-24 text-center relative overflow-hidden shadow-sm group">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,var(--primary)_10%,transparent_70%)] opacity-[0.03]" />
        <div className="absolute top-10 left-10 opacity-[0.02] pointer-events-none group-hover:rotate-12 transition-transform duration-1000">
           <Lock size={200} className="text-slate-900" />
        </div>
        
        <div className="relative z-10 space-y-12">
           <div className="relative mx-auto w-32 h-32">
              <div className="absolute inset-0 bg-primary/20 rounded-[2.5rem] animate-ping" />
              <div className="relative w-32 h-32 rounded-[2.5rem] bg-slate-900 border border-slate-800 flex items-center justify-center text-primary shadow-2xl group-hover:scale-110 transition-transform duration-700">
                <Lock size={48} />
              </div>
           </div>
           
           <div className="max-w-xl mx-auto space-y-6">
              <h3 className="text-6xl font-display font-black text-slate-900 uppercase tracking-tight leading-none">NARRATIVA_ELITE BLOQUEADA</h3>
              <p className="text-slate-500 text-[11px] font-black uppercase tracking-[0.4em] leading-relaxed">
                LAS ESTRATEGIAS AVANZADAS DE IA (LLAMA 3.2 OPTIMIZED) ESTÁN RESERVADAS PARA OPERADORES DE NIVEL <span className="text-primary italic">ELITE_TIER</span>.
              </p>
           </div>
           
           <button className="bg-slate-900 hover:bg-primary text-white font-display font-black text-3xl uppercase tracking-widest px-16 py-8 rounded-[2rem] shadow-2xl shadow-slate-200 transition-all active:scale-95 flex items-center gap-6 mx-auto group/btn">
              DESBLOQUEAR_SISTEMA <Zap className="text-primary group-hover/btn:text-white transition-colors" />
           </button>
           
           <div className="flex justify-center gap-4 opacity-20">
              {[1,2,3,4,5].map(i => <div key={i} className="w-2.5 h-2.5 bg-slate-900 rounded-full" />)}
           </div>
        </div>
      </div>
    );
  }

  // Case: Full Structured Narrative
  if (narrative && narrative.headline) {
    return (
      <div className="bg-white border border-slate-200 rounded-[4rem] p-12 lg:p-16 relative overflow-hidden shadow-sm group hover:shadow-2xl hover:shadow-primary/5 transition-all duration-1000">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/[0.01] -translate-y-1/2 translate-x-1/2 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
        
        <div className="relative z-10 space-y-12">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 border-b border-slate-50 pb-10">
              <div className="space-y-2">
                 <h3 className="text-4xl font-display font-black text-slate-900 uppercase tracking-tight flex items-center gap-6 leading-none">
                    <Sparkles size={32} className="text-primary animate-pulse" /> INTELIGENCIA_ESTRATÉGICA
                 </h3>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.6em]">NARRATIVA_COGNITIVA_ALIMENTADA_POR_LLAMA_3.2</p>
              </div>
              <div className="flex items-center gap-4 px-6 py-2.5 bg-slate-900 text-primary rounded-2xl border border-slate-800 shadow-xl">
                 <ShieldCheck size={20} />
                 <span className="text-[10px] font-black uppercase tracking-[0.4em]">OZMAR_VERIFIED_AUTH</span>
              </div>
           </div>
           
           <div className="space-y-12">
              {/* Headline & Summary Terminal */}
              <div className="flex flex-col lg:flex-row gap-12 items-start bg-slate-50 border border-slate-100 rounded-[2.5rem] p-10 lg:p-14 shadow-inner group-hover:bg-white transition-all duration-700">
                 <Quote className="text-primary opacity-10 shrink-0" size={100} />
                 <div className="space-y-6">
                    <h3 className="text-4xl lg:text-5xl font-display font-black text-slate-900 leading-[0.9] uppercase tracking-tight">
                       {narrative.headline}
                    </h3>
                    <p className="text-slate-500 text-2xl lg:text-3xl leading-relaxed font-medium italic">
                       &quot;{narrative.summary}&quot;
                    </p>
                 </div>
              </div>

              {/* Advanced Intelligence Factors */}
              {narrative.key_factors && narrative.key_factors.length > 0 && (
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                    {narrative.key_factors.map((factor, idx) => (
                       <motion.div 
                        key={idx}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="flex items-center gap-6 bg-white p-8 rounded-[2rem] border border-slate-100 group/item hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 transition-all duration-500"
                       >
                          <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center text-primary group-hover/item:bg-primary group-hover/item:text-white transition-all duration-500">
                             <CheckCircle2 size={24} />
                          </div>
                          <span className="text-xl text-slate-600 font-black uppercase tracking-tight leading-tight group-hover/item:text-slate-900 transition-colors">{factor}</span>
                       </motion.div>
                    ))}
                 </div>
              )}

              {/* System Risk & Confidence Nodes */}
              <div className="flex flex-col xl:flex-row items-center justify-between gap-10 pt-12 border-t border-slate-50">
                 {narrative.risk_warning && (
                    <div className="flex items-center gap-6 text-rose-600 bg-rose-50 px-8 py-5 rounded-[2rem] border border-rose-100 shadow-sm w-full xl:w-auto">
                       <AlertTriangle size={24} className="animate-pulse" />
                       <div className="space-y-1">
                          <p className="text-[9px] font-black uppercase tracking-[0.4em] opacity-60">RISK_PROTOCOL_WARNING</p>
                          <span className="text-[11px] font-black uppercase tracking-[0.3em] leading-none">{narrative.risk_warning}</span>
                       </div>
                    </div>
                 )}
                 
                 <div className="flex items-center gap-8 bg-slate-950 text-white px-10 py-6 rounded-[2.5rem] shadow-2xl shadow-slate-200 border border-slate-800 w-full xl:w-auto group/confidence">
                    <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center text-slate-950 shadow-xl group-hover/confidence:scale-110 transition-transform duration-700 relative">
                       <div className="absolute inset-0 bg-primary rounded-2xl animate-ping opacity-20" />
                       <Activity size={28} className="relative z-10" />
                    </div>
                    <div className="flex flex-col">
                       <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500">COGNITIVE_CONFIDENCE_LEVEL</p>
                       <p className="text-primary font-display font-black text-4xl tracking-widest leading-none mt-1">
                          {narrative.confidence_verbal?.toUpperCase() || 'HIGH_ELITE'}
                       </p>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    );
  }

  // Fallback: simple reasoning
  if (reasoning) {
    return (
      <div className="bg-white border border-slate-200 rounded-[3rem] p-12 relative overflow-hidden group shadow-sm hover:shadow-2xl transition-all duration-1000">
        <div className="absolute top-0 left-0 w-2 h-full bg-slate-900" />
        <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.6em] flex items-center gap-4 mb-8">
          <Activity size={18} className="text-primary" /> RAZONAMIENTO_DEL_MOTOR
        </h3>
        <p className="text-slate-600 text-2xl lg:text-3xl leading-relaxed font-medium group-hover:text-slate-900 transition-colors">
          {reasoning}
        </p>
      </div>
    );
  }

  return null;
}
