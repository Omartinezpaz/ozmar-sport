'use client';
import { useState, useEffect } from 'react';
import { useT } from '@/hooks/useTranslations';
import PerformanceChart from '@/components/analytics/PerformanceChart';
import InsightCards from '@/components/analytics/InsightCards';
import { Button } from '@/components/ui/button';
import { 
  TrendingUp, 
  BarChart3, 
  AlertCircle, 
  ArrowUpRight,
  Filter,
  Calendar,
  Lock,
  Target
} from 'lucide-react';
import { motion } from 'framer-motion';
import TierGuard from '@/components/auth/TierGuard';
import { getUserAnalytics, getAnalyticsTimeseries } from '@/lib/api/analytics';

export default function InsightsClient({ initialMetrics, initialChartData, user }: any) {
  const t = useT('analytics');
  const [period, setPeriod] = useState('month');
  const [metrics, setMetrics] = useState(initialMetrics);
  const [chartData, setChartData] = useState(initialChartData);
  const [loading, setLoading] = useState(false);
  const [riskMetrics, setRiskMetrics] = useState({ sharpe: 0, maxDrawdown: 0 });

  // --- Lógica de Web Worker para Cálculos Pesados (Performance Max) ---
  useEffect(() => {
    if (chartData && chartData.length > 0) {
      try {
        // Usamos ruta relativa exacta para evitar fallos de resolución de Webpack
        const worker = new Worker(new URL('../../../../lib/workers/analytics.worker.ts', import.meta.url));
        
        worker.onmessage = (e) => {
          setRiskMetrics(e.data);
        };

        worker.postMessage({ 
          action: 'CALCULATE_RISK_METRICS', 
          data: chartData 
        });

        return () => worker.terminate();
      } catch (err) {
        console.error('Failed to initialize Analytics Worker:', err);
      }
    }
  }, [chartData]);

  // Efecto para recargar datos al cambiar el periodo
  useEffect(() => {
    if (period !== 'month') {
        const fetchData = async () => {
            setLoading(true);
            try {
                const token = typeof window !== 'undefined' ? localStorage.getItem('token') || undefined : undefined;
                const [newMetrics, newChart] = await Promise.all([
                    getUserAnalytics(user.id, period, undefined, token),
                    getAnalyticsTimeseries(period, undefined, token)
                ]);
                if (newMetrics) setMetrics(newMetrics);
                if (newChart) setChartData(newChart);
            } catch (err) {
                console.error('Error fetching analytics:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }
  }, [period, user.id]);

  // Definición de estadísticas (combinando API + Worker)
  const stats = [
    { label: t('win_rate'), value: `${metrics?.win_rate ?? 0}%`, icon: <Target size={14}/>, trend: '+2.4%' },
    { label: t('roi'), value: `+${metrics?.roi ?? 0}%`, icon: <TrendingUp size={14}/>, trend: '+1.8%' },
    { label: t('sharpe_ratio'), value: riskMetrics.sharpe.toString(), icon: <BarChart3 size={14}/>, trend: 'Optimal' },
    { label: t('max_drawdown'), value: `-${riskMetrics.maxDrawdown}u`, icon: <AlertCircle size={14}/>, trend: 'Controlled' },
  ];

  return (
    <div className="space-y-10 py-6">
      {/* 🟢 Header Section */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
           <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-primary flex items-center justify-center text-slate-950 font-black italic text-2xl font-bebas">
                AI
              </div>
              <h1 className="text-5xl font-black text-slate-100 italic tracking-tighter uppercase font-bebas">
                {t('page_title')}
              </h1>
           </div>
           <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px] max-w-xl leading-relaxed">
             {t('page_description')}
           </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-950 p-1 border border-slate-900 self-start md:self-auto">
           {['week', 'month', 'quarter'].map((p) => (
             <Button
               key={p}
               variant="ghost"
               size="sm"
               onClick={() => setPeriod(p)}
               className={`rounded-none text-[10px] font-black uppercase tracking-widest px-4 h-9 ${
                 period === p 
                    ? 'bg-primary text-slate-950 hover:bg-primary' 
                    : 'text-slate-500 hover:text-slate-100'
               }`}
             >
               {t(`periods.${p}`)}
             </Button>
           ))}
        </div>
      </section>

      {/* 🟢 Key Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div 
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-slate-900/50 p-6 border border-border relative group overflow-hidden"
            >
              <div className="flex justify-between items-start mb-4">
                 <span className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">{stat.label}</span>
                 <div className="text-primary opacity-50 group-hover:opacity-100 transition-opacity">
                    {stat.icon}
                 </div>
              </div>
              
              <div className="flex items-baseline gap-2">
                 <span className="text-3xl font-black text-white font-bebas">
                    {stat.value}
                 </span>
                 {stat.trend && <span className="text-[10px] font-black text-emerald-500">{stat.trend}</span>}
              </div>
            </motion.div>
          ))}
      </div>

      {/* 🟢 Insights Section */}
      <section>
         <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-primary rounded-full"/>
            {t('ai_smart_insights')}
         </h3>
         <InsightCards userMetrics={metrics} />
      </section>

      {/* 🟢 Charts Section */}
      <section>
         <div className="flex items-center justify-between mb-6">
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-primary rounded-full"/>
                {t('trend_analysis')}
            </h3>
         </div>

         <div className={loading ? 'opacity-50 animate-pulse' : ''}>
            <PerformanceChart 
                data={chartData} 
                period={period}
                metric="roi"
            />
         </div>
      </section>

      {/* 🟢 Heatmap Placeholder */}
      <section className="grid lg:grid-cols-2 gap-8">
          <div className="bg-slate-900/30 p-8 border border-slate-900 border-dashed flex flex-col items-center justify-center min-h-[300px]">
             <Calendar className="text-slate-800 mb-4" size={40} />
             <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">{t('activity_calendar_coming_soon')}</span>
          </div>

          <div className="bg-slate-900/30 p-8 border border-slate-900 border-dashed flex flex-col items-center justify-center min-h-[300px]">
             <BarChart3 className="text-slate-800 mb-4" size={40} />
             <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">{t('factor_attribution_coming_soon')}</span>
          </div>
      </section>
    </div>
  );
}
