'use client';

import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { ChevronRight, Info, ShieldCheck, Star, GripVertical, Save, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import { OzmarIcon } from '@/components/common/OzmarIcon';
import { WORLD_CUP_2026_GROUPS, WC_Group, WC_Team } from '@/lib/world-cup-data';
import { useBracketPredictions } from '@/store/useBracketPredictions';
import { motion, Reorder, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { BestThirdsSelector } from './BestThirdsSelector';

// ─── Componente de Celda de Equipo ───────────────────────────────────────────

const TeamItem = ({ 
  team, 
  idx, 
  isSyncing,
  t
}: { 
  team: WC_Team; 
  idx: number; 
  isSyncing: boolean;
  t: any;
}) => {
  const isQualified = idx < 2;
  const isMaybeThird = idx === 2;
  
  return (
    <div className="flex items-center justify-between w-full">
      <div className="flex items-center gap-6">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-slate-950 text-white/20 group-hover:text-primary transition-colors border border-white/5">
          <GripVertical size={20} />
        </div>
        
        <div className="flex items-center gap-6">
          <span className="text-4xl filter saturate-150 drop-shadow-lg">{team.flag}</span>
          <div className="flex flex-col">
            <span className="text-2xl font-black font-bebas tracking-widest uppercase text-white group-hover:text-primary transition-colors leading-none">
              {team.name}
            </span>
            <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mt-1">{team.confederation}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-8">
        <div className="hidden md:flex flex-col items-end opacity-40 group-hover:opacity-100 transition-opacity">
          <span className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-500">{t('final_position')}</span>
          <span className={cn(
            "text-[10px] font-black uppercase tracking-widest",
            isQualified ? "text-primary" : isMaybeThird ? "text-yellow-500" : "text-slate-600"
          )}>
            {isQualified ? t('qualified') : isMaybeThird ? t('maybe_third') : t('eliminated')}
          </span>
        </div>

        <div className={cn(
          "w-14 h-14 flex items-center justify-center font-bebas text-3xl font-black transition-all border-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)]",
          isQualified 
            ? "bg-primary border-slate-950 text-slate-950 shadow-primary/20" 
            : "bg-slate-950 border-white/5 text-white/20"
        )}>
          {idx + 1}
        </div>
      </div>
    </div>
  );
};

// ─── WorldCupGroups ──────────────────────────────────────────────────────────

export const WorldCupGroups: React.FC<{ onSync?: () => void; isSyncing?: boolean }> = ({ onSync, isSyncing = false }) => {
  const t = useTranslations('dashboard.worldcup.groups');
  const [activeGroup, setActiveGroup] = useState<string>('A');
  const { groupPredictions, setGroupPrediction } = useBracketPredictions();
  
  const currentGroup = WORLD_CUP_2026_GROUPS.find(g => g.id === activeGroup);
  
  // Local state for reordering
  const [teams, setTeams] = useState<WC_Team[]>([]);

  useEffect(() => {
    if (currentGroup) {
      const savedPrediction = groupPredictions[currentGroup.id];
      if (savedPrediction && savedPrediction.teamIds.length === 4) {
        const orderedTeams = savedPrediction.teamIds.map(id => 
          currentGroup.teams.find(t => t.id === id)!
        ).filter(Boolean);
        setTeams(orderedTeams);
      } else {
        setTeams(currentGroup.teams);
      }
    }
  }, [currentGroup, groupPredictions]);

  const handleReorder = (newOrder: WC_Team[]) => {
    setTeams(newOrder);
    if (currentGroup) {
      setGroupPrediction(currentGroup.id, newOrder.map(t => t.id));
    }
  };

  const handleSaveAll = async () => {
    if (onSync) {
      await onSync();
    } else {
      toast.success(t('sync_status') + `: ${currentGroup?.name}`);
    }
  };

  return (
    <div className="space-y-16 animate-fade-in-once">
      {/* Group Selector - Dark Elite Tabs */}
      <div className="flex flex-wrap justify-center gap-3 md:gap-4 p-2 bg-slate-950/50 rounded-[2rem] border border-white/5 backdrop-blur-xl">
        {WORLD_CUP_2026_GROUPS.map((group) => (
          <button
            key={group.id}
            onClick={() => setActiveGroup(group.id)}
            className={cn(
              "relative px-6 md:px-10 py-4 font-bebas text-2xl md:text-3xl tracking-widest transition-all overflow-hidden group",
              activeGroup === group.id
                ? "text-slate-950"
                : "text-white/40 hover:text-white"
            )}
          >
            {activeGroup === group.id && (
              <motion.div 
                layoutId="active-group-tab"
                className="absolute inset-0 bg-primary border-4 border-slate-950 shadow-[4px_4px_0px_0px_rgba(16,185,129,0.3)]"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
            <span className="relative z-10">{group.id}</span>
          </button>
        ))}
      </div>

      {/* Main Container - Brutalist Aesthetic */}
      <div className="max-w-5xl mx-auto space-y-12">
        <div className="bg-slate-950 border-4 border-slate-900 rounded-[3rem] overflow-hidden shadow-[20px_20px_60px_rgba(0,0,0,0.5)] relative">
          <div className="absolute inset-0 elite-radar-bg opacity-5 pointer-events-none" />
          
          <div className="p-8 md:p-12 border-b-4 border-slate-900 bg-white/[0.02] flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
            <div className="flex items-center gap-6">
               <div className="w-16 h-16 bg-primary/10 border-4 border-primary/20 flex items-center justify-center rotate-3">
                  <Globe size={32} className="text-primary" />
               </div>
               <div className="space-y-1">
                  <h4 className="text-5xl font-bebas font-black tracking-tighter uppercase text-white leading-none">
                    ORDENAR <span className="text-primary">{currentGroup?.name}</span>
                  </h4>
                  <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em]">Configuración de Octavos de Final</p>
               </div>
            </div>
            
            <div className="flex items-center gap-4 px-6 py-3 bg-slate-900 border-2 border-white/5 shadow-inner">
               <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
               <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">SISTEMA DRAG & DROP ACTIVO</span>
            </div>
          </div>

          <div className="p-6 md:p-12 relative z-10">
            <Reorder.Group axis="y" values={teams} onReorder={handleReorder} className="space-y-6">
              <AnimatePresence mode="popLayout">
                {teams.map((team, idx) => (
                  <Reorder.Item 
                    key={team.id} 
                    value={team}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={cn(
                      "group relative flex items-center justify-between p-8 bg-slate-900/40 border-4 border-slate-900 cursor-grab active:cursor-grabbing transition-all hover:bg-slate-900 hover:border-primary/40",
                      idx < 2 ? "border-l-[12px] border-l-primary shadow-[8px_8px_0px_0px_rgba(16,185,129,0.05)]" : ""
                    )}
                  >
                    <TeamItem team={team} idx={idx} isSyncing={isSyncing} t={t} />
                  </Reorder.Item>
                ))}
              </AnimatePresence>
            </Reorder.Group>
          </div>
        </div>

        {/* Action Bar & Info */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 p-8 bg-slate-950 border-4 border-slate-900 rounded-[2.5rem] flex flex-col justify-center space-y-4 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
              <Info size={100} className="text-primary rotate-12" />
            </div>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-primary/10 border-2 border-primary/20 flex items-center justify-center">
                <Info size={20} className="text-primary" />
              </div>
              <span className="text-sm font-black uppercase tracking-widest text-white">REGLAS FIFA</span>
            </div>
            <p className="text-white/40 text-[11px] font-medium leading-relaxed tracking-wide uppercase">
              Avanzan los 2 mejores de cada grupo y los 8 mejores terceros.
            </p>
          </div>

          <div className="lg:col-span-2 p-8 md:p-10 bg-slate-950 border-4 border-primary/20 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="flex items-center gap-6 relative z-10">
               <div className="w-16 h-16 bg-primary border-4 border-slate-950 flex items-center justify-center shadow-[6px_6px_0px_0px_rgba(16,185,129,0.2)]">
                  <ShieldCheck size={32} className="text-slate-950" />
               </div>
               <div className="space-y-1">
                  <p className="text-xl font-black uppercase tracking-tighter text-white font-bebas">ESTADO DE SINCRONIZACIÓN</p>
                  <p className="text-primary/60 text-[10px] font-black uppercase tracking-[0.3em]">Nivel de Integridad: Élite</p>
               </div>
            </div>

            <button 
              onClick={handleSaveAll}
              disabled={isSyncing}
              className={cn(
                "h-20 px-12 bg-primary text-slate-950 font-black font-bebas text-2xl tracking-widest shadow-[8px_8px_0px_0px_rgba(0,0,0,0.3)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all flex items-center gap-4 relative z-10",
                isSyncing ? "opacity-50 cursor-not-allowed" : ""
              )}
            >
               {isSyncing ? (
                 <div className="w-6 h-6 border-4 border-slate-950 border-t-transparent rounded-full animate-spin" />
               ) : (
                 <Save size={24} />
               )}
               {isSyncing ? 'TRASMITIENDO...' : 'GUARDAR BRACKET'}
            </button>
          </div>
        </div>
      </div>

      {/* Best Thirds Section removed - now handled in WorldCupPoolClient.tsx for cleaner layout */}
    </div>
  );
};
