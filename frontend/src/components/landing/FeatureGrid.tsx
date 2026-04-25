import { Brain, Zap, Target, BarChart3, Bell, Coins } from "lucide-react";

const features = [
  {
    title: "Dixon-Coles Engine",
    description: "Algoritmos estadísticos avanzados que modelan la fuerza ofensiva y defensiva de cada equipo.",
    icon: <Brain className="w-6 h-6 text-primary" />,
    badge: "CORE"
  },
  {
    title: "Análisis de xG",
    description: "Goles esperados basados en la calidad de las ocasiones, no solo en la suerte del marcador.",
    icon: <Target className="w-6 h-6 text-emerald-500" />,
    badge: "PREMIUM"
  },
  {
    title: "+EV Betting Strategy",
    description: "Identificamos cuotas mal puestas por la casa comparando nuestra probabilidad interna vs el mercado.",
    icon: <BarChart3 className="w-6 h-6 text-blue-500" />,
    badge: "PRO"
  },
  {
    title: "Live Data Feed",
    description: "Conexión directa con APIs de alta velocidad para resultados y eventos en tiempo real.",
    icon: <Zap className="w-6 h-6 text-yellow-500" />,
    badge: "TECH"
  },
  {
    title: "Alertas Inteligentes",
    description: "Recibe notificaciones inmediatas en Telegram cuando la IA detecta una oportunidad de alto valor.",
    icon: <Bell className="w-6 h-6 text-orange-500" />,
    badge: "BOT"
  },
  {
    title: "Portfolio Management",
    description: "Gestión automatizada de bankroll para asegurar la sostenibilidad de tus inversiones.",
    icon: <Coins className="w-6 h-6 text-purple-500" />,
    badge: "STRATEGY"
  }
];

export function FeatureGrid() {
  return (
    <section className="py-24 px-4 bg-background">
      <div className="max-w-6xl mx-auto space-y-16">
        <div className="text-center space-y-4">
          <h2 className="text-4xl md:text-5xl font-black tracking-tighter">TECNOLOGÍA QUE <span className="text-primary">GANA PARTIDOS</span>.</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto font-medium">Nuestra stack tecnológica combina estadística clásica con aprendizaje profundo.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <div key={i} className="group p-8 rounded-[2rem] border border-white/5 bg-card hover:border-primary/20 hover:bg-primary/5 transition-all duration-500 shadow-xl shadow-black/5 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-muted/50 flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                  {feature.icon}
                </div>
                <div>
                    <h3 className="text-xl font-black tracking-tight mb-2 uppercase">{feature.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed font-medium">
                        {feature.description}
                    </p>
                </div>
              </div>
              <div className="pt-6">
                <span className="px-2 py-1 rounded bg-muted text-[8px] font-black tracking-widest uppercase opacity-60 group-hover:opacity-100 group-hover:bg-primary/20 group-hover:text-primary transition-all">
                  {feature.badge}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
