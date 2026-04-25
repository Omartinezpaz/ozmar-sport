'use client'

import React, { useState, useEffect } from 'react'
import { useAdminAudit, AuditKPI } from '@/hooks/useAdminAudit'
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Legend, ReferenceLine 
} from 'recharts'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RefreshCw, TrendingUp, AlertTriangle, Target, DollarSign } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default function AdminAuditPage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])

  const [params, setParams] = useState({ date_from: '2026-04-01', force_refresh: false })
  const { kpis, outliers, isLoading, refresh } = useAdminAudit(params)

  const handleRefresh = () => {
    setParams(p => ({ ...p, force_refresh: true }))
    setTimeout(() => setParams(p => ({ ...p, force_refresh: false })), 500)
  }

  const latest = kpis[0] || {}

  if (!mounted) return <div className="p-6 space-y-6 bg-slate-950 min-h-screen text-white animate-pulse" />

  return (
    <div className="p-6 space-y-6 bg-slate-950 min-h-screen text-white">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Auditoría del Modelo</h1>
          <p className="text-slate-400">Monitoreo de precisión, calibración y ROI en tiempo real.</p>
        </div>
        <Button onClick={handleRefresh} disabled={isLoading} className="bg-indigo-600 hover:bg-indigo-700">
          <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refrescar Datos
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Accuracy Global" 
          value={`${latest.accuracy_pct || 0}%`} 
          desc="Target: >55%"
          icon={<Target className="text-emerald-400" />}
          trend={latest.accuracy_pct >= 55 ? 'up' : 'down'}
        />
        <StatCard 
          title="Avg Brier Score" 
          value={latest.avg_brier_score?.toFixed(4) || '0.0000'} 
          desc="Ideal: <0.20"
          icon={<TrendingUp className="text-blue-400" />}
          trend={latest.avg_brier_score < 0.25 ? 'up' : 'down'}
        />
        <StatCard 
          title="Calibration Error" 
          value={latest.avg_calibration_error?.toFixed(4) || '0.0000'} 
          desc="Ideal: <0.10"
          icon={<AlertTriangle className="text-amber-400" />}
          trend={latest.avg_calibration_error < 0.15 ? 'up' : 'down'}
        />
        <StatCard 
          title="Avg PnL Unit" 
          value={`${latest.avg_pnl_unit > 0 ? '+' : ''}${latest.avg_pnl_unit || 0}`} 
          desc="Rentabilidad por pick"
          icon={<DollarSign className="text-indigo-400" />}
          trend={latest.avg_pnl_unit > 0 ? 'up' : 'down'}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <TrendingUp className="mr-2 h-5 w-5 text-emerald-400" />
              Tendencia de Precisión (%)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={[...kpis].reverse()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="audit_date" stroke="#94a3b8" fontSize={12} tickFormatter={(val) => val.split('-').slice(1).join('/')} />
                  <YAxis stroke="#94a3b8" fontSize={12} domain={[0, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                  <ReferenceLine y={55} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Target', position: 'right', fill: '#ef4444', fontSize: 10 }} />
                  <Line type="monotone" dataKey="accuracy_pct" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <AlertTriangle className="mr-2 h-5 w-5 text-amber-400" />
              Brier vs Calibración (Menor es mejor)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[...kpis].reverse()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="audit_date" stroke="#94a3b8" fontSize={12} tickFormatter={(val) => val.split('-').slice(1).join('/')} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                  <Legend />
                  <Bar dataKey="avg_brier_score" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Brier" />
                  <Bar dataKey="avg_calibration_error" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Calibración" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Outliers Table */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-lg">Detección de Anomalías (Outliers)</CardTitle>
          <p className="text-sm text-slate-400">Predicciones con alta desviación donde el modelo falló críticamente.</p>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase bg-slate-800 text-slate-400">
                <tr>
                  <th className="px-4 py-3">Partido</th>
                  <th className="px-4 py-3">Pick</th>
                  <th className="px-4 py-3">Real</th>
                  <th className="px-4 py-3 text-right">Brier</th>
                  <th className="px-4 py-3 text-right">Calibración</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {outliers.map((o: any) => (
                  <tr key={o.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 py-3 font-medium">{o.match_name}</td>
                    <td className="px-4 py-3 uppercase">{o.predicted_outcome}</td>
                    <td className="px-4 py-3 uppercase">{o.actual_outcome}</td>
                    <td className="px-4 py-3 text-right text-red-400 font-mono">{o.brier_score.toFixed(4)}</td>
                    <td className="px-4 py-3 text-right text-amber-400 font-mono">{o.calibration_error.toFixed(4)}</td>
                  </tr>
                ))}
                {outliers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500 italic">No se detectaron anomalías críticas en el set actual.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({ title, value, desc, icon, trend }: { title: string, value: string, desc: string, icon: React.ReactNode, trend: 'up' | 'down' }) {
  return (
    <Card className="bg-slate-900 border-slate-800 hover:border-slate-700 transition-all">
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm font-medium text-slate-400">{title}</p>
            <h3 className="text-2xl font-bold mt-1">{value}</h3>
            <p className="text-xs text-slate-500 mt-1">{desc}</p>
          </div>
          <div className="p-2 bg-slate-800 rounded-lg">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
