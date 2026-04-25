'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, Info } from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

interface PoissonDistributionProps {
  prediction: any;
}

export default function PoissonDistribution({ prediction }: PoissonDistributionProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!prediction) return null;
  if (!mounted) return <div className="h-64 bg-slate-900/20 animate-pulse rounded-2xl" />;

  const data1X2 = [
    { name: 'LOCAL', value: prediction.home_win_prob * 100, color: '#1D9E75' },
    { name: 'EMPATE', value: prediction.draw_prob * 100, color: '#334155' },
    { name: 'VISITA', value: prediction.away_win_prob * 100, color: '#1D9E75' },
  ];

  const dataGoals = [
    { name: 'O 1.5', value: prediction.over_1_5_prob * 100 },
    { name: 'O 2.5', value: prediction.over_2_5_prob * 100 },
    { name: 'BTTS', value: prediction.btts_prob * 100 },
  ];

  return (
    <Card className="bg-[#0f172a] border-white/5 overflow-hidden">
      <CardHeader className="border-b border-white/5 pb-4">
        <div className="flex justify-between items-center">
           <CardTitle className="text-lg font-black font-bebas text-white uppercase tracking-tight flex items-center gap-2">
             <BarChart3 size={18} className="text-[#1D9E75]" /> Distribución de Probabilidades
           </CardTitle>
           <Info size={14} className="text-slate-600" />
        </div>
      </CardHeader>
      <CardContent className="pt-6 space-y-8">
        {/* 1X2 Chart */}
        <div className="space-y-4">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Mercado 1X2 (Dixon-Coles)</p>
           <div className="h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data1X2}>
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 10, fontWeight: 800 }} 
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {data1X2.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
           </div>
        </div>

        {/* Goals / BTTS */}
        <div className="grid grid-cols-3 gap-4">
           {dataGoals.map((item, i) => (
             <div key={i} className="bg-white/5 border border-white/5 p-4 rounded-2xl text-center">
                <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-2">{item.name}</p>
                <p className="text-2xl font-black font-bebas text-white">{item.value.toFixed(1)}%</p>
                <div className="w-full h-1 bg-white/5 rounded-full mt-2 overflow-hidden">
                   <div 
                    className="h-full bg-[#1D9E75] transition-all duration-1000" 
                    style={{ width: `${item.value}%` }}
                   />
                </div>
             </div>
           ))}
        </div>
      </CardContent>
    </Card>
  );
}
