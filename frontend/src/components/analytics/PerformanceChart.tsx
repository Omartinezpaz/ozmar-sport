'use client';
import { useMemo, useState, useEffect } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Brush 
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, ZoomOut } from 'lucide-react';
import { useT } from '@/hooks/useTranslations';

interface PerformanceChartProps {
  data: Array<{
    date: string;
    roi: number;
    picks: number;
    ev: number;
  }>;
  metric?: 'roi' | 'ev';
  period: string;
}

export default function PerformanceChart({ 
  data, 
  metric = 'roi', 
  period
}: PerformanceChartProps) {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  const t = useT('analytics');
  
  if (!mounted) return <div className="h-[450px] w-full bg-slate-900/20 animate-pulse rounded-3xl" />;
  
  const config = useMemo(() => ({
    roi: {
      title: 'ROI Acumulado',
      color: '#10b981',
      format: (v: number) => `${v > 0 ? '+' : ''}${v.toFixed(1)}%`
    },
    ev: {
      title: 'Expected Value (EV)',
      color: '#f59e0b',
      format: (v: number) => `${v > 0 ? '+' : ''}${v.toFixed(1)}%`
    }
  }), []);
  
  const currentConfig = config[metric as keyof typeof config] || config.roi;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-slate-900 border border-slate-700 rounded-lg p-3 shadow-xl">
        <p className="text-[10px] text-slate-500 mb-1">{label}</p>
        <p className={`text-sm font-bold ${payload[0].value >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
          {currentConfig.format(payload[0].value)}
        </p>
        <p className="text-[10px] text-slate-400 mt-1">{payload[0].payload.picks} picks</p>
      </div>
    );
  };
  
  return (
    <Card className="bg-slate-900/50 border-slate-800 border-none shadow-2xl">
      <CardHeader className="flex flex-row items-center justify-between pb-6">
        <div>
          <CardTitle className="text-xl font-bold text-white uppercase tracking-tight">{currentConfig.title}</CardTitle>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-widest mt-1">Período: {period.toUpperCase()}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" className="h-8 w-8 rounded-none border-slate-800 bg-transparent hover:bg-slate-800">
            <Download size={14} className="text-slate-400" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id={`color-${metric}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={currentConfig.color} stopOpacity={0.2}/>
                  <stop offset="95%" stopColor={currentConfig.color} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} opacity={0.5} />
              <XAxis 
                dataKey="date" 
                stroke="#475569" 
                fontSize={9} 
                tickMargin={10}
                tickFormatter={(v) => v.split('-').slice(1).join('/')}
              />
              <YAxis 
                stroke="#475569" 
                fontSize={9} 
                tickFormatter={(v) => currentConfig.format(v)}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey={metric} 
                stroke={currentConfig.color} 
                strokeWidth={3} 
                fill={`url(#color-${metric})`}
                dot={{ r: 4, strokeWidth: 2, fill: '#0f172a' }}
                activeDot={{ r: 6, strokeWidth: 0, fill: currentConfig.color }}
              />
              <Brush 
                dataKey="date" 
                height={30} 
                stroke="#1e293b" 
                fill="#0f172a"
                className="text-[9px]"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
