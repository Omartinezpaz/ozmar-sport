"use client";

import { Button } from "@/components/ui/button";
import { Check, ArrowRight, ShieldCheck, Zap, Crown } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";

export function PricingSection() {
  const t = useTranslations("landing.sections.pricing");
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const plans = [
    {
      name: t("plans.free.name"),
      price: "0",
      description: t("plans.free.description"),
      icon: ShieldCheck,
      features: [
        t("plans.free.features.0"),
        t("plans.free.features.1"),
        t("plans.free.features.2"),
        t("plans.free.features.3")
      ],
      cta: t("plans.free.cta"),
      featured: false
    },
    {
      name: t("plans.pro.name"),
      price: "19.99",
      description: t("plans.pro.description"),
      icon: Zap,
      features: [
        t("plans.pro.features.0"),
        t("plans.pro.features.1"),
        t("plans.pro.features.2"),
        t("plans.pro.features.3"),
        t("plans.pro.features.4")
      ],
      cta: t("plans.pro.cta"),
      featured: true
    },
    {
      name: t("plans.expert.name"),
      price: "49.99",
      description: t("plans.expert.description"),
      icon: Crown,
      features: [
        t("plans.expert.features.0"),
        t("plans.expert.features.1"),
        t("plans.expert.features.2"),
        t("plans.expert.features.3"),
        t("plans.expert.features.4")
      ],
      cta: t("plans.expert.cta"),
      featured: false
    }
  ];

  return (
    <section ref={ref} className="relative py-32 px-4 overflow-hidden bg-slate-950 text-white">
      {/* 🚀 Gamer Elite Background Decor */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff02_1px,transparent_1px),linear-gradient(to_bottom,#ffffff02_1px,transparent_1px)] bg-[size:40px_40px]" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center space-y-8 mb-24">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
            className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] font-black tracking-[0.5em] uppercase shadow-[0_0_15px_rgba(16,185,129,0.1)]"
          >
            <ShieldCheck className="w-3 h-3" />
            {t("badge")}
          </motion.div>
          
          <motion.h2 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={inView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }}
            className="text-7xl md:text-9xl font-display font-black tracking-tighter leading-[0.8] uppercase text-white"
          >
            {t("title_highlight").split(" ").slice(0, -1).join(" ")} <br />
            <span className="text-emerald-500 italic">{t("title_highlight").split(" ").pop()}</span>.
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : { opacity: 0 }}
            className="text-slate-500 text-xl md:text-2xl max-w-2xl mx-auto font-display font-black uppercase tracking-tight leading-none"
          >
            {t("subtitle")}
          </motion.p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 items-stretch">
          {plans.map((plan, i) => {
            const Icon = plan.icon;
            return (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                transition={{ delay: i * 0.1 }}
                className={`group relative p-12 rounded-[3rem] border transition-all duration-700 flex flex-col ${
                  plan.featured 
                  ? "bg-slate-900/80 border-emerald-500/40 shadow-[0_0_100px_rgba(16,185,129,0.15)] scale-105 z-10" 
                  : "bg-slate-900/40 border-white/5 hover:border-emerald-500/20 hover:bg-slate-900/60 shadow-2xl"
                }`}
              >
                {/* 🚀 Tactical corner decorator */}
                <div className={`absolute top-0 right-0 w-24 h-24 transition-opacity duration-700 pointer-events-none ${plan.featured ? "opacity-100" : "opacity-0 group-hover:opacity-40"}`}>
                  <div className="absolute top-10 right-10 w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
                  <div className="absolute top-10 right-16 w-10 h-px bg-emerald-500/30" />
                  <div className="absolute top-16 right-10 w-px h-10 bg-emerald-500/30" />
                </div>

                {plan.featured && (
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 px-8 py-2 rounded-full bg-emerald-500 text-[10px] font-black tracking-[0.4em] text-slate-950 uppercase shadow-2xl shadow-emerald-500/40 animate-pulse">
                    {t("most_popular")}
                  </div>
                )}

                <div className="mb-12">
                  <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center mb-10 transition-transform duration-700 group-hover:scale-110 shadow-inner ${
                    plan.featured ? "bg-emerald-500 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.4)]" : "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                  }`}>
                    <Icon className="w-8 h-8" />
                  </div>
                  
                  <h3 className="text-[10px] font-black tracking-[0.5em] text-slate-500 uppercase mb-4">{plan.name}</h3>
                  
                  <div className="flex items-baseline gap-2">
                    <span className="text-8xl font-display font-black tracking-tighter text-white">${plan.price}</span>
                    <span className="text-slate-500 text-[10px] font-black tracking-[0.3em] uppercase">{t("per_month")}</span>
                  </div>
                  
                  <p className="text-slate-500 text-sm font-black mt-8 leading-relaxed uppercase tracking-widest group-hover:text-slate-400 transition-colors">
                    {plan.description}
                  </p>
                </div>

                <div className="space-y-5 mb-14 flex-grow">
                  {plan.features.map((feature, j) => (
                    <div key={j} className="flex items-start gap-4 text-[10px] font-black uppercase tracking-[0.15em]">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${plan.featured ? "bg-emerald-500/20 text-emerald-500" : "bg-white/5 text-slate-600"}`}>
                        <Check className="w-3 h-3" strokeWidth={4} />
                      </div>
                      <span className="text-slate-400 group-hover:text-white transition-colors leading-tight">{feature}</span>
                    </div>
                  ))}
                </div>

                <Button 
                  variant={plan.featured ? "default" : "outline"} 
                  className={`h-20 rounded-2xl font-display font-black text-xl tracking-[0.2em] uppercase transition-all duration-700 overflow-hidden relative group/btn ${
                    plan.featured 
                    ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-2xl shadow-emerald-500/20" 
                    : "border-white/10 hover:border-emerald-500/40 hover:bg-emerald-500/5 text-white bg-white/[0.02]"
                  }`} 
                  asChild
                >
                  <Link href="/register">
                    <span className="relative z-10 flex items-center justify-center gap-4">
                      {plan.cta}
                      <ArrowRight className="w-6 h-6 transition-transform duration-500 group-hover/btn:translate-x-3" />
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000" />
                  </Link>
                </Button>
              </motion.div>
            );
          })}
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-24 text-center"
        >
          <p className="text-slate-600 text-[9px] font-black tracking-[0.5em] uppercase hover:text-slate-500 transition-colors cursor-default">
            {t("footer_info")}
          </p>
        </motion.div>
      </div>
    </section>
  );
}


