import { useEffect } from "react";
import { useAuthStore } from "./useAuth";
import { useQueryClient } from "@tanstack/react-query";

export function useQuinielaNotifications() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!user) return;

    // Conexión simulada a SSE/Websocket para notificaciones en tiempo real
    // En producción conectaríamos a /api/v1/notifications/stream?token=...
    console.log("🔔 Escuchando actualizaciones de quiniela para:", user.username);
    
    // Al recibir un mensaje, invalidaríamos los datos de quiniela para refrescar UI
    // queryClient.invalidateQueries({ queryKey: ['quinielas'] });

  }, [user, queryClient]);
}
