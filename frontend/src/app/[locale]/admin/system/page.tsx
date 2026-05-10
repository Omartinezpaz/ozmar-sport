'use client'

import { useState, useEffect, useMemo } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { RefreshCw, Cpu, Database, ShieldAlert, Terminal, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { useT } from '@/hooks/useTranslations'

// ─── Tipos ────────────────────────────────────────────────────────────────────

type QueueStats = {
  pending_tasks: number
  status: string
}

type Worker = {
  name: string
  status: string
}

type HealthData = {
  queues: Record<string, QueueStats>
  workers: Worker[]
}

type LogEntry = {
  level: 'INFO' | 'WARN' | 'ERROR'
  time: string
  msg: string
}

type SyncAction = {
  label: string
  endpoint: string
}

// ─── Constantes ───────────────────────────────────────────────────────────────

const SYNC_ACTIONS: SyncAction[] = [
  { label: 'Forzar Sincronización Marcadores', endpoint: 'live-scores' },
  { label: 'Procesar Quinielas Pendientes',    endpoint: 'quinielas'   },
]

const MOCK_LOGS: LogEntry[] = [
  { level: 'INFO', time: '2026-04-26 18:57:01', msg: 'NODO_CENTRAL INICIADO CORRECTAMENTE' },
  { level: 'INFO', time: '2026-04-26 18:57:05', msg: 'SYNC_LIVE_SCORES COMPLETADO EXITOSAMENTE (0.4S)' },
  { level: 'WARN', time: '2026-04-26 18:58:12', msg: 'LATENCIA ELEVADA DETECTADA EN API_LIVESCORE' },
]

const LOG_COLOR: Record<LogEntry['level'], string> = {
  INFO:  'text-primary',
  WARN:  'text-amber-500',
  ERROR: 'text-rose-500',
}

// ─── Sub-componentes ──────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const isHealthy = status === 'healthy' || status === 'online'
  return (
    <div className="flex items-center gap-3">
      <div className={cn(
        'w-2 h-2 rounded-full animate-pulse',
        isHealthy ? 'bg-primary shadow-[0_0_8px_rgba(16,185,129,0.4)]' : 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]'
      )} />
      <span className={cn(
        'text-[10px] font-black uppercase tracking-widest',
        isHealthy ? 'text-primary' : 'text-rose-500'
      )}>
        {status}
      </span>
    </div>
  )
}

