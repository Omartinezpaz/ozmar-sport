import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { OzmarIcon } from "@/components/common/OzmarIcon";

interface RankingItem {
  rank: number;
  username: string;
  user_id: number;
  points: number;
  tiebreaker_error: number;
  exact_scores: number;
  correct_picks: number;
  prev_rank?: number; 
}

interface LiveLeaderboardProps {
  ranking: RankingItem[];
  currentUserId?: number;
  isLoading?: boolean;
}

export const LiveLeaderboard = ({ ranking, currentUserId, isLoading }: LiveLeaderboardProps) => {
  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-16 bg-slate-900/50 border border-emerald-500/10 rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="bg-[#080d12] border border-white/5 overflow-hidden rounded-xl shadow-2xl">
      {/* Encabezado de Alto Contraste (Blanco) */}
      <div className="px-8 py-6 border-b border-white/5 flex justify-between items-center bg-white">
        <div className="flex items-center gap-3">
           <OzmarIcon name="trophy_star" size={20} stroke="#080d12" accent="#EF9F27" />
           <h3 className="text-2xl font-bebas font-black text-[#080d12] uppercase tracking-tight">Ranking Oficial</h3>
        </div>
        <div className="flex flex-col items-end">
           <div className="flex items-center gap-2 bg-red-600 px-3 py-1 rounded-sm shadow-[0_0_15px_rgba(220,38,38,0.4)]">
              <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
              <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">LIVE_FEED</span>
           </div>
        </div>
      </div>

      {/* Cuerpo Oscuro (Elite) */}
      <div className="divide-y divide-white/[0.03]">
        <AnimatePresence mode="popLayout">
          {ranking.map((user) => {
            const isMe = user.user_id === currentUserId;
            const trend = user.prev_rank ? (user.prev_rank > user.rank ? "up" : user.prev_rank < user.rank ? "down" : "steady") : "steady";

            return (
              <motion.div
                key={user.user_id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={cn(
                  "px-8 py-5 flex items-center gap-6 transition-all duration-300",
                  isMe ? "bg-emerald-500/10 border-l-4 border-l-emerald-500" : "hover:bg-white/[0.02]"
                )}
              >
                {/* Rank Number */}
                <div className="w-12 flex flex-col items-center">
                  <span className={cn(
                    "text-3xl font-bebas font-black leading-none",
                    user.rank === 1 ? "text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.4)]" : 
                    user.rank === 2 ? "text-slate-300" : 
                    user.rank === 3 ? "text-amber-600" : "text-white/40"
                  )}>
                    {user.rank.toString().padStart(2, '0')}
                  </span>
                  <div className="mt-1">
                    {trend === "up" && <TrendingUp size={12} className="text-emerald-500" />}
                    {trend === "down" && <TrendingDown size={12} className="text-red-500" />}
                    {trend === "steady" && <Minus size={12} className="text-white/20" />}
                  </div>
                </div>

                {/* User Info */}
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      "text-base font-bold uppercase tracking-wide",
                      isMe ? "text-emerald-400" : "text-white/90"
                    )}>
                      {user.username}
                    </span>
                    {isMe && (
                      <span className="text-[8px] font-black bg-emerald-500 text-black px-2 py-0.5 rounded-sm uppercase tracking-wider">
                        Tú
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <Star size={10} className="text-emerald-500/60" />
                      <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">
                        {user.correct_picks} <span className="text-[8px] opacity-80">Aciertos</span>
                      </span>
                    </div>
                    <div className="w-1 h-1 bg-white/20 rounded-full" />
                    <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">
                      ±{user.tiebreaker_error} <span className="text-[8px] opacity-80">Error</span>
                    </span>
                  </div>
                </div>

                {/* Points */}
                <div className="text-right">
                  <p className="text-3xl font-bebas font-black text-emerald-500 leading-none">
                    {user.points}
                  </p>
                  <p className="text-[9px] font-black text-white/40 uppercase tracking-[0.2em] mt-1">Puntos</p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {ranking.length === 0 && (
        <div className="py-24 text-center space-y-4 bg-slate-900/20">
           <Minus size={32} className="mx-auto text-white/10" />
           <p className="text-xs font-black text-white/40 uppercase tracking-[0.5em]">Esperando Datos del Mundial</p>
        </div>
      )}
    </div>
  );
};

