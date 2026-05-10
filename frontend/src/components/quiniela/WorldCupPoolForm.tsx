'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { worldCupPredictionSchema, WorldCupPredictionValues } from '@/lib/schemas/world-cup'
import { Input } from '@/components/ui/input'
import { Trophy, Send, AlertCircle, CheckCircle2, Loader2, Sparkles } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { ResilientImage } from '@/components/ui/ResilientImage'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { quinielasApi } from '@/lib/api'

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface Match {
  id:               number
  home_team_name:   string
  away_team_name:   string
  home_team_flag?:  string
  away_team_flag?:  string
  scheduled_at:     string
  competition_name: string
}

interface WorldCupPoolFormProps {
  quinielaId: number
  matches:  Match[]
  poolName: string
}

// ─── Sub-componentes ──────────────────────────────────────────────────────────

function TeamSlot({ name, flag, side }: {
  name: string
  flag?: string
  side: 'home' | 'away'
}) {
  const isHome = side === 'home'
  return (
    <div className={cn(
      'md:col-span-2 text-center space-y-4',
      isHome ? 'md:text-right' : 'md:text-left'
    )}>
      <div className={cn(
        'relative w-20 h-20 bg-slate-50 rounded-[2rem] mx-auto flex items-center justify-center border border-slate-100 group-hover:border-primary/20 transition-all overflow-hidden shadow-inner',
        isHome ? 'md:ml-auto md:mr-0' : 'md:mr-auto md:ml-0'
      )}>
        {flag ? (
          <ResilientImage src={flag} alt={name} className="object-cover" />
        ) : (
          <Trophy className="w-10 h-10 text-slate-200" />
        )}
      </div>
      <div>
        <h4 className="text-2xl font-black font-bebas uppercase tracking-tight text-slate-900 truncate">
          {name}
        </h4>
        <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">
          {isHome ? 'Equipo Local' : 'Equipo Visitante'}
        </p>
      </div>
    </div>
  )
}

function ScoreInput({ id, field, register }: {
  id:       number
  field:    'predicted_home_score' | 'predicted_away_score'
  register: ReturnType<typeof useForm<WorldCupPredictionValues>>['register']
}) {
  return (
    <Input
      type="number"
      {...register(`predictions.${id}.${field}`, { valueAsNumber: true })}
      className="w-24 h-24 text-center font-black font-bebas text-5xl bg-slate-50 border-2 border-slate-100 focus:border-primary focus:bg-white rounded-[2rem] transition-all shadow-sm"
      placeholder="0"
    />
  )
}

function SuccessScreen({ poolName, onEdit }: { poolName: string; onEdit: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-card/50 backdrop-blur-xl border border-primary/20 p-12 rounded-[3rem] text-center"
    >
      <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-8 border border-primary/30">
        <CheckCircle2 className="w-10 h-10 text-primary" />
      </div>
      <h2 className="text-4xl font-black font-bebas uppercase mb-4 tracking-tight">
        ¡Marcadores Registrados!
      </h2>
      <p className="text-muted-foreground font-bold uppercase tracking-widest text-[10px] mb-10">
        Tus predicciones para {poolName} han sido procesadas. ¡Suerte!
      </p>
      <button
        onClick={onEdit}
        className="font-black font-bebas text-lg px-8 py-4 rounded-2xl border border-border hover:bg-primary hover:text-white hover:border-primary transition-all"
      >
        Editar Predicciones
      </button>
    </motion.div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function WorldCupPoolForm({ quinielaId, matches, poolName }: WorldCupPoolFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess,    setIsSuccess]    = useState(false)

  const { register, handleSubmit, formState: { errors } } =
    useForm<WorldCupPredictionValues>({
      resolver:      zodResolver(worldCupPredictionSchema),
      defaultValues: { predictions: {} },
    })

  const onSubmit = async (data: WorldCupPredictionValues) => {
    setIsSubmitting(true)
    try {
      const picks = Object.entries(data.predictions).reduce((acc, [matchId, scores]) => {
        if (scores.predicted_home_score !== undefined && scores.predicted_away_score !== undefined) {
          acc[matchId] = `${scores.predicted_home_score}-${scores.predicted_away_score}`
        }
        return acc
      }, {} as Record<string, string>)

      await quinielasApi.submitPicks(quinielaId, picks)
      setIsSuccess(true)
      toast.success('¡Predicciones guardadas con éxito!')
    } catch {
      toast.error('Error al guardar las predicciones')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSuccess) {
    return <SuccessScreen poolName={poolName} onEdit={() => setIsSuccess(false)} />
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-12">
      <div className="space-y-8">
        {matches.map((match, index) => {
          const matchErrors = errors.predictions?.[match.id]
          const hasError    = !!(matchErrors?.predicted_home_score || matchErrors?.predicted_away_score)

          return (
            <motion.div
              key={match.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="group relative bg-white border border-slate-100 p-10 rounded-[3rem] shadow-xl shadow-slate-200/40 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500"
            >
              {/* Badge numérico */}
              <div className="absolute -top-4 -left-4 w-12 h-12 bg-white border border-slate-100 shadow-lg rounded-2xl flex items-center justify-center font-black font-bebas text-xl text-slate-400 group-hover:text-primary group-hover:border-primary/20 transition-all">
                {index + 1}
              </div>

              {/* Badge IA */}
              <div className="absolute top-6 right-6">
                <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-100 rounded-full group-hover:border-primary/20 transition-all cursor-help">
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                  <span className="text-[9px] font-black uppercase text-slate-500 group-hover:text-primary transition-colors">
                    Análisis IA
                  </span>
                </div>
              </div>

              <div className="grid md:grid-cols-7 items-center gap-12">
                <TeamSlot name={match.home_team_name} flag={match.home_team_flag} side="home" />

                {/* Scores */}
                <div className="md:col-span-3">
                  <div className="flex items-center justify-center gap-8">
                    <ScoreInput id={match.id} field="predicted_home_score" register={register} />

                    <div className="flex flex-col items-center gap-3">
                      <span className="text-3xl font-black font-bebas text-slate-200">VS</span>
                      <div className="px-4 py-1.5 bg-primary/5 border border-primary/10 rounded-full">
                        <p className="text-[9px] font-black text-primary uppercase tracking-widest">
                          {match.competition_name}
                        </p>
                      </div>
                    </div>

                    <ScoreInput id={match.id} field="predicted_away_score" register={register} />
                  </div>

                  <AnimatePresence>
                    {hasError && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-[10px] font-black text-rose-500 uppercase tracking-widest text-center mt-6 flex items-center justify-center gap-1.5"
                      >
                        <AlertCircle className="w-3.5 h-3.5" />
                        Puntuación inválida (0–20)
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                <TeamSlot name={match.away_team_name} flag={match.away_team_flag} side="away" />
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Submit */}
      <div className="pt-16">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-28 bg-primary text-white font-black font-bebas text-5xl rounded-[2.5rem] shadow-[0_20px_50px_rgba(29,158,117,0.3)] hover:shadow-none hover:translate-y-1 transition-all flex items-center justify-center gap-5 uppercase tracking-wider disabled:opacity-50"
        >
          {isSubmitting ? (
            <Loader2 className="w-12 h-12 animate-spin" />
          ) : (
            <>
              Registrar Marcadores <Send className="w-10 h-10" />
            </>
          )}
        </button>
        <p className="text-center mt-8 text-[11px] font-black uppercase tracking-[0.4em] text-slate-400">
          Al enviar aceptas los términos y condiciones de la Quiniela Mundial 2026
        </p>
      </div>
    </form>
  )
}
