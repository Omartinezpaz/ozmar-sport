// frontend/src/components/tactics/FormationBuilder.tsx
'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ResilientImage } from '@/components/ui/ResilientImage'
import { cn } from '@/lib/utils'

interface Player {
  id: string
  name: string
  position: 'GK' | 'DEF' | 'MID' | 'FWD'
  x: number // porcentaje 0-100
  y: number // porcentaje 0-100
  photo?: string
  rating?: number
}

// Estos datos son placeholders estáticos para visualización. 
// En producción deberían venir de una API de análisis de rendimiento.
const formationPositions: Record<string, Player[]> = {
  '4-3-3': [
    { id: 'gk1', name: 'Alisson', position: 'GK', x: 50, y: 90, rating: 8.2 },
    { id: 'def1', name: 'Robertson', position: 'DEF', x: 15, y: 70, rating: 7.5 },
    { id: 'def2', name: 'Van Dijk', position: 'DEF', x: 38, y: 75, rating: 9.0 },
    { id: 'def3', name: 'Konaté', position: 'DEF', x: 62, y: 75, rating: 7.8 },
    { id: 'def4', name: 'Trent AA', position: 'DEF', x: 85, y: 70, rating: 8.5 },
    { id: 'mid1', name: 'Mac Allister', position: 'MID', x: 25, y: 45, rating: 8.1 },
    { id: 'mid2', name: 'Szoboszlai', position: 'MID', x: 50, y: 40, rating: 8.3 },
    { id: 'mid3', name: 'Gravenberch', position: 'MID', x: 75, y: 45, rating: 7.9 },
    { id: 'fwd1', name: 'Luis Díaz', position: 'FWD', x: 15, y: 15, rating: 8.7 },
    { id: 'fwd2', name: 'Darwin Núñez', position: 'FWD', x: 50, y: 10, rating: 8.0 },
    { id: 'fwd3', name: 'Mo Salah', position: 'FWD', x: 85, y: 15, rating: 9.5 },
  ]
}

