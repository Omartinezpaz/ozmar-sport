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
import { AlertCircle, Loader2, ShieldCheck, Mail, User, Lock, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useT } from "@/hooks/useTranslations";

const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (typeof error !== "object" || error === null) {
    return fallback;
  }

  const maybeResponse = (error as { response?: { data?: { detail?: unknown } } }).response;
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

export function RegisterForm() {
  const t = useT('auth');
  const [error, setError] = useState<string | null>(null);
  const register = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.isLoading);
  const router = useRouter();

  const registerSchema = z.object({
    username: z.string().min(3, t('register_form.validation.username_min')),
    email: z.string().email(t('register_form.validation.email_invalid')),
    password: z.string().min(8, t('register_form.validation.password_min'))
      .regex(/[A-Z]/, t('register_form.validation.password_upper'))
      .regex(/\d/, t('register_form.validation.password_number')),
    confirmPassword: z.string()
  }).refine((data) => data.password === data.confirmPassword, {
    message: t('register_form.validation.passwords_mismatch'),
    path: ["confirmPassword"],
  });

  type RegisterValues = z.infer<typeof registerSchema>;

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
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, t('register_form.error_create')));
    }
  };

  const password = watch("password", "");
  const hasMinLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);

  return (
    <Card className="w-full max-w-md border-border bg-background/40 backdrop-blur-2xl shadow-2xl rounded-[2.5rem] overflow-hidden">
      <CardHeader className="space-y-2 pb-8 pt-10 text-center">
        <div className="mx-auto w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-2">
            <ShieldCheck className="w-6 h-6 text-primary" />
        </div>
        <CardTitle className="text-3xl font-black tracking-tighter uppercase">{t('register_form.title')}</CardTitle>
        <CardDescription className="text-muted-foreground font-medium">
          {t('register_form.description')}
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
            <Label htmlFor="username">{t('username')}</Label>
            <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                    id="username"
                    placeholder={t('register_form.username_placeholder')}
                    className="pl-12"
                    {...registerField("username")}
                    disabled={isLoading}
                />
            </div>
            {errors.username && <p className="text-[10px] font-black text-destructive uppercase tracking-widest">{errors.username.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">{t('email')}</Label>
            <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                    id="email"
                    type="email"
                    placeholder={t('register_form.email_placeholder')}
                    className="pl-12"
                    {...registerField("email")}
                    disabled={isLoading}
                />
            </div>
            {errors.email && <p className="text-[10px] font-black text-destructive uppercase tracking-widest">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">{t('password')}</Label>
            <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                    id="password"
                    type="password"
                    placeholder={t('register_form.password_placeholder')}
                    className="pl-12"
                    {...registerField("password")}
                    disabled={isLoading}
                />
            </div>
            {/* Password Indicators */}
            <div className="flex gap-2 pt-1">
                <div className={cn("h-1 flex-1 rounded-full transition-colors", hasMinLength ? "bg-emerald-500" : "bg-muted")} title={t('register_form.indicators.min_chars')} />
                <div className={cn("h-1 flex-1 rounded-full transition-colors", hasUpper ? "bg-emerald-500" : "bg-muted")} title={t('register_form.indicators.uppercase')} />
                <div className={cn("h-1 flex-1 rounded-full transition-colors", hasNumber ? "bg-emerald-500" : "bg-muted")} title={t('register_form.indicators.number')} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">{t('confirm_password')}</Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder={t('register_form.password_placeholder')}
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
                  {t('register_form.submitting')}
                </>
              ) : (
                <>
                  {t('register_form.submit_button')}
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </div>
        </form>

        <div className="text-center pt-4 border-t border-border">
          <p className="text-sm text-muted-foreground font-medium">
            {t('register_form.has_account_prompt')}{" "}
            <Link href="/login" className="text-primary font-black hover:underline underline-offset-4">
              {t('register_form.login_link')}
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
