'use client';

import { OzmarIcon } from "@/components/common/OzmarIcon";
import { ArrowRight, Lock, Activity } from "lucide-react";
import Link from "next/link";
import { useLocale } from "@/hooks/useTranslations";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  iconName: any;
  features: string[];
  dashboard_path: string;
  is_premium: boolean;
}

export const ServicesShowcase = ({ 
  services, 
  audience = "guests", 
  title,
  dark = true
}: { 
  services?: ServiceItem[], 
  audience?: string, 
  title?: string,
  dark?: boolean
}) => {
  const isGuest = audience === 'guests';
  const { locale, getLocalizedPath } = useLocale();
  const t = useTranslations("landing.sections.services");
  
  const defaultServices: ServiceItem[] = [
    {
      id: "1",
      title: t("items.predictions.title"),
      description: t("items.predictions.description"),
      iconName: "prediction",
      features: [
        t("items.predictions.features.0"),
        t("items.predictions.features.1"),
        t("items.predictions.features.2")
      ],
      dashboard_path: "/dashboard/picks",
      is_premium: false
    },
    {
      id: "2",
      title: t("items.quinielas.title"),
      description: t("items.quinielas.description"),
      iconName: "trophy_star",
      features: [
        t("items.quinielas.features.0"),
        t("items.quinielas.features.1"),
        t("items.quinielas.features.2")
      ],
      dashboard_path: "/dashboard/mis-quinielas",
      is_premium: true
    },
    {
      id: "3",
      title: t("items.bankroll.title"),
      description: t("items.bankroll.description"),
      iconName: "radar_chart",
      features: [
        t("items.bankroll.features.0"),
        t("items.bankroll.features.1"),
        t("items.bankroll.features.2")
      ],
      dashboard_path: "/dashboard/settings/bankroll",
      is_premium: true
    }
  ];

  const activeServices = services || defaultServices;

  return (
    <section className="relative py-40 overflow-hidden bg-slate-950 text-white">
      {/* 📡 Elite Tactical Decorators */}
      <div className="absolute inset-0 gamer-grid opacity-10 pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-emerald-500/10 to-transparent" />
      
      <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-emerald-500/[0.04] rounded-full blur-[150px] pointer-events-none" />
      
      <div className="container max-w-[1400px] mx-auto px-6 relative z-10">
        <div className="mb-32 flex flex-col md:flex-row md:items-end justify-between gap-12">
          <div className="space-y-8">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-4 px-5 py-2 rounded-xl bg-slate-900/50 border border-emerald-500/20 text-emerald-500 text-[10px] font-black tracking-[0.5em] uppercase shadow-[0_0_20px_rgba(16,185,129,0.1)]"
            >
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
              {t("badge")}
            </motion.div>
            <motion.h2 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-7xl md:text-[10rem] font-display font-black leading-[0.8] uppercase tracking-tighter max-w-4xl text-white italic"
            >
              {title || t("title")}
            </motion.h2>
          </div>
          
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="hidden md:flex flex-col items-end text-right border-r-2 border-emerald-500/50 pr-8 py-2"
          >
            <span className="text-slate-500 text-[10px] font-black tracking-[0.4em] uppercase mb-2">{t("uptime")}</span>
            <div className="flex items-center gap-3">
              <div className="flex gap-1">
                {[1,1,1,1,1,0].map((v, i) => (
                  <div key={i} className={cn("w-1 h-4 rounded-full", v ? "bg-emerald-500" : "bg-slate-800")} />
                ))}
              </div>
              <span className="text-emerald-500 text-sm font-display tracking-widest uppercase font-black">{t("sync_status")}</span>
            </div>
          </motion.div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-16">
          {activeServices.map((service, idx) => (
            <motion.div 
              key={service.id} 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.15 }}
              className="group relative p-12 rounded-[3.5rem] border border-white/5 bg-slate-900/40 transition-all duration-700 hover:border-emerald-500/40 hover:bg-slate-900/60 shadow-[0_30px_100px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden"
            >
              {/* 📡 Scanner Line */}
              <div className="absolute inset-x-0 h-px bg-emerald-500/20 top-0 -translate-y-full group-hover:animate-scanner pointer-events-none" />
              
              {/* Service Icon/Visual Background */}
              <div className="absolute -top-10 -right-10 opacity-[0.03] group-hover:opacity-[0.1] transition-all duration-1000 group-hover:scale-150 group-hover:-rotate-12">
                <OzmarIcon name={service.iconName} size={256} stroke="#10b981" />
              </div>

              {/* 📡 Tactical Radar Pings */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-1000">
                {[1, 2, 3].map((ping) => (
                  <motion.div
                    key={ping}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 2, opacity: [0, 0.2, 0] }}
                    transition={{ duration: 3, repeat: Infinity, delay: ping * 1, ease: "easeOut" }}
                    className="absolute inset-0 border border-emerald-500/20 rounded-full"
                  />
                ))}
              </div>

              <div className="space-y-10 flex-grow relative z-10">
                <div className="flex items-start justify-between">
                  <div className="space-y-6">
                    <div className="w-20 h-20 rounded-3xl bg-slate-800/50 border border-white/5 flex items-center justify-center text-emerald-500 group-hover:border-emerald-500/30 transition-all">
                       <OzmarIcon name={service.iconName} size={40} />
                    </div>
                    <h3 className="text-4xl font-display font-black tracking-widest uppercase transition-colors group-hover:text-emerald-400 text-white leading-none">
                      {service.title}
                    </h3>
                    {service.is_premium && isGuest && (
                      <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-500 text-slate-950 font-black text-[9px] tracking-[0.4em] uppercase rounded-lg shadow-[0_10px_20px_rgba(16,185,129,0.3)]">
                        <Lock size={12} />
                        ELITE_ACCESS
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-sm font-black leading-relaxed uppercase tracking-widest text-slate-500 group-hover:text-slate-400 transition-colors">
                  {service.description}
                </p>

                <div className="relative pt-4">
                  <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-emerald-500 to-transparent opacity-20 group-hover:opacity-100 transition-opacity" />
                  <ul className="space-y-5 pl-10">
                    {service.features.map((feature, i) => (
                      <motion.li 
                        key={i} 
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + i * 0.1 }}
                        className="text-[11px] font-black uppercase tracking-[0.25em] flex items-center gap-3 transition-colors text-slate-500 group-hover:text-slate-200"
                      >
                        <div className="relative">
                          <div className="w-2 h-2 border border-emerald-500/30 rounded-sm group-hover:bg-emerald-500 group-hover:shadow-[0_0_8px_rgba(16,185,129,0.5)] transition-all" />
                          <motion.div 
                            animate={{ scale: [1, 1.5, 1], opacity: [0, 0.5, 0] }}
                            transition={{ duration: 2, repeat: Infinity, delay: i * 0.5 }}
                            className="absolute inset-0 bg-emerald-500 rounded-sm"
                          />
                        </div>
                        {feature}
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-16 pt-10 border-t border-white/5 relative z-10">
                <Link 
                  href={getLocalizedPath(isGuest ? `/register?next=${service.dashboard_path}` : service.dashboard_path) || "#"}
                  className="flex items-center justify-between group/link"
                >
                  <div className="flex items-center gap-5">
                    <div className="w-10 h-10 rounded-xl bg-slate-800/50 flex items-center justify-center text-emerald-500 group-hover/link:bg-emerald-500 group-hover/link:text-slate-950 transition-all">
                      {isGuest && service.is_premium ? (
                        <Lock size={18} />
                      ) : (
                        <Activity size={18} />
                      )}
                    </div>
                    <span className="text-[11px] font-black uppercase tracking-[0.5em] group-hover/link:text-emerald-400 transition-colors text-white">
                      {isGuest ? t("request_access") : t("active_system")}
                    </span>
                  </div>
                  <motion.div
                    whileHover={{ x: 10 }}
                    className="p-3 rounded-full bg-white/5 group-hover/link:bg-emerald-500/10 transition-colors"
                  >
                    <ArrowRight size={24} className="text-slate-600 group-hover/link:text-emerald-500 transition-colors" />
                  </motion.div>
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Footer Metadata Hub */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-40 pt-16 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-10"
        >
          <div className="flex items-center gap-20">
            <div className="flex flex-col gap-2">
              <span className="text-slate-600 text-[9px] font-black tracking-[0.5em] uppercase">{t("protocol")}</span>
              <span className="text-[12px] font-mono text-emerald-500/50 tracking-tighter">SECURE_LINK_ESTABLISHED :: RSA-4096</span>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-slate-600 text-[9px] font-black tracking-[0.5em] uppercase">{t("nodes")}</span>
              <span className="text-[12px] font-mono text-emerald-500/50 tracking-tighter">{t("locations")} :: SYNC_ACTIVE</span>
            </div>
          </div>
          <div className="flex flex-col items-center md:items-end gap-2">
             <div className="text-slate-600 text-[10px] font-black tracking-[0.4em] uppercase">
               {t("tagline")}
             </div>
             <div className="h-[2px] w-32 bg-gradient-to-l from-emerald-500 to-transparent" />
          </div>
        </motion.div>
      </div>
    </section>
  );
};
