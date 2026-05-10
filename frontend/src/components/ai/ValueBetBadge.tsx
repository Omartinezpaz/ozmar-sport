'use client';

import React from 'react';
import { TrendingUp, Target, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ValueBetBadgeProps {
  value: number; // Porcentaje de valor (ej: 0.15 para 15%)
  className?: string;
}

/**
 * ValueBetBadge — Componente "Elite" para resaltar apuestas con valor estadístico.
 * Diseñado siguiendo la regla de NO TEXTO BLANCO y estética Dark Premium.
 */
export const ValueBetBadge = ({ value, className }: ValueBetBadgeProps) => {
  const percentage = (value * 100).toFixed(1);
  const isHighValue = value >= 0.1;

  return (
    <div 
      className={cn(
        "group relative flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all duration-300",
        isHighValue 
          ? "bg-emerald-950/30 border-emerald-500/50 text-emerald-400" 
          : "bg-slate-900/50 border-slate-700/50 text-slate-400",
        "hover:scale-105 hover:shadow-[0_0_15px_rgba(16,185,129,0.2)]",
        className
      )}
    >
      {/* Icono animado */}
      <div className="relative">
        <TrendingUp className={cn(
          "w-3.5 h-3.5 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5",
          isHighValue ? "text-emerald-400" : "text-slate-500"
        )} />
        {isHighValue && (
          <span className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
        )}
      </div>

      <div className="flex flex-col">
        <span className="text-[10px] uppercase tracking-widest font-black leading-none opacity-70">
          Value Pick
        </span>
        <span className="text-sm font-bold tabular-nums leading-tight">
          +{percentage}%
        </span>
      </div>

      {/* Tooltip simple (Elite Feel) */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-slate-900 border border-slate-800 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-2xl">
        <div className="flex items-center gap-2 mb-1">
          <ShieldCheck className="w-3 h-3 text-emerald-400" />
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-tighter">Verified by Dixon-Coles</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Esta cuota es un <span className="text-emerald-400 font-bold">{percentage}%</span> superior a la probabilidad real calculada por nuestra IA.
        </p>
      </div>
    </div>
  );
};
