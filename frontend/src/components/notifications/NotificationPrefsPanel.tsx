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
  Loader2
} from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';
import useSWR from 'swr';
import { apiClient } from '@/lib/api';

const fetchPrefs = (url: string) => apiClient.get(url).then(res => res.data.data);

export default function NotificationPrefsPanel() {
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

  if (!prefs) return <div className="p-10 text-center"><Loader2 className="animate-spin mx-auto" /></div>;

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <header>
         <h2 className="text-3xl font-black font-bebas text-white uppercase tracking-tight flex items-center gap-3">
            <Bell className="text-[#1D9E75]" size={28} /> Centro de Notificaciones VIP
         </h2>
         <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-2">
            Configura cómo quieres recibir tus alertas de trading y resultados.
         </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Telegram Card */}
        <Card className="bg-slate-900/50 border-white/5 overflow-hidden group">
           <CardHeader className="pb-4 border-b border-white/5 bg-white/[0.02]">
              <div className="flex justify-between items-center">
                 <CardTitle className="text-xl font-black font-bebas text-white uppercase tracking-tight flex items-center gap-2">
                    <Send size={20} className="text-[#0088cc]" /> Telegram Bot
                 </CardTitle>
                 <Badge variant={prefs.telegram_enabled ? "default" : "secondary"} className={prefs.telegram_enabled ? "bg-[#1D9E75]" : ""}>
                    {prefs.telegram_enabled ? "CONECTADO" : "OFFLINE"}
                 </Badge>
              </div>
              <CardDescription className="text-[10px] uppercase font-bold text-slate-500">Alertas instantáneas y comandos rápidos.</CardDescription>
           </CardHeader>
           <CardContent className="pt-6 space-y-6">
              <div className="flex items-center justify-between">
                 <div className="space-y-0.5">
                    <p className="text-sm font-black text-white uppercase italic">Canal Telegram</p>
                    <p className="text-[10px] text-slate-500 font-medium">Recibe picks en tu móvil 24/7</p>
                 </div>
                 <Switch 
                  checked={prefs.telegram_enabled} 
                  onCheckedChange={(v) => handleToggle('telegram_enabled', v)}
                  className="data-[state=checked]:bg-[#1D9E75]"
                 />
              </div>

              {!prefs.telegram_enabled ? (
                 <Button 
                  onClick={handleTelegramLink}
                  disabled={tgLoading}
                  className="w-full bg-[#0088cc] hover:bg-[#0077b5] text-white font-black font-bebas text-lg h-12 rounded-xl"
                 >
                   {tgLoading ? <Loader2 className="animate-spin mr-2" /> : <ExternalLink className="mr-2" size={18} />}
                   VINCULAR TELEGRAM
                 </Button>
              ) : (
                <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl flex items-center gap-3">
                   <ShieldCheck className="text-emerald-500" size={24} />
                   <p className="text-[10px] text-emerald-500 font-black uppercase tracking-widest">Tu cuenta está vinculada a OzmarSportsBot</p>
                </div>
              )}
           </CardContent>
        </Card>

        {/* Web Push Card */}
        <Card className="bg-slate-900/50 border-white/5 overflow-hidden group">
           <CardHeader className="pb-4 border-b border-white/5 bg-white/[0.02]">
              <div className="flex justify-between items-center">
                 <CardTitle className="text-xl font-black font-bebas text-white uppercase tracking-tight flex items-center gap-2">
                    <Globe size={20} className="text-amber-500" /> Web Push
                 </CardTitle>
                 <Badge variant={prefs.push_web_enabled ? "default" : "secondary"}>
                    {prefs.push_web_enabled ? "ACTIVO" : "INACTIVO"}
                 </Badge>
              </div>
              <CardDescription className="text-[10px] uppercase font-bold text-slate-500">Notificaciones directas en tu navegador.</CardDescription>
           </CardHeader>
           <CardContent className="pt-6 space-y-6">
              <div className="flex items-center justify-between">
                 <div className="space-y-0.5">
                    <p className="text-sm font-black text-white uppercase italic">Alertas de Navegador</p>
                    <p className="text-[10px] text-slate-500 font-medium">Banner visual en escritorio y móvil</p>
                 </div>
                 <Switch 
                  checked={prefs.push_web_enabled}
                  onCheckedChange={(v) => handleToggle('push_web_enabled', v)}
                 />
              </div>

              <Button 
                onClick={subscribePush}
                disabled={loading}
                variant="outline"
                className="w-full border-white/10 hover:border-amber-500/50 hover:bg-amber-500/5 text-white font-black font-bebas text-lg h-12 rounded-xl"
              >
                {loading ? <Loader2 className="animate-spin mr-2" /> : <Zap className="mr-2 text-amber-500" size={18} />}
                {prefs.push_web_enabled ? "RE-CONFIGURAR" : "ACTIVAR PUSH WEB"}
              </Button>
           </CardContent>
        </Card>
      </div>

      {/* Events Preferences */}
      <Card className="bg-slate-900 border-white/5 rounded-[2.5rem]">
         <CardHeader>
            <CardTitle className="text-xl font-black font-bebas text-white uppercase tracking-tight">Personalización de Alertas</CardTitle>
            <CardDescription className="text-[10px] uppercase font-bold text-slate-500">Selecciona qué eventos quieres que te notifiquemos.</CardDescription>
         </CardHeader>
         <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { id: 'pick_alerts', label: 'Nuevos Picks VIP Detectados', icon: Zap, color: 'text-[#1D9E75]' },
              { id: 'quiniela_reminders', label: 'Recordatorios de Quinielas', icon: Bell, color: 'text-amber-500' },
              { id: 'email_enabled', label: 'Reportes Semanales por Email', icon: Mail, color: 'text-blue-500' },
              { id: 'marketing_updates', label: 'Promociones y Novedades', icon: Globe, color: 'text-purple-500' },
            ].map((topic) => (
              <div key={topic.id} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-white/10 transition-all">
                 <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center ${topic.color}`}>
                       <topic.icon size={20} />
                    </div>
                    <p className="text-xs font-black text-white uppercase tracking-tight">{topic.label}</p>
                 </div>
                 <Switch 
                  checked={(prefs as any)[topic.id]}
                  onCheckedChange={(v) => handleToggle(topic.id, v)}
                  className="data-[state=checked]:bg-[#1D9E75]"
                 />
              </div>
            ))}
         </CardContent>
      </Card>
    </div>
  );
}
