"use client";

import { Trophy, Star, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export function LevelProgress({ level, xp, nextLevelXp }: { level: number, xp: number, nextLevelXp: number }) {
  const progress = (xp / nextLevelXp) * 100;

  return (
    <div className="glass rounded-2xl p-6 border border-white/5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-primary/20">
            {level}
          </div>
          <div>
            <h3 className="font-bold">Nivel {level}</h3>
            <p className="text-xs text-muted-foreground">{xp} / {nextLevelXp} XP para el siguiente nivel</p>
          </div>
        </div>
        <Zap className="w-5 h-5 text-yellow-400 animate-pulse" />
      </div>

      <div className="relative h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
        <div 
          className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary via-purple-500 to-primary bg-[length:200%_100%] animate-shimmer rounded-full transition-all duration-1000"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

export function BadgesGrid({ badges }: { badges: any[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {badges.map((b, i) => (
        <div key={i} className="glass rounded-2xl p-4 border border-white/5 flex flex-col items-center text-center group hover:border-primary/50 transition-all">
          <div className="text-3xl mb-2 group-hover:scale-125 transition-transform duration-300">
            {b.icon || "🏆"}
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary mb-1">{b.name}</span>
          <p className="text-[9px] text-muted-foreground leading-tight">{b.description}</p>
        </div>
      ))}
    </div>
  );
}
