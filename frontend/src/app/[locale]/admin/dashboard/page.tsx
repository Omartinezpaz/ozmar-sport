"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Users, Trophy, Activity, Server, TrendingUp, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const KpiCard = ({ title, value, icon: Icon, color }: { title: string, value: any, icon: any, color: string }) => (
  <div className="glass rounded-2xl p-6 relative overflow-hidden group">
    <div className={cn("absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-10 group-hover:scale-110 transition-transform", color)} />
    <div className="flex items-center gap-4">
      <div className={cn("p-3 rounded-xl", color.replace('bg-', 'bg-opacity-20 '))}>
        <Icon className={cn("w-6 h-6", color.replace('bg-', 'text-'))} />
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <h3 className="text-2xl font-bold mt-1">{value}</h3>
      </div>
    </div>
  </div>
);

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => {
      const { data } = await api.get("/api/v1/admin/stats");
      return data;
    },
    refetchInterval: 30000, // Cada 30s
  });

  if (isLoading) return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
    {[1, 2, 3, 4].map(i => <div key={i} className="h-32 glass rounded-2xl" />)}
  </div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard de Administración</h1>
        <p className="text-muted-foreground mt-1">Control total de OZMAR-SPORT en tiempo real.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard title="Usuarios" value={stats?.users?.total} icon={Users} color="bg-blue-500" />
        <KpiCard title="Quinielas" value={stats?.engagement?.quinielas} icon={Trophy} color="bg-yellow-500" />
        <KpiCard title="Partidos Hoy" value={stats?.operations?.matches_today} icon={Activity} color="bg-green-500" />
        <KpiCard title="Telegram Link" value={stats?.engagement?.telegram} icon={TrendingUp} color="bg-purple-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" /> Actividad Reciente
          </h3>
          <div className="h-64 flex items-center justify-center border-2 border-dashed border-white/5 rounded-xl text-muted-foreground">
            Gráfico de actividad en desarrollo 📈
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Server className="w-5 h-5 text-primary" /> Salud del Sistema
          </h3>
          <div className="space-y-4">
            {['Database', 'API Sync', 'Celery Workers', 'AI Engine'].map((item) => (
              <div key={item} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                <span className="text-sm font-medium">{item}</span>
                <span className="flex items-center gap-1 text-xs text-green-400 font-bold">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" /> ONLINE
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
