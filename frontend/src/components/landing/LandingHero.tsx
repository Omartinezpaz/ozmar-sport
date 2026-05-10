"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Zap, TrendingUp, Activity, ShieldCheck, Cpu, Database, Network } from "lucide-react";
import { useHydration } from "@/hooks/useHydration";
import { motion } from "framer-motion";
import Mounted from "@/components/Mounted";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export const LandingHero: React.FC = () => {
  const mounted = useHydration();
  const t = useTranslations('landing.hero');

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 overflow-hidden pt-48 pb-32">
      {/* ⚡ Tactical Intelligence Grid (Gamer Elite) */}
      <div className="absolute inset-0 z-0 pointer-events-none gamer-grid opacity-20" />
      <div className="absolute inset-0 elite-scanline opacity-[0.03] pointer-events-none" />
      
      {/* 🟢 Strategic Glow Points */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[1400px] h-[1400px] bg-emerald-500/[0.05] rounded-full blur-[180px]" />
        <div className="absolute bottom-0 left-0 w-[1000px] h-[1000px] bg-blue-500/[0.03] rounded-full blur-[150px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/20 via-transparent to-slate-950" />
      </div>

      {/* 🧭 Vertical Coordinates Accents */}
      <div className="absolute left-10 top-1/2 -translate-y-1/2 hidden 2xl:flex flex-col items-center gap-12 opacity-30 pointer-events-none">
         <div className="text-[12px] font-display font-black uppercase tracking-[1em] [writing-mode:vertical-lr] text-emerald-500/50">LAT_40.7128_N</div>
         <div className="w-[2px] h-48 bg-gradient-to-b from-transparent via-emerald-500 to-transparent" />
         <div className="text-[10px] font-mono text-slate-700">00:45:12:89</div>
      </div>
      <div className="absolute right-10 top-1/2 -translate-y-1/2 hidden 2xl:flex flex-col items-center gap-12 opacity-30 pointer-events-none">
         <div className="text-[10px] font-mono text-slate-700">COORD_SYNC_OK</div>
         <div className="w-[2px] h-48 bg-gradient-to-b from-transparent via-blue-500 to-transparent" />
         <div className="text-[12px] font-display font-black uppercase tracking-[1em] [writing-mode:vertical-lr] text-blue-500/50 rotate-180">LON_74.0060_W</div>
      </div>

      <Mounted>
        <div className="max-w-[1600px] w-full relative z-10">
          
          {/* 🏅 Status Badge */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="flex justify-center mb-20"
          >
            <div className="relative group">
              <div className="absolute -inset-4 bg-emerald-500/10 blur-2xl group-hover:bg-emerald-500/20 transition-all duration-1000 rounded-full" />
              <div className="relative inline-flex items-center gap-8 bg-slate-900/60 border border-emerald-500/20 backdrop-blur-xl px-10 py-4 rounded-2xl shadow-[0_0_50px_rgba(16,185,129,0.1)] group-hover:border-emerald-500/50 transition-all duration-700">
                <div className="flex items-center gap-4">
                   <div className="relative w-3 h-3">
                      <div className="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-50" />
                      <div className="relative w-full h-full bg-emerald-500 rounded-full" />
                   </div>
                   <span className="text-[11px] font-display font-black uppercase tracking-[0.6em] text-emerald-400">
                     {t('badge')}
                   </span>
                </div>
                <div className="w-[2px] h-6 bg-white/10" />
                <div className="flex items-center gap-4 text-[9px] font-mono tracking-[0.3em] text-slate-500 group-hover:text-slate-300 transition-colors">
                   <ShieldCheck size={14} className="text-emerald-500/50" />
                   <span>SECURE_DATA_LAYER_v5</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* 🏛️ Monumental Typography */}
          <div className="space-y-12 relative">
             <div className="absolute -top-32 left-1/2 -translate-x-1/2 text-[22vw] font-display font-black text-emerald-500/[0.02] uppercase select-none pointer-events-none tracking-tighter leading-none">
                OZMAR
             </div>

             <motion.h1 
               initial={{ opacity: 0, y: 50 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
               className="font-display font-black text-[clamp(70px,13vw,220px)] leading-[0.8] tracking-tighter text-white uppercase relative z-10"
             >
               <span className="block italic text-white/95 relative">
                  {t('title_line1')}
                  <motion.div 
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ duration: 0.2, repeat: Infinity, repeatDelay: 5 }}
                    className="absolute inset-0 text-emerald-500/20 blur-sm translate-x-1"
                  >
                    {t('title_line1')}
                  </motion.div>
               </span>
               <span className="block text-emerald-500 drop-shadow-[0_0_80px_rgba(16,185,129,0.4)] relative">
                  {t('title_line2')}
               </span>
             </motion.h1>
             
             <motion.p 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               transition={{ delay: 0.8, duration: 1 }}
               className="text-slate-400 font-display font-black text-2xl md:text-4xl lg:text-5xl leading-tight max-w-6xl mx-auto uppercase tracking-tighter italic opacity-90"
             >
                {t('subtitle')}
             </motion.p>
          </div>

          {/* 🕹️ Tactical Actions Hub */}
          <div className="flex flex-col lg:flex-row items-center justify-center gap-16 lg:gap-32 mt-32">
            {/* Primary CTA */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1, duration: 0.8 }}
              className="relative group"
            >
               <div className="absolute -inset-4 bg-emerald-500/30 blur-3xl opacity-0 group-hover:opacity-100 transition-all duration-700" />
               <Link 
                 href="/register" 
                 className="relative h-28 px-20 bg-emerald-500 text-slate-950 rounded-2xl font-display font-black text-4xl uppercase tracking-widest hover:bg-emerald-400 transition-all shadow-[0_30px_70px_rgba(16,185,129,0.3)] active:scale-95 flex items-center gap-10 group/btn overflow-hidden"
               >
                 <div className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000" />
                 <span className="relative z-10">{t('start_operations')}</span>
                 <ArrowRight size={48} className="relative z-10 group-hover/btn:translate-x-4 transition-transform duration-500" />
               </Link>
               
               {/* Under-button stats */}
               <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-full flex justify-between px-4 opacity-40 group-hover:opacity-100 transition-opacity">
                  <span className="text-[8px] font-mono text-emerald-400 uppercase tracking-widest">READY_FOR_DEPLOY</span>
                  <span className="text-[8px] font-mono text-emerald-400 uppercase tracking-widest">v5.2_CORE</span>
               </div>
            </motion.div>

            {/* Performance Stats Radar */}
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.2, duration: 1 }}
              className="grid grid-cols-2 gap-16 lg:gap-24 p-10 bg-slate-900/40 border border-white/5 backdrop-blur-md rounded-[3rem] relative overflow-hidden group/stats"
            >
              <div className="absolute inset-0 elite-scanline opacity-[0.05] pointer-events-none" />
              
              <div className="text-left space-y-4 relative z-10">
                <div className="flex items-center gap-5">
                   <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500">
                      <TrendingUp size={32} className="animate-pulse" />
                   </div>
                   <div className="text-6xl lg:text-8xl font-display font-black text-white leading-none tracking-tighter group-hover/stats:text-emerald-400 transition-colors">94.2%</div>
                </div>
                <div className="text-[11px] font-display font-black uppercase tracking-[0.5em] text-slate-500 pl-2 border-l-2 border-emerald-500/30">{t('alpha_precision')}</div>
              </div>
              
              <div className="text-left space-y-4 relative z-10">
                <div className="flex items-center gap-5">
                   <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500">
                      <Activity size={32} className="animate-pulse" />
                   </div>
                   <div className="text-6xl lg:text-8xl font-display font-black text-white leading-none tracking-tighter group-hover/stats:text-blue-400 transition-colors">2.5M+</div>
                </div>
                <div className="text-[11px] font-display font-black uppercase tracking-[0.5em] text-slate-500 pl-2 border-l-2 border-blue-500/30">{t('data_per_second')}</div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* 📟 HUD Floating Terminal */}
        <motion.div 
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="absolute bottom-16 left-1/2 -translate-x-1/2 hidden xl:flex items-center gap-16 p-6 bg-slate-900/80 border border-white/10 backdrop-blur-2xl rounded-2xl shadow-2xl opacity-60 hover:opacity-100 transition-opacity"
        >
           <div className="flex items-center gap-6 border-r border-white/10 pr-16">
              <Cpu size={24} className="text-emerald-500" />
              <div className="flex flex-col">
                 <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">CPU_LOAD</span>
                 <div className="flex gap-1 mt-1">
                    {[1,1,1,0,0].map((v, i) => <div key={i} className={cn("w-3 h-1.5 rounded-full", v ? "bg-emerald-500" : "bg-slate-800")} />)}
                 </div>
              </div>
           </div>
           
           <div className="flex items-center gap-6 border-r border-white/10 pr-16">
              <Database size={24} className="text-blue-500" />
              <div className="flex flex-col">
                 <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">DB_POOL</span>
                 <span className="text-xs font-mono text-slate-300">ACTIVE: 42/50</span>
              </div>
           </div>

           <div className="flex items-center gap-6">
              <Network size={24} className="text-purple-500" />
              <div className="flex flex-col">
                 <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">GLOBAL_NODES</span>
                 <span className="text-xs font-mono text-slate-300">12_NODES_ONLINE</span>
              </div>
           </div>
        </motion.div>

        {/* 🧭 Corner HUDs */}
        <div className="absolute bottom-12 left-12 hidden lg:flex items-center gap-10 opacity-30 pointer-events-none">
           <div className="flex flex-col gap-2">
              <div className="flex gap-1.5">
                 {[1,1,1,1,1,1,1,0,0,0].map((v, i) => (
                    <div key={i} className={cn("w-1.5 h-4 rounded-sm", v ? "bg-emerald-500" : "bg-slate-900")} />
                 ))}
              </div>
              <span className="text-[9px] font-display font-black text-slate-500 tracking-[0.5em] uppercase">SYSTEM_STABILITY_NOMINAL</span>
           </div>
        </div>

        <div className="absolute bottom-12 right-12 hidden lg:flex items-center gap-10 opacity-30 pointer-events-none">
           <div className="text-right flex flex-col gap-1">
              <div className="text-[10px] font-display font-black text-emerald-500 tracking-[0.6em] uppercase">LINK_ESTABLISHED</div>
              <div className="text-[8px] font-mono text-slate-600 tracking-[0.3em] uppercase">NODE_ID: OZ-ALPHA-01</div>
           </div>
           <div className="w-16 h-16 border-2 border-emerald-500/20 rounded-2xl flex items-center justify-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-emerald-500/5 animate-pulse" />
              <ShieldCheck size={32} className="text-emerald-500/50" />
           </div>
        </div>
      </Mounted>
    </section>
  );
};
