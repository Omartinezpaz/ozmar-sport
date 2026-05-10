"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Zap, Target, Activity } from "lucide-react";
import Link from "next/link";
import { ResilientImage } from "../ui/ResilientImage";

import { useTranslations } from "next-intl";

export interface NewsItem {
  id: number;
  title: string;
  excerpt: string;
  image_url: string;
  cta_text: string;
  cta_link: string;
  badge?: string;
}

export const NewsSlider = ({ items, autoplay = true }: { items: NewsItem[], autoplay?: boolean }) => {
  const [current, setCurrent] = useState(0);
  const t = useTranslations('landing.news_slider');

  useEffect(() => {
    if (!autoplay) return;
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % items.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [autoplay, items.length]);

  const next = () => setCurrent((prev) => (prev + 1) % items.length);
  const prev = () => setCurrent((prev) => (prev - 1 + items.length) % items.length);

  if (!items || items.length === 0) return null;

  return (
    <section className="relative h-[700px] w-full overflow-hidden bg-slate-950">
      {/* Tactical Grid Overlay */}
      <div className="absolute inset-0 oz-grid opacity-30 z-10 pointer-events-none" />
      
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="absolute inset-0"
        >
          <ResilientImage 
            src={items[current].image_url}
            alt={items[current].title}
            fill
            priority={current === 0}
            className="object-cover transition-transform duration-[20s] scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10" />
          
          <div className="relative h-full container max-w-[1400px] mx-auto px-6 flex flex-col justify-center z-20">
            <motion.div
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="max-w-3xl space-y-8"
            >
              <div className="flex items-center gap-4">
                {items[current].badge && (
                  <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] font-black px-4 py-1.5 rounded-full tracking-[0.3em] uppercase">
                    {items[current].badge}
                  </span>
                )}
                <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold tracking-[0.2em] uppercase">
                  <Activity size={12} className="text-emerald-500/50" />
                  {t('system_sync')}
                </div>
              </div>

              <h2 className="text-7xl md:text-9xl font-bebas text-white leading-[0.85] uppercase tracking-tighter">
                {items[current].title.split(' ').map((word, idx) => (
                  <span key={idx} className={idx % 2 === 1 ? "text-emerald-500 italic" : ""}>
                    {word}{' '}
                  </span>
                ))}
              </h2>

              <p className="text-slate-400 text-lg md:text-xl font-barlow-condensed uppercase tracking-wider max-w-xl leading-relaxed">
                {items[current].excerpt}
              </p>

              <div className="pt-6 flex items-center gap-6">
                <Link 
                  href={items[current].cta_link || "#"}
                  className="relative overflow-hidden group inline-flex items-center gap-4 bg-emerald-500 text-slate-950 px-12 py-6 font-bebas text-xl tracking-[0.1em] transition-all hover:bg-emerald-400"
                >
                  <Zap size={20} className="fill-current" />
                  {items[current].cta_text}
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                </Link>
                
                <div className="hidden md:flex flex-col">
                  <span className="text-slate-500 text-[10px] font-black tracking-widest uppercase">{t('engine_version')}</span>
                  <span className="text-white text-xs font-bold tracking-tighter">{t('latency')}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation - High Performance Layout */}
      <div className="absolute bottom-20 right-20 flex flex-col gap-8 z-30">
        <div className="flex gap-4">
          <button 
            onClick={prev} 
            className="group w-16 h-16 rounded-2xl border border-white/5 bg-slate-900/50 backdrop-blur-xl flex items-center justify-center text-white hover:border-emerald-500/50 hover:bg-emerald-500/10 transition-all duration-500"
          >
            <ChevronLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
          </button>
          <button 
            onClick={next} 
            className="group w-16 h-16 rounded-2xl border border-white/5 bg-slate-900/50 backdrop-blur-xl flex items-center justify-center text-white hover:border-emerald-500/50 hover:bg-emerald-500/10 transition-all duration-500"
          >
            <ChevronRight size={24} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
        
        {/* Progress Tracker */}
        <div className="flex items-center gap-3 justify-end">
          <span className="text-slate-500 text-[10px] font-black font-mono">0{current + 1}</span>
          <div className="flex gap-1.5">
            {items.map((_, i) => (
              <button 
                key={i} 
                onClick={() => setCurrent(i)}
                className={`h-1.5 rounded-full transition-all duration-700 ${
                  i === current ? 'w-10 bg-emerald-500' : 'w-2 bg-white/10 hover:bg-white/20'
                }`} 
              />
            ))}
          </div>
          <span className="text-slate-500 text-[10px] font-black font-mono">0{items.length}</span>
        </div>
      </div>

      {/* Scanner Effect */}
      <div className="absolute bottom-0 left-0 w-full h-1/3 bg-gradient-to-t from-emerald-500/5 to-transparent pointer-events-none z-10" />
    </section>
  );
};

