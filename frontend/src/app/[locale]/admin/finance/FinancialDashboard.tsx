"use client";

import { TrendingUp, Users, Wallet, ArrowUpRight } from "lucide-react";

interface FinancialMetrics {
  mrr?: number;
  active_customers?: number;
}

export function FinancialDashboard({ metrics }: { metrics: FinancialMetrics }) {
  const cards = [
    { label: "MRR (Ingresos Mensuales)", value: `${metrics?.mrr || 0}€`, icon: TrendingUp, color: "text-green-500" },
    { label: "Suscriptores Activos", value: metrics?.active_customers || 0, icon: Users, color: "text-blue-500" },
    { label: "Balance Disponible", value: "Pendiente", icon: Wallet, color: "text-yellow-500" },
    { label: "Crecimiento vs mes anterior", value: "+12.5%", icon: ArrowUpRight, color: "text-purple-500" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
      {cards.map((card) => (
        <div key={card.label} className="glass rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-xl bg-white/5 ${card.color}`}>
              <card.icon className="w-6 h-6" />
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-1">{card.label}</p>
          <h3 className="text-2xl font-bold">{card.value}</h3>
        </div>
      ))}
    </div>
  );
}
