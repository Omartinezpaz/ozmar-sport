'use client';
import React from 'react';

interface PoissonMatrixProps {
  matrix: number[][];
  homeTeam?: string;
  awayTeam?: string;
}

export const PoissonMatrix = ({ matrix, homeTeam = 'Local', awayTeam = 'Visitante' }: PoissonMatrixProps) => {
  // Solo mostramos hasta 5x5 para que quepa bien
  const displayMatrix = matrix.slice(0, 6).map(row => row.slice(0, 6));

  return (
    <div className="overflow-x-auto bg-slate-950/50 p-6 rounded-3xl border border-slate-800">
      <div className="flex justify-between items-center mb-6">
        <h4 className="text-sm font-black uppercase tracking-widest text-slate-400">Matriz de Probabilidad (Dixon-Coles)</h4>
        <div className="flex gap-4">
           <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500/20" /> <span className="text-[10px] text-slate-500">Baja</span></div>
           <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500/80" /> <span className="text-[10px] text-slate-500">Alta</span></div>
        </div>
      </div>
      
      <div className="relative">
        {/* Label Vertical (Away) */}
        <div className="absolute -left-12 top-1/2 -translate-y-1/2 -rotate-90 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          {awayTeam} (Goles)
        </div>
        
        <table className="w-full border-separate border-spacing-1">
          <thead>
            <tr>
              <th className="w-8 h-8"></th>
              {[0, 1, 2, 3, 4, 5].map(i => (
                <th key={i} className="text-[10px] font-bold text-slate-500 w-12 h-8">{i}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayMatrix.map((row, i) => (
              <tr key={i}>
                <td className="text-[10px] font-bold text-slate-500 text-right pr-2 w-8 h-10">{i}</td>
                {row.map((prob, j) => {
                  const intensity = Math.min(prob * 10, 1); // Escalar para visualización
                  return (
                    <td 
                      key={j} 
                      className="rounded-lg transition-all hover:scale-110 cursor-help group relative"
                      style={{ 
                        backgroundColor: `rgba(16, 185, 129, ${intensity})`,
                        border: intensity > 0.5 ? '1px solid rgba(255,255,255,0.2)' : '1px solid rgba(255,255,255,0.05)'
                      }}
                    >
                      <div className="flex items-center justify-center h-10">
                        <span className={`text-[9px] font-black ${intensity > 0.4 ? 'text-white' : 'text-slate-400'}`}>
                          {(prob * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50">
                        <div className="bg-slate-900 text-white text-[10px] py-1 px-2 rounded border border-slate-700 whitespace-nowrap shadow-2xl">
                          Marcador {i}-{j}: {(prob * 100).toFixed(2)}%
                        </div>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        
        {/* Label Horizontal (Home) */}
        <div className="mt-4 text-center text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          {homeTeam} (Goles)
        </div>
      </div>
    </div>
  );
};
