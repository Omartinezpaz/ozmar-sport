// frontend/src/components/stats/PrecisionCard.tsx
'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface PrecisionCardProps {
  percentage: number
  label: string
  sublabel: string
  color?: 'primary' | 'blue' | 'purple'
}

export function PrecisionCard({ 
  percentage, 
  label, 
  sublabel, 
  color = 'primary' 
}: PrecisionCardProps) {
  const colors = {
    primary: 'text-primary border-primary bg-primary/5',
    blue: 'text-blue-600 border-blue-600 bg-blue-50',
    purple: 'text-purple-600 border-purple-600 bg-purple-50'
  }

  const radius = 70
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (percentage / 100) * circumference

  return (
    <div className="elite-card-dark flex flex-col items-center text-center">
      <div className="relative w-48 h-48 mb-6">
        {/* Círculo de fondo */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="96"
            cy="96"
            r={radius}
            stroke="currentColor"
            strokeWidth="12"
            fill="transparent"
            className="text-muted"
          />
          {/* Círculo de progreso */}
          <motion.circle
            cx="96"
            cy="96"
            r={radius}
            stroke="currentColor"
            strokeWidth="12"
            fill="transparent"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className={cn(
              color === 'primary' ? "text-primary" : 
              color === 'blue' ? "text-blue-600" : "text-purple-600"
            )}
            strokeLinecap="round"
          />
        </svg>
        
        {/* Texto central */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-display font-black text-foreground leading-none">
            {percentage}<span className="text-2xl">%</span>
          </span>
          <span className="elite-label mt-1">
            EFECTIVIDAD
          </span>
        </div>
      </div>

      <h4 className="elite-heading text-xl mb-2">
        {label}
      </h4>
      <p className="text-sm text-muted-foreground max-w-[200px]">
        {sublabel}
      </p>
      
      <div className={cn(
        "mt-6 px-4 py-2 rounded-xl border font-black text-[10px] uppercase tracking-widest",
        colors[color]
      )}>
        IA_VERIFIED_DATA
      </div>
    </div>
  )
}
