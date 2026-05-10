import { Clock, Swords, Users } from 'lucide-react';
import { EliteToolLink } from '@/components/dashboard/Elite/EliteToolLink';
import { useT, useLocale } from '@/hooks/useTranslations';

export function EliteProToolkit() {
  const t = useT('dashboard');
  const { getLocalizedPath } = useLocale();

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground">{t('toolkit.title')}</h3>
        <div className="h-px flex-1 ml-6 bg-border" />
      </div>
      <div className="grid grid-cols-1 gap-6">
        {[
          { href: getLocalizedPath("/dashboard/analytics/h2h"), icon: Swords, title: t('toolkit.h2h.title'), sub: t('toolkit.h2h.sub') },
          { href: getLocalizedPath("/dashboard/analytics"), icon: Clock, title: t('toolkit.timing.title'), sub: t('toolkit.timing.sub') },
          { href: getLocalizedPath("/dashboard/analytics/players"), icon: Users, title: t('toolkit.impact.title'), sub: t('toolkit.impact.sub') },
        ].map((tool, idx) => (
          <EliteToolLink key={idx} {...tool} index={idx} />
        ))}
      </div>
    </div>
  );
}
