'use client';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/hooks/useAuth';
import { Progress } from '@/components/ui/progress';
import { Info, Loader2 } from 'lucide-react';
import { api } from '@/lib/api';
import { useT, useLocale } from '@/hooks/useTranslations';

interface QuotaProgressProps {
  feature: 'picks' | 'explanations' | 'quinielas';
  period?: 'daily' | 'weekly';
  className?: string;
}

export default function QuotaProgress({ 
  feature, 
  period = 'daily', 
  className = "" 
}: QuotaProgressProps) {
  const { user, token } = useAuthStore();
  const t = useT('common');
  const tPicks = useT('picks');
  const { locale } = useLocale();
  
  const [quota, setQuota] = useState<{ used: number; limit: number; reset_at: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || !token) return;
    
    setLoading(true);
    // Fetch quota status from API
    api.get(`/user/quota/${feature}?period=${period}`)
      .then(res => setQuota(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user, token, feature, period]);

  if (!user || (!quota && !loading)) return null;
  
  if (loading) {
    return (
      <div className={`flex items-center gap-2 text-muted-foreground text-xs animate-pulse ${className}`}>
        <Loader2 className="w-3 h-3 animate-spin" />
        <span>{t('loading')}</span>
      </div>
    );
  }

  if (!quota) return null;
  
  // Ilimitado
  if (quota.limit === -1) {
    return (
      <div className={`flex items-center gap-2 text-emerald-500 text-[10px] font-black uppercase tracking-widest bg-emerald-500/5 px-3 py-1 rounded-full border border-emerald-500/10 ${className}`}>
        <span className="animate-pulse">✨ {t('quota.unlimited', { feature: feature.toUpperCase() })}</span>
      </div>
    );
  }
  
  const percentage = Math.min((quota.used / quota.limit) * 100, 100);
  
  const resetDate = new Date(quota.reset_at).toLocaleDateString(locale === 'es' ? 'es-ES' : 'en-US', { 
    weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  });
  
  const label = feature === 'picks' ? tPicks('title') : 
                feature === 'explanations' ? 'AI Analysis' : 'Pools';
  
  return (
    <div className={`space-y-3 bg-card/40 backdrop-blur-md p-4 rounded-2xl border border-white/5 shadow-lg ${className}`}>
      <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
        <span className="text-muted-foreground">
          {label}:
          <span className="text-primary italic ml-2 text-sm">
            {quota.used}/{quota.limit}
          </span>
        </span>
        <span className="text-muted-foreground/60 flex items-center gap-1.5 bg-muted/20 px-2 py-0.5 rounded-md">
          <Info size={10} />
          {t('quota.reset_at', { date: resetDate })}
        </span>
      </div>
      
      <div className="relative">
        <Progress value={percentage} className="h-1.5 bg-muted/30" />
        {percentage > 80 && (
          <div className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full animate-ping" />
        )}
      </div>

      {quota.used >= quota.limit ? (
        <p className="text-[9px] text-primary font-black uppercase tracking-tighter animate-bounce text-center">
          {t('quota.limit_reached')}
        </p>
      ) : quota.limit - quota.used <= 2 ? (
        <p className="text-[9px] text-orange-500 font-bold uppercase tracking-tight text-center">
          {t('quota.remaining', { remaining: quota.limit - quota.used })}
        </p>
      ) : null}
    </div>
  );
}
