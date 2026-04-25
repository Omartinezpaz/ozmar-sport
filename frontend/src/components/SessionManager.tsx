"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";

export function SessionManager({ children }: { children: React.ReactNode }) {
  const refreshUser = useAuthStore((state) => state.refreshUser);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    // Si tenemos token pero no usuario, intentamos recuperar el perfil
    if (token && !user) {
      refreshUser();
    }
  }, [token, user, refreshUser]);

  return <>{children}</>;
}
