'use client'

import { useState } from 'react'
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogDescription, DialogFooter, DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { quinielasApi } from '@/lib/api'
import { useRouter } from 'next/navigation'
import { Search, ArrowRight, Loader2, Ticket } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── Tipos ────────────────────────────────────────────────────────────────────

type QuinielaStatus = 'open' | 'closed' | string

type FoundQuiniela = {
  id:          number
  name:        string
  season_week: number
  status:      QuinielaStatus
}

// ─── Constantes ───────────────────────────────────────────────────────────────

const MIN_CODE_LENGTH = 3
const MAX_CODE_LENGTH = 10

// ─── Componente ───────────────────────────────────────────────────────────────

export default function JoinQuinielaButton() {
  const [code,           setCode]           = useState('')
  const [loading,        setLoading]        = useState(false)
  const [error,          setError]          = useState<string | null>(null)
  const [foundQuiniela,  setFoundQuiniela]  = useState<FoundQuiniela | null>(null)
  const [open,           setOpen]           = useState(false)
  const router = useRouter()

  const canSearch = code.length >= MIN_CODE_LENGTH && !loading
  const isOpen    = foundQuiniela?.status === 'open'

  const handleSearch = async () => {
    if (!canSearch) return
    setLoading(true)
    setError(null)
    try {
      const data = await quinielasApi.getByCode(code)
      setFoundQuiniela(data as FoundQuiniela)
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })
        ?.response?.data?.detail
      setError(detail ?? 'Código no válido o quiniela no encontrada')
      setFoundQuiniela(null)
    } finally {
      setLoading(false)
    }
  }

  const handleJoin = () => {
    if (!foundQuiniela) return
    setOpen(false)
    router.push(`/dashboard/quinielas/${foundQuiniela.id}`)
  }

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setCode(e.target.value.toUpperCase())

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !foundQuiniela) handleSearch()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="relative z-10 px-8 py-4 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-black font-bebas text-2xl rounded-2xl transition-all flex items-center gap-3 group">
          <Ticket size={24} className="text-primary group-hover:rotate-12 transition-transform" />
          <span>Unirse con Código</span>
        </button>
      </DialogTrigger>

      <DialogContent className="bg-[#0f172a] border-white/10 text-white sm:max-w-md rounded-[2rem] overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />

        <DialogHeader>
          <DialogTitle className="text-4xl font-black font-bebas uppercase tracking-tight">
            Ingresa tu <span className="text-primary">Código</span>
          </DialogTitle>
          <DialogDescription className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">
            Las quinielas privadas requieren un código de acceso para participar.
          </DialogDescription>
        </DialogHeader>

        <div className="py-8 space-y-6">
          {/* Input de código */}
          <div className="relative">
            <Input
              placeholder="Ej: OZMAR7"
              value={code}
              onChange={handleCodeChange}
              onKeyDown={handleKeyDown}
              maxLength={MAX_CODE_LENGTH}
              className="bg-white/5 border-white/10 h-20 text-3xl font-black font-bebas tracking-[0.4em] text-center focus:border-primary focus:ring-primary/20 rounded-2xl placeholder:opacity-20 uppercase"
            />
            {loading && (
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                <Loader2 className="animate-spin text-primary" size={24} />
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
              <p className="text-rose-500 text-[10px] font-black uppercase text-center">{error}</p>
            </div>
          )}

          {/* Quiniela encontrada */}
          {foundQuiniela && (
            <div className="bg-primary/10 border border-primary/20 p-6 rounded-2xl animate-in fade-in zoom-in-95 duration-500 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none">
                <Ticket size={64} />
              </div>
              <p className="text-primary text-[10px] font-black uppercase tracking-widest mb-1 relative z-10">
                Quiniela Encontrada
              </p>
              <h4 className="text-3xl font-black font-bebas uppercase text-white relative z-10">
                {foundQuiniela.name}
              </h4>
              <div className="flex items-center gap-3 mt-2 relative z-10">
                <span className="px-2 py-0.5 bg-white/5 rounded text-[9px] font-black text-slate-400 uppercase">
                  Semana {foundQuiniela.season_week}
                </span>
                <span className={cn(
                  'px-2 py-0.5 rounded text-[9px] font-black uppercase',
                  isOpen ? 'bg-primary/20 text-primary' : 'bg-rose-500/20 text-rose-500'
                )}>
                  {isOpen ? 'Abierta' : 'Cerrada'}
                </span>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="sm:justify-center flex-col gap-3 pb-4">
          {!foundQuiniela ? (
            <button
              onClick={handleSearch}
              disabled={!canSearch}
              className="w-full h-16 bg-white text-slate-950 hover:bg-primary font-black font-bebas text-2xl rounded-2xl transition-all group disabled:opacity-40 flex items-center justify-center gap-2"
            >
              Buscar Quiniela
              <Search size={20} className="group-hover:scale-110 transition-transform" />
            </button>
          ) : (
            <button
              onClick={handleJoin}
              disabled={!isOpen}
              className="w-full h-16 bg-primary text-slate-950 hover:scale-105 font-black font-bebas text-2xl rounded-2xl transition-all shadow-xl shadow-primary/20 group disabled:opacity-40 flex items-center justify-center gap-2"
            >
              Participar Ahora
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          )}
          <p className="text-center text-[9px] text-slate-500 font-bold uppercase tracking-widest">
            Al unirte, aceptas las reglas de fair-play de Ozmar Sport.
          </p>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
