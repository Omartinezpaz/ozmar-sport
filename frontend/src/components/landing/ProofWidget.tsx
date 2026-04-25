"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { statsApi } from "@/lib/api";
import { QueryKeys } from "@/lib/types";
import { LineChart, Line, ResponsiveContainer, YAxis } from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Target, ShieldCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function ProofWidget() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: QueryKeys.stats.detailed(30),
    queryFn: () => statsApi.getDetailed(30),
  });

  if (!mounted || isLoading) return <Skeleton className="h-[500px] w-full rounded-3xl" />;

  const res = data?.data;
  if (!res) return null;

  const { summary, chart_data } = res;

  return (
    <section className="py-20 px-4 bg-muted/20 border-y border-white/5">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
        
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 text-emerald-500 font-black text-xs uppercase tracking-widest">
            <ShieldCheck className="w-4 h-4" />
            Integridad Garantizada
          </div>
          <h2 className="text-4xl md:text-5xl font-black tracking-tighter leading-tight">
            NUESTROS NÚMEROS <br />
            NO REPITEN <span className="text-primary italic">FAKE NEWS</span>.
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Cada predicción generada se registra en nuestra base de datos inmutable. No borramos picks perdedores. 
            La transparencia es nuestra mejor estrategia de marketing.
          </p>
          
          <div className="grid grid-cols-2 gap-6 pt-4">
             <div className="space-y-1">
                <div className="text-3xl font-black text-primary">{summary.roi}%</div>
                <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <TrendingUp className="w-3 h-3" /> ROI Acumulado 
                </div>
             </div>
             <div className="space-y-1">
                <div className="text-3xl font-black text-emerald-500">{summary.win_rate}%</div>
                <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <Target className="w-3 h-3" /> Win Rate 1X2
                </div>
             </div>
          </div>
        </div>

        <Card className="bg-background/40 backdrop-blur-xl border border-primary/10 rounded-[2.5rem] shadow-2xl overflow-hidden group">
           <CardContent className="p-0">
             <div className="bg-primary/5 p-6 border-b border-white/5">
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Evolución de Rendimiento (Picks Liquidados)</div>
             </div>
             <div className="h-[300px] w-full pt-10 px-2 pb-2">
               <ResponsiveContainer width="100%" height="100%">
                 <LineChart data={chart_data}>
                    <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} />
                    <Line 
                      type="monotone" 
                      dataKey="cumulative_roi" 
                      stroke="#3b82f6" 
                      strokeWidth={6} 
                      dot={false}
                      animationDuration={3000}
                    />
                 </LineChart>
               </ResponsiveContainer>
             </div>
             <div className="p-6 bg-muted/10 text-center">
                <p className="text-xs font-medium text-muted-foreground">
                  Gráfico generado en tiempo real basado en datos auditados del servidor Ozmar Engine.
                </p>
             </div>
           </CardContent>
        </Card>

      </div>
    </section>
  );
}
