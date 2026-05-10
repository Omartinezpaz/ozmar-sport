'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { useT } from '@/hooks/useTranslations'
import { useAdminAudit } from '@/hooks/useAdminAudit'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Legend, ReferenceLine
} from 'recharts'
import { motion, AnimatePresence } from 'framer-motion'
import { RefreshCw, TrendingUp, AlertTriangle, Target, DollarSign, ArrowUpRight, Sparkles, Activity } from 'lucide-react'
import type { ComponentType } from 'react'

// ─── Tipos ────────────────────────────────────────────────────────────────────

type Trend = 'up' | 'down'

type StatCardProps = {
  title: string
  value: string
  desc: string
  icon: ComponentType<{ size?: string | number; className?: string }>
  trend: Trend
  delay?: number
  t: any
}

// ─── Componentes Atómicos ─────────────────────────────────────────────────────

const StatCard = ({ title, value, desc, icon: Icon, trend, delay = 0, t }: StatCardProps) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    className="bg-[#0a1219] border border-border p-8 group hover:border-primary transition-all duration-500 shadow-2xl relative overflow-hidden rounded-2xl"
  >
    <div className="absolute inset-0 bg-oz-grid opacity-5 pointer-events-none" />
    
    <div className="flex justify-between items-start mb-8 relative z-10">
      <div className="w-12 h-12 bg-white/5 border border-border flex items-center justify-center text-slate-400 group-hover:bg-primary group-hover:text-slate-950 group-hover:border-primary transition-all duration-500 rounded-xl">
        <Icon size={20} />
      </div>
      <div className={cn(
        "flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold tracking-widest uppercase",
        trend === 'up' ? "text-emerald-500 bg-emerald-500/10" : "text-rose-500 bg-rose-500/10"
      )}>
        {trend === 'up' ? <ArrowUpRight size={12} /> : <TrendingUp size={12} className="rotate-180" />}
        {trend === 'up' ? t('audit.trends.optimal') : t('audit.trends.risk')}
      </div>
    </div>

    <div className="space-y-1 relative z-10">
      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 group-hover:text-slate-400 transition-colors">
        {title}
      </span>
      <h3 className="text-4xl font-bebas font-black text-slate-300 tracking-tight leading-none group-hover:text-white transition-colors">
        {value}
      </h3>
      <p className="text-[9px] font-bold uppercase tracking-widest text-slate-600 mt-2">{desc}</p>
    </div>
  </motion.div>
)

const ChartCard = ({ title, icon: Icon, children, delay = 0 }: { title: string, icon: any, children: React.ReactNode, delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay, duration: 0.6 }}
    className="bg-[#0a1219] border border-border p-10 shadow-2xl rounded-2xl relative overflow-hidden"
  >
    <div className="absolute inset-0 bg-oz-grid opacity-5 pointer-events-none" />
    <div className="flex items-center justify-between mb-10 relative z-10">
      <div className="flex items-center gap-4">
        <div className="w-1 h-8 bg-primary rounded-full" />
        <h3 className="text-3xl font-bebas font-black text-slate-300 tracking-tight uppercase flex items-center gap-3">
          <Icon size={20} className="text-primary" />
          {title}
        </h3>
      </div>
      <div className="flex gap-2">
         {[1,2,3].map(i => <div key={i} className="w-1 h-1 bg-border rounded-full" />)}
      </div>
    </div>
    <div className="relative z-10 h-[320px]">
      {children}
    </div>
  </motion.div>
)

// ─── Main Page ───────────────────────────────────────────────────────────────

import { cn } from '@/lib/utils'

