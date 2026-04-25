import { useAuthStore } from "@/store/useAuthStore";

export const useAuth = () => {
  const store = useAuthStore();
  
  return {
    ...store,
    isAuthenticated: !!store.token,
    isAdmin: store.user?.role === "admin",
    isPremium: store.user?.current_plan === "pro" || store.user?.current_plan === "elite" || store.user?.current_plan === "premium" || store.user?.role === "admin"
  };
};

export { useAuthStore };
export type { RegisterData } from "@/store/useAuthStore";
