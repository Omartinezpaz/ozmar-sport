'use client'

import { useState } from 'react'
import { Trophy, Star, ArrowRight, Edit3, ChevronRight, ChevronLeft } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useBracketPredictions } from '@/store/useBracketPredictions'
import { MatchNodeEditor } from '@/components/worldcup/MatchNodeEditor'
import { OzmarIcon } from '@/components/common/OzmarIcon'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslations } from 'next-intl'
import {
  ROUND_OF_32_DEFINITIONS,
  ROUND_OF_16_DEFINITIONS,
  QUARTER_FINAL_DEFINITIONS,
  SEMI_FINAL_DEFINITIONS,
  FINAL_DEFINITION,
  BRACKET_MATCHES,
  WC_Match,
} from '@/lib/world-cup-data'
import { resolvePlaceholder } from '@/lib/world-cup-utils'
import { WorldCupWinnerCard } from './WorldCupWinnerCard'

// ─── Tipos ────────────────────────────────────────────────────────────────────

type RoundId = 'r32' | 'r16' | 'qf' | 'sf' | 'final'

type MatchPrediction = {
  homeScore:   number | null
  awayScore:   number | null
  penaltyWinnerId?: string | null
  isSubmitted: boolean
}

interface MatchNodeProps {
  match:       WC_Match
  onClick:     () => void
  prediction?: MatchPrediction
  dark?:       boolean
}

interface WorldCupBracketProps {
  onSync?:    () => void
  isSyncing?: boolean
  dark?:      boolean
}

// ─── Constantes ───────────────────────────────────────────────────────────────

// ROUNDS constant moved inside component to use translations

// ─── MatchNode ────────────────────────────────────────────────────────────────

function TeamRow({
  teamName, flag, score, isWinner, dark,
}: {
  teamName: string
  flag:     string
  score?:   number | null
  isWinner: boolean
  dark:     boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 overflow-hidden">
        <div className={cn(
          'w-8 h-8 border rounded-lg flex items-center justify-center bg-white/5 shrink-0 transition-colors',
          dark
            ? 'border-white/10 group-hover:bg-primary/10'
            : 'border-slate-200 group-hover:bg-emerald-50/50'
        )}>
          <span className={cn('text-[9px] font-black font-bebas', dark ? 'text-white/40' : 'text-slate-400')}>
            {flag}
          </span>
        </div>
        <span className={cn(
          'text-[11px] font-black uppercase tracking-widest truncate',
          isWinner ? 'text-primary' : dark ? 'text-white/80' : 'text-slate-700'
        )}>
          {teamName}
        </span>
      </div>
      {score != null && (
        <span className="text-xl font-bebas font-black text-primary">{score}</span>
      )}
    </div>
  )
}

function MatchNode({ match, onClick, prediction, dark = true }: MatchNodeProps) {
  const t = useTranslations('dashboard.worldcup')
  const state    = useBracketPredictions()
  const homeTeam = resolvePlaceholder(match.home, state, BRACKET_MATCHES)
  const awayTeam = resolvePlaceholder(match.away, state, BRACKET_MATCHES)

  const formatPlaceholder = (placeholder: string) => {
    if (placeholder.startsWith('Ganador')) {
      return t('winner_of', { ref: placeholder.replace('Ganador ', '') })
    }
    if (placeholder.startsWith('3º')) {
      return t('placeholder_3rd', { groups: placeholder.replace('3º ', '') })
    }
    return placeholder
  }

  const hasScore = prediction?.homeScore != null && prediction?.awayScore != null
  const winner   = hasScore
    ? prediction!.homeScore! > prediction!.awayScore! ? 'home'
    : prediction!.awayScore! > prediction!.homeScore! ? 'away'
    : prediction!.penaltyWinnerId ?? null
    : null

  return (
    <motion.div
      layout
      onClick={onClick}
      className={cn(
        'w-[260px] p-4 relative group transition-all duration-500 shadow-xl cursor-pointer rounded-xl border',
        hasScore ? 'border-primary/30 shadow-[0_0_20px_rgba(16,185,129,0.15)]' : 'border-white/5',
        dark ? 'bg-slate-900 text-white' : 'bg-white text-slate-950 border-slate-200'
      )}
    >
      <div className="absolute -top-2 -right-2 bg-primary text-black p-1.5 opacity-0 group-hover:opacity-100 transition-all shadow-xl rounded-lg z-20">
        <Edit3 size={10} />
      </div>

      <div className="space-y-4">
        <TeamRow
          teamName={homeTeam?.name ?? formatPlaceholder(match.home)}
          flag={homeTeam?.flag ?? match.home.slice(0, 3)}
          score={prediction?.homeScore}
          isWinner={winner === 'home'}
          dark={dark}
        />

        <div className={cn('h-px relative', dark ? 'bg-white/5' : 'bg-slate-100')}>
          <div className={cn(
            'absolute left-1/2 -top-1.5 -translate-x-1/2 px-2 text-[7px] font-black tracking-widest uppercase',
            dark ? 'bg-slate-900 text-white/20' : 'bg-white text-slate-300'
          )}>
            VS
          </div>
        </div>

        <TeamRow
          teamName={awayTeam?.name ?? formatPlaceholder(match.away)}
          flag={awayTeam?.flag ?? match.away.slice(0, 3)}
          score={prediction?.awayScore}
          isWinner={winner === 'away'}
          dark={dark}
        />
      </div>
    </motion.div>
  )
}