function SectionCard({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-[#0a1219] border border-border p-10 space-y-10 relative overflow-hidden rounded-2xl group hover:border-slate-700 transition-all duration-500"
    >
      <div className="absolute inset-0 bg-oz-grid opacity-5 pointer-events-none" />
      {children}
    </motion.section>
  )
}

function SectionTitle({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <h3 className="text-3xl font-bebas font-black text-slate-300 tracking-tight uppercase flex items-center gap-3 relative z-10">
      <Icon size={18} className="text-primary" />
      {label}
    </h3>
  )
}

function RowSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {[1, 2, 3].map(i => (
        <div key={i} className="h-10 bg-white/5 rounded-lg" />
      ))}
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminSystemPage() {
  const t = useT('admin')
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])

  const { data: health, isLoading } = useQuery<HealthData>({
    queryKey: ['admin', 'health', 'celery'],
    queryFn: async () => {
      const { data } = await api.get('/api/v1/admin/health/celery')
      return data
    },
    refetchInterval: 10_000,
    enabled: mounted,
  })

  const triggerSync = useMutation({
    mutationFn: (endpoint: string) =>
      api.post('/api/v1/admin/health/trigger-sync', { endpoint }),
  })

  const queueEntries = useMemo(
    () => Object.entries(health?.queues ?? {}),
    [health?.queues]
  )

  return (
    <div className="space-y-16 animate-in fade-in duration-700">

      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 bg-white/5 p-12 -mx-12 -mt-12 border-b border-border relative overflow-hidden">
        <div className="absolute inset-0 bg-oz-grid opacity-10 pointer-events-none" />
        <div className="space-y-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-primary rounded-full shadow-[0_0_10px_rgba(16,185,129,1)]" />
            <span className="text-[10px] font-black uppercase tracking-[0.5em] text-primary">
              {t('system.header.subtitle')}
            </span>
          </div>
          <h1 
            className="text-6xl md:text-8xl font-bebas font-black text-slate-300 leading-none uppercase tracking-tighter"
            dangerouslySetInnerHTML={{ __html: t('system.header.title') }}
          />
        </div>

        <div className="flex items-center gap-6 pb-2 relative z-10">
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t('system.header.global_status')}</p>
            <p className="text-sm font-bold text-slate-300">{t('system.header.synchronized')}</p>
          </div>
          <div className="w-px h-10 bg-border" />
          <ShieldAlert className="text-primary/40 animate-pulse" size={24} />
        </div>
      </header>

      {/* Tres columnas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* Colas */}
        <SectionCard delay={0}>
          <div className="flex items-center justify-between relative z-10">
            <SectionTitle icon={Cpu} label={t('system.queues.title')} />
            <Zap size={14} className="text-slate-700 group-hover:text-primary transition-colors" />
          </div>
          <div className="space-y-6 relative z-10">
            {isLoading ? <RowSkeleton /> : queueEntries.map(([name, stats]) => (
              <div key={name} className="flex items-center justify-between py-5 border-b border-border/50 last:border-0 group/item">
                <span className="text-[11px] font-black uppercase tracking-widest text-slate-500 group-hover/item:text-slate-300 transition-colors">
                  {name}
                </span>
                <div className="flex items-center gap-6">
                  <span className="text-[10px] font-bold text-slate-500">{stats.pending_tasks} {t('system.queues.tasks')}</span>
                  <StatusBadge status={stats.status} />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Workers */}
        <SectionCard delay={0.1}>
          <SectionTitle icon={Database} label={t('system.workers.title')} />
          <div className="space-y-6 relative z-10">
            {isLoading ? <RowSkeleton /> : health?.workers.map(w => (
              <div key={w.name} className="flex items-center justify-between py-5 border-b border-border/50 last:border-0 group/item">
                <span className="text-[11px] font-black uppercase tracking-widest text-slate-500 group-hover/item:text-slate-300 truncate max-w-[120px] transition-colors">
                  {w.name}
                </span>
                <StatusBadge status={w.status} />
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Control manual */}
        <SectionCard delay={0.2}>
          <SectionTitle icon={RefreshCw} label={t('system.control.title')} />
          <div className="space-y-4 relative z-10">
            {SYNC_ACTIONS.map(action => (
              <button
                key={action.endpoint}
                onClick={() => triggerSync.mutate(action.endpoint)}
                disabled={triggerSync.isPending}
                className="w-full text-left p-8 border border-border bg-white/[0.01] hover:border-primary hover:bg-primary/5 text-slate-500 hover:text-primary transition-all group/btn rounded-xl disabled:opacity-40"
              >
                <div className="text-[10px] font-black uppercase tracking-widest mb-3">
                  {action.endpoint === 'live-scores' ? t('system.control.sync_scores') : t('system.control.process_quinielas')}
                </div>
                <div className="w-8 h-px bg-border group-hover/btn:w-16 group-hover/btn:bg-primary transition-all duration-500" />
              </button>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Logs */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3 }}
        className="bg-[#0a1219] border border-border p-12 relative overflow-hidden rounded-2xl"
      >
        <div className="absolute inset-0 bg-oz-grid opacity-5 pointer-events-none" />

        <div className="flex items-center justify-between mb-12 relative z-10">
          <h3 className="text-4xl font-bebas font-black text-slate-300 tracking-tight uppercase flex items-center gap-4">
            <Terminal size={24} className="text-rose-500" />
            {t('system.logs.title')}
          </h3>
          <div className="flex items-center gap-4 px-4 py-2 bg-rose-500/10 border border-rose-500/20 rounded-lg">
            <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-rose-500">{t('system.logs.live')}</span>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-border p-10 font-mono text-[11px] text-slate-400 space-y-4 leading-relaxed uppercase tracking-wider relative z-10 rounded-xl">
          {MOCK_LOGS.map((log, i) => (
            <div key={i} className="flex gap-6 hover:bg-white/5 p-2 rounded-lg transition-colors">
              <span className={cn('font-black min-w-[50px]', LOG_COLOR[log.level])}>
                [{log.level}]
              </span>
              <span className="text-slate-500">{log.time}</span>
              <span className="text-slate-300">{log.msg}</span>
            </div>
          ))}
          <div className="pt-4 border-t border-border/50 flex items-center gap-2">
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
            <span className="text-slate-600 animate-pulse">{t('system.logs.waiting')}</span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
