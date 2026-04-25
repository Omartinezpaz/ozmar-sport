import { Button } from "@/components/ui/button";
import { Check, ArrowRight } from "lucide-react";
import Link from "next/link";

const plans = [
  {
    name: "FREE",
    price: "0",
    description: "Para entusiastas que empiezan.",
    features: [
      "Predicciones 1X2 diarias",
      "Marcadores en vivo",
      "Acceso al canal público",
      "Auditoría básica"
    ],
    cta: "REGÍSTRATE GRATIS",
    featured: false
  },
  {
    name: "PRO",
    price: "19.99",
    description: "Para apostadores serios.",
    features: [
      "Value Bets (+EV) en directo",
      "Análisis Dixon-Coles completo",
      "Alertas personalizadas Telegram",
      "Top Picks de alta confianza",
      "Sin anuncios"
    ],
    cta: "EMPEZAR PLAN PRO",
    featured: true
  },
  {
    name: "EXPERT",
    price: "49.99",
    description: "Para profesionales e inversores.",
    features: [
      "Todo lo del Plan Pro",
      "Deep AI Analysis detallado",
      "API Access (Read-only)",
      "Historial completo CSV",
      "Soporte prioritario 24/7"
    ],
    cta: "SOLICITAR ACCESO",
    featured: false
  }
];

export function PricingSection() {
  return (
    <section className="py-24 px-4 bg-muted/30">
      <div className="max-w-6xl mx-auto space-y-16">
        <div className="text-center space-y-4">
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter">PLANES QUE <span className="text-primary italic">ESCALAN</span>.</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto font-medium">Invierte en inteligencia, no en suerte.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan, i) => (
            <div 
                key={i} 
                className={`relative p-8 rounded-[2.5rem] border transition-all duration-500 overflow-hidden flex flex-col ${
                    plan.featured 
                    ? "bg-card border-primary ring-2 ring-primary/20 scale-105 shadow-2xl shadow-primary/10 z-10" 
                    : "bg-muted/10 border-white/5 hover:bg-muted/20"
                }`}
            >
              {plan.featured && (
                <div className="absolute top-6 right-6 px-3 py-1 rounded-full bg-primary text-[10px] font-black tracking-widest text-primary-foreground uppercase">
                    MÁS POPULAR
                </div>
              )}

              <div className="space-y-2 mb-8">
                <div className="text-[10px] font-black tracking-[0.3em] text-muted-foreground uppercase">{plan.name}</div>
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-black tracking-tighter">${plan.price}</span>
                  <span className="text-muted-foreground text-sm font-bold">/mes</span>
                </div>
                <p className="text-muted-foreground text-sm font-medium pt-2">{plan.description}</p>
              </div>

              <div className="space-y-4 mb-10 flex-grow">
                {plan.features.map((feature, j) => (
                  <div key={j} className="flex items-center gap-3 text-sm font-medium">
                    <div className="p-1 rounded-full bg-primary/10">
                        <Check className="w-3 h-3 text-primary" />
                    </div>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <Button 
                variant={plan.featured ? "default" : "outline"} 
                className={`h-14 rounded-full font-black uppercase text-xs tracking-widest group ${
                    plan.featured ? "shadow-xl shadow-primary/20" : ""
                }`} 
                asChild
              >
                <Link href="/register">
                    {plan.cta}
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
