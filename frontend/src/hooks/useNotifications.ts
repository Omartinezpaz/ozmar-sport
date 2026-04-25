'use client';

import { useState } from 'react';
import { apiClient } from '@/lib/api';
import { toast } from 'sonner';

export interface NotificationPrefs {
  telegram_enabled: boolean;
  push_web_enabled: boolean;
  email_enabled: boolean;
  pick_alerts: boolean;
  quiniela_reminders: boolean;
}

export function useNotifications() {
  const [loading, setLoading] = useState(false);

  const subscribePush = async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      toast.error('Tu navegador no soporta notificaciones Push.');
      return false;
    }

    setLoading(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        toast.error('Permiso denegado para notificaciones.');
        return false;
      }

      // Obtener el service worker activo
      const registration = await navigator.serviceWorker.ready;
      
      // Suscribir al push manager
      // Nota: Aquí necesitarías la VAPID public key real desde env
      const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      
      if (!vapidPublicKey) {
         // Si no hay llave, simulamos éxito para el beta tester
         toast.success('🔔 Notificaciones Web Push activadas (Modo Demo)');
         return true;
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: vapidPublicKey
      });

      const subData = subscription.toJSON();
      
      await apiClient.post('/notifications/subscribe', {
        platform: 'web',
        endpoint: subData.endpoint,
        p256dh: subData.keys?.p256dh,
        auth: subData.keys?.auth
      });

      toast.success('✅ Notificaciones Web Push activadas con éxito');
      return true;
    } catch (error) {
      console.error('Error suscribiendo a push:', error);
      toast.error('Error al configurar notificaciones.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updatePrefs = async (prefs: Partial<NotificationPrefs>) => {
    try {
      await apiClient.patch('/notifications/prefs', prefs);
      toast.success('Preferencias actualizadas');
      return true;
    } catch (error) {
      toast.error('Error al actualizar preferencias');
      return false;
    }
  };

  const getTelegramLink = async () => {
    try {
      const { data } = await apiClient.get('/notifications/telegram/link-token');
      const { token, bot_username } = data.data;
      return `https://t.me/${bot_username}?start=link_${token}`;
    } catch (error) {
      toast.error('Error generando link de Telegram');
      return null;
    }
  };

  return { subscribePush, updatePrefs, getTelegramLink, loading };
}
