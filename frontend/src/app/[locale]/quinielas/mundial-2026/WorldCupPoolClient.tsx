"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  ChevronRight,
  ShieldAlert,
  Trophy,
  Zap,
  Globe
} from "lucide-react";
import { useTranslations } from "next-intl";
import { WorldCupBracket } from "@/components/worldcup/WorldCupBracket";
import { WorldCupGroups } from "@/components/worldcup/WorldCupGroups";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { OzmarIcon } from "@/components/common/OzmarIcon";
import { LiveLeaderboard } from "@/components/worldcup/LiveLeaderboard";
import { BestThirdsSelector } from "@/components/worldcup/BestThirdsSelector";
import { PoolInviteModal } from "@/components/worldcup/PoolInviteModal";
import { LeaderboardSkeleton } from "@/components/worldcup/LeaderboardSkeleton";
import { useWorldCupPools, useWorldCupRanking } from "@/hooks/useWorldCupPools";
import { useBracketPredictions } from "@/store/useBracketPredictions";
import { CommentSection } from "@/components/common/CommentSection";
import { cn } from "@/lib/utils";

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface Pool {
  id: number;
  name: string;
  invite_code: string;
}

interface ScoringRule {
  label: string;
  points: number;
}

// ─── Constantes ───────────────────────────────────────────────────────────────

// SCORING_RULES moved inside component for localization

// ─── Componentes Internos ─────────────────────────────────────────────────────

/**
 * Botón de selección de Pool con estética Dark Elite.
 */
function PoolButton({ 
  pool, 
  active, 
  onClick 
}: { 
  pool: Pool; 
  active: boolean; 
  onClick: () => void; 
}) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center justify-between p-8 border transition-all text-left group rounded-[1.8rem] relative overflow-hidden",
        active 
          ? "border-primary bg-primary/10 shadow-sm" 
          : "border-white/5 bg-white/5 hover:border-primary/30 hover:bg-white/10"
      )}
    >
      {active && (
        <div className="absolute left-0 top-0 w-2 h-full bg-primary" />
      )}
      <div className="space-y-2">
         <p className={cn(
           "text-sm font-black uppercase tracking-widest font-barlow-condensed", 
           active ? "text-white" : "text-white/40 group-hover:text-white/60"
         )}>
           {pool.name}
         </p>
         <p className="text-[10px] font-black text-primary uppercase tracking-widest opacity-60 font-mono">
           ID: {pool.invite_code}
         </p>
      </div>
      <ChevronRight size={24} className={cn(
        "transition-transform",
        active ? "text-primary translate-x-1" : "text-white/10 group-hover:text-white/40"
      )} />
    </button>
  );
}

/**
 * Tarjeta de información con icono y texto.
 */
function InfoCard({ 
  icon: Icon, 
  label, 
  text, 
  badge,
  variant = 'default' 
}: { 
  icon: any; 
  label?: string; 
  text: string; 
  badge?: string;
  variant?: 'default' | 'glass';
}) {
  return (
    <div className={cn(
      "group p-1 rounded-[2.5rem] border border-white/5",
      variant === 'default' ? "bg-gradient-to-br from-white/5 to-transparent shadow-2xl" : "bg-white/5"
    )}>
      <div className={cn(
        "rounded-[2.4rem] p-10 space-y-6",
        variant === 'default' ? "bg-[#080d12]" : "bg-[#080d12]/50"
      )}>
        <div className="flex justify-between items-center">
          <Icon size={28} className="text-primary" />
          {badge && (
            <span className={cn(
              "text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border font-barlow-condensed",
              variant === 'default' ? "text-primary bg-primary/10 border-primary/20" : "text-white/20 border-white/5"
            )}>
              {badge}
            </span>
          )}
          {label && !badge && (
            <span className="text-[9px] font-black text-white/20 uppercase tracking-widest font-barlow-condensed">{label}</span>
          )}
        </div>
        <p className={cn(
          "font-bold text-sm uppercase tracking-wider leading-relaxed font-barlow-condensed",
          variant === 'default' ? "text-white/60" : "text-white/40"
        )}>
          {text}
        </p>
      </div>
    </div>
  );
}

// ─── Componente Principal ─────────────────────────────────────────────────────

