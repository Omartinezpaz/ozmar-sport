'use client';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, Target, Award, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useMemo } from 'react';

interface Insight {
  type: 'positive' | 'neutral' | 'warning' | 'achievement';
  icon: React.ReactNode;
  title: string;
  description: string;
}

export default function InsightCards({ userMetrics, benchmarks }: any) {
  const insights = useMemo(() => {
    const list: Insight[] = [];
    
    if (userMetrics?.roi > 5) {
      list.push({
        type: 'positive',
        icon: <TrendingUp className="text-emerald-400" size={20} />,
        title: "ROI Excepcional",
        description: `Tu rendimiento está un ${userMetrics.roi}% arriba del promedio en este período.`
      });
    }

    if (userMetrics?.current_streak >= 3) {
      list.push({
        type: 'achievement',
        icon: <Award className="text-amber-400" size={20} />,
        title: "Racha Imparable",
        description: `¡Llevas ${userMetrics.current_streak} aciertos consecutivos! Sigue así.`
      });
    }

    if (userMetrics?.win_rate > 60) {
      list.push({
        type: 'positive',
        icon: <Target className="text-blue-400" size={20} />,
        title: "Precisión de Élite",
        description: "Tu tasa de acierto es superior al 60%. Estás batiendo al mercado."
      });
    }

    return list.length > 0 ? list : [{
      type: 'neutral',
      icon: <AlertCircle className="text-slate-500" size={20} />,
      title: "Recopilando Datos",
      description: "Sigue validando picks para generar insights personalizados sobre tu estrategia."
    }];
  }, [userMetrics]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {insights.map((insight, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className="bg-slate-900/40 border-slate-800 border-none">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className="bg-slate-950 p-2 border border-slate-800">
                  {insight.icon}
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase tracking-widest text-white mb-1">
                    {insight.title}
                  </h4>
                  <p className="text-[10px] font-bold text-slate-500 uppercase leading-relaxed">
                    {insight.description}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
