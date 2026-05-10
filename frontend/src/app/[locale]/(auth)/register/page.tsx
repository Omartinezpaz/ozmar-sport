import { RegisterForm } from "@/components/auth/RegisterForm";
import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'auth' });
  
  return {
    title: t('register_page.meta_title'),
    description: t('register_page.meta_description'),
  };
}

export default async function RegisterPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'auth' });

  return (
    <main className="min-h-screen bg-slate-950 relative flex items-center justify-center p-6 overflow-hidden font-barlow">
      <div className="absolute inset-0 bg-oz-grid opacity-20 pointer-events-none" />
      <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-primary/[0.05] rounded-full blur-[150px] -ml-96 -mt-96" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-primary/[0.03] rounded-full blur-[120px] -mr-64 -mb-64" />

      <div className="w-full max-w-xl relative z-10">
        {/* Brand Header */}
        <div className="flex justify-center mb-12">
           <Link href="/" className="flex items-center gap-3 text-4xl font-black italic tracking-tighter text-slate-300 font-bebas group">
             <span className="text-primary text-5xl leading-none not-italic font-sans group-hover:scale-110 transition-transform">⬢</span>
             OZMAR{" "}<span className="text-primary not-italic">SPORT</span>
           </Link>
        </div>

        <div className="bg-card/90 border border-border rounded-[3rem] p-12 md:p-16 shadow-2xl">
          <div className="text-center mb-12 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 border border-white/10 rounded-full">
               <ShieldCheck size={14} className="text-primary" />
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('register_page.badge')}</span>
            </div>
            <h1 className="text-6xl md:text-7xl font-black font-bebas text-slate-300 uppercase leading-[0.8] tracking-tighter">
               {t('register_page.title')} <br /><span className="text-primary">{t('register_page.title_highlight')}</span>
            </h1>
          </div>

          <RegisterForm />

          <div className="mt-12 text-center">
            <p className="text-slate-400 text-[11px] font-black uppercase tracking-widest leading-relaxed px-10">
               {t('register_page.terms_accept')} <Link href="/terms" className="text-primary hover:underline">{t('register_page.terms_link')}</Link>. 
               {t('register_page.encryption_note')}
            </p>
          </div>
        </div>

        {/* Support Link */}
        <div className="mt-10 text-center">
           <p className="text-slate-400 text-[11px] font-black uppercase tracking-widest">
              {t('register_page.has_account')} <Link href="/login" className="text-slate-300 hover:text-primary transition-colors underline decoration-primary decoration-4 underline-offset-4">{t('register_page.login_here')}</Link>
           </p>
        </div>
      </div>
    </main>
  );
}
