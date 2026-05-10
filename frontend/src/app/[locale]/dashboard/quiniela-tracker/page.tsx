'use client'

import React from 'react'
import { useAuthStore } from '@/hooks/useAuth'
import BettingSlipTracker from '@/components/betting/BettingSlipTracker'
import { Trophy, TrendingUp, Target, Wallet, ArrowUpRight, BarChart3 } from 'lucide-react'
import useSWR from 'swr'
import { apiClient } from '@/lib/api'
import { cn } from '@/lib/utils'
import { useT } from '@/hooks/useTranslations'

// ─── Tipos ────────────────────────────────────────────────────────────────────

type RoiData = {
  roi:         number
  accuracy:    number
  total_picks: number
  won:         number
  total_pnl:   number
}

type StatDef = {
  label: string
  value: string | number
  icon:  React.ElementType
  color: string
}

// ─── Constantes ───────────────────────────────────────────────────────────────

const fetcher = (url: string): Promise<RoiData> =>
  apiClient.get(url).then(r => r.data.data)

// ─── Sub-componentes ──────────────────────────────────────────────────────────

function KpiBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-white border border-slate-200 p-8 rounded-[2.5rem] min-w-[200px] shadow-sm hover:shadow-xl transition-all duration-500">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">{label}</p>
      <p className={cn('text-6xl font-display font-black leading-none', color)}>{value}</p>
    </div>
  )
}

function StatCard({ stat }: { stat: StatDef }) {
  return (
    <div className="bg-white p-10 border border-slate-200 rounded-[3rem] hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-700 group relative overflow-hidden">
      <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-100 transition-opacity">
        <stat.icon size={24} className={stat.color} />
      </div>
      <div className="flex flex-col gap-6">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">{stat.label}</span>
        <p className="text-5xl font-display font-black text-slate-900 tracking-tight">{stat.value}</p>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function QuinielaTrackerPage() {
  const t = useT('dashboard')
  const { data: roi } = useSWR<RoiData>('/betting/roi', fetcher)

  const roiValue  = roi?.roi ?? 0
  const roiLabel  = `${roiValue > 0 ? '+' : ''}${roiValue}%`
  const roiColor  = roiValue >= 0 ? 'text-primary' : 'text-red-500'

  const stats: StatDef[] = [
    { label: t('tracker.stats.total_picks'),        value: roi?.total_picks ?? 0,       icon: BarChart3,  color: 'text-blue-500'  },
    { label: t('tracker.stats.wins_confirmed'), value: roi?.won ?? 0,             icon: Trophy,     color: 'text-amber-500' },
    { label: t('tracker.stats.net_profit'),  value: `${roi?.total_pnl ?? 0}U`,   icon: Wallet,     color: 'text-primary'   },
    { label: t('tracker.stats.audit_level'), value: t('tracker.stats.alpha_elite'),               icon: TrendingUp, color: 'text-slate-900' },
  ]

  return (
    <div className="space-y-16 lg:space-y-24 pb-24 font-body bg-white min-h-screen pt-32">

      {/* Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-slate-50/30" />
        <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-primary/[0.02] rounded-full blur-[150px]" />
      </div>

      {/* Header */}
      <section className="relative z-10 px-6 pb-20 border-b border-slate-100">
        <div className="container max-w-[1400px] mx-auto">
          <header className="flex flex-col xl:flex-row xl:items-end justify-between gap-16">
            <div className="space-y-10 max-w-4xl">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3 px-5 py-2 bg-slate-100 border border-slate-200 rounded-full shadow-sm group">
                  <Target size={16} className="text-primary animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600 group-hover:text-primary transition-colors">
                    {t('tracker.badge')}
                  </span>
                </div>
                <div className="h-px w-20 bg-slate-100" />
                <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">
                  {t('tracker.audit_badge')}
                </span>
              </div>

              <h1 className="text-h1 text-slate-900 leading-[0.9] tracking-tighter uppercase font-black">
                {t.rich('tracker.title', {
                  primary: (chunks) => <span className="text-primary italic">{chunks}</span>
                })}
              </h1>

              <p className="text-slate-400 font-medium text-xl lg:text-3xl leading-relaxed max-w-3xl">
                {t.rich('tracker.subtitle', {
                  elite: (chunks) => <span className="text-slate-900 font-black underline decoration-primary/20 decoration-8 underline-offset-[12px]">{chunks}</span>
                })}
              </p>
            </div>

            <div className="flex flex-wrap gap-8">
              <KpiBox label={t('tracker.roi_consolidated')} value={roiLabel}                       color={roiColor}      />
              <KpiBox label={t('tracker.ia_accuracy')}     value={`${roi?.accuracy ?? 0}%`}       color="text-slate-900" />
            </div>
          </header>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="relative z-10 px-6">
        <div className="container max-w-[1400px] mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {stats.map(stat => <StatCard key={stat.label} stat={stat} />)}
          </div>
        </div>
      </section>

      {/* Historial */}
      <section className="relative z-10 px-6 pt-24 pb-20">
        <div className="container max-w-[1400px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-10 mb-16 px-4">
            <div className="flex items-center gap-6">
              <div className="w-2 h-10 bg-primary rounded-full shadow-[0_0_15px_rgba(29,158,117,0.5)]" />
              <h2 className="text-4xl lg:text-5xl font-display font-black text-slate-900 uppercase tracking-tight">
                {t.rich('tracker.history.title', {
                  primary: (chunks) => <span className="text-primary italic">{chunks}</span>
                })}
              </h2>
            </div>
            <div className="flex items-center gap-4 bg-slate-50 border border-slate-100 rounded-2xl px-8 py-4 shadow-sm">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {t('tracker.history.time_filter')}
              </span>
              <button className="bg-white text-slate-900 border border-slate-200 hover:bg-primary hover:text-white px-5 py-2 rounded-xl transition-all font-black text-[10px] tracking-widest uppercase">
                {t('tracker.history.last_month_cycle')}
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-[4rem] p-4 lg:p-8 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-1000">
            <BettingSlipTracker />
          </div>
        </div>
      </section>

      {/* CTA Export */}
      <section className="px-6 pb-24">
        <div className="container max-w-[1400px] mx-auto">
          <div className="bg-slate-900 rounded-[4rem] p-16 lg:p-24 relative overflow-hidden group shadow-2xl border border-slate-800">
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/[0.05] rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />

            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-16">
              <div className="space-y-6 text-center md:text-left">
                <h4 className="text-6xl font-display font-black text-white uppercase tracking-tight leading-none">
                  {t('tracker.export.title')}
                </h4>
                <p className="text-slate-400 font-medium text-xl lg:text-2xl max-w-2xl">
                  {t('tracker.export.desc')}
                </p>
              </div>
              <button className="h-24 px-16 bg-primary text-white font-display font-black text-3xl tracking-widest rounded-3xl flex items-center justify-center gap-8 shadow-2xl shadow-primary/30 hover:bg-white hover:text-slate-900 transition-all active:scale-95 group/btn uppercase">
                {t('tracker.export.button')}
                <ArrowUpRight size={40} className="group-hover/btn:translate-x-2 group-hover/btn:-translate-y-2 transition-transform duration-500" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