export function FormationBuilder() {
  const [selectedFormation, setSelectedFormation] = useState('4-3-3')
  const players = formationPositions['4-3-3' as keyof typeof formationPositions]

  return (
    <div className="bg-slate-900/50 backdrop-blur-xl rounded-[3rem] p-8 lg:p-12 shadow-2xl border border-slate-800">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-10">
        <div className="space-y-1">
          <h3 className="font-display text-3xl font-bold text-white uppercase tracking-tight">
            XI_IDEAL_ANALÍTICO
          </h3>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">IA_NEURAL_SQUAD • V4.2</p>
        </div>
        <select 
          value={selectedFormation}
          onChange={(e) => setSelectedFormation(e.target.value)}
          className="px-6 py-3 bg-slate-800 border border-slate-700 rounded-2xl text-[10px] font-black text-slate-300 uppercase tracking-widest focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
        >
          <option value="4-3-3">SISTEMA 4-3-3</option>
          <option value="4-4-2">SISTEMA 4-4-2</option>
          <option value="3-5-2">SISTEMA 3-5-2</option>
        </select>
      </div>

      {/* Campo */}
      <div className="relative bg-[#0a1a15] rounded-[2.5rem] border-2 border-slate-800/50 aspect-[4/5] md:aspect-[3/4] mb-10 overflow-hidden shadow-2xl shadow-emerald-900/20">
        {/* Grass Pattern - Pitch Aesthetic */}
        <div className="absolute inset-0 opacity-20 bg-[linear-gradient(rgba(29,158,117,0.1)_1px,_transparent_1px),_linear-gradient(90deg,rgba(29,158,117,0.1)_1px,_transparent_1px)] bg-[size:40px_40px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/40 via-transparent to-emerald-950/40" />
        
        {/* Líneas del campo (High Visibility Elite Aesthetic) */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Main Lines */}
          <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-white/20 shadow-[0_0_15px_rgba(255,255,255,0.1)]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full border-2 border-white/20" />
          
          {/* Penalty Areas */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-36 border-2 border-white/20 border-t-0" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-72 h-36 border-2 border-white/20 border-b-0" />
          
          {/* Goal Areas */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-36 h-14 border border-white/10 border-t-0" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-36 h-14 border border-white/10 border-b-0" />
          
          {/* Corner Arcs */}
          <div className="absolute top-0 left-0 w-8 h-8 border-l-2 border-t-2 border-white/10 rounded-tl-full" />
          <div className="absolute top-0 right-0 w-8 h-8 border-r-2 border-t-2 border-white/10 rounded-tr-full" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-l-2 border-b-2 border-white/10 rounded-bl-full" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-r-2 border-b-2 border-white/10 rounded-br-full" />
        </div>

        {/* Jugadores */}
        {players.map((player, index) => (
          <motion.div
            key={player.id}
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: index * 0.05, type: 'spring', stiffness: 200 }}
            className="absolute flex flex-col items-center group z-10"
            style={{ 
              left: `${player.x}%`, 
              top: `${player.y}%`,
              transform: 'translate(-50%, -50%)'
            }}
          >
            <div className="relative">
              {/* Aura de Rating */}
              <div className={cn(
                "absolute -inset-3 rounded-full blur-xl opacity-0 group-hover:opacity-40 transition-opacity",
                (player.rating || 0) >= 8.5 ? "bg-primary" : "bg-slate-600"
              )} />
              
              <div className={cn(
                "relative overflow-hidden w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-slate-900 border flex items-center justify-center transition-all group-hover:-translate-y-1 shadow-lg",
                (player.rating || 0) >= 8.5 ? "border-primary shadow-primary/20" : "border-slate-800"
              )}>
                {player.photo ? (
                  <ResilientImage 
                    src={player.photo} 
                    alt={player.name} 
                    className="rounded-2xl opacity-90 group-hover:opacity-100 transition-opacity" 
                  />
                ) : (
                  <div className="text-[10px] font-black text-slate-600 uppercase group-hover:text-primary transition-colors">{player.position}</div>
                )}
              </div>
              
              {player.rating && (
                <div className={cn(
                  "absolute -top-2 -right-2 w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-black text-white shadow-xl z-20 border border-white/10",
                  player.rating >= 8.5 ? "bg-primary" : "bg-slate-800"
                )}>
                  {player.rating.toFixed(1)}
                </div>
              )}
            </div>
            <div className="mt-3 text-[9px] font-black text-white whitespace-nowrap bg-slate-900/90 backdrop-blur-md border border-white/5 px-3 py-1 rounded-lg shadow-2xl uppercase tracking-tighter group-hover:bg-primary transition-colors">
              {player.name}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Leyenda y Datos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10 border-t border-slate-800">
        <div className="flex items-center gap-5 bg-slate-950 p-6 rounded-[1.5rem] border border-slate-800/50">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs border border-primary/20">
            AVG
          </div>
          <div>
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">RATING_EQUIPO</p>
            <p className="text-2xl font-display font-black text-white">8.34</p>
          </div>
        </div>
        <div className="flex items-center gap-5 bg-slate-950 p-6 rounded-[1.5rem] border border-slate-800/50">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-white font-black text-xs shadow-lg shadow-primary/20">
            MVP
          </div>
          <div>
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">FIGURA_CLAVE</p>
            <p className="text-2xl font-display font-black text-primary">MO SALAH</p>
          </div>
        </div>
        <div className="flex items-center gap-5 bg-slate-950 p-6 rounded-[1.5rem] border border-slate-800/50">
          <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-white font-black text-xs border border-slate-700">
            MOD
          </div>
          <div>
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">ESTRATEGIA</p>
            <p className="text-2xl font-display font-black text-white">OFENSIVA_MOD</p>
          </div>
        </div>
      </div>
    </div>
  )
}
