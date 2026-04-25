"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, User, Mail, Lock, AtSign, Loader2 } from "lucide-react";
import { useAuthStore } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

const registerSchema = z.object({
  full_name: z.string().min(3, "El nombre es demasiado corto"),
  username: z.string().min(3, "El usuario debe tener al menos 3 caracteres"),
  email: z.string().email("Email inválido"),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
  confirm_password: z.string()
}).refine((data) => data.password === data.confirm_password, {
  message: "Las contraseñas no coinciden",
  path: ["confirm_password"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export const RegisterForm: React.FC = () => {
  const t = useTranslations("auth");
  const register = useAuthStore((state) => state.register);
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register: registerField,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setError(null);
    try {
      const [first_name, ...last_parts] = values.full_name.split(" ");
      const last_name = last_parts.join(" ");

      await register({
        email: values.email,
        username: values.username,
        password: values.password,
        first_name: first_name,
        last_name: last_name,
      });

      setSuccess(true);
      setTimeout(() => {
        router.push("/welcome");
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Error al registrar usuario. Inténtalo de nuevo.");
    }
  };

  if (success) {
    return (
      <div className="bg-slate-950 p-12 text-center space-y-6 rounded-[2rem] border-4 border-[#1D9E75] animate-in fade-in zoom-in duration-500">
        <div className="relative inline-block">
          <CheckCircle2 className="w-20 h-20 text-[#1D9E75] mx-auto" />
          <div className="absolute inset-0 bg-[#1D9E75] blur-xl opacity-20" />
        </div>
        <h3 className="text-4xl font-black font-bebas text-white uppercase tracking-tight">¡BIENVENIDO A ELITE!</h3>
        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Preparando tu dashboard personalizado...</p>
        <Loader2 className="w-8 h-8 text-[#1D9E75] animate-spin mx-auto mt-4" />
      </div>
    );
  }

  return (
    <div className="relative group">
      <div className="absolute inset-0 bg-[#1D9E75] translate-x-4 translate-y-4 rounded-[2.5rem] opacity-20 group-hover:opacity-40 transition-opacity" />
      <div className="bg-white border-4 border-slate-950 p-8 md:p-12 relative z-10 space-y-8 rounded-[2.5rem]">
        <div className="space-y-2">
          <h3 className="text-5xl font-black font-bebas uppercase text-slate-950 leading-none">REGISTRO <br />INSTANTÁNEO</h3>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Acceso Beta + Historial Verificado</p>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4 flex items-center gap-2">
                <User size={12} /> Nombre Completo
              </label>
              <input 
                {...registerField("full_name")}
                className={`w-full h-14 bg-slate-50 border-2 ${errors.full_name ? 'border-red-500' : 'border-slate-100'} rounded-2xl px-6 outline-none focus:border-[#1D9E75] font-bold transition-all`}
                placeholder="JUAN PEREZ" 
              />
              {errors.full_name && <p className="text-red-500 text-[9px] font-black uppercase ml-4 mt-1">{errors.full_name.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4 flex items-center gap-2">
                <AtSign size={12} /> Usuario
              </label>
              <input 
                {...registerField("username")}
                className={`w-full h-14 bg-slate-50 border-2 ${errors.username ? 'border-red-500' : 'border-slate-100'} rounded-2xl px-6 outline-none focus:border-[#1D9E75] font-bold transition-all`}
                placeholder="JUANITO_OZ" 
              />
              {errors.username && <p className="text-red-500 text-[9px] font-black uppercase ml-4 mt-1">{errors.username.message}</p>}
            </div>
          </div>
          
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4 flex items-center gap-2">
              <Mail size={12} /> Email
            </label>
            <input 
              {...registerField("email")}
              type="email" 
              className={`w-full h-14 bg-slate-50 border-2 ${errors.email ? 'border-red-500' : 'border-slate-100'} rounded-2xl px-6 outline-none focus:border-[#1D9E75] font-bold transition-all`}
              placeholder="TU@EMAIL.COM" 
            />
            {errors.email && <p className="text-red-500 text-[9px] font-black uppercase ml-4 mt-1">{errors.email.message}</p>}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4 flex items-center gap-2">
                <Lock size={12} /> Contraseña
              </label>
              <input 
                {...registerField("password")}
                type="password" 
                className={`w-full h-14 bg-slate-50 border-2 ${errors.password ? 'border-red-500' : 'border-slate-100'} rounded-2xl px-6 outline-none focus:border-[#1D9E75] font-bold transition-all`}
                placeholder="********" 
              />
              {errors.password && <p className="text-red-500 text-[9px] font-black uppercase ml-4 mt-1">{errors.password.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4 flex items-center gap-2">
                <Lock size={12} /> Confirmar
              </label>
              <input 
                {...registerField("confirm_password")}
                type="password" 
                className={`w-full h-14 bg-slate-50 border-2 ${errors.confirm_password ? 'border-red-500' : 'border-slate-100'} rounded-2xl px-6 outline-none focus:border-[#1D9E75] font-bold transition-all`}
                placeholder="********" 
              />
              {errors.confirm_password && <p className="text-red-500 text-[9px] font-black uppercase ml-4 mt-1">{errors.confirm_password.message}</p>}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl">
              <p className="text-red-500 text-[10px] font-bold uppercase">{error}</p>
            </div>
          )}

          <Button 
            type="submit" 
            disabled={isSubmitting} 
            className="w-full h-20 bg-slate-950 hover:bg-[#1D9E75] text-white hover:text-slate-950 rounded-2xl text-2xl font-black font-bebas tracking-widest transition-all group overflow-hidden relative"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-3">
                <Loader2 className="animate-spin" /> PROCESANDO...
              </div>
            ) : (
              <>
                <span className="relative z-10 flex items-center justify-center gap-4">
                  OBTENER ACCESO <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-[#1D9E75] translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              </>
            )}
          </Button>
          
          <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-2">
            ¿Ya tienes cuenta? <a href="/login" className="text-slate-950 hover:text-[#1D9E75] transition-colors">Inicia Sesión</a>
          </p>
        </form>
      </div>
    </div>
  );
};
