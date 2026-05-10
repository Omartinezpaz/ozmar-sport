"use client";

import { useState } from "react";
import { X, Trophy, Shield, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface MatchNodeEditorProps {
  isOpen: boolean;
  onClose: () => void;
  match: {
    id: string;
    home: string;
    away: string;
    status?: string;
  };
  initialHome?: number | null;
  initialAway?: number | null;
  onSave: (matchId: string, home: number, away: number, penaltyWinnerId?: string | null) => void;
}

// ─── MatchNodeEditor ──────────────────────────────────────────────────────────

export const MatchNodeEditor = ({ 
  isOpen, 
  onClose, 
  match, 
  initialHome, 
  initialAway, 
  initialPenaltyWinnerId,
  onSave 
}: MatchNodeEditorProps & { initialPenaltyWinnerId?: string | null }) => {
  const [h, setH] = useState<string>(initialHome?.toString() || "");
  const [a, setA] = useState<string>(initialAway?.toString() || "");
  const [penaltyWinner, setPenaltyWinner] = useState<string | null>(initialPenaltyWinnerId || null);
  const t = useTranslations('dashboard.worldcup.editor');

  const isLocked = match.status === "finished" || match.status === "live";
  const isDraw = h !== "" && a !== "" && h === a;

  const save = () => {
    if (h !== "" && a !== "") {
      const homeVal = parseInt(h);
      const awayVal = parseInt(a);
      
      // Validar que si hay empate, haya un ganador de penales
      if (homeVal === awayVal && !penaltyWinner) {
        return;
      }

      onSave(match.id, homeVal, awayVal, homeVal === awayVal ? penaltyWinner : null);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[200]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-card border-4 border-slate-950 dark:border-white/10 p-12 z-[201] shadow-[12px_12px_0px_0px_rgba(0,0,0,0.15)] dark:shadow-none"
          >
            <div className="space-y-10">
              {/* Header */}
              <div className="flex justify-between items-start">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Trophy size={14} className="text-primary" />
                    <span className="text-[10px] font-black uppercase tracking-[0.5em] text-primary">{t('title')}</span>
                  </div>
                  <h3 className="text-4xl font-bebas font-black text-slate-950 dark:text-white uppercase leading-none truncate max-w-[240px]">
                    {match.home} <span className="text-slate-950/20 dark:text-white/20">VS</span> {match.away}
                  </h3>
                </div>
                <button onClick={onClose} className="text-slate-950/20 hover:text-slate-950 dark:text-white/20 dark:hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>

              {/* Inputs */}
              <div className="space-y-8">
                <div className="grid grid-cols-2 gap-8">
                   <div className="space-y-3 text-center">
                      <label className="text-[9px] font-black text-slate-950/30 dark:text-white/30 uppercase tracking-widest">{match.home}</label>
                      <input 
                        type="number"
                        min="0"
                        max="9"
                        value={h}
                        onChange={(e) => setH(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-white/5 border-2 border-slate-950 dark:border-white/10 py-6 text-4xl font-bebas font-black text-center text-slate-950 dark:text-white focus:outline-none focus:border-primary transition-colors"
                        placeholder="0"
                      />
                   </div>
                   <div className="space-y-3 text-center">
                      <label className="text-[9px] font-black text-slate-950/30 dark:text-white/30 uppercase tracking-widest">{match.away}</label>
                      <input 
                        type="number"
                        min="0"
                        max="9"
                        value={a}
                        onChange={(e) => setA(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-white/5 border-2 border-slate-950 dark:border-white/10 py-6 text-4xl font-bebas font-black text-center text-slate-950 dark:text-white focus:outline-none focus:border-primary transition-colors"
                        placeholder="0"
                      />
                   </div>
                </div>

                {isDraw && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="space-y-4 pt-4 border-t border-slate-950/10 dark:border-white/10"
                  >
                    <p className="text-[9px] font-black text-center uppercase tracking-widest text-primary">{t('penalty_winner')}</p>
                    <div className="grid grid-cols-2 gap-4">
                      <button 
                        onClick={() => setPenaltyWinner('home')}
                        className={cn(
                          "py-3 font-bebas text-lg tracking-widest border-2 transition-all",
                          penaltyWinner === 'home' 
                            ? "bg-primary border-primary text-slate-950" 
                            : "bg-transparent border-slate-950/20 dark:border-white/10 text-slate-400"
                        )}
                      >
                        {match.home}
                      </button>
                      <button 
                        onClick={() => setPenaltyWinner('away')}
                        className={cn(
                          "py-3 font-bebas text-lg tracking-widest border-2 transition-all",
                          penaltyWinner === 'away' 
                            ? "bg-primary border-primary text-slate-950" 
                            : "bg-transparent border-slate-950/20 dark:border-white/10 text-slate-400"
                        )}
                      >
                        {match.away}
                      </button>
                    </div>
                  </motion.div>
                )}

                {isLocked && (
                  <div className="bg-destructive/10 border-2 border-destructive p-4 flex gap-3 items-center">
                    <Shield size={16} className="text-destructive" />
                    <p className="text-[10px] font-bold text-destructive uppercase tracking-tight">{t('locked_title')}</p>
                  </div>
                )}
                
                {!isLocked && (
                  <div className="flex gap-3 items-center text-slate-950/40 dark:text-white/40">
                    <Info size={14} />
                    <p className="text-[9px] font-black uppercase tracking-tight">
                      {isDraw ? t('penalty_instruction') : t('local_changes_only')}
                    </p>
                  </div>
                )}
              </div>

              {/* Action */}
              <button 
                disabled={isLocked || h === "" || a === "" || (isDraw && !penaltyWinner)}
                onClick={save}
                className="h-16 w-full bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-black font-bebas text-xl tracking-widest shadow-[6px_6px_0px_0px_rgba(0,0,0,0.15)] transition-all hover:bg-primary hover:text-slate-950 disabled:opacity-20 disabled:cursor-not-allowed"
              >
                {isLocked ? t('locked_button') : t('save_button')}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
