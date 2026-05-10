'use client';

import { useEffect, useState } from 'react';
import { useBettingSlip } from '@/hooks/useBettingSlip';
import { useAuthStore } from '@/hooks/useAuth';
import { useLocale, useT } from '@/hooks/useTranslations';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  RefreshCcw, 
  TrendingUp, 
  BarChart3, 
  Trash2, 
  CheckCircle, 
  XCircle,
  Share2
} from 'lucide-react';
import { toast } from 'sonner';

export default function BettingSlipTracker() {
  const user = useAuthStore((state) => state.user);
  const t = useT('dashboard');
  const { locale } = useLocale();
  const { localPicks, syncedSlips, syncToBackend, fetchSyncedSlips, removePick } = useBettingSlip();
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    if (user) {
      fetchSyncedSlips();
    }
  }, [user, fetchSyncedSlips]);

  const handleSync = async () => {
    if (!user) {
      toast.error(t('betting_slip.toast_login'));
      return;
    }
    setIsSyncing(true);
    try {
      await syncToBackend(user.id, locale);
      toast.success(t('betting_slip.toast_success'));
    } catch (error) {
      toast.error(t('betting_slip.toast_error'));
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* 🔴 Local / Unsynced Picks */}
      {localPicks.length > 0 && (
        <Card className="border-amber-500/30 bg-amber-500/5 backdrop-blur-xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xl font-black font-bebas text-white uppercase tracking-tight">{t('betting_slip.pending_title')}</CardTitle>
              <CardDescription className="text-amber-500/70 font-bold uppercase tracking-widest text-[9px]">
                {t('betting_slip.pending_sub')}
              </CardDescription>
            </div>
            <Button 
              onClick={handleSync} 
              disabled={isSyncing}
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black font-bebas text-lg px-6 rounded-xl"
            >
              {isSyncing ? <RefreshCcw className="animate-spin mr-2" size={18}/> : <RefreshCcw className="mr-2" size={18}/>}
              {t('betting_slip.sync_button')}
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {localPicks.map((pick) => (
              <div key={pick.id} className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-2xl group hover:border-amber-500/30 transition-all">
                <div>
                   <p className="text-white font-black uppercase text-sm">{pick.pick_type} - {pick.selected_outcome}</p>
                   <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Match ID: {pick.match_id} • Stake: {pick.suggested_stake}u</p>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => removePick(pick.id!)}
                  className="text-slate-500 hover:text-red-500 hover:bg-red-500/10"
                >
                  <Trash2 size={18} />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* 🟢 Synced Slips (Mi Historial) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {syncedSlips.length === 0 && localPicks.length === 0 ? (
          <div className="col-span-full py-20 text-center">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/10">
               <Plus className="text-slate-700" size={32} />
            </div>
            <h3 className="text-2xl font-black font-bebas text-white uppercase tracking-tight">{t('betting_slip.empty_title')}</h3>
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-2 max-w-xs mx-auto">
               {t('betting_slip.empty_sub')}
            </p>
          </div>
        ) : (
          syncedSlips.map((slip) => (
            <Card key={slip.id} className="bg-slate-900/50 border-white/5 hover:border-[#1D9E75]/30 transition-all group overflow-hidden">
               <CardHeader className="pb-4">
                  <div className="flex justify-between items-start mb-2">
                     <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest border-white/10 text-slate-500">
                        {t('betting_slip.slip_prefix')}{slip.id}
                     </Badge>
                     <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-white">
                        <Share2 size={14} />
                     </Button>
                  </div>
                  <CardTitle className="text-xl font-black font-bebas text-white uppercase tracking-tight group-hover:text-[#1D9E75] transition-colors">
                     {slip.name}
                  </CardTitle>
                  <CardDescription className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                     {new Date(slip.created_at).toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' })} • {slip.picks.length} picks
                  </CardDescription>
               </CardHeader>
               <CardContent className="space-y-3">
                  {slip.picks.map((pick: any) => (
                    <div key={pick.id} className="flex items-center justify-between text-xs py-2 border-b border-white/5 last:border-0">
                       <div>
                          <p className="font-bold text-slate-300 uppercase tracking-tighter">{pick.pick_type}</p>
                          <p className="text-[10px] text-slate-500">{pick.selected_outcome} @ {pick.actual_odds || '?'}</p>
                       </div>
                       <div>
                          {pick.status === 'won' && <CheckCircle className="text-emerald-500" size={14} />}
                          {pick.status === 'lost' && <XCircle className="text-red-500" size={14} />}
                          {pick.status === 'pending' && <Badge variant="secondary" className="text-[8px] h-5 px-1 bg-slate-800 text-slate-400">{t('betting_slip.status_waiting')}</Badge>}
                       </div>
                    </div>
                  ))}
               </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
