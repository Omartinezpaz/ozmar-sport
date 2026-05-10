'use client'

import { useState } from 'react'
import useSWR from 'swr'
import {
  ChevronLeft, Swords, Activity, ArrowUpRight,
  Target, Calendar, TrendingUp, ShieldCheck, Search, Dna, Sparkles, Zap
} from 'lucide-react'
import Link from 'next/link'
import { useBettingSlip } from '@/hooks/useBettingSlip'
import { useTranslations } from 'next-intl'
import { useLocale } from '@/hooks/useTranslations'
import { apiClient, analyticsApi } from '@/lib/api'
import { H2HData } from '@/lib/types'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

// ─── Tipos ────────────────────────────────────────────────────────────────────

// Tipos locales para UI
type TeamOption = { id: string; name: string }

type MatchOutcome = 'home_win' | 'draw' | 'away_win'

type Insight = {
  title: string
  desc: string
  outcome: MatchOutcome
}

// ─── Constantes ───────────────────────────────────────────────────────────────

const TEAM_OPTIONS_A: TeamOption[] = [
  { id: '1', name: 'MANCHESTER CITY' },
  { id: '3', name: 'REAL MADRID'     },
]

const TEAM_OPTIONS_B: TeamOption[] = [
  { id: '2', name: 'ARSENAL FC'  },
  { id: '3', name: 'REAL MADRID' },
]

const SELECT_CLS = "w-full bg-[#0a1219] border border-slate-800 rounded-2xl px-6 py-5 text-slate-200 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all appearance-none cursor-pointer"

// ─── Sub-componentes ──────────────────────────────────────────────────────────

function StatBox({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <div className="space-y-2 text-center group">
      <div className={cn('text-6xl lg:text-7xl font-bebas font-black leading-none transition-transform group-hover:scale-110 duration-500', color)}>
        {value}
      </div>
      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">{label}</div>
    </div>
  )
}

function MetricRow({ label, value, icon: Icon, iconClass }: {
  label: string
  value: string
  icon: React.ElementType
  iconClass: string
}) {
  return (
    <div className="flex justify-between items-end pb-6 border-b border-slate-800/50 group">
      <div className="space-y-1">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</span>
        <p className="text-4xl font-bebas font-black text-slate-200 leading-none group-hover:text-emerald-400 transition-colors">{value}</p>
      </div>
      <Icon size={24} className={cn('opacity-20 group-hover:opacity-40 transition-opacity', iconClass)} />
    </div>
  )
}

function InsightCard({ insight, onAdd, buttonLabel }: { insight: Insight; onAdd: (i: Insight) => void; buttonLabel: string }) {
  return (
    <motion.div 
      whileHover={{ scale: 1.02 }}
      className="p-8 bg-slate-950/40 border border-slate-800/50 rounded-[2rem] space-y-6 hover:border-emerald-500/30 transition-all duration-500"
    >
      <div className="space-y-2">
        <p className="text-sm font-bebas font-black text-slate-100 uppercase tracking-widest flex items-center gap-3">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping inline-block" />
          {insight.title}
        </p>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{insight.desc}</p>
      </div>
      <button
        onClick={() => onAdd(insight)}
        className="w-full py-5 bg-emerald-600 text-slate-950 font-bebas font-black text-xl uppercase tracking-widest rounded-2xl shadow-xl shadow-emerald-900/20 hover:bg-emerald-500 transition-all active:scale-95"
      >
        {buttonLabel}
      </button>
    </motion.div>
  )
}