export function WorldCupPoolClient() {
  const tp = useTranslations('dashboard.worldcup.pool');
  const SCORING_RULES: ScoringRule[] = [
    { label: tp('scoring_rules.exact_score'), points: 5 },
    { label: tp('scoring_rules.correct_winner'), points: 2 },
    { label: tp('scoring_rules.total_goals'), points: 1 },
  ];
  const [view, setView] = useState<'groups' | 'bracket'>('bracket');
  const [activePoolId, setActivePoolId] = useState<number | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  
  const { userPools, isLoading: poolsLoading } = useWorldCupPools();
  const { ranking, isLoading: rankingLoading } = useWorldCupRanking(activePoolId ?? 0);
  const { submitPredictions, loadPredictions, submitGlobalBracket, loadGlobalPredictions } = useBracketPredictions();
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSyncBracket = useCallback(async () => {
    setIsSyncing(true);
    try {
      // 1. Sincronizar Globalmente (Perfil)
      await submitGlobalBracket();
      
      // 2. Sincronizar con el Pool activo si existe
      if (activePoolId) {
        await submitPredictions(activePoolId);
      }
    } finally {
      setIsSyncing(false);
    }
  }, [activePoolId, submitPredictions, submitGlobalBracket]);

  useEffect(() => {
    if (userPools && userPools.length > 0 && !activePoolId) {
      setActivePoolId(userPools[0].id);
    }
  }, [userPools, activePoolId]);

  useEffect(() => {
    if (activePoolId) {
      loadPredictions(activePoolId);
    } else {
      loadGlobalPredictions();
    }
  }, [activePoolId, loadPredictions, loadGlobalPredictions]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <main className="min-h-screen bg-[#080d12] text-white font-barlow selection:bg-primary selection:text-slate-950 pb-24 overflow-x-hidden relative pt-[160px] md:pt-[180px]">
      
      {/* Background System */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-oz-grid opacity-20" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.05),transparent_50%)]" />
      </div>

      <div className="relative z-10">
        <LandingHeader />
        
        {/* 🏟️ HERO SEGMENT */}
        <section className="relative pt-16 pb-16 overflow-hidden">
          <motion.div 
            className="container max-w-7xl mx-auto px-6 relative z-10 text-center space-y-12"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
          >
            <motion.div variants={itemVariants} className="flex justify-center">
              <div className="inline-flex items-center gap-4 px-6 py-2 border border-white/5 bg-white/5 backdrop-blur-xl rounded-full">
                <OzmarIcon name="trophy_star" size={16} stroke="#10b981" accent="#fff" />
                <span className="text-[10px] font-black uppercase tracking-[0.5em] text-primary font-barlow-condensed">{tp('edition_elite')}</span>
              </div>
            </motion.div>

            <motion.h1 
              className="text-6xl sm:text-8xl md:text-[9rem] font-black font-bebas leading-[0.8] tracking-tighter uppercase text-white break-words"
              dangerouslySetInnerHTML={{ __html: tp.raw('hero_title') }}
            />

            <div className="max-w-2xl mx-auto space-y-8">
              <motion.p 
                variants={itemVariants}
                className="text-white/40 text-[10px] font-black uppercase tracking-[0.8em] font-barlow-condensed"
              >
                {tp('hero_subtitle')}
              </motion.p>
              
              <motion.div 
                variants={itemVariants}
                className="inline-flex items-center gap-4 p-6 border border-primary/20 bg-primary/5 rounded-3xl backdrop-blur-md"
              >
                <ShieldAlert size={20} className="text-primary shrink-0" />
                <p 
                  className="text-[9px] font-black text-white/60 uppercase tracking-widest text-left leading-relaxed font-barlow-condensed"
                  dangerouslySetInnerHTML={{ __html: tp.raw('disclaimer') }}
                />
              </motion.div>
            </div>
          </motion.div>
        </section>

        {/* 🏆 BRACKET SYSTEM */}
        <section className="relative py-24 bg-white border-y border-slate-100 overflow-visible">
          <div className="absolute inset-0 bg-oz-grid opacity-[0.03] pointer-events-none" />
          <div className="container max-w-7xl mx-auto px-6 relative z-10">
            <div className="flex flex-col items-center mb-20 space-y-10">
               <div className="space-y-4 text-center">
                  <h2 
                    className="text-5xl md:text-7xl font-black font-bebas text-slate-950 uppercase tracking-tighter leading-none"
                    dangerouslySetInnerHTML={{ __html: tp.raw('main_title') }}
                  />
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.6em] font-barlow-condensed">
                    {tp('main_subtitle')}
                  </p>
               </div>

               <div className="flex p-2 bg-slate-100 rounded-3xl border border-slate-200">
                  <button 
                    onClick={() => setView('groups')}
                    className={cn(
                      "px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all font-barlow-condensed",
                      view === 'groups' ? "bg-slate-950 text-white shadow-xl" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                    {tp('tabs.groups')}
                  </button>
                  <button 
                    onClick={() => setView('bracket')}
                    className={cn(
                      "px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all font-barlow-condensed",
                      view === 'bracket' ? "bg-slate-950 text-white shadow-xl" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                    {tp('tabs.bracket')}
                  </button>
               </div>
            </div>

            <div className="overflow-visible">
               <AnimatePresence mode="wait">
                 {view === 'bracket' ? (
                   <motion.div
                     key="bracket"
                     initial={{ opacity: 0, scale: 0.98 }}
                     animate={{ opacity: 1, scale: 1 }}
                     exit={{ opacity: 0, scale: 0.98 }}
                     transition={{ duration: 0.4 }}
                   >
                     <WorldCupBracket onSync={handleSyncBracket} dark={false} />
                   </motion.div>
                 ) : (
                   <motion.div
                     key="groups"
                     initial={{ opacity: 0, y: 20 }}
                     animate={{ opacity: 1, y: 0 }}
                     exit={{ opacity: 0, y: 20 }}
                     transition={{ duration: 0.4 }}
                     className="space-y-24"
                   >
                     <WorldCupGroups onSync={handleSyncBracket} isSyncing={isSyncing} />
                     <BestThirdsSelector />
                   </motion.div>
                 )}
               </AnimatePresence>
            </div>
          </div>
        </section>

        {/* 💬 COMENTARIOS DEL MUNDIAL */}
        <section className="relative z-10 bg-white border-t border-slate-100">
           <div className="container max-w-7xl mx-auto px-6 py-24">
              <div className="flex flex-col items-center mb-16 space-y-4">
                 <h3 
                   className="text-5xl md:text-7xl font-black font-bebas text-slate-950 uppercase tracking-tighter leading-none text-center"
                   dangerouslySetInnerHTML={{ __html: tp.raw('comments_title') }}
                 />
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] font-barlow-condensed text-center">
                   {tp('comments_subtitle')}
                 </p>
              </div>
              
              <div className="max-w-4xl mx-auto">
                 <CommentSection sectionRef="world-cup-2026" />
              </div>
           </div>
        </section>
      </div>
        <PoolInviteModal 
          isOpen={showInviteModal}
          onClose={() => setShowInviteModal(false)}
          inviteCode={userPools?.[0]?.invite_code || tp('invite_code_fallback')}
          poolName={userPools?.[0]?.name || tp('pool_name_fallback')}
        />
      </main>
    );
}
