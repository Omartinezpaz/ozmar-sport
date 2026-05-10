"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, User, Mail, Lock, AtSign, Loader2, ShieldCheck } from "lucide-react";
import { useAuthStore } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

const getRegisterSchema = (t: any) => z.object({
  full_name: z.string().min(3, t("validation.name_short")),
  username: z.string().min(3, t("validation.username_short")),
  email: z.string().email(t("validation.email_invalid")),
  password: z.string().min(8, t("validation.password_short")),
  confirm_password: z.string()
}).refine((data) => data.password === data.confirm_password, {
  message: t("validation.passwords_mismatch"),
  path: ["confirm_password"],
});

type RegisterFormValues = z.infer<ReturnType<typeof getRegisterSchema>>;

export const RegisterForm: React.FC = () => {
  const t = useTranslations("landing.sections.register");
  const register = useAuthStore((state) => state.register);
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const registerSchema = React.useMemo(() => getRegisterSchema(t), [t]);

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
      setError(err.response?.data?.detail || t("validation.register_error"));
    }
  };

  if (success) {
    return (
      <div className="card-base bg-slate-950 p-16 text-center space-y-8 border-emerald-500/20 shadow-2xl animate-in fade-in zoom-in duration-500 max-w-4xl mx-auto rounded-3xl">
        <div className="relative inline-block">
          <CheckCircle2 className="w-24 h-24 text-emerald-500 mx-auto" />
          <div className="absolute inset-0 bg-emerald-500 blur-3xl opacity-20" />
        </div>
        <h3 className="text-6xl font-black font-bebas text-white uppercase tracking-tight">
          {t("success_title")}
        </h3>
        <p className="text-white/40 font-bold uppercase tracking-[0.3em] text-[10px]">
          {t("success_subtitle")}
        </p>
        <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mx-auto mt-6" />
      </div>
    );
  }

  return (
    <div className="relative group max-w-4xl mx-auto">
      <div className="card-base bg-slate-950 p-10 md:p-20 relative z-10 space-y-12 border-white/5 overflow-hidden rounded-3xl">
        {/* Grid Background for Form */}
        <div className="absolute inset-0 bg-oz-grid opacity-[0.03] pointer-events-none" />
        
        <div className="space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
             <ShieldCheck size={14} className="text-emerald-500" />
             <span className="text-[10px] font-black text-emerald-500/80 uppercase tracking-widest">{t("badge")}</span>
          </div>
          <h3 className="text-6xl md:text-8xl font-black font-bebas uppercase text-white leading-[0.8] tracking-tighter">
            {t("title")} <br /><span className="text-emerald-500">{t("title_highlight")}</span>
          </h3>
          <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em]">{t("subtitle")}</p>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 relative z-10">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-[11px] font-black uppercase text-white/40 tracking-[0.2em] ml-2 flex items-center gap-2">
                <User size={12} /> {t("fields.full_name")}
              </label>
              <input 
                {...registerField("full_name")}
                className={cn(
                  "w-full h-16 bg-white/5 border border-white/10 rounded-xl px-8 outline-none focus:bg-white/10 focus:border-emerald-500/50 focus:ring-4 focus:ring-emerald-500/5 font-bold transition-all text-white placeholder:text-white/10 shadow-inner",
                  errors.full_name && "border-red-500/50 bg-red-500/5"
                )}
                placeholder={t("fields.full_name_placeholder")} 
              />
              {errors.full_name && <p className="text-red-500 text-[9px] font-black uppercase ml-2 mt-1">{errors.full_name.message}</p>}
            </div>

            <div className="space-y-3">
              <label className="text-[11px] font-black uppercase text-white/40 tracking-[0.2em] ml-2 flex items-center gap-2">
                <AtSign size={12} /> {t("fields.username")}
              </label>
              <input 
                {...registerField("username")}
                className={cn(
                  "w-full h-16 bg-white/5 border border-white/10 rounded-xl px-8 outline-none focus:bg-white/10 focus:border-emerald-500/50 focus:ring-4 focus:ring-emerald-500/5 font-bold transition-all text-white placeholder:text-white/10 shadow-inner",
                  errors.username && "border-red-500/50 bg-red-500/5"
                )}
                placeholder={t("fields.username_placeholder")} 
              />
              {errors.username && <p className="text-red-500 text-[9px] font-black uppercase ml-2 mt-1">{errors.username.message}</p>}
            </div>
          </div>
          
          <div className="space-y-3">
            <label className="text-[11px] font-black uppercase text-white/40 tracking-[0.2em] ml-2 flex items-center gap-2">
              <Mail size={12} /> {t("fields.email")}
            </label>
            <input 
              {...registerField("email")}
              type="email" 
              className={cn(
                "w-full h-16 bg-white/5 border border-white/10 rounded-xl px-8 outline-none focus:bg-white/10 focus:border-emerald-500/50 focus:ring-4 focus:ring-emerald-500/5 font-bold transition-all text-white placeholder:text-white/10 shadow-inner",
                errors.email && "border-red-500/50 bg-red-500/5"
              )}
              placeholder={t("fields.email_placeholder")} 
            />
            {errors.email && <p className="text-red-500 text-[9px] font-black uppercase ml-2 mt-1">{errors.email.message}</p>}
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-[11px] font-black uppercase text-white/40 tracking-[0.2em] ml-2 flex items-center gap-2">
                <Lock size={12} /> {t("fields.password")}
              </label>
              <input 
                {...registerField("password")}
                type="password" 
                className={cn(
                  "w-full h-16 bg-white/5 border border-white/10 rounded-xl px-8 outline-none focus:bg-white/10 focus:border-emerald-500/50 focus:ring-4 focus:ring-emerald-500/5 font-bold transition-all text-white placeholder:text-white/10 shadow-inner",
                  errors.password && "border-red-500/50 bg-red-500/5"
                )}
                placeholder={t("fields.password_placeholder")} 
              />
              {errors.password && <p className="text-red-500 text-[9px] font-black uppercase ml-2 mt-1">{errors.password.message}</p>}
            </div>

            <div className="space-y-3">
              <label className="text-[11px] font-black uppercase text-white/40 tracking-[0.2em] ml-2 flex items-center gap-2">
                <Lock size={12} /> {t("fields.confirm_password")}
              </label>
              <input 
                {...registerField("confirm_password")}
                type="password" 
                className={cn(
                  "w-full h-16 bg-white/5 border border-white/10 rounded-xl px-8 outline-none focus:bg-white/10 focus:border-emerald-500/50 focus:ring-4 focus:ring-emerald-500/5 font-bold transition-all text-white placeholder:text-white/10 shadow-inner",
                  errors.confirm_password && "border-red-500/50 bg-red-500/5"
                )}
                placeholder={t("fields.password_placeholder")} 
              />
              {errors.confirm_password && <p className="text-red-500 text-[9px] font-black uppercase ml-2 mt-1">{errors.confirm_password.message}</p>}
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 p-5 rounded-xl">
              <p className="text-red-500 text-[10px] font-black uppercase tracking-widest">{error}</p>
            </div>
          )}

          <div className="pt-6">
             <button 
               type="submit" 
               disabled={isSubmitting} 
               className="elite-button-primary w-full h-24 text-3xl"
             >
               {isSubmitting ? (
                 <div className="flex items-center justify-center gap-4">
                   <Loader2 className="animate-spin w-8 h-8" /> {t("submitting")}
                 </div>
               ) : (
                 <span className="flex items-center justify-center gap-4">
                   {t("submit")} <ArrowRight className="w-8 h-8 group-hover:translate-x-2 transition-transform" />
                 </span>
               )}
             </button>
          </div>
          
          <p className="text-center text-[11px] font-black text-white/30 uppercase tracking-[0.3em] pt-4">
            {t("already_deployed")} <a href="/login" className="text-emerald-500 hover:text-white transition-colors border-b border-emerald-500/30 hover:border-white pb-0.5">{t("establish_session")}</a>
          </p>
        </form>
      </div>
    </div>
  );
};
