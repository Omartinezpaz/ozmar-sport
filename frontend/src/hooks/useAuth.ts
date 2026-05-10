import { useAuthStore } from "@/store/useAuthStore";
import { isPremiumUser } from "@/lib/utils";
import type { RegisterData } from "@/lib/types";

export const useAuth = () => {
  const store = useAuthStore();
  
  return {
    ...store,
    isAuthenticated: !!store.token,
    isAdmin: store.user?.role === "admin",
    isPremium: isPremiumUser(store.user)
  };
};

export { useAuthStore };
export type { RegisterData };
