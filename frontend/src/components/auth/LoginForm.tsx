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
import { AlertCircle, Loader2, Key, Mail, Eye, EyeOff, ArrowRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useT } from "@/hooks/useTranslations";

const getApiErrorMessage = (error: unknown, fallback: string, t: any): string => {
  if (typeof error !== "object" || error === null) {
    return fallback;
  }

  const maybeResponse = (error as { response?: { status?: number; data?: { detail?: unknown } } }).response;
  if (maybeResponse?.status === 401) {
    return t('login_form.error_auth');
  }

  const detail = maybeResponse?.data?.detail;
  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0];
    if (typeof first === "object" && first !== null && "msg" in first && typeof first.msg === "string") {
      return first.msg;
    }
  }

  return fallback;
};

export function LoginForm() {
  const t = useT('auth');
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/dashboard";

  const loginSchema = z.object({
    email: z.string().email(t('register_form.validation.email_invalid')),
    password: z.string().min(1, t('register_form.validation.password_required'))
  });

  type LoginValues = z.infer<typeof loginSchema>;

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginValues) => {
    setError(null);
    try {
      await login(values.email, values.password);
      router.push(redirect);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, t('login_form.error_generic'), t));
    }
  };

  return (
    <Card className="w-full max-w-md border-border bg-background/40 backdrop-blur-2xl shadow-2xl rounded-[2.5rem] overflow-hidden">
      <CardHeader className="space-y-2 pb-8 pt-10 text-center">
        <div className="mx-auto w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-2">
            <Key className="w-6 h-6 text-primary" />
        </div>
        <CardTitle className="text-3xl font-black tracking-tighter uppercase">{t('login_form.title')}</CardTitle>
        <CardDescription className="text-muted-foreground font-medium">
          {t('login_form.description')}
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
            <Label htmlFor="email">{t('email')}</Label>
            <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                    id="email"
                    type="email"
                    placeholder={t('login_form.email_placeholder')}
                    className="pl-12"
                    {...registerField("email")}
                    disabled={isLoading}
                />
            </div>
            {errors.email && <p className="text-[10px] font-black text-destructive uppercase tracking-widest">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
                <Label htmlFor="password">{t('password')}</Label>
                <Link href="/forgot-password" title="Próximamente" className="text-[10px] font-black text-primary/60 hover:text-primary uppercase tracking-widest transition-colors">
                    {t('forgot_password')}
                </Link>
            </div>
            <div className="relative">
                <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder={t('login_form.password_placeholder')}
                    className="pl-12 pr-12"
                    {...registerField("password")}
                    disabled={isLoading}
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
            </div>
            {errors.password && <p className="text-[10px] font-black text-destructive uppercase tracking-widest">{errors.password.message}</p>}
          </div>

          <div className="pt-2">
            <Button type="submit" className="w-full h-14 rounded-xl font-black text-lg group" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  {t('login_form.submitting')}
                </>
              ) : (
                <>
                  {t('login_form.submit_button')}
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </div>
        </form>

        <div className="text-center pt-4 border-t border-border">
          <p className="text-sm text-muted-foreground font-medium">
            {t('login_form.no_account_prompt')}{" "}
            <Link href="/register" className="text-primary font-black hover:underline underline-offset-4">
              {t('login_form.register_link')}
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