// Redundant ChampionDisplay removed to use WorldCupWinnerCard

// ─── WorldCupBracket ──────────────────────────────────────────────────────────

export function WorldCupBracket({
  onSync, isSyncing = false, dark = true,
}: WorldCupBracketProps) {
  const t = useTranslations('dashboard.worldcup')
  const { predictions, setPrediction, groupPredictions, bestThirdTeamIds } = useBracketPredictions()
  const [editingMatch, setEditingMatch] = useState<WC_Match | null>(null)
  const [activeRound,  setActiveRound]  = useState<RoundId>('r32')

  const ROUNDS: { id: RoundId; name: string; matches: WC_Match[] }[] = [
    { id: 'r32',   name: t('round_r32'), matches: ROUND_OF_32_DEFINITIONS  },
    { id: 'r16',   name: t('round_r16'), matches: ROUND_OF_16_DEFINITIONS  },
    { id: 'qf',    name: t('round_qf'),  matches: QUARTER_FINAL_DEFINITIONS },
    { id: 'sf',    name: t('round_sf'),  matches: SEMI_FINAL_DEFINITIONS    },
    { id: 'final', name: t('round_final'), matches: [FINAL_DEFINITION]        },
  ]

  const activeIdx   = ROUNDS.findIndex(r => r.id === activeRound)
  const canGoPrev   = activeIdx > 0
  const canGoNext   = activeIdx < ROUNDS.length - 1

  const goTo = (delta: -1 | 1) => {
    const next = ROUNDS[activeIdx + delta]
    if (next) setActiveRound(next.id)
  }

  return (
    <div className={cn(
      'relative w-full py-12 transition-colors duration-500 rounded-[3rem] overflow-hidden border',
      dark ? 'bg-[#080d12] border-white/5' : 'bg-slate-50 border-slate-200'
    )}>

      {/* Navegación móvil */}
      <div className="lg:hidden flex items-center justify-between px-6 mb-8">
        <button
          disabled={!canGoPrev}
          onClick={() => goTo(-1)}
          className="p-3 bg-primary/10 text-primary rounded-2xl disabled:opacity-20"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
          <p className={cn('text-[8px] font-black uppercase tracking-[0.4em] mb-1', dark ? 'text-primary/60' : 'text-emerald-600/60')}>
            {t('current_phase')}
          </p>
          <h4 className={cn('text-xl font-bebas font-black uppercase tracking-wider', dark ? 'text-white' : 'text-slate-900')}>
            {ROUNDS[activeIdx].name}
          </h4>
        </div>
        <button
          disabled={!canGoNext}
          onClick={() => goTo(1)}
          className="p-3 bg-primary/10 text-primary rounded-2xl disabled:opacity-20"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Header desktop */}
      <div className="hidden lg:grid grid-cols-5 gap-4 px-12 mb-12 border-b border-white/5 pb-8">
        {ROUNDS.map(r => (
          <div key={r.id} className="text-center">
            <p className={cn('text-[8px] font-black uppercase tracking-[0.4em] mb-2', dark ? 'text-primary/40' : 'text-emerald-600/40')}>
              {t('round_label')}
            </p>
            <h4 className={cn('text-sm font-black uppercase tracking-widest', dark ? 'text-white/60' : 'text-slate-400')}>
              {r.name}
            </h4>
          </div>
        ))}
      </div>

      {/* Grid de rondas */}
      <div className="relative overflow-x-auto lg:overflow-visible pb-12">
        <div className="min-w-[1200px] lg:min-w-full px-6 lg:px-12">
          <div className="grid grid-cols-5 gap-8 items-start">
            {ROUNDS.map(round => (
              <div
                key={round.id}
                className={cn(
                  'flex flex-col gap-6 transition-all duration-500 lg:opacity-100',
                  activeRound === round.id ? 'opacity-100' : 'hidden lg:flex lg:opacity-30 hover:opacity-100'
                )}
              >
                <div className={cn(
                  'flex flex-col gap-6',
                  round.id === 'r32' ? 'justify-start' : 'justify-around h-full'
                )}>
                  {round.matches.map(match => (
                    <MatchNode
                      key={match.id}
                      match={match}
                      dark={dark}
                      onClick={() => setEditingMatch(match)}
                      prediction={predictions[match.id]}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {(() => {
          const finalMatch = predictions['final'];
          const hasResult = finalMatch?.homeScore != null && finalMatch?.awayScore != null;
          if (!hasResult) return null;

          const state = { predictions, groupPredictions, bestThirdTeamIds };
          const homeTeam = resolvePlaceholder(FINAL_DEFINITION.home, state, BRACKET_MATCHES);
          const awayTeam = resolvePlaceholder(FINAL_DEFINITION.away, state, BRACKET_MATCHES);

          let winner = null;
          if (finalMatch.homeScore! > finalMatch.awayScore!) {
            winner = homeTeam;
          } else if (finalMatch.awayScore! > finalMatch.homeScore!) {
            winner = awayTeam;
          } else {
            // Draw - check penalty winner
            winner = finalMatch.penaltyWinnerId === 'home' ? homeTeam : awayTeam;
          }

          return <WorldCupWinnerCard winner={winner} dark={dark} />;
        })()}
      </AnimatePresence>

      {/* Sync CTA */}
      <div className="flex flex-col items-center gap-6 mt-12 px-12">
        <div className={cn('h-px w-full max-w-md', dark ? 'bg-white/10' : 'bg-slate-200')} />
        <button
          onClick={onSync}
          disabled={isSyncing}
          className={cn(
            'group flex items-center gap-8 px-12 py-6 rounded-3xl transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed',
            dark ? 'bg-white text-black hover:bg-primary' : 'bg-slate-950 text-white hover:bg-emerald-600'
          )}
        >
          <div className="text-left">
            <p className={cn(
              'text-[8px] font-black uppercase tracking-[0.3em]',
              dark ? 'text-primary group-hover:text-black' : 'text-primary group-hover:text-white'
            )}>
              {isSyncing ? t('transmitting') : t('sync_interface')}
            </p>
            <p className="text-lg font-black uppercase tracking-tight">
              {isSyncing ? t('syncing') : t('save_bracket')}
            </p>
          </div>
          {isSyncing ? (
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          ) : (
            <ArrowRight className="group-hover:translate-x-2 transition-transform" />
          )}
        </button>
      </div>

      {/* Editor modal */}
      {editingMatch && (
        <MatchNodeEditor
          isOpen
          onClose={() => setEditingMatch(null)}
          match={{ id: editingMatch.id, home: editingMatch.home, away: editingMatch.away }}
          initialHome={predictions[editingMatch.id]?.homeScore ?? null}
          initialAway={predictions[editingMatch.id]?.awayScore ?? null}
          initialPenaltyWinnerId={predictions[editingMatch.id]?.penaltyWinnerId ?? null}
          onSave={(id, home, away, penaltyWinnerId) =>
            setPrediction(id, { 
              homeScore: home, 
              awayScore: away, 
              penaltyWinnerId,
              isSubmitted: false 
            })
          }
        />
      )}
    </div>
  )
}