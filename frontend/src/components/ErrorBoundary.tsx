"use client"

import { Component, ErrorInfo, ReactNode } from "react"
import { AlertTriangle, RefreshCw, Home, ShieldAlert } from "lucide-react"

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface Props {
  children:  ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error:    Error | null
}

// ─── Constantes ───────────────────────────────────────────────────────────────

const IS_DEV = process.env.NODE_ENV === 'development'

// ─── ErrorBoundary ────────────────────────────────────────────────────────────

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary] Uncaught error:', error, info)
  }

  private reset = () => {
    this.setState({ hasError: false, error: null })
    window.location.reload()
  }

  private goHome = () => {
    window.location.href = '/dashboard'
  }

  render() {
    const { hasError, error } = this.state
    const { children, fallback } = this.props

    if (!hasError) return children
    if (fallback)  return fallback

    return (
      <div className="min-h-[400px] w-full flex items-center justify-center p-8 bg-card border-4 border-slate-950 dark:border-white/10 relative overflow-hidden">
        {/* Decoradores */}
        <div className="absolute inset-0 elite-radar-bg opacity-5 pointer-events-none" />
        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
          <ShieldAlert size={120} className="text-destructive rotate-12" />
        </div>

        <div className="relative z-10 max-w-lg w-full space-y-8 text-center">
          {/* Ícono */}
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-destructive/10 border-4 border-destructive mb-4 animate-pulse">
            <AlertTriangle className="text-destructive w-12 h-12" />
          </div>

          {/* Mensaje */}
          <div className="space-y-4">
            <h2 className="text-5xl font-black font-bebas tracking-widest text-slate-950 dark:text-white uppercase leading-none">
              <span className="text-destructive">Fallo Crítico</span><br />
              en el Módulo
            </h2>
            <p className="text-muted-foreground font-mono text-xs uppercase tracking-[0.2em] leading-relaxed border-l-4 border-destructive pl-4 text-left">
              El sistema encontró una excepción no controlada al renderizar este segmento.
              Se ha registrado el incidente para depuración técnica.
            </p>

            {IS_DEV && error?.message && (
              <pre className="bg-slate-950 text-primary p-4 text-[10px] font-mono text-left overflow-auto max-h-32 border-2 border-primary/20 whitespace-pre-wrap break-all">
                {error.message}
              </pre>
            )}
          </div>

          {/* Acciones */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-4">
            <button
              onClick={this.reset}
              className="h-16 px-8 bg-slate-950 text-white hover:bg-primary hover:text-slate-950 font-black font-bebas text-xl tracking-widest shadow-[6px_6px_0px_0px_rgba(0,0,0,0.15)] transition-all flex items-center gap-3"
            >
              Reiniciar Nodo <RefreshCw size={20} />
            </button>
            <button
              onClick={this.goHome}
              className="h-16 px-8 border-4 border-slate-950 dark:border-white/20 font-black font-bebas text-xl tracking-widest hover:bg-slate-100 dark:hover:bg-white/5 flex items-center gap-3"
            >
              Volver al Root <Home size={20} />
            </button>
          </div>
        </div>
      </div>
    )
  }
}
