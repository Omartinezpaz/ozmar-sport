// frontend/src/components/admin/FinancialKpiCard.tsx
'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Target, 
  Percent,
  Minus
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface FinancialKpiCardProps {
  title: string
  value: string | number
  trend?: 'up' | 'down' | 'neutral'
  trendValue?: string
  icon: 'money' | 'users' | 'conversion' | 'growth'
}

export default function FinancialKpiCard({
  title, value, trend, trendValue, icon
}: FinancialKpiCardProps) {
  const icons = {
    money: <DollarSign className="w-5 h-5" />,
    users: <Users className="w-5 h-5" />,
    conversion: <Target className="w-5 h-5" />,
    growth: <Percent className="w-5 h-5" />
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="bg-[#0a1219] border border-border p-8 relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-10 transition-opacity">
        {icons[icon]}
      </div>
      
      <div className="flex items-start justify-between mb-8 relative z-10">
        <div className="w-12 h-12 border border-border flex items-center justify-center text-primary bg-white/[0.02] group-hover:border-primary transition-colors">
          {icons[icon]}
        </div>
        {trend && trendValue && (
          <div className={cn(
            "flex items-center gap-2 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 border",
            trend === 'up' ? 'bg-primary/5 text-primary border-primary/20' :
            trend === 'down' ? 'bg-rose-500/5 text-rose-500 border-rose-500/20' :
            'bg-white/5 text-slate-500 border-border'
          )}>
            {trend === 'up' ? <TrendingUp size={12} /> :
             trend === 'down' ? <TrendingDown size={12} /> : 
             <Minus size={12} />}
            {trendValue}
          </div>
        )}
      </div>
      
      <div className="space-y-3 relative z-10">
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">
          {title}
        </p>
        <p className="font-bebas text-5xl text-slate-300 tracking-tight leading-none">
          {typeof value === 'number' 
            ? title.toLowerCase().includes('rate') 
              ? `${value}%`
              : title.toLowerCase().includes('mrr')
                ? `$${value.toLocaleString('es-ES', { minimumFractionDigits: 0 })}`
                : value.toLocaleString('es-ES')
            : value}
        </p>
      </div>

      <div className="mt-8 pt-6 border-t border-border flex items-center gap-3 relative z-10">
        <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Protocol_Live_Data</span>
      </div>
    </motion.div>
  )
}
