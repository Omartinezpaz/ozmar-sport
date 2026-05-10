'use client'

import React, { useState, useMemo, useRef, useEffect } from 'react'
import {
  Search, ArrowUpRight, Target, Calendar,
  Globe, Terminal, Activity, Zap,
  ChevronDown, ShieldCheck, Trophy,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'
import { PredictionPick } from '@/lib/types'
import { useT, useLocale } from '@/hooks/useTranslations'

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface PicksTableProps {
  initialPicks:    PredictionPick[]
  onAnalysisClick?: (matchId: number) => void
}

type ConfFilter = 'all' | 'alta' | 'media' | 'value'

type StatusConfig = {
  label: string
  dot:   string
  badge: string
}

// ─── Constantes ───────────────────────────────────────────────────────────────

const SELECT_CLS =
  'w-full h-20 px-10 bg-muted border border-border rounded-[1.5rem] ' +
  'focus:bg-background focus:border-primary outline-none cursor-pointer ' +
  'font-display font-black text-foreground appearance-none transition-all ' +
  'tracking-widest text-2xl shadow-inner'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const isHighConf = (p: PredictionPick) => {
  const c = p.confidence.toLowerCase()
  return c === 'high' || c === 'alta'
}

const getStatus = (p: PredictionPick, t: any): StatusConfig => {
  if (isHighConf(p)) return {
    label: t('picks_table.status.high'),
    dot:   'bg-primary',
    badge: 'text-primary bg-background border-primary/20',
  }
  if (p.ev > 5) return {
    label: t('picks_table.status.value'),
    dot:   'bg-blue-500',
    badge: 'text-blue-500 bg-background border-blue-500/30',
  }
  return {
    label: t('picks_table.status.standard'),
    dot:   'bg-muted-foreground/40',
    badge: 'text-muted-foreground bg-background border-border',
  }
}

const fmtDate = (iso: string, locale: string) =>
  new Date(iso)
    .toLocaleDateString(locale, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
    .toUpperCase()

// ─── Sub-componentes ──────────────────────────────────────────────────────────

function FilterSelect({
  label, icon: Icon, value, onChange, children,
  rightIcon: RightIcon = ChevronDown,
}: {
  label:      string
  icon:       React.ElementType
  value:      string
  onChange:   (v: string) => void
  children:   React.ReactNode
  rightIcon?: React.ElementType
}) {
  return (
    <div className="w-full xl:w-96 space-y-6">
      <label className="text-[11px] font-black text-muted-foreground uppercase tracking-[0.4em] px-4 flex items-center gap-4">
        <Icon size={16} className="text-primary" /> {label}
      </label>
      <div className="relative group/select">
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          className={SELECT_CLS}
        >
          {children}
        </select>
        <RightIcon className="absolute right-8 top-1/2 -translate-y-1/2 size-6 text-muted-foreground pointer-events-none group-focus-within/select:rotate-180 transition-transform duration-500" />
      </div>
    </div>
  )
}

function StakeBar({ units, max = 5 }: { units: number; max?: number }) {
  return (
    <div className="flex gap-2.5 justify-center">
      {Array.from({ length: max }, (_, i) => (
        <div
          key={i}
          className={cn(
            'w-3.5 h-3.5 rounded-full transition-all duration-1000 border border-transparent',
            i < units ? 'bg-primary shadow-[0_0_15px_rgba(29,158,117,0.6)]' : 'bg-muted-foreground/20'
          )}
        />
      ))}
    </div>
  )
}

const PickRow = React.forwardRef<HTMLTableRowElement, {
  pick:           PredictionPick
  idx:            number
  onAnalysisClick?: (matchId: number) => void
}>(({ pick: p, idx, onAnalysisClick }, ref) => {
  const t = useT('dashboard')
  const { locale } = useLocale()
  const high   = isHighConf(p)
  const status = getStatus(p, t)

  return (
    <motion.tr
      ref={ref}
      key={p.id}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: idx * 0.04 }}
      className="hover:bg-muted/50 transition-all duration-500 group/row"
    >
      {/* Fixture */}
      <td className="px-12 py-12 relative">
        {high && (
          <div className="absolute left-0 top-10 bottom-10 w-2 bg-primary rounded-r-full shadow-[0_0_20px_rgba(29,158,117,0.5)]" />
        )}
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-6">
            <span className="text-[11px] font-black text-primary bg-primary/5 px-5 py-2 rounded-xl tracking-[0.2em] uppercase border border-primary/10 shadow-sm">
              {p.league.replace(/_/g, ' ')}
            </span>
            <div className="flex items-center gap-4 text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">
              <Calendar size={16} className="text-primary" />
              {fmtDate(p.kickoff_at, locale)}
            </div>
          </div>
          <div className="text-3xl lg:text-4xl font-display font-black text-foreground tracking-tight uppercase group-hover/row:text-primary transition-colors duration-700 leading-none">
            {p.home_team}
            <span className="text-muted-foreground/40 font-medium px-4 italic font-body lowercase leading-none">{t('prediction_card.vs')}</span>
            {p.away_team}
          </div>
        </div>
      </td>

      {/* Posición */}
      <td className="px-10 py-12 text-center">
        <div className="inline-flex flex-col items-center gap-5">
          <div className="px-8 py-4 bg-foreground text-background rounded-[1.5rem] font-display font-black text-2xl lg:text-3xl tracking-[0.2em] shadow-2xl shadow-foreground/10 group-hover/row:scale-110 transition-transform duration-700">
            {p.pick}
          </div>
          <div className={cn('px-6 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border', status.badge)}>
            {status.label}
          </div>
        </div>
      </td>

      {/* Riesgo */}
      <td className="px-10 py-12">
        <div className="flex items-center justify-center gap-16">
          <div className="text-center space-y-3 group-hover/row:scale-105 transition-transform duration-700">
            <div className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em]">{t('picks_table.metrics.odds')}</div>
            <div className="font-display text-3xl lg:text-4xl font-black text-foreground italic">@{p.odds.toFixed(2)}</div>
          </div>
          <div className="w-px h-20 bg-border" />
          <div className="text-center space-y-3 group-hover/row:scale-105 transition-transform duration-700">
            <div className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em]">{t('picks_table.metrics.ev')}</div>
            <div className={cn('font-display text-3xl lg:text-4xl font-black', p.ev > 0 ? 'text-primary' : 'text-muted-foreground/30')}>
              {p.ev > 0 ? `+${p.ev.toFixed(1)}%` : '0.0%'}
            </div>
          </div>
          <div className="w-px h-20 bg-border" />
          <div className="text-center space-y-4">
            <div className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em]">{t('picks_table.metrics.stake')}</div>
            <StakeBar units={p.stake_unit} />
          </div>
        </div>
      </td>

      {/* Acción */}
      <td className="px-12 py-12 text-right">
        <button
          onClick={() => onAnalysisClick?.(p.match_id)}
          className="w-20 h-20 bg-card border border-border rounded-[1.5rem] flex items-center justify-center text-muted-foreground hover:bg-foreground hover:text-primary hover:border-foreground transition-all duration-700 shadow-sm hover:shadow-2xl active:scale-90 group/btn relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
          <Activity size={32} className="relative z-10 group-hover/btn:scale-110 transition-transform duration-700" />
        </button>
      </td>
    </motion.tr>
  )
})
PickRow.displayName = 'PickRow'

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function PicksTable({ initialPicks, onAnalysisClick }: PicksTableProps) {
  const t = useT('dashboard')
  const [search,       setSearch]       = useState('')
  const [leagueFilter, setLeagueFilter] = useState('all')
  const [confFilter,   setConfFilter]   = useState<ConfFilter>('all')
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)

  const leagues = useMemo(
    () => Array.from(new Set(initialPicks.map(p => p.league))),
    [initialPicks]
  )

  const suggestions = useMemo(() => {
    if (search.length < 2) return []
    const q = search.toLowerCase()
    const pool = new Set<string>()
    const results: { type: 'team' | 'league' | 'pick', value: string, label: string }[] = []

    initialPicks.forEach(p => {
      if (p.home_team.toLowerCase().includes(q) && !pool.has(p.home_team)) {
        pool.add(p.home_team)
        results.push({ type: 'team', value: p.home_team, label: p.home_team })
      }
      if (p.away_team.toLowerCase().includes(q) && !pool.has(p.away_team)) {
        pool.add(p.away_team)
        results.push({ type: 'team', value: p.away_team, label: p.away_team })
      }
      const leagueLabel = p.league.replace(/_/g, ' ')
      if (leagueLabel.toLowerCase().includes(q) && !pool.has(p.league)) {
        pool.add(p.league)
        results.push({ type: 'league', value: p.league, label: leagueLabel })
      }
    })

    return results.slice(0, 8)
  }, [initialPicks, search])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return initialPicks
      .filter(p => {
        const matchSearch =
          p.home_team.toLowerCase().includes(q) ||
          p.away_team.toLowerCase().includes(q) ||
          p.pick.toLowerCase().includes(q) ||
          p.league.toLowerCase().replace(/_/g, ' ').includes(q)

        const matchLeague = leagueFilter === 'all' || p.league === leagueFilter

        const matchConf =
          confFilter === 'all'   ? true :
          confFilter === 'alta'  ? isHighConf(p) :
          confFilter === 'media' ? p.confidence.toLowerCase() === 'medium' :
          confFilter === 'value' ? p.ev > 5 : true

        return matchSearch && matchLeague && matchConf
      })
      .sort((a, b) => new Date(b.kickoff_at).getTime() - new Date(a.kickoff_at).getTime())
  }, [initialPicks, search, leagueFilter, confFilter])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="space-y-20">

      {/* Filtros */}
      <div className="bg-card border border-border rounded-[3rem] p-12 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-1000 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/[0.01] rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-0 left-0 w-2 h-full bg-foreground" />

        <div className="flex flex-col xl:flex-row gap-12 relative z-10">
          {/* Búsqueda */}
          <div className="flex-1 space-y-6" ref={searchRef}>
            <label className="text-[11px] font-black text-muted-foreground uppercase tracking-[0.4em] px-4 flex items-center gap-4">
              <Search size={16} className="text-primary" /> {t('picks_table.filters.search_label')}
            </label>
            <div className="relative group/input">
              <input
                type="text"
                placeholder={t('picks_table.filters.search_placeholder')}
                value={search}
                onChange={e => {
                  setSearch(e.target.value)
                  setIsSearchOpen(true)
                }}
                onFocus={() => {
                  if (suggestions.length > 0) setIsSearchOpen(true)
                }}
                className="w-full h-20 pl-10 pr-20 bg-muted border border-border rounded-[1.5rem] focus:bg-background focus:border-primary focus:ring-8 focus:ring-primary/5 transition-all outline-none font-display font-black text-foreground placeholder:text-muted-foreground/50 tracking-[0.1em] text-2xl shadow-inner"
              />
              <div className="absolute right-8 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within/input:text-primary transition-colors">
                <Terminal size={28} />
              </div>

              {/* Autocomplete Dropdown */}
              <AnimatePresence>
                {isSearchOpen && suggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.98 }}
                    className="absolute top-full left-0 right-0 mt-4 bg-card/95 backdrop-blur-xl border border-border rounded-[2rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-50 p-2"
                  >
                    <div className="max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-primary/20">
                      <div className="p-4 text-[9px] font-black text-muted-foreground uppercase tracking-[0.3em] border-b border-border/50">
                        {t('picks_table.filters.results_label')}
                      </div>
                      {suggestions.map((s, i) => (
                        <button
                          key={`${s.type}-${s.value}`}
                          onClick={() => {
                            setSearch(s.value)
                            setIsSearchOpen(false)
                          }}
                          className="w-full flex items-center justify-between p-6 hover:bg-primary/5 rounded-[1.2rem] transition-all group text-left"
                        >
                          <div className="flex items-center gap-6">
                            <div className="w-12 h-12 bg-muted rounded-xl flex items-center justify-center border border-border group-hover:border-primary/50 transition-all">
                              {s.type === 'league' ? (
                                <Globe size={20} className="text-primary/60" />
                              ) : s.type === 'team' ? (
                                <ShieldCheck size={20} className="text-primary/60" />
                              ) : (
                                <Target size={20} className="text-primary/60" />
                              )}
                            </div>
                            <div>
                              <div className="text-foreground font-black text-xl uppercase tracking-tight group-hover:text-primary transition-colors">
                                {s.label}
                              </div>
                              <div className="text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-60">
                                {s.type === 'team' ? t('picks_table.filters.team_type') : s.type === 'league' ? t('picks_table.filters.league_type') : t('picks_table.filters.strategy_type')}
                              </div>
                            </div>
                          </div>
                          <ArrowUpRight className="text-primary opacity-0 group-hover:opacity-100 transition-all" size={20} />
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <FilterSelect label={t('picks_table.filters.competition')} icon={Globe} value={leagueFilter} onChange={setLeagueFilter}>
            <option value="all">{t('picks_table.filters.all_leagues')}</option>
            {leagues.map(l => (
              <option key={l} value={l}>{l.replace(/_/g, ' ').toUpperCase()}</option>
            ))}
          </FilterSelect>

          <FilterSelect label={t('picks_table.filters.relevance')} icon={Target} value={confFilter} onChange={v => setConfFilter(v as ConfFilter)} rightIcon={Zap}>
            <option value="all">{t('picks_table.filters.strategy_full')}</option>
            <option value="alta">{t('picks_table.filters.elite_level')}</option>
            <option value="media">{t('picks_table.filters.tactical_std')}</option>
            <option value="value">{t('picks_table.filters.value_edge')}</option>
          </FilterSelect>
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-card border border-border rounded-[4rem] shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-1000 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-2 bg-primary" />
        <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent">
          <table className="w-full text-left border-collapse min-w-[1000px] lg:min-w-[1200px]">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                <th className="px-12 py-10 text-[11px] font-black text-muted-foreground uppercase tracking-[0.5em]">{t('picks_table.headers.event')}</th>
                <th className="px-12 py-10 text-[11px] font-black text-muted-foreground uppercase tracking-[0.5em] text-center">{t('picks_table.headers.position')}</th>
                <th className="px-12 py-10 text-[11px] font-black text-muted-foreground uppercase tracking-[0.5em] text-center">{t('picks_table.headers.risk')}</th>
                <th className="px-12 py-10 text-[11px] font-black text-muted-foreground uppercase tracking-[0.5em] text-right">{t('picks_table.headers.action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              <AnimatePresence mode="wait">
                {filtered.length > 0 ? (
                  filtered.map((p, idx) => (
                    <PickRow key={p.id} pick={p} idx={idx} onAnalysisClick={onAnalysisClick} />
                  ))
                ) : (
                  <motion.tr
                    key="no-results"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td colSpan={4} className="px-12 py-20 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center gap-4">
                        <Terminal size={48} className="text-muted-foreground/30" />
                        <p className="font-display text-2xl font-black uppercase tracking-widest">
                          {t('picks_table.no_results')}
                        </p>
                        <p className="text-[11px] tracking-[0.2em] uppercase">
                          {t('picks_table.no_results_sub')}
                        </p>
                      </div>
                    </td>
                  </motion.tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {/* Monitor */}
      <div className="flex flex-col md:flex-row items-center justify-between px-12 py-10 bg-muted border border-border rounded-[2.5rem] shadow-inner gap-10">
        <div className="flex flex-wrap gap-12">
          {[
            { color: 'bg-primary shadow-[0_0_10px_rgba(29,158,117,0.6)]', label: t('picks_table.footer.algo_engine')   },
            { color: 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.4)]', label: t('picks_table.footer.latency') },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-4">
              <div className={cn('w-2.5 h-2.5 rounded-full animate-pulse', color)} />
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.5em]">{label}</span>
            </div>
          ))}
          <div className="flex items-center gap-4">
            <ShieldCheck size={18} className="text-primary" />
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.5em]">{t('picks_table.footer.verified')}</span>
          </div>
        </div>
        <div className="flex items-center gap-6 px-8 py-3 bg-card border border-border rounded-2xl shadow-sm">
          <Terminal size={18} className="text-primary" />
          <span className="text-[11px] font-black text-foreground uppercase tracking-[0.4em]">
            {t('picks_table.signals_count', { count: filtered.length })}
          </span>
        </div>
      </div>
    </div>
  )
}
