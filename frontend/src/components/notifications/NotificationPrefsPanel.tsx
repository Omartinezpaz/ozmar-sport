'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Bell, 
  Send, 
  Globe, 
  Mail, 
  ShieldCheck, 
  Zap, 
  ExternalLink,
  Loader2,
  Activity
} from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';
import useSWR from 'swr';
import { apiClient } from '@/lib/api';
import { cn } from '@/lib/utils';

import { useT } from '@/hooks/useTranslations';

const fetchPrefs = (url: string) => apiClient.get(url).then(res => res.data.data);

export default function NotificationPrefsPanel() {
  const t = useT('settings');
  const { data: prefs, mutate } = useSWR('/notifications/prefs', fetchPrefs);
  const { subscribePush, updatePrefs, getTelegramLink, loading } = useNotifications();
  const [tgLoading, setTgLoading] = useState(false);

  const handleToggle = async (field: string, value: boolean) => {
    const success = await updatePrefs({ [field]: value });
    if (success) {
      mutate({ ...prefs, [field]: value }, false);
    }
  };

  const handleTelegramLink = async () => {
    setTgLoading(true);
    const link = await getTelegramLink();
    if (link) {
      window.open(link, '_blank');
    }
    setTgLoading(false);
  };

  if (!prefs) return (
    <div className="p-24 flex items-center justify-center bg-white rounded-[3rem] border border-slate-100">
      <div className="flex flex-col items-center gap-6">
        <Loader2 className="animate-spin text-primary" size={40} />
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">{t('notifications.syncing')}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      {/* 🚀 Header (Zen Elite) */}
      <header className="flex flex-col md:flex-row items-center justify-between gap-8 border-b border-slate-100 pb-10 px-2">
         <div className="space-y-3 text-center md:text-left">
            <h2 className="text-4xl font-display font-black text-slate-900 uppercase tracking-tight flex items-center justify-center md:justify-start gap-4">
               <Bell className="text-primary" size={32} /> {t('notifications.title')} <span className="text-primary">{t('notifications.title_vip')}</span>
            </h2>
            <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px]">{t('notifications.subtitle')}</p>
         </div>
         <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 rounded-2xl px-6 py-3">
            <Activity size={16} className="text-primary animate-pulse" />
            <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{t('notifications.push_active')}</span>
         </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
        {/* Telegram Card (Zen Elite) */}
        <Card className="bg-white border-slate-200 rounded-[2.5rem] shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-700 overflow-hidden group">
           <CardHeader className="pb-8 border-b border-slate-50 bg-slate-50/30">
              <div className="flex justify-between items-center">
                 <CardTitle className="text-2xl font-display font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
                    <Send size={24} className="text-[#0088cc]" /> {t('notifications.telegram.title')}
                 </CardTitle>
                 <Badge className={cn(
                    "rounded-xl px-4 py-1.5 text-[10px] font-black tracking-widest border uppercase transition-all duration-500",
                    prefs.telegram_enabled ? "bg-primary text-white border-primary shadow-lg shadow-primary/20" : "bg-slate-100 text-slate-400 border-slate-200"
                 )}>
                    {prefs.telegram_enabled ? t('notifications.telegram.status_linked') : t('notifications.telegram.status_unlinked')}
                 </Badge>
              </div>
              <CardDescription className="text-[10px] uppercase font-black text-slate-400 tracking-[0.2em] mt-3">{t('notifications.telegram.description')}</CardDescription>
           </CardHeader>
           <CardContent className="pt-10 space-y-10 px-10">
              <div className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl border border-slate-100 group-hover:bg-white transition-colors duration-500">
                 <div className="space-y-1">
                    <p className="text-base font-display font-black text-slate-900 uppercase tracking-widest italic">{t('notifications.telegram.channel_name')}</p>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">{t('notifications.telegram.channel_desc')}</p>
                 </div>
                 <Switch 
                  checked={prefs.telegram_enabled} 
                  onCheckedChange={(v) => handleToggle('telegram_enabled', v)}
                  className="data-[state=checked]:bg-primary"
                 />
              </div>

              {!prefs.telegram_enabled ? (
                 <Button 
                  onClick={handleTelegramLink}
                  disabled={tgLoading}
                  className="w-full h-16 bg-[#0088cc] hover:bg-slate-900 text-white font-display font-black text-xl tracking-widest rounded-2xl shadow-xl shadow-[#0088cc]/10 transition-all duration-500"
                 >
                    {tgLoading ? <Loader2 className="animate-spin mr-3" /> : <ExternalLink className="mr-3" size={22} />}
                    {t('notifications.telegram.link_button')}
                 </Button>
              ) : (
                <div className="p-6 bg-primary/5 border border-primary/20 rounded-2xl flex items-center gap-5">
                   <ShieldCheck className="text-primary" size={28} />
                   <div className="space-y-1">
                      <p className="text-[10px] text-primary font-black uppercase tracking-widest">{t('notifications.telegram.verified')}</p>
                      <p className="text-xs font-bold text-slate-600 uppercase">{t('notifications.telegram.linked_to')}</p>
                   </div>
                </div>
              )}
           </CardContent>
        </Card>

        {/* Web Push Card (Zen Elite) */}
        <Card className="bg-white border-slate-200 rounded-[2.5rem] shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-700 overflow-hidden group">
           <CardHeader className="pb-8 border-b border-slate-50 bg-slate-50/30">
              <div className="flex justify-between items-center">
                 <CardTitle className="text-2xl font-display font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
                    <Globe size={24} className="text-amber-500" /> {t('notifications.push.title')}
                 </CardTitle>
                 <Badge className={cn(
                    "rounded-xl px-4 py-1.5 text-[10px] font-black tracking-widest border uppercase transition-all duration-500",
                    prefs.push_web_enabled ? "bg-amber-500 text-white border-amber-500 shadow-lg shadow-amber-500/20" : "bg-slate-100 text-slate-400 border-slate-200"
                 )}>
                    {prefs.push_web_enabled ? t('notifications.push.status_active') : t('notifications.push.status_offline')}
                 </Badge>
              </div>
              <CardDescription className="text-[10px] uppercase font-black text-slate-400 tracking-[0.2em] mt-3">{t('notifications.push.description')}</CardDescription>
           </CardHeader>
           <CardContent className="pt-10 space-y-10 px-10">
              <div className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl border border-slate-100 group-hover:bg-white transition-colors duration-500">
                 <div className="space-y-1">
                    <p className="text-base font-display font-black text-slate-900 uppercase tracking-widest italic">{t('notifications.push.alerts_name')}</p>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">{t('notifications.push.alerts_desc')}</p>
                 </div>
                 <Switch 
                  checked={prefs.push_web_enabled}
                  onCheckedChange={(v) => handleToggle('push_web_enabled', v)}
                  className="data-[state=checked]:bg-amber-500"
                 />
              </div>

              <Button 
                onClick={subscribePush}
                disabled={loading}
                className="w-full h-16 bg-white border border-slate-200 hover:border-amber-500/50 hover:bg-slate-50 text-slate-900 font-display font-black text-xl tracking-widest rounded-2xl shadow-sm transition-all duration-500"
              >
                {loading ? <Loader2 className="animate-spin mr-3" /> : <Zap className="mr-3 text-amber-500 animate-pulse" size={22} />}
                {prefs.push_web_enabled ? t('notifications.push.recalibrate') : t('notifications.push.activate')}
              </Button>
           </CardContent>
        </Card>
      </div>

      {/* Events Preferences (Zen Elite) */}
      <Card className="bg-white border-slate-200 rounded-[3rem] shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-700 px-2 lg:px-6">
         <CardHeader className="py-12 border-b border-slate-50">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
               <div className="space-y-2">
                  <CardTitle className="text-3xl font-display font-black text-slate-900 uppercase tracking-tight">{t('notifications.events.title')}</CardTitle>
                  <CardDescription className="text-[10px] uppercase font-black text-slate-400 tracking-[0.4em]">{t('notifications.events.subtitle')}</CardDescription>
               </div>
               <div className="px-5 py-2 bg-slate-50 border border-slate-100 rounded-xl">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t('notifications.events.active_filter')}</span>
               </div>
            </div>
         </CardHeader>
         <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8 py-12">
            {[
              { id: 'pick_alerts', label: t('notifications.events.pick_alerts'), icon: Zap, color: 'text-primary' },
              { id: 'quiniela_reminders', label: t('notifications.events.quiniela_reminders'), icon: Bell, color: 'text-amber-500' },
              { id: 'email_enabled', label: t('notifications.events.email_reports'), icon: Mail, color: 'text-blue-500' },
              { id: 'marketing_updates', label: t('notifications.events.marketing_updates'), icon: Globe, color: 'text-slate-900' },
            ].map((topic) => (
              <div key={topic.id} className="flex items-center justify-between p-6 bg-slate-50 rounded-[2rem] border border-slate-100 hover:bg-white hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5 transition-all duration-500">
                 <div className="flex items-center gap-6">
                    <div className={cn(
                      "w-14 h-14 rounded-2xl bg-white border border-slate-100 flex items-center justify-center shadow-sm",
                      topic.color
                    )}>
                       <topic.icon size={24} />
                    </div>
                    <p className="text-sm font-display font-black text-slate-900 uppercase tracking-widest">{topic.label}</p>
                 </div>
                 <Switch 
                  checked={(prefs as any)[topic.id]}
                  onCheckedChange={(v) => handleToggle(topic.id, v)}
                  className="data-[state=checked]:bg-primary"
                 />
              </div>
            ))}
         </CardContent>
      </Card>
    </div>
  );
}
