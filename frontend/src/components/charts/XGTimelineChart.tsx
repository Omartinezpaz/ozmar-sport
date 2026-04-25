'use client';
import { useState, useEffect } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { XGPoint } from '@/types/prediction-analysis';

interface XGTimelineChartProps {
  data: XGPoint[];
}

export const XGTimelineChart = ({ data }: XGTimelineChartProps) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="w-full h-[250px] bg-slate-900/50 rounded-2xl border border-slate-800 animate-pulse" />;

  return (
    <div className="w-full h-[250px] bg-slate-900/50 p-4 rounded-2xl border border-slate-800">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis 
            dataKey="minute" 
            stroke="#64748b" 
            fontSize={12} 
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `${val}'`}
          />
          <YAxis 
            stroke="#64748b" 
            fontSize={12} 
            tickLine={false}
            axisLine={false}
            domain={[0, 'auto']}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px' }}
            itemStyle={{ fontSize: '12px' }}
            labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
          />
          <Line 
            type="monotone" 
            dataKey="home_xg" 
            stroke="#10B981" 
            strokeWidth={3} 
            dot={false} 
            activeDot={{ r: 6, fill: '#10B981' }}
            name="xG Local" 
          />
          <Line 
            type="monotone" 
            dataKey="away_xg" 
            stroke="#EF4444" 
            strokeWidth={3} 
            dot={false} 
            activeDot={{ r: 6, fill: '#EF4444' }}
            name="xG Visitante" 
          />
          {data.filter(d => d.event).map((d, i) => (
            <ReferenceLine 
              key={i} 
              x={d.minute} 
              stroke="#F59E0B" 
              strokeDasharray="3 3"
              label={{ position: 'top', value: '⚽', fill: '#F59E0B', fontSize: 14 }} 
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
