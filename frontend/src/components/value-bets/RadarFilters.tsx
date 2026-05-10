'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Filter, Trophy, Target, ShieldCheck, CheckCircle, Activity } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useT } from '@/hooks/useTranslations'

export interface FilterState {
  league: string | null
  minEv: number
  minOdds: number
  maxOdds: number | null
  lineupConfirmed: boolean
}

interface RadarFiltersProps {
  leagues: string[]
  onFilterChange: (filters: FilterState) => void
}

const DEFAULT_FILTERS: FilterState = {
  league: null, 
  minEv: 5, 
  minOdds: 1.1, 
  maxOdds: null, 
  lineupConfirmed: false
}

export default function RadarFilters({ leagues, onFilterChange }: RadarFiltersProps) {
  const t = useT('dashboard');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS)

  useEffect(() => {
    onFilterChange(filters)
  }, [filters, onFilterChange])

  const update = (key: keyof FilterState, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div className="p-10 bg-white border border-slate-200 rounded-[3rem] shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-700 space-y-10 relative overflow-hidden group">
      <div className="absolute top-0 left-0 w-1.5 h-full bg-primary" />
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">
          <Filter size={16} className="text-primary" /> {t('value_bets.filters.title')}
        </div>
        <div className="px-4 py-1.5 bg-slate-50 border border-slate-100 rounded-xl flex items-center gap-3">
          <Activity size={12} className="text-primary animate-pulse" />
          <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{t('value_bets.filters.os_status')}</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        
        {/* League Selector (Zen Elite) */}
        <div className="space-y-4">
           <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3 px-1">
              <Trophy size={14} className="text-amber-500" /> {t('value_bets.filters.competition')}
           </label>
           <div className="relative group/select">
             <select 
                value={filters.league || ''} 
                onChange={(e) => update('league', e.target.value || null)}
                className="w-full h-14 bg-slate-50 border border-slate-100 rounded-2xl px-6 text-sm font-display font-black text-slate-900 uppercase tracking-widest focus:outline-none focus:border-primary focus:bg-white transition-all appearance-none cursor-pointer"
             >
                <option value="">{t('value_bets.filters.all_leagues')}</option>
                {leagues.map(l => <option key={l} value={l}>{l.toUpperCase()}</option>)}
             </select>
             <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-300 group-hover/select:text-primary transition-colors">
                <Filter size={16} />
             </div>
           </div>
        </div>

        {/* EV Range (Zen Elite) */}
        <div className="space-y-4">
           <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                 <Target size={14} className="text-primary" /> {t('value_bets.filters.min_ev')}
              </label>
              <span className="text-primary font-display font-black text-xl tracking-widest">+{filters.minEv}%</span>
           </div>
           <div className="pt-2 px-1">
             <input 
                type="range" 
                min="0" max="25" step="1"
                value={filters.minEv} 
                onChange={(e) => update('minEv', parseInt(e.target.value))} 
                className="w-full accent-primary h-1.5 bg-slate-100 rounded-full cursor-pointer hover:accent-primary/80 transition-all" 
             />
           </div>
        </div>

        {/* Odds Range (Zen Elite) */}
        <div className="space-y-4">
           <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                 <ShieldCheck size={14} className="text-blue-500" /> {t('value_bets.filters.base_odds')}
              </label>
              <span className="text-blue-500 font-display font-black text-xl tracking-widest">@{filters.minOdds.toFixed(2)}</span>
           </div>
           <div className="pt-2 px-1">
             <input 
                type="range" 
                min="1.1" max="5.0" step="0.1"
                value={filters.minOdds} 
                onChange={(e) => update('minOdds', parseFloat(e.target.value))} 
                className="w-full accent-blue-500 h-1.5 bg-slate-100 rounded-full cursor-pointer hover:accent-blue-400 transition-all" 
             />
           </div>
        </div>

        {/* Lineup Toggle (Zen Elite) */}
        <div className="flex items-end pb-0.5">
           <button 
              onClick={() => update('lineupConfirmed', !filters.lineupConfirmed)}
              className={cn(
                "w-full h-14 flex items-center justify-between px-6 rounded-2xl border transition-all duration-500 group/btn",
                filters.lineupConfirmed 
                  ? "bg-primary text-white border-primary shadow-xl shadow-primary/20" 
                  : "bg-slate-50 border-slate-100 text-slate-400 hover:border-slate-200"
              )}
           >
              <span className="text-[10px] font-black uppercase tracking-widest flex items-center gap-4">
                 <CheckCircle size={18} className={cn("transition-transform duration-500", filters.lineupConfirmed && "scale-110")} /> 
                 {t('value_bets.filters.lineup_confirmed')}
              </span>
              <div className={cn(
                "w-4 h-4 rounded-full border-2 transition-all duration-500",
                filters.lineupConfirmed ? "bg-white border-white" : "bg-slate-200 border-slate-300"
              )} />
           </button>
        </div>
      </div>
    </div>
  )
}
