'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Filter, Trophy, Target, ShieldCheck, CheckCircle } from 'lucide-react'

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
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS)

  // Emitir cambios con un ligero debounce manual si fuera necesario, 
  // pero aquí lo manejamos con un efecto.
  useEffect(() => {
    onFilterChange(filters)
  }, [filters, onFilterChange])

  const update = (key: keyof FilterState, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div className="p-6 bg-slate-900/50 border border-white/5 rounded-3xl backdrop-blur-md space-y-6">
      <div className="flex items-center gap-2 text-xs font-black text-slate-500 uppercase tracking-[0.2em]">
        <Filter size={14} className="text-[#1D9E75]" /> Parámetros del Radar Pro
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* League Selector */}
        <div className="space-y-2">
           <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
              <Trophy size={10} /> Competición
           </label>
           <select 
              value={filters.league || ''} 
              onChange={(e) => update('league', e.target.value || null)}
              className="w-full bg-slate-800 border border-white/5 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#1D9E75] transition-colors appearance-none"
           >
              <option value="">Todas las Ligas</option>
              {leagues.map(l => <option key={l} value={l}>{l}</option>)}
           </select>
        </div>

        {/* EV Range */}
        <div className="space-y-2">
           <div className="flex justify-between items-center">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                 <Target size={10} /> EV Mínimo
              </label>
              <span className="text-[#1D9E75] font-black text-xs">+{filters.minEv}%</span>
           </div>
           <input 
              type="range" 
              min="0" max="25" step="1"
              value={filters.minEv} 
              onChange={(e) => update('minEv', parseInt(e.target.value))} 
              className="w-full accent-[#1D9E75] h-1 bg-white/5 rounded-full" 
           />
        </div>

        {/* Odds Range */}
        <div className="space-y-2">
           <div className="flex justify-between items-center">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                 <ShieldCheck size={10} /> Cuota Mínima
              </label>
              <span className="text-blue-400 font-black text-xs">@{filters.minOdds.toFixed(2)}</span>
           </div>
           <input 
              type="range" 
              min="1.1" max="5.0" step="0.1"
              value={filters.minOdds} 
              onChange={(e) => update('minOdds', parseFloat(e.target.value))} 
              className="w-full accent-blue-500 h-1 bg-white/5 rounded-full" 
           />
        </div>

        {/* Lineup Toggle */}
        <div className="flex items-end pb-1">
           <button 
              onClick={() => update('lineupConfirmed', !filters.lineupConfirmed)}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl border transition-all ${
                 filters.lineupConfirmed 
                    ? 'bg-[#1D9E75]/10 border-[#1D9E75] text-[#1D9E75]' 
                    : 'bg-white/5 border-white/5 text-slate-500 hover:border-white/10'
              }`}
           >
              <span className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                 <CheckCircle size={14} /> Alineación Confirmada
              </span>
              <div className={`w-3 h-3 rounded-full ${filters.lineupConfirmed ? 'bg-[#1D9E75] shadow-lg shadow-[#1D9E75]/50' : 'bg-slate-700'}`}></div>
           </button>
        </div>
      </div>
    </div>
  )
}
