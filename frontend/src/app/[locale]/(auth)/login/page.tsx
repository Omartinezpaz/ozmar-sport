import { LoginForm } from "@/components/auth/LoginForm";
import { ShieldCheck } from "lucide-react";
import Link from 'next/link';
import { getTranslations } from "next-intl/server";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'auth' });
  
  return {
    title: t('login_page.meta_title'),
    description: t('login_page.meta_description'),
  };
}

export default async function LoginPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'auth' });

  return (
    <main className="min-h-screen bg-slate-950 relative flex items-center justify-center p-6 overflow-hidden font-barlow">
      <div className="absolute inset-0 bg-oz-grid opacity-20 pointer-events-none" />
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/[0.05] rounded-full blur-[150px] -mr-96 -mt-96" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-primary/[0.03] rounded-full blur-[120px] -ml-64 -mb-64" />

      <div className="w-full max-w-xl relative z-10">
        <div className="flex justify-center mb-12">
          <Link href="/" className="flex items-center gap-3 text-4xl font-black italic tracking-tighter text-slate-300 font-bebas group">
            <span className="text-primary text-5xl leading-none not-italic font-sans group-hover:scale-110 transition-transform">⬢</span>
            OZMAR{" "}<span className="text-primary not-italic">SPORT</span>
          </Link>
        </div>

        <div className="bg-card/90 border border-border rounded-[3rem] p-12 md:p-16 shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-oz-grid opacity-10 pointer-events-none" />
          <div className="text-center mb-12 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 border border-white/10 rounded-full">
              <ShieldCheck size={14} className="text-primary" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('login_page.badge')}</span>
            </div>
            <h2 className="text-6xl md:text-7xl font-black font-bebas text-slate-300 uppercase leading-[0.8] tracking-tighter">
              {t('login_page.title')} <br /><span className="text-primary">{t('login_page.title_highlight')}</span>
            </h2>
          </div>

          <LoginForm />

          <div className="mt-12 text-center space-y-6">
            <p className="text-slate-400 text-[11px] font-black uppercase tracking-widest">
              {t('login_page.no_access')} <Link href="/register" className="text-primary hover:underline">{t('login_page.request_access')}</Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
