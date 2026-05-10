"use client";
// [SYSTEM_SYNC] Tactical UI Layer v5.5 - Global Hydration & Motion Stability Patch
// Standardized on @/components/Mounted for consistent hydration guards across the platform.

import Link from "next/link";
import { useTranslations } from "next-intl";
import { InstagramIcon, YoutubeIcon, XIcon, TelegramIcon } from "@/components/ui/BrandIcons";
import { Mail, Activity, Zap } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useLocale } from "@/hooks/useTranslations";
import Mounted from "@/components/Mounted";

export function LandingFooter() {
  const shouldReduceMotion = useReducedMotion();
  const t = useTranslations("landing.footer");
  const tCommon = useTranslations("common");
  const { locale } = useLocale();

  // Helper to prefix paths with locale
  const getLocalizedPath = (path: string) => {
    if (path.startsWith('http')) return path;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `/${locale}${cleanPath === '/' ? '' : cleanPath}`;
  };

  return (
    <footer className="bg-slate-950 text-white pt-32 pb-16 relative overflow-hidden border-t border-white/10 shadow-[0_-20px_50px_rgba(0,0,0,0.5)]">
      <div className="absolute inset-0 bg-emerald-500/[0.01] pointer-events-none" />
      <div className="container max-w-[1500px] mx-auto px-8 relative z-10">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-24 mb-32">
          <div className="space-y-10">
            <Link href={getLocalizedPath("/")} className="flex items-center gap-4 text-4xl font-display font-black tracking-tighter text-white uppercase group">
              <div className="w-12 h-12 bg-slate-900 border border-white/10 rounded-2xl flex items-center justify-center text-emerald-500 group-hover:rotate-45 transition-transform duration-700 shadow-2xl">
                 <Zap size={24} />
              </div>
              OZMAR<span className="text-emerald-500">SPORT</span>
            </Link>
            <p className="text-slate-500 font-display font-black uppercase tracking-widest text-[10px] leading-relaxed max-w-xs">
              {tCommon('app.tagline').toUpperCase()}
            </p>
            <div className="flex gap-8">
               {[
                 { icon: TelegramIcon, href: "https://t.me/ozmarsport" },
                 { icon: InstagramIcon, href: "https://instagram.com/ozmarsport" },
                 { icon: XIcon, href: "https://x.com/ozmarsport" },
                 { icon: YoutubeIcon, href: "https://youtube.com/ozmarsport" }
               ].map((social, i) => (
                 <a key={i} href={social.href} target="_blank" rel="noopener noreferrer" className="w-10 h-10 text-slate-700 hover:text-emerald-500 transition-all duration-500 hover:scale-110" aria-label={`Follow us on ${social.href}`}>
                    <social.icon className="w-full h-full" />
                 </a>
               ))}
            </div>
          </div>

          <nav className="space-y-8" aria-label={t("service_nodes")}>
             <h4 className="text-sm font-black tracking-[0.4em] uppercase text-white">{t("service_nodes")}</h4>
             <ul className="space-y-4 text-[11px] font-black uppercase tracking-widest text-slate-500">
                <li className="hover:text-emerald-500 transition-colors cursor-pointer"><Link href={getLocalizedPath("/quinielas/mundial-2026")}>/ {t("links.world_cup")}</Link></li>
                <li className="hover:text-emerald-500 transition-colors cursor-pointer"><Link href={getLocalizedPath("/dashboard/analytics")}>/ {t("links.predictions_ia")}</Link></li>
                <li className="hover:text-emerald-500 transition-colors cursor-pointer"><Link href={getLocalizedPath("/dashboard/settings/bankroll")}>/ {t("links.bankroll_strategy")}</Link></li>
                <li className="hover:text-emerald-500 transition-colors cursor-pointer"><Link href={getLocalizedPath("/dashboard/value-bets")}>/ {t("links.value_bets")}</Link></li>
             </ul>
          </nav>

          <div className="space-y-8">
             <h4 className="text-sm font-black tracking-[0.4em] uppercase text-white">{t("technical_support")}</h4>
             <ul className="space-y-4 text-[11px] font-black uppercase tracking-widest text-slate-500">
                <li className="hover:text-emerald-500 transition-colors cursor-pointer flex items-center gap-4">
                   <Mail size={16} className="text-emerald-500/40" /> HELP@OZMAR-SPORT.COM
                </li>
                <li className="hover:text-emerald-500 transition-colors cursor-pointer flex items-center gap-4">
                   <Activity size={16} className="text-emerald-500/40" /> @OZMARSPORTBOT
                </li>
             </ul>
          </div>

          <div className="space-y-8">
             <h4 className="text-sm font-black tracking-[0.4em] uppercase text-white">{t("legal_protocol")}</h4>
             <ul className="space-y-4 text-[11px] font-black uppercase tracking-widest text-slate-500">
                <li className="hover:text-emerald-500 transition-colors cursor-pointer">{t("terms")}</li>
                <li className="hover:text-emerald-500 transition-colors cursor-pointer">{t("privacy")}</li>
                <li className="hover:text-emerald-500 transition-colors cursor-pointer">{t("compliance")}</li>
             </ul>
          </div>
        </div>

        <div className="pt-20 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-10 relative">
           {/* 📡 Footer Scanner Line */}
           <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent elite-scanline opacity-50" />
           
           <div className="flex flex-col gap-3">
              <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-700">
                 © {new Date().getFullYear()} {t("copyright")}
              </p>
              <div className="flex items-center gap-6 text-[8px] font-mono text-slate-800 tracking-tighter uppercase">
                 <span>LAT: 10.4806° N</span>
                 <span className="w-1 h-1 bg-slate-800 rounded-full" />
                 <span>LON: 66.9036° W</span>
                 <span className="w-1 h-1 bg-slate-800 rounded-full" />
                 <span>ELITE_ENCRYPTION_ACTIVE</span>
              </div>
           </div>

           <div className="flex items-center gap-12">
              <div className="flex flex-col items-end gap-1">
                 <span className="text-[9px] font-black uppercase tracking-[0.5em] text-slate-700">{t("powered_by")}</span>
                 <span className="text-[10px] font-display font-black text-emerald-500/50 tracking-widest uppercase italic">Ozmar Tactical Core</span>
              </div>
              <div className="w-32 h-2 bg-slate-900/50 rounded-full overflow-hidden border border-white/5 shadow-inner p-[2px]">
                 <div className="w-full h-full bg-emerald-500/20 rounded-full overflow-hidden relative">
                    <Mounted>
                      {!shouldReduceMotion && (
                        <motion.div 
                          animate={{ x: ["-100%", "200%"] }}
                          transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
                          className="absolute inset-0 w-1/2 h-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.8)]"
                        />
                      )}
                    </Mounted>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </footer>
  );
}
