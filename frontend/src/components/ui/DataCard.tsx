// frontend/src/components/ui/DataCard.tsx
'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface DataCardProps {
  title: string
  value: string | number
  subtitle?: string
  trend?: {
    value: number
    direction: 'up' | 'down'
    label: string
  }
  icon?: React.ReactNode
  variant?: 'default' | 'highlight' | 'compact'
  className?: string
}

export function DataCard({
  title,
  value,
  subtitle,
  trend,
  icon,
  variant = 'default',
  className
}: DataCardProps) {
  const variants = {
    default: 'bg-card border border-border',
    highlight: 'bg-primary/5 border-2 border-primary',
    compact: 'bg-secondary border-none'
  }

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={cn(
        'rounded-2xl p-6 transition-all duration-200',
        variants[variant],
        className
      )}
    >
      {/* Header con icono */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="elite-label text-muted-foreground">
          {title}
        </h3>
        {icon && (
          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
            {icon}
          </div>
        )}
      </div>

      {/* Valor principal */}
      <div className="text-3xl font-display font-bold text-primary mb-1">
        {value}
      </div>

      {/* Subtítulo o tendencia */}
      {subtitle && !trend && (
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      )}

      {trend && (
        <div className={cn(
          'flex items-center gap-1 text-sm font-bold',
          trend.direction === 'up' ? 'text-emerald-500' : 'text-red-500'
        )}>
          {trend.direction === 'up' ? '↑' : '↓'}
          {trend.value}% {trend.label}
        </div>
      )}
    </motion.div>
  )
}
