'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight, Sparkles } from 'lucide-react';
import useSWR from 'swr';
import { competitionsApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useT, useLocale } from '@/hooks/useTranslations';

export const EliteLeagueQuickAccess: React.FC = () => {
  const t = useT('dashboard');
  const { getLocalizedPath } = useLocale();
  const { data: competitions } = useSWR('competitions', competitionsApi.getAll);

  const popularNames = ['Primera Division', 'Premier League', 'Serie A', 'Bundesliga'];
  
  const leagues = competitions 
    ? competitions
        .filter(c => popularNames.some(name => c.name.includes(name)))
        .slice(0, 4)
        .map(c => ({
          name: c.name.includes('Primera') ? 'La Liga' : c.name,
          slug: c.slug || c.id.toString(),
          icon: c.name.includes('Primera') ? '🇪🇸' : 
                c.name.includes('Premier') ? '🏴󠁧󠁢󠁥󠁮󠁧󠁿' : 
                c.name.includes('Serie') ? '🇮🇹' : '🇩🇪',
          color: 'hover:border-primary/30'
        }))
    : [];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground">{t('leagues.quick_access')}</h3>
        <Link href={getLocalizedPath("/ligas")} className="text-[9px] font-black uppercase tracking-widest text-primary hover:underline">{t('leagues.all_leagues')}</Link>
      </div>

      <div className="grid grid-cols-2 gap-5">
        {leagues.map((league) => (
          <Link 
            key={league.slug}
            href={league.slug ? getLocalizedPath(`/ligas/${league.slug}`) : "#"}
            className={cn(
              "flex flex-col gap-5 p-8 bg-card border border-border rounded-3xl transition-all duration-500 group shadow-sm hover:shadow-xl hover:shadow-primary/5 hover:border-primary/30",
            )}
          >
            <div className="w-14 h-14 bg-muted border border-border rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform duration-500">
               {league.icon}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xl font-display font-black uppercase tracking-widest text-foreground group-hover:text-primary transition-colors">
                {league.name}
              </span>
              <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500">
                <ChevronRight size={18} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
