'use client';
import { ReactNode, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Lock, Sparkles, ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { useAuthStore } from '@/hooks/useAuth';
import { useT } from '@/hooks/useTranslations';

interface TierGuardProps {
  children: ReactNode;
  requiredTier: 'free' | 'pro' | 'elite';
  feature?: string;
  fallback?: 'blur' | 'hide' | 'paywall';
  upgradeLink?: string;
}

export default function TierGuard({ 
  children, 
  requiredTier, 
  feature = 'content',
  fallback = 'paywall',
  upgradeLink = '/dashboard/upgrade'
}: TierGuardProps) {
  const { user, isLoading } = useAuthStore();
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => {
    if (!isLoading && user) {
      const tierOrder: Record<string, number> = { free: 0, pro: 1, elite: 2 };
      const userTier = (user.role || 'free') as string;
      if (tierOrder[userTier] < tierOrder[requiredTier]) {
        setShowPaywall(true);
      } else {
        setShowPaywall(false);
      }
    } else if (!isLoading && !user) {
      setShowPaywall(true);
    }
  }, [user, isLoading, requiredTier]);

  if (isLoading) {
    if (fallback === 'hide') return null;
    if (fallback === 'blur') return <div className="animate-pulse h-48 bg-muted/20 rounded-xl" />;
    return <PaywallSkeleton />;
  }

  if (!user) {
    return fallback === 'hide' ? null : <AuthPaywall feature={feature} />;
  }

  if (!showPaywall) {
    return <>{children}</>;
  }

  if (fallback === 'hide') return null;
  
  if (fallback === 'blur') {
    return (
      <div className="relative group">
        <div className="blur-md select-none pointer-events-none opacity-40 transition-all duration-500">
          {children}
        </div>
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <PaywallCard 
            requiredTier={requiredTier} 
            feature={feature}
            upgradeLink={upgradeLink}
            compact
          />
        </div>
      </div>
    );
  }

  return (
    <div className="my-6">
      <PaywallCard 
        requiredTier={requiredTier} 
        feature={feature}
        upgradeLink={upgradeLink}
      />
    </div>
  );
}

function PaywallCard({ 
  requiredTier, 
  feature, 
  upgradeLink, 
  compact = false 
}: { 
  requiredTier: string; 
  feature: string; 
  upgradeLink: string;
  compact?: boolean;
}) {
  const t = useT('tier');
  
  const benefits = t.raw('upgrade_benefits') as string[];

  if (compact) {
    return (
      <Card className="bg-background/80 border-primary/30 backdrop-blur-xl max-w-sm mx-auto shadow-2xl overflow-hidden rounded-2xl">
        <div className="h-1 bg-gradient-to-r from-primary to-blue-500" />
        <CardContent className="p-6 text-center space-y-4">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto border border-primary/20">
            <Lock className="text-primary" size={20} />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">{t('free')}</p>
            <p className="text-sm font-bold">
              <span className="text-primary italic">&quot;{feature}&quot;</span> {t('upgrade_title', { tier: requiredTier.toUpperCase() })}
            </p>
          </div>
          <Button asChild size="sm" className="w-full rounded-full font-black tracking-tighter shadow-lg shadow-primary/20">
            <Link href={upgradeLink || "#"}>{t('activate_tier', { tier: requiredTier.toUpperCase() })} <ArrowRight size={14} className="ml-1" /></Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card/60 backdrop-blur-2xl border-white/5 shadow-2xl overflow-hidden rounded-3xl group">
      <div className="h-2 bg-gradient-to-r from-primary via-blue-500 to-primary animate-gradient-x" />
      <CardHeader className="text-center pb-2">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4 border border-primary/20 group-hover:scale-110 transition-transform">
          <Sparkles className="text-primary" size={32} />
        </div>
        <CardTitle className="text-2xl font-black italic tracking-tighter">
          {t('upgrade_title', { tier: requiredTier.toUpperCase() })}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 py-4">
        {benefits.map((item, i) => (
          <div key={i} className="flex items-center gap-3 bg-muted/30 p-2 rounded-xl border border-white/5">
            <span className="text-emerald-500 font-bold">✨</span>
            <span className="text-sm font-medium">{item}</span>
          </div>
        ))}
      </CardContent>
      <CardFooter className="flex flex-col gap-4 pt-4 bg-muted/20">
        <Button asChild className="w-full h-12 rounded-full bg-primary hover:bg-primary/90 text-white font-black tracking-tighter shadow-xl shadow-primary/20">
          <Link href={upgradeLink || "#"}>{t('activate_tier', { tier: requiredTier.toUpperCase() })} →</Link>
        </Button>
        <p className="text-[10px] text-muted-foreground text-center font-black uppercase tracking-widest">
          {t('cancel_anytime')}
        </p>
      </CardFooter>
    </Card>
  );
}

function PaywallSkeleton() {
  return (
    <Card className="bg-muted/10 border-white/5 rounded-3xl overflow-hidden">
      <div className="animate-pulse space-y-4 p-8">
        <div className="h-16 w-16 bg-muted/20 rounded-full mx-auto" />
        <div className="h-8 bg-muted/20 rounded-xl w-3/4 mx-auto" />
        <div className="space-y-2">
          {[1,2,3].map(i => (
            <div key={i} className="h-10 bg-muted/20 rounded-xl" />
          ))}
        </div>
        <div className="h-12 bg-muted/20 rounded-full w-full" />
      </div>
    </Card>
  );
}

function AuthPaywall({ feature }: { feature: string }) {
  const t = useT('auth');
  
  return (
    <Card className="bg-card/40 backdrop-blur-xl border-white/5 rounded-3xl overflow-hidden shadow-2xl">
      <CardContent className="p-10 text-center space-y-6">
        <div className="w-20 h-20 bg-muted/20 rounded-full flex items-center justify-center mx-auto border border-white/10">
          <Lock className="text-muted-foreground" size={32} />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-black italic tracking-tighter uppercase">Acceso Restringido</h3>
          <p className="text-muted-foreground text-sm font-medium">
            Para auditar <span className="text-foreground font-bold underline decoration-primary underline-offset-4">{feature}</span>, necesitas iniciar sesión o crear una cuenta gratuita.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button variant="outline" asChild className="rounded-full h-12 px-8 font-black tracking-tighter bg-transparent border-white/10 hover:bg-white/5">
            <Link href="/login">{t('login').toUpperCase()}</Link>
          </Button>
          <Button asChild className="rounded-full h-12 px-8 font-black tracking-tighter shadow-lg shadow-primary/20">
            <Link href="/register">{t('register').toUpperCase()}</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
