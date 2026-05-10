'use client'

import {
  CheckCircle2, XCircle, Activity,
  ShieldCheck, TrendingUp, TrendingDown,
  Zap, Lock, ArrowUpRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { useLocale } from '@/hooks/useTranslations'

// ─── Tipos ────────────────────────────────────────────────────────────────────

type PickStatus = 'won' | 'lost' | 'pending'

interface AuditPick {
  id:           string
  match:        string
  competition:  string
  date:         string
  pick:         string
  odds:         number
  stake:        number
  status:       PickStatus
  pnl:          number
  is_verified:  boolean
}

type StatusConfig = {
  icon:  React.ElementType
  label: string
  cls:   string
  pulse: boolean
}

// ─── Datos mock ───────────────────────────────────────────────────────────────

const MOCK_PICKS: AuditPick[] = [
  { id: '1', match: 'Real Madrid vs FC Barcelona', competition: 'LaLiga EA',      date: '2026-04-25T20:00:00Z', pick: 'Local Win',      odds: 1.95, stake: 2, status: 'won',     pnl:  1.9, is_verified: true },
  { id: '2', match: 'Man City vs Arsenal',         competition: 'Premier League', date: '2026-04-26T15:30:00Z', pick: 'Over 2.5 Goals', odds: 1.80, stake: 3, status: 'won',     pnl:  2.4, is_verified: true },
  { id: '3', match: 'Bayern vs Dortmund',          competition: 'Bundesliga',     date: '2026-04-26T17:30:00Z', pick: 'BTTS Yes',       odds: 1.65, stake: 5, status: 'lost',    pnl: -5.0, is_verified: true },
  { id: '4', match: 'Liverpool vs Villa',          competition: 'Premier League', date: '2026-04-27T19:00:00Z', pick: 'Away +1.5',      odds: 2.10, stake: 1, status: 'pending', pnl:  0,   is_verified: true },
]

const TABLE_HEADERS: { label: string; align?: string }[] = [
  { label: 'Fecha Operación'  },
  { label: 'Partido Estrategia' },
  { label: 'Cuota Alpha',   align: 'text-center' },
  { label: 'Stake',         align: 'text-center' },
  { label: 'Estado',        align: 'text-center' },
  { label: 'PnL Unidades',  align: 'text-right'  },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STATUS_MAP: Record<PickStatus, StatusConfig> = {
  won: {
    icon:  CheckCircle2,
    label: 'Won Certified',
    cls:   'bg-primary/5 text-primary border-primary/10',
    pulse: false,
  },
  lost: {
    icon:  XCircle,
    label: 'Loss Registered',
    cls:   'bg-rose-50 text-rose-500 border-rose-100',
    pulse: false,
  },
  pending: {
    icon:  Activity,
    label: 'Live Sincro',
    cls:   'bg-slate-50 text-slate-400 border-slate-200',
    pulse: true,
  },
}

const pnlColor = (pnl: number) =>
  pnl > 0 ? 'text-primary' : pnl < 0 ? 'text-rose-500' : 'text-slate-400'

// ─── Sub-componentes ──────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: PickStatus }) {
  const { icon: Icon, label, cls, pulse } = STATUS_MAP[status]
  return (
    <div className={cn(
      'flex items-center gap-2 px-4 py-2 border rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-sm',
      cls, pulse && 'animate-pulse'
    )}>
      <Icon size={16} /> {label}
    </div>
  )
}

function PnlCell({ pnl }: { pnl: number }) {
  return (
    <div className={cn('font-display font-black text-3xl flex items-center justify-end gap-3', pnlColor(pnl))}>
      {pnl > 0 && <TrendingUp  size={24} />}
      {pnl < 0 && <TrendingDown size={24} />}
      {pnl > 0 ? '+' : ''}{pnl.toFixed(1)}U
    </div>
  )
}

// ─── Componente ───────────────────────────────────────────────────────────────

export default function AuditLogTable() {
  const { locale } = useLocale()

  const fmtDate = (iso: string) =>
    new Date(iso)
      .toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' })
      .toUpperCase()

  return (
    <div className="bg-white border border-slate-200 rounded-[3rem] p-12 shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-700 space-y-12 relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/[0.01] rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-10 pb-12 border-b border-slate-100 relative z-10">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-900 text-primary flex items-center justify-center rounded-2xl shadow-xl">
              <ShieldCheck size={24} className="animate-pulse" />
            </div>
            <div className="h-px w-12 bg-slate-100" />
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">
              Certified Audit Log v5.0
            </p>
          </div>
          <h2 className="text-5xl font-display font-black text-slate-900 uppercase tracking-tight leading-none">
            Log de <span className="text-primary italic">Auditoría</span>
          </h2>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-6 py-3 rounded-2xl">
            <Lock size={14} className="text-slate-400" />
            <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500">
              Transparencia Encriptada
            </span>
          </div>
          <div className="flex items-center gap-4 bg-slate-900 text-white px-10 py-5 rounded-2xl shadow-2xl shadow-slate-200">
            <Zap size={18} className="text-primary" />
            <span className="text-[11px] font-black uppercase tracking-[0.4em]">99.9% Fidelidad</span>
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto relative z-10 rounded-[2rem] border border-slate-100 bg-white">
        <table className="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-100">
              {TABLE_HEADERS.map(({ label, align }) => (
                <th key={label} className={cn(
                  'px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]',
                  align
                )}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {MOCK_PICKS.map((pick, idx) => (
              <motion.tr
                key={pick.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="group/row hover:bg-slate-50/50 transition-all duration-300"
              >
                {/* Fecha */}
                <td className="px-10 py-8">
                  <div className="flex items-center gap-5">
                    <div className="w-1.5 h-1.5 bg-slate-200 rounded-full group-hover/row:bg-primary transition-colors" />
                    <span className="text-sm font-black text-slate-500 font-display tracking-widest">
                      {fmtDate(pick.date)}
                    </span>
                  </div>
                </td>

                {/* Partido */}
                <td className="px-8 py-8">
                  <div className="flex flex-col gap-2">
                    <span className="text-2xl font-display font-black text-slate-900 uppercase leading-none group-hover/row:text-primary transition-colors">
                      {pick.match}
                    </span>
                    <div className="flex items-center gap-4">
                      <span className="text-[9px] font-black text-white bg-slate-900 px-3 py-1 rounded-lg tracking-widest">
                        {pick.pick}
                      </span>
                      <div className="w-1 h-1 bg-slate-300 rounded-full" />
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]">
                        {pick.competition}
                      </span>
                    </div>
                  </div>
                </td>

                {/* Cuota */}
                <td className="px-6 py-8 text-center">
                  <div className="inline-flex flex-col items-center gap-1">
                    <span className="font-display font-black text-2xl text-slate-900 italic">
                      @{pick.odds.toFixed(2)}
                    </span>
                    <div className="h-0.5 w-8 bg-slate-100 rounded-full" />
                  </div>
                </td>

                {/* Stake */}
                <td className="px-6 py-8 text-center">
                  <span className="text-base font-display font-black text-slate-600 tracking-widest">
                    {pick.stake}U
                  </span>
                </td>

                {/* Estado */}
                <td className="px-6 py-8 text-center">
                  <div className="flex justify-center">
                    <StatusBadge status={pick.status} />
                  </div>
                </td>

                {/* PnL */}
                <td className="px-10 py-8 text-right">
                  <PnlCell pnl={pick.pnl} />
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-10 relative z-10 border-t border-slate-50 pt-12">
        <div className="flex items-center gap-6">
          <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center text-slate-400">
            <ShieldCheck size={20} />
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest">
              Sistema Auditado — Full Transparency
            </p>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
              Verificado por el protocolo de confianza Ozmar Sport
            </p>
          </div>
        </div>

        <button className="flex items-center gap-6 px-16 py-6 bg-slate-900 text-white rounded-3xl font-display font-black text-xl tracking-widest hover:bg-primary transition-all shadow-2xl shadow-slate-200 group/more active:scale-95">
          Cargar Historial Alfa
          <ArrowUpRight size={24} className="group-hover/more:translate-x-1 group-hover/more:-translate-y-1 transition-transform" />
        </button>
      </div>
    </div>
  )
}
