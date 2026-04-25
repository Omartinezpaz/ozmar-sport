'use client';
import { useLocale } from '@/hooks/useTranslations';
import { Globe } from 'lucide-react';

export function LocaleSwitcher({ className = '' }: { className?: string }) {
  const { locale, setLocale, localeNames, locales } = useLocale();
  
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Globe size={16} className="text-muted-foreground" />
      <select 
        value={locale} 
        onChange={(e) => setLocale(e.target.value as any)}
        className="bg-background/40 backdrop-blur-md border border-white/10 rounded-full px-3 py-1 text-xs font-black uppercase tracking-widest text-foreground focus:ring-2 focus:ring-primary outline-none transition-all cursor-pointer hover:bg-white/10"
        aria-label="Select language"
      >
        {locales.map((code) => (
          <option key={code} value={code} className="bg-slate-900">
            {localeNames[code]}
          </option>
        ))}
      </select>
    </div>
  );
}
