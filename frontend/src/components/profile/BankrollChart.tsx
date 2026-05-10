'use client';

import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { TrendingUp, Activity } from 'lucide-react';
import { useLocale } from '@/hooks/useTranslations';

interface DataPoint { 
  date: string; 
  bankroll: number; 
  roi: number;
}

// CustomTooltip moved inside BankrollChart to access locale

export default function BankrollChart({ data }: { data: DataPoint[] }) {
  const { locale } = useLocale();
  const [mounted, setMounted] = useState(false);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-[1.5rem] shadow-2xl backdrop-blur-xl">
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-4">POINT_SYNC_DATA</p>
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-10">
               <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">FECHA_OP</span>
               <span className="text-sm font-display font-black text-white uppercase">{new Date(label).toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' })}</span>
            </div>
            <div className="h-px w-full bg-white/5" />
            <div className="flex items-center justify-between gap-10">
               <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">EQUITY_ACUM</span>
               <span className="text-2xl font-display font-black text-primary">{payload[0].value}U</span>
            </div>
            <div className="flex items-center gap-2 pt-2">
               <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
               <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">IA_VERIFIED_DATA_STREAM</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="h-[400px] w-full bg-slate-50 animate-pulse rounded-[3rem] border border-slate-100" />;
  
  if (!data || data.length === 0) {
    return (
      <div className="h-[400px] flex flex-col items-center justify-center bg-slate-50 rounded-[3rem] border-dashed border-2 border-slate-200">
        <Activity className="text-slate-300 mb-6 animate-pulse" size={60} />
        <p className="text-slate-400 font-display font-black uppercase tracking-[0.4em] text-3xl">SIN_FLUJO_HISTÓRICO</p>
      </div>
    );
  }

  return (
    <div className="h-[450px] w-full relative group">
      {/* Chart UI Accents */}
      <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-700 pointer-events-none">
         <TrendingUp size={160} className="text-primary" />
      </div>

      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 20, right: 20, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="colorBankrollZen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1D9E75" stopOpacity={0.12} />
              <stop offset="60%" stopColor="#1D9E75" stopOpacity={0.02} />
              <stop offset="95%" stopColor="#1D9E75" stopOpacity={0} />
            </linearGradient>
            <filter id="shadow" height="200%">
              <feGaussianBlur in="SourceAlpha" stdDeviation="10" result="blur" />
              <feOffset in="blur" dx="0" dy="10" result="offsetBlur" />
              <feFlood floodColor="#1D9E75" floodOpacity="0.2" result="offsetColor" />
              <feComposite in="offsetColor" in2="offsetBlur" operator="in" result="offsetBlur" />
              <feMerge>
                <feMergeNode />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          
          <CartesianGrid 
            strokeDasharray="0" 
            stroke="#f1f5f9" 
            vertical={false} 
            strokeWidth={1}
          />
          
          <XAxis 
            dataKey="date" 
            stroke="#94a3b8" 
            fontSize={9} 
            tickLine={false} 
            axisLine={false}
            dy={20}
            tick={{ fontWeight: 900, fill: '#64748b' }}
            tickFormatter={(val) => new Date(val).toLocaleDateString(locale, { day: '2-digit', month: 'short' }).toUpperCase()}
          />
          
          <YAxis 
            stroke="#94a3b8" 
            fontSize={9} 
            tickLine={false} 
            axisLine={false}
            dx={-10}
            tick={{ fontWeight: 900, fill: '#64748b' }}
            domain={['auto', 'auto']} 
            tickFormatter={(val) => `${val}U`}
          />
          
          <Tooltip 
            content={<CustomTooltip />}
            cursor={{ stroke: '#1D9E75', strokeWidth: 1, strokeDasharray: '5 5' }}
          />
          
          <Area 
            type="monotone" 
            dataKey="bankroll" 
            stroke="#1D9E75" 
            strokeWidth={5} 
            fillOpacity={1} 
            fill="url(#colorBankrollZen)" 
            animationDuration={2500}
            filter="url(#shadow)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
