// frontend/src/components/stats/StatCardGradient.tsx
'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { ResilientImage } from '@/components/ui/ResilientImage'

interface StatCardProps {
  title: string
  icon: string
  gradient: 'red' | 'blue' | 'green' | 'purple'
  players: Array<{
    rank: number
    name: string
    team: string
    value: string | number
    photo?: string
    teamLogo?: string
  }>
}

const gradients = {
  red: 'from-red-600 to-red-700',
  blue: 'from-blue-600 to-blue-700',
  green: 'from-emerald-600 to-emerald-700',
  purple: 'from-purple-600 to-purple-700'
}

export function StatCardGradient({ title, icon, gradient, players }: StatCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl overflow-hidden shadow-sm border border-border hover:border-primary/30 transition-all"
    >
      {/* Header con gradiente */}
      <div className={cn(
        "bg-gradient-to-br", gradients[gradient],
        "p-6 flex items-center justify-between text-white"
      )}>
        <div className="flex items-center gap-4">
          <span className="text-3xl filter drop-shadow-md">{icon}</span>
          <h3 className="elite-heading text-white text-2xl">{title}</h3>
        </div>
        <div className="text-5xl opacity-10 font-black">OZ</div>
      </div>

      {/* Lista de jugadores */}
      <div className="divide-y divide-slate-100">
        {players.map((player, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className={cn(
              "flex items-center gap-4 p-4 hover:bg-secondary/50 transition-colors",
              index === 0 && "bg-gradient-to-r from-primary/[0.03] to-transparent border-l-4 border-l-primary"
            )}
          >
            {/* Rank */}
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-black",
              index === 0 ? "bg-primary text-white shadow-lg shadow-primary/20" :
              index === 1 ? "bg-slate-300 text-slate-700" :
              index === 2 ? "bg-amber-600 text-white" :
              "bg-slate-100 text-slate-400"
            )}>
              {player.rank}
            </div>

            {/* Foto */}
            <div className="relative">
              {player.photo ? (
                <ResilientImage 
                  src={player.photo} 
                  alt={player.name}
                  width={44}
                  height={44}
                  className="w-11 h-11 rounded-xl shadow-sm border border-slate-100"
                />
              ) : (
                <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-slate-300 text-xs">
                  PIC
                </div>
              )}
              {player.teamLogo && (
                <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-sm border border-slate-100">
                  <ResilientImage 
                    src={player.teamLogo} 
                    alt={player.team}
                    width={14}
                    height={14}
                    className="w-[14px] h-[14px]"
                  />
                </div>
              )}
            </div>

            {/* Info jugador */}
            <div className="flex-1 min-w-0">
              <p className={cn(
                "font-bold text-foreground truncate",
                index === 0 ? "text-base" : "text-sm"
              )}>
                {player.name}
              </p>
              <p className="elite-label text-muted-foreground">{player.team}</p>
            </div>

            {/* Valor */}
            <div className="text-right">
              <p className={cn(
                "font-display font-black leading-none",
                index === 0 ? "text-3xl text-primary" : "text-xl text-foreground"
              )}>
                {player.value}
              </p>
              {index === 0 && (
                <p className="text-[8px] text-primary font-black uppercase tracking-[0.2em] mt-1">
                  Líder Global
                </p>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-4 bg-secondary border-t border-border text-center">
        <button className="text-[10px] font-black text-primary hover:text-primary-dark uppercase tracking-[0.3em] transition-colors">
          Analizar Estadísticas Completas →
        </button>
      </div>
    </motion.div>
  )
}
