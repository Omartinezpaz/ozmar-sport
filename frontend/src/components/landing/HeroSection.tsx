import { Button } from "@/components/ui/button";
import { Zap, MoveRight } from "lucide-react";
import Link from "next/link";

export function HeroSection() {
  return (
    <section className="relative pt-24 pb-16 px-4 overflow-hidden bg-gradient-to-b from-background via-background to-primary/5">
      {/* Background Orbs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full -z-10 pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-6xl mx-auto text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-black uppercase tracking-widest animate-fade-in">
          <Zap className="w-3.5 h-3.5 fill-primary" />
          <span>72% Win Rate Verificado por IA</span>
        </div>
        
        <h1 className="text-5xl md:text-8xl font-black tracking-tighter leading-[0.9] animate-slide-up">
          EL PODER DE LA <br />
          <span className="text-primary italic">INTELIGENCIA</span> <br />
          DEPORTIVA.
        </h1>
        
        <p className="max-w-2xl mx-auto text-muted-foreground text-lg md:text-xl font-medium tracking-tight animate-fade-in-delayed">
          Predicciones de fútbol basadas en algoritmos de aprendizaje profundo. 
          Auditoría en tiempo real, transparencia total e ingresos consistentes.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 animate-fade-in-delayed-more">
          <Button size="lg" className="h-14 px-10 rounded-full font-black text-lg shadow-2xl shadow-primary/30 group" asChild>
            <Link href="/register">
              EMPEZAR AHORA
              <MoveRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" className="h-14 px-10 rounded-full font-black text-lg border-2 hover:bg-muted" asChild>
            <Link href="/track-record">
              VER AUDITORÍA
            </Link>
          </Button>
        </div>

        {/* Floating Badges */}
        <div className="pt-16 grid grid-cols-2 md:grid-cols-4 gap-8 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
           <div className="text-sm font-black italic">POSTGRESQL + AI</div>
           <div className="text-sm font-black italic">DIXON-COLES ENGINE</div>
           <div className="text-sm font-black italic">STRIPE SECURE</div>
           <div className="text-sm font-black italic">REAL-TIME DATA</div>
        </div>
      </div>
    </section>
  );
}
