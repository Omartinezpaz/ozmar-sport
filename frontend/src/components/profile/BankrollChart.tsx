'use client'
import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface DataPoint { date: string; bankroll: number; roi: number }

export default function BankrollChart({ data }: { data: DataPoint[] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="h-72 w-full mt-4 bg-slate-900/20 animate-pulse rounded-2xl" />;
  if (!data || data.length === 0) return <div className="h-64 flex items-center justify-center text-slate-500 font-bold uppercase tracking-widest text-[10px]">Sin datos históricos</div>

  return (
    <div className="h-72 w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorBankroll" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1D9E75" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#1D9E75" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
          <XAxis 
            dataKey="date" 
            stroke="#64748b" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false}
            tickFormatter={(val) => new Date(val).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}
          />
          <YAxis 
            stroke="#64748b" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false}
            domain={['auto', 'auto']} 
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #ffffff10', borderRadius: '12px' }}
            labelStyle={{ color: '#94a3b8', fontWeight: 'bold', fontSize: '10px', textTransform: 'uppercase' }}
            itemStyle={{ color: '#1D9E75', fontSize: '12px', fontWeight: 'bold' }}
            formatter={(value: any) => [`${value} units`, 'Bankroll']}
          />
          <Area 
            type="monotone" 
            dataKey="bankroll" 
            stroke="#1D9E75" 
            strokeWidth={3} 
            fillOpacity={1} 
            fill="url(#colorBankroll)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
