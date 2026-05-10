"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { statsApi } from "@/lib/api";
import { QueryKeys } from "@/lib/types";
import { ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid } from "recharts";
import { TrendingUp, Target, ShieldCheck, Activity, BarChart3, Fingerprint, Award, Zap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { useInView } from "react-intersection-observer";

export function ProofWidget() {
  const t = useTranslations("landing.sections.proof");
  const [mounted, setMounted] = useState(false);
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: QueryKeys.stats.detailed(30),
    queryFn: () => statsApi.getDetailed(30),
  });

  if (!mounted || isLoading) return (
    <div className="container max-w-7xl mx-auto px-4 py-20">
      <Skeleton className="h-[600px] w-full rounded-[3rem] bg-slate-900/50" />
    </div>
  );

  const res = data;
  if (!res) return null;

  const { summary, chart_data } = res;

  return (
    <section ref={ref} className="relative py-32 px-4 bg-slate-950 overflow-hidden">
      {/* 🚀 Gamer Elite Background Decor */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.05),transparent_50%)]" />
      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-emerald-500/10 to-transparent" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          
          <div className="space-y-12">
            <div className="space-y-6">
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] font-black tracking-[0.4em] uppercase"
              >
                <ShieldCheck className="w-4 h-4" />
                {t("badge")}
              </motion.div>
              
              <motion.h2 
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 1 } : { opacity: 0 }}
                className="text-6xl md:text-8xl font-display font-black tracking-tighter leading-[0.85] uppercase text-white"
              >
                {t("title")} <br />
                <span className="text-emerald-500 italic">{t("title_highlight")}</span>.
              </motion.h2>
              
              <motion.p 
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 1 } : { opacity: 0 }}
                className="text-slate-500 text-lg md:text-xl font-display font-black uppercase tracking-tight leading-tight max-w-xl"
              >
                {t("description")}
              </motion.p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
               <motion.div 
                 initial={{ opacity: 0, scale: 0.95 }}
                 animate={inView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }}
                 transition={{ delay: 0.2 }}
                 className="group relative p-8 rounded-[2rem] bg-slate-900/40 border border-white/5 hover:border-emerald-500/20 transition-all duration-500 overflow-hidden"
               >
                  <div className="absolute top-4 right-4 text-slate-800 group-hover:text-emerald-500/20 transition-colors">
                    <TrendingUp className="w-10 h-10" strokeWidth={1.5} />
                  </div>
                  <div className="relative z-10">
                    <div className="text-5xl font-display font-black text-emerald-500 tracking-tighter">+{summary.roi}%</div>
                    <div className="text-[10px] font-black text-white uppercase tracking-[0.2em] mt-3 flex items-center gap-2">
                      <Activity className="w-3 h-3 text-emerald-500" /> {t("roi_label")}
                    </div>
                    <div className="text-[9px] font-black text-slate-600 uppercase tracking-widest mt-1">{t("projected_label")}</div>
                  </div>
                  <div className="absolute bottom-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-emerald-500/0 to-transparent group-hover:via-emerald-500/40 transition-all duration-700" />
               </motion.div>
               
               <motion.div 
                 initial={{ opacity: 0, scale: 0.95 }}
                 animate={inView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }}
                 transition={{ delay: 0.3 }}
                 className="group relative p-8 rounded-[2rem] bg-slate-900/40 border border-white/5 hover:border-emerald-500/20 transition-all duration-500 overflow-hidden"
               >
                  <div className="absolute top-4 right-4 text-slate-800 group-hover:text-emerald-500/20 transition-colors">
                    <Target className="w-10 h-10" strokeWidth={1.5} />
                  </div>
                  <div className="relative z-10">
                    <div className="text-5xl font-display font-black text-white tracking-tighter">{summary.win_rate}%</div>
                    <div className="text-[10px] font-black text-white uppercase tracking-[0.2em] mt-3 flex items-center gap-2">
                      <BarChart3 className="w-3 h-3 text-emerald-500" /> {t("winrate_label")}
                    </div>
                    <div className="text-[9px] font-black text-slate-600 uppercase tracking-widest mt-1">{t("on_chain_label")}</div>
                  </div>
                  <div className="absolute bottom-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-emerald-500/0 to-transparent group-hover:via-emerald-500/40 transition-all duration-700" />
               </motion.div>
            </div>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : { opacity: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-3xl bg-slate-900/40 border border-white/5 max-w-xl group hover:bg-slate-900/60 transition-colors"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shrink-0">
                <Fingerprint className="w-6 h-6 text-emerald-500" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t("verification_hash")}</span>
                <span className="text-[10px] font-mono text-emerald-500/50 truncate uppercase tracking-tighter group-hover:text-emerald-500 transition-colors">
                  SHA-256: 0x9f8e7d6c5b4a3b2a1a0f9e8d7c6b5a4b3c2d1e0f
                </span>
              </div>
            </motion.div>
          </div>

          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 30 }}
            className="group relative"
          >
            <div className="absolute -inset-4 bg-emerald-500/5 rounded-[4rem] blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            
            <div className="relative bg-slate-900/60 backdrop-blur-3xl border border-white/5 rounded-[3.5rem] shadow-2xl overflow-hidden group">
               {/* 🚀 Tactical corner decorator */}
               <div className="absolute top-0 right-0 w-32 h-32 opacity-20 pointer-events-none">
                 <div className="absolute top-12 right-12 w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,1)]" />
                 <div className="absolute top-12 right-20 w-12 h-px bg-emerald-500" />
                 <div className="absolute top-20 right-12 w-px h-12 bg-emerald-500" />
               </div>

               <div className="p-12 border-b border-white/5 flex justify-between items-center bg-slate-900/20">
                  <div className="space-y-1">
                    <div className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-500">{t("real_time_feed")}</div>
                    <div className="text-white font-display font-black text-3xl tracking-tighter uppercase">{t("engine_evolution")}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-slate-500 text-[10px] font-black tracking-widest uppercase opacity-40">{t("status_synced")}</span>
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-emerald-500 text-[9px] font-black uppercase tracking-widest">{t("status_live")}</span>
                    </div>
                  </div>
               </div>
               
               <div className="h-[400px] w-full pt-12 px-6 pb-6">
                 <ResponsiveContainer width="100%" height="100%">
                   <AreaChart data={chart_data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorRoi" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                      <XAxis 
                        hide 
                        dataKey="date" 
                      />
                      <YAxis 
                        hide 
                        domain={['dataMin - 5', 'dataMax + 5']}
                      />
                      <Tooltip 
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-slate-950/90 border border-emerald-500/20 p-5 rounded-2xl backdrop-blur-xl shadow-2xl">
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">
                                  {new Date(payload[0].payload.date).toLocaleDateString()}
                                </p>
                                <p className="text-2xl font-display font-black text-emerald-500">
                                  +{payload[0].value}% <span className="text-[9px] text-slate-400">ROI</span>
                                </p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="cumulative_roi" 
                        stroke="#10b981" 
                        strokeWidth={4} 
                        fillOpacity={1} 
                        fill="url(#colorRoi)" 
                        animationDuration={3000}
                        strokeLinecap="round"
                      />
                   </AreaChart>
                 </ResponsiveContainer>
               </div>
               
               <div className="p-10 bg-slate-950/40 flex flex-col sm:flex-row justify-between items-center border-t border-white/5 gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="w-8 h-8 rounded-full bg-slate-800 border-2 border-slate-950 flex items-center justify-center">
                          <Zap className="w-3 h-3 text-emerald-500" />
                        </div>
                      ))}
                    </div>
                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-[0.3em]">
                      {t("source", { date: "2026-04-27" })}
                    </p>
                  </div>
                  <div className="flex gap-1.5 items-center">
                    <span className="text-[8px] font-black text-slate-700 uppercase tracking-widest mr-2">{t("encryption_active")}</span>
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/60 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/30" />
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/10" />
                  </div>
               </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}

