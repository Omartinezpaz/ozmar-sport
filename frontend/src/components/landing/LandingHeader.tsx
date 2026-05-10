"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { LogIn, Menu, X, ArrowRight, Zap, Globe } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { LiveTicker } from "@/components/LiveTicker";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { useLocale } from "@/hooks/useTranslations";
import { motion, AnimatePresence } from "framer-motion";

export const LandingHeader: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const tAuth = useTranslations('auth');
  const tNav = useTranslations('navigation');
  const { locale } = useLocale();

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const menuItems = [
    { id: "inicio", label: tNav("home"), href: "/" },
    { id: "ligas", label: tNav("leagues"), href: "/ligas" },
    { id: "pronosticos", label: tNav("picks"), href: "/predicciones" },
    { id: "precios", label: tNav("pricing"), href: "/dashboard/billing" },
    { id: "mundial", label: tNav("world_cup"), href: "/mundial" },
  ];

  const getLocalizedPath = (path: string) => {
    if (path.startsWith('http')) return path;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `/${locale}${cleanPath === '/' ? '' : cleanPath}`;
  };

  return (
    <motion.header 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={cn(
        "fixed top-0 left-0 w-full z-50 transition-all duration-700 flex flex-col",
        isScrolled ? "bg-slate-950/90 border-b border-emerald-500/20 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.8)]" : "bg-transparent"
      )}
    >
      {/* 📡 System Status Bar */}
      <div className="h-1 w-full bg-slate-950 flex items-center px-4 relative overflow-hidden">
        <motion.div 
          animate={{ x: ["-100%", "100%"] }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 w-1/3 h-full bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent"
        />
        <div className="flex gap-8 whitespace-nowrap text-[6px] font-black tracking-[0.4em] text-slate-700 uppercase relative z-10">
          {[...Array(5)].map((_, i) => (
            <span key={i} className="flex items-center gap-2">
              <span className="w-1 h-1 bg-emerald-500/50 rounded-full" />
              SYSTEM_SYNC_ACTIVE :: ERR_0:NONE :: LATENCY: {mounted ? (Math.random() * 20 + 10).toFixed(1) : "15.4"}ms :: UPTIME: 99.98% :: {mounted ? new Date().toISOString() : "2026-05-10T14:00:00Z"}
            </span>
          ))}
        </div>
      </div>

      {/* 📡 Live Terminal Feed */}
      <div className={cn("transition-all duration-500 overflow-hidden border-b border-white/5 bg-slate-950/80 backdrop-blur-md relative", isScrolled ? "h-0 opacity-0" : "h-auto opacity-100")}>
         <div className="absolute inset-0 elite-scanline opacity-10 pointer-events-none" />
         <LiveTicker />
      </div>
      
      <div className={cn(
        "max-w-[1600px] w-full mx-auto px-6 lg:px-12 flex items-center justify-between transition-all duration-700 relative",
        isScrolled ? "h-20" : "h-28"
      )}>
        {/* Tactical Corner Decorators for Header */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-emerald-500/30 pointer-events-none" />
        <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-emerald-500/30 pointer-events-none" />

        {/* ⚔️ Brand Identity */}
        <Link href={getLocalizedPath("/")} className="group flex items-center gap-5 relative">
           <div className="relative w-12 h-12 md:w-14 md:h-14">
              <div className="absolute inset-0 bg-emerald-500/20 blur-xl group-hover:bg-emerald-500/40 transition-all duration-700 rounded-full" />
              <div className="relative w-full h-full bg-slate-900 border border-white/10 rounded-2xl flex items-center justify-center text-emerald-500 shadow-2xl group-hover:border-emerald-500/50 transition-all duration-700 overflow-hidden">
                 <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-50" />
                 <Zap size={28} className="relative z-10 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-700" />
                 
                 {/* Scanner effect on logo */}
                 <motion.div 
                    animate={{ top: ["-100%", "200%"] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
                    className="absolute left-0 w-full h-1/2 bg-emerald-500/20 blur-md pointer-events-none"
                 />

                 {/* Glitch Overlay (visible on hover) */}
                 <div className="absolute inset-0 bg-emerald-500/10 opacity-0 group-hover:opacity-100 mix-blend-overlay pointer-events-none transition-opacity" />
                 
                 <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500/10 border-t border-l border-emerald-500/30 rounded-tl-lg" />
              </div>
           </div>
           
           <div className="flex flex-col -space-y-1">
              <div className="flex items-center gap-2">
                 <h1 className="font-display font-black text-2xl md:text-3xl tracking-[0.1em] uppercase text-white group-hover:text-emerald-500 transition-colors duration-500 flex items-center gap-1">
                    OZMAR <span className="text-emerald-500 italic group-hover:text-white transition-colors">SPORT</span>
                    <motion.span 
                      animate={{ opacity: [1, 0, 1] }}
                      transition={{ duration: 0.1, repeat: Infinity, repeatDelay: 3 }}
                      className="text-[10px] text-emerald-500/50 align-top mt-1"
                    >™</motion.span>
                 </h1>
              </div>
              <div className="flex items-center gap-2">
                 <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                 <span className="text-[8px] font-black tracking-[0.6em] text-slate-500 uppercase group-hover:text-emerald-400/50 transition-colors">SYS_ALPHA_CORE_v5.2</span>
              </div>
           </div>
        </Link>

        {/* 📟 Tactical Navigation */}
        <nav className="hidden xl:flex items-center gap-12">
          {menuItems.map((link, idx) => (
            <motion.div
              key={link.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.05 }}
            >
              <Link 
                href={getLocalizedPath(link.href)} 
                className="text-[10px] font-black uppercase tracking-[0.4em] transition-all relative group/link text-slate-400 hover:text-white flex items-center gap-2"
              >
                <span className="text-emerald-500/0 group-hover/link:text-emerald-500/100 transition-all font-mono translate-x-1 group-hover/link:translate-x-0">[</span>
                <span className="relative z-10 group-hover/link:scale-105 transition-transform">{link.label}</span>
                <span className="text-emerald-500/0 group-hover/link:text-emerald-500/100 transition-all font-mono -translate-x-1 group-hover/link:translate-x-0">]</span>
                
                <div className="absolute -bottom-1.5 left-0 w-0 h-[1px] bg-emerald-500 group-hover/link:w-full transition-all duration-500 shadow-[0_0_12px_rgba(16,185,129,1)]" />
                <div className="absolute -top-1.5 right-0 w-0 h-[1px] bg-emerald-500/30 group-hover/link:w-1/2 transition-all duration-700" />
              </Link>
            </motion.div>
          ))}
        </nav>

        {/* ⚡ Strategic Actions */}
        <div className="flex items-center gap-6 md:gap-10">
          <div className="hidden lg:flex items-center gap-8 pr-10 border-r border-white/5 h-10">
             <div className="flex items-center gap-3 text-[9px] font-black text-slate-500 hover:text-emerald-400 uppercase tracking-[0.3em] transition-colors cursor-pointer group/lang">
                <Globe size={14} className="text-slate-600 group-hover/lang:text-emerald-500 transition-colors" />
                <LocaleSwitcher />
             </div>
          </div>

          <Link href={getLocalizedPath("/login")} className="hidden md:flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 hover:text-white transition-all group/login">
            <div className="w-8 h-8 rounded-lg bg-slate-900/50 border border-white/5 flex items-center justify-center group-hover/login:border-emerald-500/30 transition-all relative overflow-hidden">
               <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover/login:opacity-100 transition-opacity" />
               <LogIn size={14} className="text-emerald-500 group-hover/login:scale-110 transition-transform relative z-10" />
            </div>
            {tAuth('login')}
          </Link>

          <div className="relative group">
            <div className="absolute -inset-1 bg-emerald-500/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity rounded-xl" />
            <Link 
              href={getLocalizedPath("/register")} 
              className="hidden sm:flex items-center gap-5 h-14 px-8 bg-emerald-500 text-slate-950 rounded-xl font-display font-black text-xs tracking-[0.2em] uppercase hover:bg-emerald-400 transition-all duration-500 active:scale-95 group/reg relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent -translate-x-full group-hover/reg:translate-x-full transition-transform duration-1000" />
              <span className="relative z-10">{tAuth('register')}</span>
              <ArrowRight size={16} className="group-hover/reg:translate-x-1 transition-transform relative z-10" />
            </Link>
          </div>

          {/* Mobile Terminal Toggle */}
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="xl:hidden w-12 h-12 flex items-center justify-center text-white bg-slate-900/80 border border-white/10 rounded-xl hover:bg-slate-800 transition-all group relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            {isOpen ? <X size={20} className="relative z-10" /> : <Menu size={20} className="group-hover:rotate-12 transition-transform relative z-10" />}
          </button>
        </div>
      </div>

      {/* 🦾 Fullscreen Tactical Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 bg-slate-950 z-[60] flex flex-col p-8 md:p-16 overflow-hidden"
          >
            <div className="absolute inset-0 z-0 pointer-events-none gamer-grid opacity-20" />
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-emerald-500/[0.05] rounded-full blur-[120px] pointer-events-none" />
            
            <div className="flex items-center justify-between mb-20 relative z-10">
               <Link href={getLocalizedPath("/")} className="group flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-900 border border-white/10 rounded-xl flex items-center justify-center text-emerald-500 shadow-2xl">
                     <Zap size={24} />
                  </div>
                  <h1 className="font-display font-black text-3xl tracking-tighter text-white uppercase">OZMAR <span className="text-emerald-500 italic">SPORT</span></h1>
               </Link>
               <button onClick={() => setIsOpen(false)} className="w-14 h-14 bg-slate-900 border border-white/10 rounded-xl text-white flex items-center justify-center hover:bg-slate-800 transition-all"><X size={24} /></button>
            </div>
            
            <div className="flex flex-col space-y-8 relative z-10">
              {menuItems.map((link, idx) => (
                <motion.div
                  key={link.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + idx * 0.05 }}
                >
                  <Link 
                    href={getLocalizedPath(link.href)} 
                    onClick={() => setIsOpen(false)}
                    className="font-display font-black text-5xl md:text-8xl text-white hover:text-emerald-500 transition-all uppercase tracking-tighter leading-none block group"
                  >
                    <span className="inline-block group-hover:italic group-hover:translate-x-4 transition-all duration-500">{link.label}</span>
                  </Link>
                </motion.div>
              ))}
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-auto flex flex-col gap-8 w-full relative z-10"
            >
              <Link 
                  href={getLocalizedPath("/register")} 
                  onClick={() => setIsOpen(false)}
                  className="w-full h-24 flex items-center justify-center bg-emerald-500 text-slate-950 font-display font-black uppercase tracking-[0.3em] text-2xl rounded-2xl shadow-[0_0_35px_rgba(16,185,129,0.2)] hover:bg-emerald-400 transition-all"
              >
                  {tAuth('register')}
              </Link>
              <div className="flex items-center justify-between px-4 border-t border-white/5 pt-8">
                 <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                    <span className="text-[9px] font-black text-slate-600 tracking-[0.4em] uppercase">SYSTEM_READY</span>
                 </div>
                 <span className="text-[9px] font-black text-slate-800 tracking-[0.5em] uppercase">v5.2.0_ALPHA</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};
