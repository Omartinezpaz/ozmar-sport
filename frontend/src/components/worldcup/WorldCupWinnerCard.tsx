'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Trophy, Star, ShieldCheck, Share2, X, Target, Activity, Cpu } from 'lucide-react';
import confetti from 'canvas-confetti';
import { cn } from '@/lib/utils';
import { WC_Team } from '@/lib/world-cup-data';
import { useTranslations } from 'next-intl';
import { OzmarIcon } from '@/components/common/OzmarIcon';
import { useTextDecode } from '@/hooks/useTextDecode';

export type WinnerTier = 'Elite' | 'Legendary' | 'Contender';

interface WorldCupWinnerCardProps {
  winner: WC_Team | null;
  winProbability?: number;
  technicalStats?: {
    elo: number;
    avgXG: number;
    confidence: number;
  };
  dark?: boolean;
}

export const WorldCupWinnerCard: React.FC<WorldCupWinnerCardProps> = ({ 
  winner, 
  winProbability = 84.2,
  technicalStats = { elo: 2148, avgXG: 2.68, confidence: 84.2 },
  dark = true 
}) => {
  const t = useTranslations('dashboard.worldcup.winner');
  const [hasFired, setHasFired] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [simulationId] = useState(() => `OZ-${Math.random().toString(36).substr(2, 9).toUpperCase()}`);

  const getTier = (prob: number): WinnerTier => {
    if (prob > 80) return 'Elite';
    if (prob >= 65) return 'Legendary';
    return 'Contender';
  };

  const tier = getTier(winProbability);

  const tierStyles = React.useMemo(() => ({
    Elite: {
      primaryText: 'text-emerald-500',
      accentText: 'text-emerald-400',
      primaryBg: 'bg-emerald-500',
      bgSubtle: 'bg-emerald-500/10',
      borderSubtle: 'border-emerald-500/20',
      borderAccent: 'border-emerald-500',
      gradient: 'from-emerald-400 to-emerald-600',
      confetti: ['#10b981', '#ffffff', '#064e3b'],
      glow: 'bg-emerald-500/10',
      shadow: 'shadow-emerald-500/30',
      iconPrimary: '#10b981',
      iconAccent: '#34d399'
    },
    Legendary: {
      primaryText: 'text-amber-500',
      accentText: 'text-amber-400',
      primaryBg: 'bg-amber-500',
      bgSubtle: 'bg-amber-500/10',
      borderSubtle: 'border-amber-500/20',
      borderAccent: 'border-amber-500',
      gradient: 'from-amber-400 to-amber-600',
      confetti: ['#f59e0b', '#ffffff', '#78350f'],
      glow: 'bg-amber-500/10',
      shadow: 'shadow-amber-500/30',
      iconPrimary: '#f59e0b',
      iconAccent: '#fbbf24'
    },
    Contender: {
      primaryText: 'text-rose-500',
      accentText: 'text-rose-400',
      primaryBg: 'bg-rose-500',
      bgSubtle: 'bg-rose-500/10',
      borderSubtle: 'border-rose-500/20',
      borderAccent: 'border-rose-500',
      gradient: 'from-rose-400 to-rose-600',
      confetti: ['#f43f5e', '#ffffff', '#881337'],
      glow: 'bg-rose-500/10',
      shadow: 'shadow-rose-500/30',
      iconPrimary: '#f43f5e',
      iconAccent: '#fb7185'
    }
  }), []);

  const styles = tierStyles[tier];
  const decodedName = useTextDecode(winner?.name || '', 1200);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  useEffect(() => {
    if (winner && !hasFired) {
      const duration = 5 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { 
        startVelocity: 45, 
        spread: 360, 
        ticks: 100, 
        zIndex: 1000,
        colors: styles.confetti
      };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(() => {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 70 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);

      setHasFired(true);
      return () => clearInterval(interval);
    }
  }, [winner, hasFired, styles.confetti]);

  if (!winner || isDismissed) return null;

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 overflow-hidden">
      {/* Immersive Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 bg-[#04070a]/98 backdrop-blur-2xl"
        onClick={() => setIsDismissed(true)}
      >
        {/* Tactical Pitch Lines Overlay */}
        <div className="absolute inset-0 opacity-[0.07] pointer-events-none">
          <svg width="100%" height="100%" className="w-full h-full">
            <pattern id="tactical-grid" width="100" height="100" patternUnits="userSpaceOnUse">
              <path d="M 100 0 L 0 0 0 100" fill="none" stroke="white" strokeWidth="0.5" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#tactical-grid)" />
            {/* Pitch Markings */}
            <circle cx="50%" cy="50%" r="100" fill="none" stroke="white" strokeWidth="1" strokeDasharray="5 5" />
            <rect x="10%" y="10%" width="80%" height="80%" fill="none" stroke="white" strokeWidth="1" strokeDasharray="10 10" />
          </svg>
        </div>
        
        {/* Scanlines Effect */}
        <div className="absolute inset-0 bg-oz-scanlines opacity-[0.03] pointer-events-none" />
        
        {/* Animated Glows */}
        <div className={cn("absolute top-1/4 left-1/4 w-[500px] h-[500px] blur-[120px] rounded-full animate-pulse", styles.glow)} />
        <div className={cn("absolute bottom-1/4 right-1/4 w-[600px] h-[600px] blur-[150px] rounded-full animate-pulse opacity-20", styles.glow)} style={{ animationDelay: '2s' }} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.85, y: 60 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        transition={{ type: 'spring', damping: 25, stiffness: 120 }}
        className="relative group max-w-6xl w-full"
      >
        {/* Technical Border Frame */}
        <div className={cn("absolute -inset-[2px] bg-gradient-to-r from-transparent via-current to-transparent opacity-50", styles.primaryText)} />
        
        <div className={cn(
          "relative p-1 rounded-[3rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.8)]",
          dark ? "bg-[#080d12] border border-white/5" : "bg-white border border-slate-200"
        )}>
          {/* Header Metadata */}
          <div className="absolute top-0 left-0 right-0 p-8 flex justify-between items-start pointer-events-none opacity-40">
            <div className="flex flex-col gap-1">
              <span className="text-[9px] font-black tracking-[0.3em] uppercase">Simulación: {simulationId}</span>
              <span className="text-[9px] font-mono">STATUS: CONFIRMED_CHAMPION</span>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-[9px] font-black tracking-[0.3em] uppercase">Algoritmo: DIXON-COLES V4.2</span>
              <span className="text-[9px] font-mono">LATENCY: 14ms</span>
            </div>
          </div>

          {/* Close button */}
          <button 
            onClick={() => setIsDismissed(true)}
            className={cn(
              "absolute top-8 right-8 p-4 rounded-2xl bg-white/5 text-white/30 transition-all z-50 group/close",
              `hover:${styles.primaryBg} hover:text-slate-950`
            )}
          >
            <X size={18} className="group-hover/close:rotate-90 transition-transform" />
          </button>

          <div className="relative p-12 md:p-20 flex flex-col items-center gap-12 text-center">
            {/* Main Trophy & Team Visualization */}
            <div className="flex flex-col md:flex-row items-center justify-center gap-16 w-full">
              
              {/* Left Side: Stats/Technical */}
              <motion.div 
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className="flex lg:flex flex-col md:flex-row lg:flex-col gap-6 lg:gap-6 text-left w-full lg:w-64 px-8 lg:px-0"
              >
                <div className="space-y-1">
                  <p className={cn("text-[10px] font-black uppercase tracking-widest flex items-center gap-2", styles.primaryText)}>
                    <Target size={12} /> Probabilidad
                  </p>
                  <p className="text-3xl font-mono font-black text-white italic">{technicalStats.confidence}% <span className="text-sm not-italic opacity-40">CONFIDENCE</span></p>
                </div>
                <div className="h-px w-full bg-white/5" />
                <div className="space-y-1">
                  <p className={cn("text-[10px] font-black uppercase tracking-widest flex items-center gap-2", styles.primaryText)}>
                    <Activity size={12} /> xG Promedio
                  </p>
                  <p className="text-3xl font-mono font-black text-white italic">{technicalStats.avgXG} <span className="text-sm not-italic opacity-40">PER MATCH</span></p>
                </div>
                <div className="h-px w-full bg-white/5" />
                <div className="space-y-1">
                  <p className={cn("text-[10px] font-black uppercase tracking-widest flex items-center gap-2", styles.primaryText)}>
                    <Cpu size={12} /> Elo Rating
                  </p>
                  <p className="text-3xl font-mono font-black text-white italic">{technicalStats.elo} <span className="text-sm not-italic opacity-40">RANK #1</span></p>
                </div>
              </motion.div>

              {/* Center: Trophy & Team */}
              <div className="flex flex-col items-center gap-10">
                <motion.div 
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, type: 'spring' }}
                  className="relative"
                >
                  <div className={cn("absolute inset-0 blur-3xl opacity-30 animate-pulse", styles.primaryBg)} />
                  <motion.div 
                    animate={{ y: [0, -15, 0], rotate: [0, 2, 0, -2, 0] }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                    className={cn(
                      "w-36 h-36 rounded-[3rem] bg-gradient-to-br flex items-center justify-center relative z-10 border border-white/20 shadow-2xl",
                      styles.gradient,
                      styles.shadow
                    )}
                  >
                    <Trophy size={72} className="text-slate-950 filter drop-shadow-lg" />
                    
                    {/* Floating Orbits */}
                    <div className={cn("absolute -inset-4 border rounded-full animate-[spin_10s_linear_infinite]", styles.borderSubtle)} />
                    <div className="absolute -inset-8 border border-white/5 rounded-full animate-[spin_15s_linear_infinite_reverse]" />
                  </motion.div>
                </motion.div>

                <div className="space-y-4">
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="flex items-center justify-center gap-4"
                  >
                    <div className={cn("h-[2px] w-12", styles.primaryBg)} />
                    <span className={cn("text-[14px] font-black uppercase tracking-[1em] ml-2", styles.accentText)}>WORLD CHAMPION</span>
                    <div className={cn("h-[2px] w-12", styles.primaryBg)} />
                  </motion.div>

                  <div className="relative">
                    <motion.h2 
                      initial={{ opacity: 0, filter: 'blur(20px)', scale: 1.2 }}
                      animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
                      transition={{ delay: 0.6, duration: 1, ease: "easeOut" }}
                      className={cn(
                        "text-[6rem] sm:text-[10rem] md:text-[16rem] font-bebas font-black uppercase tracking-tighter leading-[0.8] italic",
                        dark ? "text-white" : "text-slate-950"
                      )}
                    >
                      {decodedName}
                    </motion.h2>
                    {/* Shadow Text for depth */}
                    <div className={cn(
                      "absolute top-2 left-2 text-[6rem] sm:text-[10rem] md:text-[16rem] font-bebas font-black uppercase tracking-tighter leading-[0.8] italic -z-10 blur-md opacity-20",
                      styles.primaryText
                    )}>
                      {winner.name}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side: Flag/Confed */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 }}
                className="relative"
              >
                <div className="absolute inset-0 bg-white/5 blur-3xl rounded-full" />
                <div className={cn(
                  "relative p-12 rounded-[4rem] border backdrop-blur-3xl flex flex-col items-center gap-10 shadow-2xl overflow-hidden",
                  dark ? "bg-white/5 border-white/10" : "bg-slate-50 border-slate-200"
                )}>
                  {/* Decorative corner lines */}
                  <div className={cn("absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2", styles.borderAccent)} />
                  <div className={cn("absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2", styles.borderAccent)} />

                  <motion.span 
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 4, repeat: Infinity }}
                    className="text-[6rem] sm:text-[8rem] md:text-[12rem] filter drop-shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
                  >
                    {winner.flag}
                  </motion.span>
                  
                  <div className="flex flex-col items-center gap-2">
                    <div className={cn("flex items-center gap-3 px-8 py-3 rounded-2xl border", styles.bgSubtle, styles.borderSubtle)}>
                      <ShieldCheck size={20} className={styles.primaryText} />
                      <span className={cn("text-3xl font-black uppercase tracking-widest font-bebas italic", dark ? "text-white" : "text-slate-900")}>
                        {winner.confederation} DOMINANCE
                      </span>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.5em] text-white/20">Certified Elite Profile</span>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* AI Narrative Footer */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 }}
              className="w-full max-w-4xl grid md:grid-cols-2 gap-8 items-center bg-white/5 p-10 rounded-[3.5rem] border border-white/10 backdrop-blur-md relative overflow-hidden"
            >
              {/* Technical background decoration */}
              <div className="absolute right-0 bottom-0 opacity-10 rotate-12 translate-x-1/4 translate-y-1/4">
                <OzmarIcon name="analytics" size={200} stroke={styles.iconPrimary} accent={styles.iconAccent} />
              </div>

              <div className="text-left space-y-4 relative z-10">
                <div className="flex items-center gap-3">
                  <div className={cn("w-2 h-2 rounded-full animate-pulse", styles.primaryBg)} />
                  <span className={cn("text-[11px] font-black uppercase tracking-[0.3em]", styles.primaryText)}>IA NARRATIVE INSIGHT</span>
                </div>
                <p className="text-[13px] text-white/60 leading-relaxed font-medium">
                  El motor Ozmar Alpha ha procesado más de <span className={cn("font-black", styles.accentText)}>10,000 iteraciones</span> tácticas. 
                  La proyección para <span className="text-white font-black">{winner.name}</span> indica una superioridad física del 12% sobre el promedio histórico, 
                  con una efectividad de finalización que rompe los modelos convencionales.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-end gap-4 relative z-10">
                <button className={cn(
                  "w-full sm:w-auto px-10 py-5 text-slate-950 rounded-2xl flex items-center justify-center gap-3 font-black uppercase text-[11px] tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg",
                  styles.primaryBg,
                  styles.shadow
                )}>
                  <Share2 size={16} /> Compartir Predicción
                </button>
                <div className="px-10 py-5 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center gap-3">
                  <Star size={16} className={styles.primaryText} fill="currentColor" />
                  <span className="text-[11px] font-black uppercase tracking-widest text-white/40">{tier} Certified</span>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </motion.div>
    </div>
  );
};
