import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authApi } from "@/lib/api";
export interface User { id?: number; email?: string; username?: string; first_name?: string; last_name?: string; role?: string; current_plan?: string; }
import Cookies from "js-cookie";

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

export interface RegisterData {
  email: string;
  username: string;
  password: string;
  first_name?: string;
  last_name?: string;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      
      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const params = new URLSearchParams();
          params.append('username', email);
          params.append('password', password);
          
          const data = await authApi.login(params);
          const token = data.access_token;
          
          // Guardar token para persistencia de zustand
          set({ token });
          
          // Guardar token para el interceptor de Axios
          if (typeof window !== "undefined") {
            localStorage.setItem('token', token);
          }
          
          // Set cookie for middleware (SSR)
          Cookies.set("auth_token", token, { 
            expires: 7, 
            secure: false, // Disabled for dev stability
            sameSite: "lax", // Changed to lax for better dev compatibility
            path: "/" 
          });
          
          await get().refreshUser();
        } finally {
          set({ isLoading: false });
        }
      },
      
      register: async (data: RegisterData) => {
        set({ isLoading: true });
        try {
          await authApi.register(data);
          await get().login(data.email, data.password);
        } finally {
          set({ isLoading: false });
        }
      },
      
      logout: () => {
        set({ user: null, token: null });
        Cookies.remove("auth_token");
        if (typeof window !== "undefined") {
          localStorage.removeItem("token");
          localStorage.removeItem("auth-storage");
        }
      },
      
      refreshUser: async () => {
        const token = get().token;
        if (!token) {
          // Refresh logic

          return;
        }
        
        set({ isLoading: true });
        try {
          // Fetching profile

          const user = await authApi.me();
          // Profile recovered

          set({ user });
        } catch (error: any) {
          console.error("DEBUG: Error al recuperar perfil:", error.response?.status, error.message);
          
          // Solo desloguear si es un 401 real y no un error de conexión
          if (error.response?.status === 401) {
            // 401 logout

            get().logout();
          }
        } finally {
          set({ isLoading: false });
        }
      },
    }),
    { name: "auth-storage", partialize: (state) => ({ token: state.token }) }
  )
);