export default function AdminAuditPage() {
  const [mounted, setMounted] = useState(false)
  const [params, setParams] = useState({ date_from: '2026-04-01', force_refresh: false })
  const { kpis, outliers, isLoading } = useAdminAudit(params)
  const t = useT('admin')

  useEffect(() => { setMounted(true) }, [])

  const handleRefresh = () => {
    setParams(p => ({ ...p, force_refresh: true }))
    setTimeout(() => setParams(p => ({ ...p, force_refresh: false })), 500)
  }

  const latest = useMemo(() => kpis[0] || {}, [kpis])

  if (!mounted) return null

  return (
    <div className="space-y-16 animate-in fade-in duration-700">
      {/* Header Elite - DARK SEGMENT */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 bg-white/5 p-12 -mx-12 -mt-12 border-b border-border relative overflow-hidden">
        <div className="absolute inset-0 bg-oz-grid opacity-10 pointer-events-none" />
        <div className="space-y-4 relative z-10">
          <div className="flex items-center gap-3">
             <div className="w-2 h-2 bg-primary rounded-full shadow-[0_0_10px_rgba(16,185,129,1)]" />
             <span className="text-[10px] font-black uppercase tracking-[0.5em] text-primary">{t('audit.header.subtitle')}</span>
          </div>
          <h1 
            className="text-6xl md:text-8xl font-bebas font-black text-slate-300 leading-none uppercase tracking-tighter"
            dangerouslySetInnerHTML={{ __html: t('audit.header.title') }}
          />
        </div>

        <button 
          onClick={handleRefresh}
          disabled={isLoading}
          className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.3em] text-slate-300 hover:text-primary transition-all group pb-2 relative z-10 disabled:opacity-50"
        >
          <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
          <span>{isLoading ? t('audit.header.syncing') : t('audit.header.refresh')}</span>
          <div className="w-8 h-px bg-slate-500 group-hover:w-12 group-hover:bg-primary transition-all duration-500" />
        </button>
      </header>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard 
          title={t('audit.kpis.accuracy.title')} 
          value={`${latest.accuracy_pct || 0}%`} 
          desc={t('audit.kpis.accuracy.desc')}
          icon={Target}
          trend={latest.accuracy_pct >= 55 ? 'up' : 'down'}
          delay={0.1}
          t={t}
        />
        <StatCard 
          title={t('audit.kpis.brier.title')} 
          value={latest.avg_brier_score?.toFixed(4) || '0.0000'} 
          desc={t('audit.kpis.brier.desc')}
          icon={Activity}
          trend={latest.avg_brier_score < 0.25 ? 'up' : 'down'}
          delay={0.2}
          t={t}
        />
        <StatCard 
          title={t('audit.kpis.calibration.title')} 
          value={latest.avg_calibration_error?.toFixed(4) || '0.0000'} 
          desc={t('audit.kpis.calibration.desc')}
          icon={AlertTriangle}
          trend={latest.avg_calibration_error < 0.15 ? 'up' : 'down'}
          delay={0.3}
          t={t}
        />
        <StatCard 
          title={t('audit.kpis.pnl.title')} 
          value={`${latest.avg_pnl_unit > 0 ? '+' : ''}${latest.avg_pnl_unit || 0}`} 
          desc={t('audit.kpis.pnl.desc')}
          icon={DollarSign}
          trend={latest.avg_pnl_unit > 0 ? 'up' : 'down'}
          delay={0.4}
          t={t}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartCard title={t('audit.charts.accuracy_evolution')} icon={TrendingUp} delay={0.5}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={[...kpis].reverse()}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
              <XAxis 
                dataKey="audit_date" 
                stroke="#475569" 
                fontSize={10} 
                tickFormatter={(val) => val.split('-').slice(1).join('/')}
                axisLine={false}
                tickLine={false}
              />
              <YAxis stroke="#475569" fontSize={10} domain={[0, 100]} axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0a1219', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '10px' }}
                itemStyle={{ color: '#10b981', fontWeight: 'bold' }}
              />
              <ReferenceLine y={55} stroke="#ef4444" strokeDasharray="5 5" label={{ value: t('audit.charts.benchmark'), position: 'insideTopRight', fill: '#ef4444', fontSize: 8, fontWeight: 'bold' }} />
              <Line 
                type="monotone" 
                dataKey="accuracy_pct" 
                stroke="#10b981" 
                strokeWidth={4} 
                dot={false}
                activeDot={{ r: 6, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }} 
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title={t('audit.charts.brier_vs_calibration')} icon={Activity} delay={0.6}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[...kpis].reverse()}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
              <XAxis 
                dataKey="audit_date" 
                stroke="#475569" 
                fontSize={10} 
                tickFormatter={(val) => val.split('-').slice(1).join('/')}
                axisLine={false}
                tickLine={false}
              />
              <YAxis stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0a1219', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '10px' }}
              />
              <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'black', textTransform: 'uppercase', letterSpacing: '0.1em' }} />
              <Bar dataKey="avg_brier_score" fill="#3b82f6" radius={[4, 4, 0, 0]} name={t('audit.charts.brier')} barSize={12} />
              <Bar dataKey="avg_calibration_error" fill="#f59e0b" radius={[4, 4, 0, 0]} name={t('audit.charts.calibration')} barSize={12} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Outliers Section */}
      <div className="bg-[#0a1219] border border-border p-12 shadow-2xl rounded-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-oz-grid opacity-5 pointer-events-none" />
        <div className="flex items-center justify-between mb-12 relative z-10">
          <div className="space-y-1">
             <h3 className="text-4xl font-bebas font-black text-slate-300 tracking-tight uppercase">{t('audit.outliers.title')}</h3>
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t('audit.outliers.subtitle')}</p>
          </div>
          <Sparkles className="text-primary/20" size={32} />
        </div>

        <div className="overflow-x-auto relative z-10">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border">
                {['match', 'pick', 'real', 'brier', 'calibration'].map((h) => (
                  <th key={h} className="px-6 py-6 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">{t(`audit.outliers.headers.${h}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {outliers.map((o: any, idx: number) => (
                <motion.tr 
                  key={o.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + (idx * 0.05) }}
                  className="hover:bg-white/[0.02] transition-colors group"
                >
                  <td className="px-6 py-8">
                    <span className="text-sm font-bold text-slate-300 group-hover:text-white transition-colors">{o.match_name}</span>
                  </td>
                  <td className="px-6 py-8">
                    <span className="text-[10px] font-black px-3 py-1 bg-white/5 border border-border text-slate-400 rounded uppercase">{o.predicted_outcome}</span>
                  </td>
                  <td className="px-6 py-8">
                    <span className="text-[10px] font-black px-3 py-1 bg-primary/10 border border-primary/20 text-primary rounded uppercase">{o.actual_outcome}</span>
                  </td>
                  <td className="px-6 py-8 font-mono text-xs text-rose-400 font-bold">{o.brier_score.toFixed(4)}</td>
                  <td className="px-6 py-8 font-mono text-xs text-amber-400 font-bold">{o.calibration_error.toFixed(4)}</td>
                </motion.tr>
              ))}
              {outliers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-24 text-center">
                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.5em]">{t('audit.outliers.empty')}</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
