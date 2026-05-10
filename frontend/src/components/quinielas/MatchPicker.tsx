'use client';
import { useState, useMemo } from 'react';
import { useLocale, useT } from '@/hooks/useTranslations';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ShieldCheck, Clock, AlertTriangle } from 'lucide-react';

interface Match {
  id: number;
  home: string; away: string;
  league: string; kickoff: string;
  odds: { home: number; draw: number; away: number };
}

interface MatchPickerProps {
  matches: Match[];
  quinielaDeadline?: string;
  onSubmit: (picks: Record<number, '1'|'X'|'2'>) => void;
}

export default function MatchPicker({ matches, quinielaDeadline, onSubmit }: MatchPickerProps) {
  const { locale } = useLocale();
  const t = useT('dashboard');
  const [picks, setPicks] = useState<Record<number, '1'|'X'|'2'>>({});
  const [showWarning, setShowWarning] = useState(false);
  
  const deadline = useMemo(() => quinielaDeadline ? new Date(quinielaDeadline) : new Date(Date.now() + 86400000), [quinielaDeadline]);
  
  const timeLeft = useMemo(() => {
    const diff = deadline.getTime() - Date.now();
    if (diff <= 0) return { expired: true };
    const hours = Math.floor(diff / 36e5);
    const mins = Math.floor((diff % 36e5) / 6e4);
    return { expired: false, hours, mins };
  }, [deadline]);

  const handlePick = (matchId: number, selection: '1'|'X'|'2') => {
    setPicks(prev => ({ ...prev, [matchId]: selection }));
    // Anti-cheat: mostrar warning si cambia pick cerca del deadline
    if (timeLeft.expired || (!timeLeft.expired && timeLeft.hours === 0 && timeLeft.mins < 10)) {
      setShowWarning(true);
    }
  };

  const canSubmit = Object.keys(picks).length === matches.length && !timeLeft.expired;

  return (
    <div className="space-y-6">
      {/* Deadline Banner */}
      <div className={`p-4 rounded-xl border ${timeLeft.expired ? 'bg-red-500/10 border-red-500/30' : 'bg-blue-500/10 border-blue-500/30'}`}>
        <div className="flex items-center gap-2">
          <Clock size={18} className={timeLeft.expired ? 'text-red-400' : 'text-blue-400'} />
          <span className="font-medium text-white">
            {timeLeft.expired 
              ? `❌ ${t('match_picker.deadline_expired')}` 
              : `⏰ ${t('match_picker.deadline_time', { hours: timeLeft.hours, mins: timeLeft.mins })}`}
          </span>
        </div>
        {showWarning && (
          <p className="text-xs text-amber-400 mt-2 flex items-center gap-1">
            <AlertTriangle size={12} /> {t('match_picker.audit_warning')}
          </p>
        )}
      </div>

      {/* Match Cards */}
      <div className="space-y-4">
        {matches.map(match => (
          <Card key={match.id} className="bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-all duration-300 shadow-lg">
            <CardContent className="p-5">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <Badge variant="outline" className="text-[10px] uppercase tracking-wider mb-2 border-emerald-500/30 text-emerald-400">{match.league}</Badge>
                  <p className="text-xs text-slate-400 flex items-center gap-1">
                    <Clock size={10} />
                    {new Date(match.kickoff).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                {picks[match.id] && (
                  <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 animate-pulse">
                    <ShieldCheck size={12} className="mr-1" /> {t('match_picker.selected')}
                  </Badge>
                )}
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                {(['1','X','2'] as const).map(opt => (
                  <Button
                    key={opt}
                    variant={picks[match.id] === opt ? 'default' : 'outline'}
                    className={`h-16 flex flex-col transition-all duration-200 ${
                        picks[match.id] === opt 
                        ? 'bg-emerald-600 hover:bg-emerald-500 scale-[1.02] shadow-emerald-500/20' 
                        : 'border-slate-700 hover:bg-slate-800 hover:border-slate-600'
                    }`}
                    onClick={() => handlePick(match.id, opt)}
                    disabled={timeLeft.expired}
                  >
                    <span className="text-xl font-black mb-1">{opt}</span>
                    <span className="text-[10px] font-medium opacity-60">
                        @{opt === '1' ? match.odds.home : opt === 'X' ? match.odds.draw : match.odds.away}
                    </span>
                  </Button>
                ))}
              </div>
              
              <div className="mt-4 flex items-center justify-between">
                <div className="text-sm font-bold text-white tracking-tight flex items-center gap-3">
                    <span className="truncate max-w-[100px]">{match.home}</span>
                    <span className="text-[10px] text-slate-500 italic font-normal">v</span>
                    <span className="truncate max-w-[100px]">{match.away}</span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono">ID: #{match.id}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Submit Bar - Fixed at bottom of container */}
      <div className="sticky bottom-4 bg-slate-900/95 backdrop-blur-md p-6 border border-slate-800 rounded-2xl shadow-2xl z-10">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-bold text-white">
                {t('match_picker.progress', { count: Object.keys(picks).length, total: matches.length })}
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div 
                    className="h-full bg-emerald-500 transition-all duration-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" 
                    style={{ width: `${(Object.keys(picks).length / matches.length) * 100}%` }}
                />
            </div>
          </div>
          <Button 
            size="lg" 
            disabled={!canSubmit}
            onClick={() => onSubmit(picks)}
            className="bg-emerald-600 hover:bg-emerald-500 hover:scale-105 active:scale-95 transition-all text-sm px-8"
          >
            {timeLeft.expired ? t('match_picker.button_closed') : t('match_picker.button_confirm')}
          </Button>
        </div>
      </div>
    </div>
  );
}
