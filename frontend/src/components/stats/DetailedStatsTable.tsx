// frontend/src/components/stats/DetailedStatsTable.tsx
'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface StatRow {
  label: string
  teamA: number | string
  teamB: number | string
  percentage?: boolean
}

interface DetailedStatsTableProps {
  title: string
  stats: StatRow[]
}

export function DetailedStatsTable({ title, stats }: DetailedStatsTableProps) {
  return (
    <div className="elite-card-dark">
      <h3 className="elite-heading text-2xl mb-8">
        {title}
      </h3>
      
      <div className="space-y-6">
        {stats.map((stat, idx) => {
          const valA = typeof stat.teamA === 'number' ? stat.teamA : parseFloat(stat.teamA)
          const valB = typeof stat.teamB === 'number' ? stat.teamB : parseFloat(stat.teamB)
          const total = valA + valB
          const percA = total > 0 ? (valA / total) * 100 : 50
          const percB = total > 0 ? (valB / total) * 100 : 50

          return (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="space-y-2"
            >
              <div className="flex justify-between items-end">
                <span className="text-xl font-display font-bold text-slate-900">{stat.teamA}{stat.percentage && '%'}</span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{stat.label}</span>
                <span className="text-xl font-display font-bold text-slate-900">{stat.teamB}{stat.percentage && '%'}</span>
              </div>
              
              <div className="relative h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${percA}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="h-full bg-primary border-r border-white/20"
                />
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${percB}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="h-full bg-slate-800"
                />
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
