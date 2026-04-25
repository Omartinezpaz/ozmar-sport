"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw, Home, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[OZMAR-ERROR-BOUNDARY] Uncaught error:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="min-h-[400px] w-full flex items-center justify-center p-8 bg-card border-4 border-slate-950 dark:border-white/10 relative overflow-hidden group">
          {/* Decorative elements */}
          <div className="absolute inset-0 elite-radar-bg opacity-5 pointer-events-none" />
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <ShieldAlert size={120} className="text-destructive rotate-12" />
          </div>
          
          <div className="relative z-10 max-w-lg w-full space-y-8 text-center">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-destructive/10 border-4 border-destructive mb-4 animate-pulse">
              <AlertTriangle className="text-destructive w-12 h-12" />
            </div>
            
            <div className="space-y-4">
              <h2 className="text-5xl font-black font-bebas tracking-widest text-slate-950 dark:text-white uppercase leading-none">
                <span className="text-destructive">FALLO_CRÍTICO</span> <br />
                EN_EL_MÓDULO
              </h2>
              <p className="text-muted-foreground font-mono text-xs uppercase tracking-[0.2em] leading-relaxed border-l-4 border-destructive pl-4 text-left">
                El sistema encontró una excepción no controlada al renderizar este segmento. Se ha registrado el incidente para depuración técnica.
              </p>
              {process.env.NODE_ENV === 'development' && (
                <div className="bg-slate-950 text-primary p-4 text-[10px] font-mono text-left overflow-auto max-h-32 border-2 border-primary/20">
                  {this.state.error?.message}
                </div>
              )}
            </div>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-4">
              <Button 
                onClick={this.handleReset}
                className="h-16 px-8 bg-slate-950 text-white hover:bg-primary hover:text-slate-950 rounded-none font-black font-bebas text-xl tracking-widest shadow-[6px_6px_0px_0px_rgba(0,0,0,0.15)] transition-all flex items-center gap-3"
              >
                REINICIAR_NODO <RefreshCw size={20} />
              </Button>
              <Button 
                variant="outline"
                className="h-16 px-8 border-4 border-slate-950 dark:border-white/20 rounded-none font-black font-bebas text-xl tracking-widest hover:bg-slate-100 dark:hover:bg-white/5 flex items-center gap-3"
                onClick={() => window.location.href = '/dashboard'}
              >
                VOLVER_AL_ROOT <Home size={20} />
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
