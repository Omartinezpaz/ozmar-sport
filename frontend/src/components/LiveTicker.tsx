"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Activity, Clock } from "lucide-react";
import { useHydration } from "@/hooks/useHydration";

interface TickerItem {
  id: string;
  league: string;
  home: string;
  away: string;
  score: string;
  time?: string;
  isLive?: boolean;
}

export const LiveTicker: React.FC = () => {
  const [items, setItems] = useState<TickerItem[]>([]);
  const mounted = useHydration();

  useEffect(() => {
    // Mock data for the "Active" look
    setItems([
      { id: '1', league: 'PL', home: 'ARS', away: 'MCI', score: '2 : 1', time: "82'", isLive: true },
      { id: '2', league: 'LL', home: 'RMA', away: 'BAR', score: '0 : 0', time: "12'", isLive: true },
      { id: '3', league: 'SA', home: 'INT', away: 'JUV', score: '1 : 1', time: "FT" },
      { id: '4', league: 'BL', home: 'BAY', away: 'DOR', score: '3 : 0', time: "65'", isLive: true },
      { id: '5', league: 'L1', home: 'PSG', away: 'MON', score: '2 : 0', time: "HT" },
    ]);
  }, []);

  if (!mounted) return null;

  return (
    <div className="w-full h-14 bg-slate-950 border-b border-white/5 overflow-hidden flex items-center relative">
      <div className="absolute inset-0 oz-grid opacity-10 pointer-events-none" />
      
      <div className="px-8 h-full flex items-center bg-red-600 border-r border-white/10 z-10">
        <Activity size={14} className="text-white mr-3 animate-pulse" />
        <span className="text-[10px] font-black uppercase tracking-[0.5em] text-white">LIVE_FEED</span>
      </div>

      <div className="flex-1 relative overflow-hidden h-full flex items-center">
        <motion.div 
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
          className="flex whitespace-nowrap items-center gap-16 px-16"
        >
          {[...items, ...items].map((item, idx) => (
            <div key={`${item.id}-${idx}`} className="flex items-center gap-8 group">
              <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] font-mono">{item.league}</span>
              <div className="flex items-center gap-4 bg-white/5 px-6 py-2 rounded-xl border border-white/5">
                <span className="text-[11px] font-black text-white/40 tracking-wider uppercase">{item.home}</span>
                <span className="text-xl font-bebas font-black text-emerald-500 px-4 min-w-[80px] text-center">{item.score}</span>
                <span className="text-[11px] font-black text-white/40 tracking-wider uppercase">{item.away}</span>
              </div>
              {item.isLive && (
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">{item.time}</span>
                </div>
              )}
            </div>
          ))}
        </motion.div>
      </div>
      
      <div className="px-8 h-full flex items-center bg-slate-900/50 backdrop-blur-xl border-l border-white/5 z-10 gap-4">
        <div className="flex flex-col items-end">
           <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">SIGNAL_SYNC</span>
           <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">OPERATIONAL</span>
        </div>
        <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
      </div>
    </div>
  );
};
