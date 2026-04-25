"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Zap } from "lucide-react";
import Link from "next/link";

interface NewsItem {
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

  useEffect(() => {
    if (!autoplay) return;
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % items.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [autoplay, items.length]);

  const next = () => setCurrent((prev) => (prev + 1) % items.length);
  const prev = () => setCurrent((prev) => (prev - 1 + items.length) % items.length);

  if (!items || items.length === 0) return null;

  return (
    <section className="relative h-[600px] w-full overflow-hidden bg-slate-900">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="absolute inset-0"
        >
          <div 
            className="absolute inset-0 bg-cover bg-center transition-transform duration-[10s] scale-110"
            style={{ backgroundImage: `url(${items[current].image_url})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/60 to-transparent" />
          
          <div className="relative h-full container max-w-[1400px] mx-auto px-6 flex flex-col justify-center">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="max-w-2xl space-y-6"
            >
              {items[current].badge && (
                <span className="inline-block bg-[#1D9E75] text-white text-[10px] font-black px-3 py-1 rounded-full tracking-[0.2em] uppercase">
                  {items[current].badge}
                </span>
              )}
              <h2 className="text-7xl md:text-8xl font-black font-bebas text-white leading-none uppercase">
                {items[current].title}
              </h2>
              <p className="text-slate-300 text-lg md:text-xl font-medium max-w-xl">
                {items[current].excerpt}
              </p>
              <div className="pt-4">
                <Link 
                  href={items[current].cta_link}
                  className="inline-flex items-center gap-3 bg-white text-slate-950 px-10 py-5 font-black uppercase tracking-widest text-xs hover:bg-[#1D9E75] hover:text-white transition-all group"
                >
                  <Zap size={16} className="text-[#1D9E75] group-hover:text-white" />
                  {items[current].cta_text}
                </Link>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="absolute bottom-12 right-12 flex gap-4 z-20">
        <button onClick={prev} className="w-14 h-14 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-slate-950 transition-all">
          <ChevronLeft size={24} />
        </button>
        <button onClick={next} className="w-14 h-14 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-slate-950 transition-all">
          <ChevronRight size={24} />
        </button>
      </div>

      {/* Indicators */}
      <div className="absolute bottom-12 left-12 flex gap-2 z-20">
        {items.map((_, i) => (
          <div 
            key={i} 
            className={`h-1 transition-all duration-500 ${i === current ? 'w-12 bg-[#1D9E75]' : 'w-4 bg-white/20'}`} 
          />
        ))}
      </div>
    </section>
  );
};
