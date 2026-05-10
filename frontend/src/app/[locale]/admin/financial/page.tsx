// frontend/src/app/[locale]/admin/financial/page.tsx
'use client'

import React, { useState } from 'react'
import { useFinancialMetrics } from '@/hooks/useFinancialMetrics'
import FinancialKpiCard from '@/components/admin/FinancialKpiCard'
import { cn } from '@/lib/utils'
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  CartesianGrid 
} from 'recharts'
import { 
  LayoutDashboard, 
  RefreshCw,
  Terminal,
  Cpu,
  BarChart3
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useLocale, useT } from '@/hooks/useTranslations'

export default function FinancialPage() {
  const [period, setPeriod] = useState<7 | 30 | 90>(30)
  const [groupBy, setGroupBy] = useState<'day' | 'week'>('day')
  const { metrics, isLoading, refresh } = useFinancialMetrics(period, groupBy)
  const { locale } = useLocale()
  const t = useT('admin')

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8 animate-in fade-in duration-1000">
        <div className="w-20 h-20 border border-border border-t-primary rounded-full animate-spin" />
        <div className="space-y-2 text-center">
          <p className="font-bebas text-3xl text-slate-300 tracking-[0.2em]">{t('financial.loading.title')}</p>
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em]">{t('financial.loading.subtitle')}</p>
        </div>
      </div>
    )
  }

  if (!metrics) {
    return (
      <div className="p-12 text-center space-y-8">
        <div className="inline-flex items-center gap-4 px-6 py-2 border border-rose-500/20 bg-rose-500/5 text-rose-500 text-[10px] font-black uppercase tracking-widest">
           {t('financial.error.data_link')}
        </div>
        <h2 className="text-6xl font-bebas text-slate-300 uppercase">{t('financial.error.sync_failure')}</h2>
        <button 
          onClick={() => window.location.reload()}
          className="px-10 py-4 border border-border hover:border-primary text-slate-500 hover:text-primary transition-all text-[10px] font-black uppercase tracking-widest"
        >
          {t('financial.error.retry')}
        </button>
      </div>
    )
  }

  const { kpis, series } = metrics

  return (
    <div className="space-y-16 lg:space-y-24 pb-24 animate-in fade-in duration-700">
      {/* 📟 Header Zen Elite */}
      <header className="flex flex-col xl:flex-row xl:items-end justify-between gap-12 bg-white/5 p-12 -mx-12 -mt-12 border-b border-border relative overflow-hidden">
        <div className="absolute inset-0 bg-oz-grid opacity-10 pointer-events-none" />
        <div className="space-y-6 relative z-10">
          <div className="flex items-center gap-3">
             <div className="w-2 h-2 bg-primary rounded-full shadow-[0_0_10px_rgba(16,185,129,1)]" />
             <span className="text-[10px] font-black uppercase tracking-[0.5em] text-primary">{t('financial.header.subtitle')}</span>
          </div>
          <h1 
            className="text-6xl md:text-8xl font-bebas font-black text-slate-300 leading-none uppercase"
            dangerouslySetInnerHTML={{ __html: t('financial.header.title') }}
          />
          <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] max-w-2xl leading-relaxed">
            {t('financial.header.description')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 relative z-10">
          <div className="flex items-center gap-2 p-1 bg-white/[0.02] border border-border">
            {(['day', 'week'] as const).map(g => (
              <button
                key={g}
                onClick={() => setGroupBy(g)}
                className={cn(
                  "px-6 py-2 text-[10px] font-black uppercase tracking-widest transition-all",
                  groupBy === g 
                    ? 'bg-primary text-slate-950' 
                    : 'text-slate-500 hover:text-slate-300'
                )}
              >
                {g === 'day' ? t('financial.header.daily') : t('financial.header.semanal')}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 p-1 bg-white/[0.02] border border-border">
            {([7, 30, 90] as const).map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={cn(
                  "px-6 py-2 text-[10px] font-black uppercase tracking-widest transition-all",
                  period === p 
                    ? 'bg-primary text-slate-950' 
                    : 'text-slate-500 hover:text-slate-300'
                )}
              >
                {p}D
              </button>
            ))}
          </div>

          <button 
            onClick={() => refresh()}
            className="w-12 h-12 border border-border flex items-center justify-center text-slate-500 hover:text-primary hover:border-primary transition-all"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </header>

      {/* 📊 KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <FinancialKpiCard
          title={t('financial.kpis.mrr')}
          value={kpis.mrr}
          trend={(kpis.mrr_growth_pct ?? 0) > 0 ? 'up' : (kpis.mrr_growth_pct ?? 0) < 0 ? 'down' : 'neutral'}
          trendValue={`${(kpis.mrr_growth_pct ?? 0) > 0 ? '+' : ''}${kpis.mrr_growth_pct ?? 0}%`}
          icon="money"
        />
        <FinancialKpiCard
          title={t('financial.kpis.premium')}
          value={kpis.paid_users}
          icon="users"
        />
        <FinancialKpiCard
          title={t('financial.kpis.conversion')}
          value={kpis.conversion_rate}
          icon="conversion"
        />
        <FinancialKpiCard
          title={t('financial.kpis.total_users')}
          value={kpis.total_users}
          icon="growth"
        />
      </div>

      {/* 📈 Charts & Deep Insights */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Growth Chart */}
        <div className="lg:col-span-2 bg-[#0a1219] border border-border p-10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-12 opacity-[0.02] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
             <BarChart3 size={240} />
          </div>
          
          <div className="flex items-center justify-between mb-12 relative z-10">
             <div className="space-y-2">
                <h3 className="text-3xl font-bebas font-black text-slate-300 uppercase tracking-tight">{t('financial.growth.title')}</h3>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">{t('financial.growth.subtitle')}</p>
             </div>
             <div className="flex items-center gap-8">
                <div className="flex items-center gap-3">
                   <div className="w-2 h-2 bg-primary" />
                   <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">{t('financial.growth.total_users')}</span>
                </div>
                <div className="flex items-center gap-3">
                   <div className="w-2 h-2 bg-white" />
                   <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">{t('financial.growth.premium_conv')}</span>
                </div>
             </div>
          </div>

          <div className="h-[400px] w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorPaid" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ffffff" stopOpacity={0.05} />
                    <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
                <XAxis 
                  dataKey="period" 
                  stroke="#475569" 
                  tick={{ fontSize: 9, fontWeight: 900, fontFamily: 'monospace' }}
                  tickFormatter={(value) => new Date(value).toLocaleDateString(locale, { month: 'short', day: 'numeric' })}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis 
                  stroke="#475569" 
                  tick={{ fontSize: 9, fontWeight: 900, fontFamily: 'monospace' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0a1219', 
                    border: '1px solid #10b98130', 
                    borderRadius: '0px',
                    padding: '16px'
                  }}
                  itemStyle={{ color: '#10b981', fontSize: '11px', fontWeight: '900', textTransform: 'uppercase' }}
                  labelStyle={{ color: '#64748b', marginBottom: '8px', fontSize: '9px', fontWeight: '900' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="new_users" 
                  stroke="#10b981" 
                  strokeWidth={2} 
                  fillOpacity={1} 
                  fill="url(#colorUsers)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="new_paid" 
                  stroke="#ffffff" 
                  strokeWidth={2} 
                  fillOpacity={1} 
                  fill="url(#colorPaid)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Side Panel: Efficiency & Tech Logs */}
        <div className="space-y-8">
           <div className="bg-[#0a1219] border border-border p-10 relative overflow-hidden group/dark">
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover/dark:rotate-12 transition-transform">
                 <Terminal size={64} className="text-primary" />
              </div>
              <h3 className="text-2xl font-bebas font-black text-primary uppercase mb-10 tracking-wide">{t('financial.status.title')}</h3>
              <div className="space-y-8">
                 {[
                   { label: t('financial.status.sync'), status: t('financial.status.optimal'), val: 100 },
                   { label: t('financial.status.db_load'), status: t('financial.status.low'), val: 12 },
                   { label: t('financial.status.cache'), status: t('financial.status.high'), val: 94 }
                 ].map(log => (
                   <div key={log.label} className="space-y-3">
                      <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                         <span className="text-slate-500">{log.label}</span>
                         <span className="text-primary">{log.status}</span>
                      </div>
                      <div className="h-1 bg-white/5 border border-border p-px">
                         <div className="h-full bg-primary shadow-[0_0_8px_rgba(16,185,129,0.5)]" style={{ width: `${log.val}%` }} />
                      </div>
                   </div>
                 ))}
              </div>
              <div className="mt-12 pt-8 border-t border-border">
                 <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.4em] leading-relaxed italic">
                   {t('financial.status.generated_at')} {new Date(metrics.generated_at).toLocaleString(locale)}
                 </p>
              </div>
           </div>

           <div className="bg-[#0a1219] border border-border p-10 relative overflow-hidden group/white">
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover/white:scale-110 transition-transform">
                 <Cpu size={64} className="text-slate-300" />
              </div>
              <h3 className="text-2xl font-bebas font-black text-slate-300 uppercase mb-6 tracking-wide">{t('financial.funnel.title')}</h3>
              <div className="flex items-center gap-8 mb-10">
                 <div className="text-6xl font-black font-bebas text-primary leading-none">
                    {kpis.conversion_rate}%
                 </div>
                 <div className="flex flex-col">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{t('financial.funnel.global_cr')}</span>
                    <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mt-1">{t('financial.funnel.target')}</span>
                 </div>
              </div>
              <p className="text-[10px] font-black text-slate-600 leading-loose uppercase tracking-widest border-l-2 border-primary/20 pl-6">
                {t('financial.funnel.recommendation')}
              </p>
           </div>
        </div>
      </div>
    </div>
  )
}
