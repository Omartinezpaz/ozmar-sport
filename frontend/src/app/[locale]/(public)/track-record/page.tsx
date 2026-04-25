"use client";

import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { statsApi } from "@/lib/api";
import { QueryKeys } from "@/lib/types";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ShieldCheck, TrendingUp, Target, Flame, BarChart3, Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";

export default function TrackRecordPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: QueryKeys.stats.detailed(90),
    queryFn: () => statsApi.getDetailed(90),
  });

  if (!mounted || isLoading) return <TrackRecordSkeleton />;

  const res = data?.data;
  if (!res) return (
    <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground font-bold">
      No hay datos históricos suficientes para mostrar la auditoría.
    </div>
  );

  const { summary, chart_data } = res;

  return (
    <main className="min-h-screen bg-background pb-20 pt-12 px-4">
      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* Header Hero */}
        <section className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] font-black uppercase tracking-widest">
            <ShieldCheck className="w-4 h-4" />
            Auditoría Verificada por Algoritmos IA
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter">
            Transparencia Total. <span className="text-primary italic">Resultados Reales.</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Aquí puedes auditar cada predicción generada por nuestro motor de IA. 
            Sin trucos, sin borrar picks fallidos. Los datos hablan por sí mismos.
          </p>
        </section>

        {/* Bento Grid Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard 
            title="ROI 90d" 
            value={`${summary.roi}%`} 
            icon={<TrendingUp className="w-5 h-5 text-primary" />} 
            description="Retorno sobre inversión"
          />
          <StatCard 
            title="Win Rate" 
            value={`${summary.win_rate}%`} 
            icon={<Target className="w-5 h-5 text-emerald-500" />} 
            description="Efectividad en picks 1X2"
          />
          <StatCard 
            title="Racha Actual" 
            value={`${summary.current_streak}W`} 
            icon={<Flame className="w-5 h-5 text-orange-500" />} 
            description="Aciertos consecutivos"
          />
          <StatCard 
            title="Avg EV" 
            value={`+${summary.avg_ev}%`} 
            icon={<BarChart3 className="w-5 h-5 text-blue-500" />} 
            description="Valor extra vs mercado"
          />
        </div>

        {/* ROI Chart */}
        <Card className="border-primary/20 bg-card/60 backdrop-blur-xl shadow-2xl overflow-hidden rounded-3xl">
          <CardHeader className="border-b border-white/5 bg-muted/20">
            <CardTitle className="text-xl font-black">Curva de ROI Acumulado</CardTitle>
            <CardDescription className="text-xs font-medium uppercase tracking-wider">Evolución porcentual (Stake plano: 1 ud/pick)</CardDescription>
          </CardHeader>
          <CardContent className="h-[400px] w-full pt-8 pb-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chart_data}>
                <defs>
                  <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="#555" 
                  fontSize={10} 
                  tickFormatter={(val) => val.split('-').slice(1).join('/')}
                />
                <YAxis stroke="#555" fontSize={10} unit="%" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#000', border: '1px solid #333', borderRadius: '12px', fontSize: '12px' }}
                  labelStyle={{ color: '#888', fontWeight: 'bold' }}
                  itemStyle={{ fontWeight: 'black' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="cumulative_roi" 
                  name="ROI Acumulado"
                  stroke="#3b82f6" 
                  strokeWidth={4} 
                  dot={{ r: 0 }} 
                  activeDot={{ r: 8, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }}
                  animationDuration={2500}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Audit Table */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="text-2xl font-black tracking-tight">Registro de Auditoría</h2>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Últimos Picks Liquidados</p>
            </div>
            <Button variant="outline" size="sm" className="rounded-full bg-primary/5 hover:bg-primary/10 border-primary/20 text-[10px] font-black tracking-widest">
              EXPORTAR CSV
            </Button>
          </div>
          
          <div className="rounded-3xl border border-primary/10 overflow-hidden bg-card/60 backdrop-blur-md shadow-xl">
            <Table>
              <TableHeader className="bg-muted/50 border-b border-white/5">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="uppercase text-[10px] font-black tracking-widest">Fecha</TableHead>
                  <TableHead className="uppercase text-[10px] font-black tracking-widest">Pick IA</TableHead>
                  <TableHead className="uppercase text-[10px] font-black tracking-widest">Cuota</TableHead>
                  <TableHead className="uppercase text-[10px] font-black tracking-widest">Marcador</TableHead>
                  <TableHead className="text-right uppercase text-[10px] font-black tracking-widest">Unidades P&L</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.recent_records.map((record: any, i: number) => (
                  <TableRow key={i} className="hover:bg-primary/5 transition-colors border-white/5">
                    <TableCell className="text-xs font-bold text-muted-foreground">
                      {format(new Date(record.date), "dd MMM HH:mm", { locale: es })}
                    </TableCell>
                    <TableCell className="font-black text-xs italic tracking-tighter">
                      <Badge variant="secondary" className="rounded-sm text-[9px] font-black bg-primary/20 text-primary border-none">
                        {record.pick}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm font-bold tracking-tighter">{record.odds.toFixed(2)}</TableCell>
                    <TableCell className="font-black text-sm">{record.result}</TableCell>
                    <TableCell className={cn("text-right font-black tabular-nums font-mono text-base uppercase", record.pnl >= 0 ? "text-emerald-500" : "text-red-500")}>
                      {record.pnl > 0 ? `+${record.pnl}` : record.pnl}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          <div className="flex flex-col items-center gap-4 py-8 border-t border-white/5">
            <p className="text-xs text-muted-foreground font-medium text-center">
              Para ver el historial completo (más de 1,000 picks históricos) y filtros avanzados por liga, activa tu cuenta Expert.
            </p>
            <Button size="lg" className="rounded-full h-12 px-10 font-black tracking-tighter shadow-xl shadow-primary/20">
              <Lock className="w-4 h-4 mr-2" />
              ACCESO FULL TRACK RECORD
            </Button>
          </div>
        </section>

      </div>
    </main>
  );
}

function StatCard({ title, value, icon, description }: any) {
  return (
    <Card className="bg-card/40 border-primary/10 shadow-lg rounded-2xl overflow-hidden group hover:border-primary/30 transition-all">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-3 text-muted-foreground">
          <span className="text-[10px] font-black uppercase tracking-widest">{title}</span>
          <div className="p-1.5 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
            {icon}
          </div>
        </div>
        <div className="text-3xl font-black tracking-tighter mb-1 tabular-nums">{value}</div>
        <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider">{description}</p>
      </CardContent>
    </Card>
  );
}

function TrackRecordSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-20 space-y-12">
      <div className="space-y-4 text-center">
        <Skeleton className="h-4 w-32 mx-auto rounded-full" />
        <Skeleton className="h-20 w-3/4 mx-auto rounded-2xl" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
      </div>
      <Skeleton className="h-[450px] w-full rounded-3xl" />
      <div className="space-y-4">
        <Skeleton className="h-10 w-48 rounded-lg" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    </div>
  );
}