function TeamSelect({
  label, labelColor, value, options, onChange, placeholder
}: {
  label: string
  labelColor: string
  value: string
  options: TeamOption[]
  onChange: (team: TeamOption) => void
  placeholder: string
}) {
  return (
    <div className="space-y-6">
      <label className={cn(
        'text-[10px] font-bold uppercase tracking-[0.3em] pl-4 flex items-center gap-3',
        labelColor
      )}>
        <Target size={14} /> {label}
      </label>
      <div className="relative group">
        <select
          value={value}
          onChange={e => {
            const opt = options.find(o => o.id === e.target.value)
            if (opt) onChange(opt)
          }}
          className={SELECT_CLS}
        >
          <option value="" disabled className="bg-[#0a1219]">{placeholder}</option>
          {options.map(o => (
            <option key={o.id} value={o.id} className="bg-[#0a1219]">{o.name}</option>
          ))}
        </select>
        <div className="absolute right-10 top-1/2 -translate-y-1/2 pointer-events-none text-slate-600 group-focus-within:text-emerald-500 transition-colors">
          <Search size={24} />
        </div>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function H2HAnalyticsPage() {
  const t = useTranslations('dashboard.analytics.h2h')
  const [teamA, setTeamA] = useState<TeamOption | null>(null)
  const [teamB, setTeamB] = useState<TeamOption | null>(null)
  const { addPick } = useBettingSlip()
  const { locale } = useLocale()

  const { data: h2hData, isLoading } = useSWR<H2HData>(
    teamA && teamB ? ['analytics/h2h', teamA.id, teamB.id] : null,
    ([, a, b]: [string, string | number, string | number]) => analyticsApi.getH2H(a, b)
  )

  const insights: Insight[] = h2hData ? [
    {
      title:   t('insights.types.home_win'),
      desc:    t('insights.types.home_win_desc', { val: Math.round(h2hData.trends.home_advantage * 100) }),
      outcome: 'home_win',
    },
    {
      title:   t('insights.types.dominance'),
      desc:    t('insights.types.dominance_desc'),
      outcome: 'home_win',
    },
  ] : []

  const handleAddPick = (insight: Insight) => {
    addPick({
      match_id: 0,
      pick_type: 'match_result',
      selected_outcome: insight.outcome,
      confidence: 'medium',
      label: insight.title,
    })
    toast.success(t('insights.toast_success'))
  }

  const pct = (n: number, total: number) =>
    total > 0 ? Math.round((n / total) * 100) : 0

  return (
    <div className="min-h-screen bg-[#0a1219] text-slate-400 font-barlow pb-24">
      
      {/* Background Glow */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-emerald-500/[0.03] rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500/[0.02] rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 container max-w-[1400px] mx-auto px-4 lg:px-8 space-y-12 pt-12">
        
        {/* Header */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col xl:flex-row xl:items-end justify-between gap-12 border-b border-slate-800/50 pb-12"
        >
          <div className="space-y-8">
            <div className="flex items-center gap-6">
              <Link
                href="/dashboard"
                className="group flex items-center gap-3 px-5 py-2 bg-slate-900/50 border border-slate-800 rounded-full hover:bg-slate-800 transition-all"
              >
                <ChevronLeft size={16} className="text-slate-500 group-hover:text-emerald-500 transition-colors" />
                <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-slate-500">{t('header.back')}</span>
              </Link>
              <div className="h-px w-20 bg-slate-800" />
              <span className="text-[10px] font-bold uppercase tracking-[0.5em] text-slate-600">{t('header.version')}</span>
            </div>

            <h1 className="text-7xl lg:text-8xl font-bebas text-slate-100 leading-[0.85] tracking-tighter uppercase">
              {t.rich('header.title', {
                br: () => <br />,
                elite: (chunks) => <span className="text-emerald-500 italic">{chunks}</span>
              })}
            </h1>

            <p className="text-slate-500 font-bold text-xl lg:text-2xl leading-relaxed max-w-2xl uppercase tracking-tight">
              {t.rich('header.subtitle', {
                highlight: (chunks) => (
                  <span className="text-slate-200 underline decoration-emerald-500/20 decoration-8 underline-offset-[12px]">
                    {chunks}
                  </span>
                )
              })}
            </p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/50 p-8 rounded-[2.5rem] min-w-[280px] backdrop-blur-md relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500" />
            <div className="space-y-3">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-3">
                <Activity size={14} className="text-emerald-500 animate-pulse" /> {t('header.status.label')}
              </p>
              <p className="text-4xl font-bebas font-black text-slate-100 uppercase tracking-tight">{t('header.status.active')}</p>
            </div>
          </div>
        </motion.header>

        {/* Selectores */}
        <motion.section 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-900/40 border border-slate-800/50 rounded-[3rem] p-12 lg:p-16 backdrop-blur-md relative overflow-hidden group"
        >
          <div className="absolute top-0 left-0 w-2 h-full bg-slate-800" />
          <div className="grid grid-cols-1 md:grid-cols-11 gap-12 items-center">
            <div className="md:col-span-5">
              <TeamSelect
                label={t('selectors.local')}
                labelColor="text-blue-400"
                value={teamA?.id ?? ''}
                options={TEAM_OPTIONS_A}
                onChange={setTeamA}
                placeholder={t('selectors.placeholder')}
              />
            </div>
            <div className="md:col-span-1 flex justify-center">
              <div className="w-20 h-20 bg-slate-950 rounded-[1.5rem] border border-slate-800 flex items-center justify-center text-emerald-500 shadow-2xl rotate-45 group-hover:rotate-[135deg] transition-all duration-1000">
                <Swords size={32} className="-rotate-45 group-hover:-rotate-[135deg] transition-all duration-1000" />
              </div>
            </div>
            <div className="md:col-span-5">
              <TeamSelect
                label={t('selectors.visitor')}
                labelColor="text-rose-400"
                value={teamB?.id ?? ''}
                options={TEAM_OPTIONS_B}
                onChange={setTeamB}
                placeholder={t('selectors.placeholder')}
              />
            </div>
          </div>
        </motion.section>

        {/* Estados */}
        <AnimatePresence mode="wait">
          {isLoading && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-32 flex flex-col items-center gap-8"
            >
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 border-4 border-emerald-500/10 rounded-full" />
                <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              </div>
              <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.4em] animate-pulse">
                {t('states.loading')}
              </p>
            </motion.div>
          )}

          {!isLoading && (!teamA || !teamB) && (
            <motion.div 
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-40 text-center space-y-10"
            >
              <div className="w-40 h-40 bg-slate-900/50 border border-slate-800/50 rounded-[3rem] flex items-center justify-center mx-auto text-slate-700">
                <Dna size={80} className="animate-pulse" />
              </div>
              <p className="text-slate-500 font-bebas font-black text-3xl lg:text-5xl uppercase tracking-tighter max-w-xl mx-auto leading-none">
                {t.rich('states.empty', {
                  highlight: (chunks) => <span className="text-slate-100">{chunks}</span>
                })}
              </p>
            </motion.div>
          )}

          {!isLoading && h2hData && (
            <motion.div 
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-24"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
                
                {/* Columna Principal */}
                <div className="lg:col-span-8 space-y-16">
                  
                  {/* Dominance Matrix */}
                  <div className="bg-slate-900/40 border border-slate-800/50 rounded-[3rem] p-12 lg:p-20 backdrop-blur-md space-y-16 relative overflow-hidden group">
                    <div className="absolute -top-12 -right-12 p-12 opacity-[0.03] pointer-events-none group-hover:opacity-[0.05] transition-opacity duration-700">
                      <TrendingUp size={240} className="text-emerald-500" />
                    </div>
                    
                    <div className="space-y-4 relative z-10">
                      <h3 className="text-5xl font-bebas font-black text-slate-100 flex items-center gap-6 uppercase tracking-tight leading-none">
                        <Sparkles className="text-emerald-500 animate-pulse" size={32} />
                        {t('summary.title')}
                      </h3>
                      <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.4em] pl-16">
                        {t('summary.subtitle')}
                      </p>
                    </div>

                    <div className="space-y-16 relative z-10">
                      {/* Barra de dominancia */}
                      <div className="flex h-24 rounded-[1.5rem] overflow-hidden border-4 border-slate-950 bg-slate-950 shadow-2xl">
                        {[
                          { pct: pct(h2hData.summary.team_a_wins, h2hData.summary.total_matches), cls: 'bg-blue-600/80 text-slate-100' },
                          { pct: pct(h2hData.summary.draws,       h2hData.summary.total_matches), cls: 'bg-slate-800 text-slate-500' },
                          { pct: pct(h2hData.summary.team_b_wins, h2hData.summary.total_matches), cls: 'bg-rose-600/80 text-slate-100' },
                        ].map((seg, i) => (
                          <div
                            key={i}
                            className={cn('flex items-center justify-center font-bebas font-black text-3xl transition-all duration-1000', seg.cls)}
                            style={{ width: `${seg.pct}%` }}
                          >
                            {seg.pct > 10 ? `${seg.pct}%` : ''}
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-3 gap-10">
                        <StatBox
                          value={h2hData.summary.team_a_wins}
                          label={`${h2hData.summary.team_a_name}\n${t('summary.wins')}`}
                          color="text-blue-400"
                        />
                        <div className="pt-8">
                          <StatBox
                            value={h2hData.summary.draws}
                            label={t('summary.draws')}
                            color="text-slate-700"
                          />
                        </div>
                        <StatBox
                          value={h2hData.summary.team_b_wins}
                          label={`${h2hData.summary.team_b_name}\n${t('summary.wins')}`}
                          color="text-rose-400"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Timeline */}
                  <div className="bg-slate-900/40 border border-slate-800/50 rounded-[3rem] p-12 lg:p-16 backdrop-blur-md space-y-12 relative overflow-hidden">
                    <div className="space-y-4">
                      <h3 className="text-4xl font-bebas font-black text-slate-100 flex items-center gap-6 uppercase tracking-tight leading-none">
                        <Calendar className="text-slate-600" size={28} /> {t('recent.title')}
                      </h3>
                      <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.4em] pl-14">
                        {t('recent.subtitle')}
                      </p>
                    </div>

                    <div className="space-y-6">
                      {h2hData.recent_matches.map((match, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className="flex flex-col md:flex-row items-center justify-between p-8 bg-slate-950/40 rounded-[2rem] border border-slate-800/50 hover:border-emerald-500/30 transition-all duration-500 group/row"
                        >
                          <div className="text-[10px] font-bold text-slate-600 uppercase tracking-widest w-32 mb-4 md:mb-0">
                            {new Date(match.date).toLocaleDateString(locale, {
                              day: '2-digit', month: 'short', year: 'numeric'
                            })}
                          </div>
                          <div className={cn(
                            'flex-1 text-center md:text-right font-bebas font-black text-2xl uppercase tracking-tight transition-colors',
                            match.winner === match.home_team ? 'text-emerald-400' : 'text-slate-600'
                          )}>
                            {match.home_team}
                          </div>
                          <div className="px-10 py-3 mx-8 bg-slate-900 text-slate-200 border border-slate-800 rounded-2xl text-4xl font-bebas font-black tracking-tighter shadow-xl group-hover/row:bg-emerald-600 group-hover/row:text-slate-950 transition-colors">
                            {match.score}
                          </div>
                          <div className={cn(
                            'flex-1 text-center md:text-left font-bebas font-black text-2xl uppercase tracking-tight transition-colors',
                            match.winner === match.away_team ? 'text-emerald-400' : 'text-slate-600'
                          )}>
                            {match.away_team}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Sidebar */}
                <aside className="lg:col-span-4 space-y-12">
                  
                  {/* Insights IA */}
                  <div className="bg-slate-900/60 border border-emerald-500/20 rounded-[3rem] p-10 backdrop-blur-md relative overflow-hidden space-y-10">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 -translate-y-1/2 translate-x-1/2 rounded-full blur-[100px]" />
                    <div className="space-y-4 relative z-10">
                      <h3 className="flex items-center gap-4 text-emerald-500 font-bebas font-black text-4xl uppercase tracking-tight">
                        <Zap size={32} className="fill-emerald-500" /> {t('insights.title')}
                      </h3>
                      <p className="text-[10px] font-bold uppercase text-slate-600 tracking-[0.4em]">
                        {t('insights.version')}
                      </p>
                    </div>
                    <div className="space-y-8 relative z-10">
                      {insights.map((insight, idx) => (
                        <InsightCard key={idx} insight={insight} onAdd={handleAddPick} buttonLabel={t('insights.add_button')} />
                      ))}
                    </div>
                  </div>

                  {/* Métricas Avanzadas */}
                  <div className="bg-slate-900/40 border border-slate-800/50 rounded-[2.5rem] p-10 backdrop-blur-md relative overflow-hidden space-y-10">
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500/50" />
                    <h3 className="text-2xl font-bebas font-black text-slate-200 uppercase tracking-tight flex items-center gap-4">
                      <Activity size={24} className="text-blue-400" /> {t('metrics.title')}
                    </h3>
                    <div className="space-y-8">
                      <MetricRow
                        label={t('metrics.avg_home')}
                        value={h2hData.summary.team_a_avg_goals.toFixed(2)}
                        icon={TrendingUp}
                        iconClass="text-emerald-500"
                      />
                      <MetricRow
                        label={t('metrics.avg_away')}
                        value={h2hData.summary.team_b_avg_goals.toFixed(2)}
                        icon={TrendingUp}
                        iconClass="text-rose-400"
                      />
                      <div className="p-6 bg-slate-950/50 rounded-2xl flex items-center justify-between border border-slate-800/50">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                          {t('metrics.trend_label')}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-400 uppercase flex items-center gap-2">
                          <ArrowUpRight size={14} className="animate-bounce" /> {t('metrics.trend_up')}
                        </span>
                      </div>
                    </div>
                  </div>
                </aside>
              </div>

              {/* Disclaimer */}
              <section className="pb-24">
                <div className="bg-slate-900/30 border border-slate-800/50 rounded-[3rem] p-12 lg:p-16 relative overflow-hidden group">
                  <div className="flex flex-col md:flex-row items-center gap-12">
                    <div className="w-24 h-24 bg-slate-900 border border-slate-800 rounded-3xl flex items-center justify-center text-slate-700 shadow-xl group-hover:scale-110 group-hover:text-emerald-500 transition-all duration-700">
                      <ShieldCheck size={48} />
                    </div>
                    <div className="space-y-4 text-center md:text-left">
                      <h4 className="text-4xl font-bebas font-black text-slate-200 uppercase tracking-tight leading-none">
                        {t('audit.title')}
                      </h4>
                      <p className="text-slate-500 font-bold text-xs lg:text-sm uppercase leading-relaxed tracking-[0.3em]">
                        {t.rich('audit.desc', {
                          highlight: (chunks) => <span className="text-slate-300">{chunks}</span>,
                          elite: (chunks) => <span className="text-emerald-500 italic">{chunks}</span>
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
