"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Users, Trophy, Activity, TrendingUp, Sparkles, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import type { ComponentType } from "react";
import { useT } from "@/hooks/useTranslations";

type KpiCardProps = {
  title: string;
  value: string | number | null | undefined;
  icon: ComponentType<{ size?: string | number; className?: string }>;
  delay?: number;
};

const KpiCard = ({ title, value, icon: Icon, delay = 0 }: KpiCardProps) => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="bg-[#0a1219] border border-border p-10 group hover:border-primary transition-all duration-500 shadow-2xl relative overflow-hidden rounded-2xl"
  >
    <div className="absolute inset-0 bg-oz-grid opacity-5 pointer-events-none" />
    <div className="flex justify-between items-start mb-10 relative z-10">
      <div className="w-12 h-12 bg-white/5 border border-border flex items-center justify-center text-slate-400 group-hover:bg-primary group-hover:text-slate-950 group-hover:border-primary transition-all duration-500 rounded-xl">
        <Icon size={20} />
      </div>
      <ArrowUpRight size={16} className="text-slate-500 group-hover:text-primary transition-colors" />
    </div>
    
    <div className="space-y-1 relative z-10">
      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{title}</span>
      <h3 className="text-5xl font-bebas font-black text-slate-300 tracking-tight leading-none">
        {value ?? "—"}
      </h3>
    </div>
  </motion.div>
);

export default function AdminDashboard() {
  const t = useT("admin");
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => {
      const { data } = await api.get("/api/v1/admin/stats");
      return data;
    },
    refetchInterval: 30000,
  });

  if (isLoading) return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
      {[1, 2, 3, 4].map(i => <div key={i} className="h-48 bg-card border border-border animate-pulse rounded-xl" />)}
    </div>
  );

  return (
    <div className="space-y-16 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 bg-white/5 p-12 -mx-12 -mt-12 border-b border-border relative overflow-hidden">
        <div className="absolute inset-0 bg-oz-grid opacity-10 pointer-events-none" />
        <div className="space-y-4 relative z-10">
          <div className="flex items-center gap-3">
             <div className="w-2 h-2 bg-primary rounded-full shadow-[0_0_10px_rgba(16,185,129,1)]" />
             <span className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-500/40">
               {t("dashboard.system_status")}: <span className="text-primary">{t("dashboard.status_optimal")}</span>
             </span>
          </div>
          <h1 
            className="text-6xl md:text-8xl font-bebas font-black text-slate-300 leading-none uppercase tracking-tighter"
            dangerouslySetInnerHTML={{ __html: t("dashboard.title") }}
          />
        </div>

        <div className="flex items-center gap-6 pb-2 relative z-10">
           <div className="text-right">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t("dashboard.sync")}</p>
              <p className="text-sm font-bold text-slate-300">{t("dashboard.real_time_active")}</p>
           </div>
           <div className="w-px h-10 bg-border" />
           <Sparkles className="text-primary animate-pulse" size={24} />
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <KpiCard title={t("dashboard.kpi.total_users")} value={stats?.users?.total as any} icon={Users} delay={0.1} />
        <KpiCard title={t("dashboard.kpi.active_quinielas")} value={stats?.engagement?.quinielas as any} icon={Trophy} delay={0.2} />
        <KpiCard title={t("dashboard.kpi.matches_today")} value={stats?.operations?.matches_today as any} icon={Activity} delay={0.3} />
        <KpiCard title={t("dashboard.kpi.telegram_links")} value={stats?.engagement?.telegram as any} icon={TrendingUp} delay={0.4} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-[#0a1219] border border-border p-12 shadow-2xl rounded-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-oz-grid opacity-5 pointer-events-none" />
          <div className="flex items-center justify-between mb-12 relative z-10">
            <h3 className="text-4xl font-bebas font-black text-slate-300 tracking-tight uppercase">{t("dashboard.metrics.title")}</h3>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{t("dashboard.metrics.subtitle")}</span>
          </div>
          <div className="h-[300px] flex items-center justify-center border-2 border-dashed border-border bg-white/[0.02] text-slate-500 font-black uppercase tracking-[0.3em] text-[10px] relative z-10 rounded-xl">
            {t("dashboard.metrics.placeholder")}
          </div>
        </div>

        <div className="bg-[#0a1219] border border-border p-12 space-y-12 shadow-2xl rounded-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-oz-grid opacity-5 pointer-events-none" />
          <h3 className="text-4xl font-bebas font-black text-slate-300 tracking-tight uppercase relative z-10">{t("dashboard.services.title")}</h3>
          <div className="space-y-6 relative z-10">
            {[
              { id: 'database', label: t("dashboard.services.items.database") },
              { id: 'api_sync', label: t("dashboard.services.items.api_sync") },
              { id: 'compute_nodes', label: t("dashboard.services.items.compute_nodes") },
              { id: 'ai_engine', label: t("dashboard.services.items.ai_engine") }
            ].map((service) => (
              <div key={service.id} className="flex items-center justify-between py-4 border-b border-border last:border-0 group">
                <span className="text-[11px] font-black uppercase tracking-widest text-slate-400 group-hover:text-slate-300 transition-colors">{service.label}</span>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(16,185,129,0.4)] animate-pulse" />
                  <span className="text-[9px] font-black text-primary uppercase tracking-[0.2em]">{t("dashboard.services.status_online")}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
