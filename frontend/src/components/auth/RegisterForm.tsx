"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuthStore } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AlertCircle, Loader2, CheckCircle2, ShieldCheck, Mail, User, Lock, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";

const registerSchema = z.object({
  username: z.string().min(3, "Mínimo 3 caracteres"),
  email: z.string().email("Email inválido"),
  password: z.string().min(8, "Mínimo 8 caracteres")
    .regex(/[A-Z]/, "Debe contener al menos una mayúscula")
    .regex(/[0-9]/, "Debe contener al menos un número"),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});

type RegisterValues = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const [error, setError] = useState<string | null>(null);
  const register = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.isLoading);
  const router = useRouter();

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterValues) => {
    setError(null);
    try {
      await register({
        username: values.username,
        email: values.email,
        password: values.password
      });
      router.push("/welcome");
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Error al crear la cuenta. Inténtalo de nuevo.");
    }
  };

  const password = watch("password", "");
  const hasMinLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  return (
    <Card className="w-full max-w-md border-white/5 bg-background/40 backdrop-blur-2xl shadow-2xl rounded-[2.5rem] overflow-hidden">
      <CardHeader className="space-y-2 pb-8 pt-10 text-center">
        <div className="mx-auto w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-2">
            <ShieldCheck className="w-6 h-6 text-primary" />
        </div>
        <CardTitle className="text-3xl font-black tracking-tighter uppercase">Crear Cuenta</CardTitle>
        <CardDescription className="text-muted-foreground font-medium">
          Únete a la élite de la inteligencia deportiva.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 pb-10">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {error && (
            <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-bold flex items-center gap-3 animate-shake">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="username">Nombre de Usuario</Label>
            <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                    id="username"
                    placeholder="ozmar_pro"
                    className="pl-12"
                    {...registerField("username")}
                    disabled={isLoading}
                />
            </div>
            {errors.username && <p className="text-[10px] font-black text-destructive uppercase tracking-widest">{errors.username.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Correo Electrónico</Label>
            <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                    id="email"
                    type="email"
                    placeholder="tu@email.com"
                    className="pl-12"
                    {...registerField("email")}
                    disabled={isLoading}
                />
            </div>
            {errors.email && <p className="text-[10px] font-black text-destructive uppercase tracking-widest">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Contraseña</Label>
            <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="pl-12"
                    {...registerField("password")}
                    disabled={isLoading}
                />
            </div>
            {/* Password Indicators */}
            <div className="flex gap-2 pt-1">
                <div className={cn("h-1 flex-1 rounded-full transition-colors", hasMinLength ? "bg-emerald-500" : "bg-muted")} title="8+ caracteres" />
                <div className={cn("h-1 flex-1 rounded-full transition-colors", hasUpper ? "bg-emerald-500" : "bg-muted")} title="Mayúscula" />
                <div className={cn("h-1 flex-1 rounded-full transition-colors", hasNumber ? "bg-emerald-500" : "bg-muted")} title="Número" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirmar Contraseña</Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="••••••••"
              {...registerField("confirmPassword")}
              disabled={isLoading}
            />
            {errors.confirmPassword && <p className="text-[10px] font-black text-destructive uppercase tracking-widest">{errors.confirmPassword.message}</p>}
          </div>

          <div className="pt-2">
            <Button type="submit" className="w-full h-14 rounded-xl font-black text-lg group" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  PROCESANDO...
                </>
              ) : (
                <>
                  CREAR CUENTA V.I.P.
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </div>
        </form>

        <div className="text-center pt-4 border-t border-white/5">
          <p className="text-sm text-muted-foreground font-medium">
            ¿Ya tienes una cuenta?{" "}
            <Link href="/login" className="text-primary font-black hover:underline underline-offset-4">
              Iniciar Sesión
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
