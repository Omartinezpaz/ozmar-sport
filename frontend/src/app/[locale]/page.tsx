import Link from "next/link";
import { LiveTicker } from "@/components/LiveTicker";
import { MatchesGrid } from "@/components/landing/MatchesGrid";
import { StandingsSection } from "@/components/landing/StandingsSection";
import { RegisterForm } from "@/components/landing/RegisterForm";
import { DynamicSection } from "@/components/landing/DynamicSection";
import { AdBanner } from "@/components/landing/AdBanner";
import { RotatingAdBanner } from "@/components/ads/RotatingAdBanner";
import { Send, ShieldCheck, Mail, Phone, MapPin } from "lucide-react";
import { InstagramIcon, YoutubeIcon, XIcon, TelegramIcon } from "@/components/ui/BrandIcons";
import { getTranslations } from "next-intl/server";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";

async function fetchContent(sectionSlug: string, audience: string = "guests") {
  const backendUrl = process.env.BACKEND_INTERNAL_URL || 'http://backend:8000';
  try {
    const res = await fetch(`${backendUrl}/api/v1/content/sections/${sectionSlug}?audience=${audience}`, {
      next: { revalidate: 300 }
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json;
  } catch (err) {
    console.error(`Error fetching section ${sectionSlug}`, err);
    return [];
  }
}

export default async function Home() {
  const tNav = await getTranslations('navigation');
  const tCommon = await getTranslations('common');
  const tAuth = await getTranslations('auth');

  // Fetch dinámico para CMS
  const [heroBlocks, serviceBlocks] = await Promise.all([
    fetchContent('hero_slider'),
    fetchContent('services_section')
  ]);

  return (
    <div className="min-h-screen bg-white text-slate-900 font-barlow selection:bg-[#1D9E75] selection:text-white overflow-x-hidden relative">
      
      {/* Global Background Decoration — Unifies with Dashboard */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1d9e7505_1px,transparent_1px),linear-gradient(to_bottom,#1d9e7505_1px,transparent_1px)] bg-[size:48px_48px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,#1d9e7505,transparent_50%)]" />
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-[#1D9E75]/[0.01] rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10">
        <LiveTicker />

        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100 flex items-center h-24 shadow-sm">
          <div className="container max-w-[1400px] mx-auto px-6 flex justify-between items-center">
            <Link href="/" className="flex items-center gap-2 text-[40px] font-black italic tracking-tighter text-slate-900 font-bebas">
              <span className="text-[#1D9E75] text-[50px] leading-none NOT-ITALIC font-sans">⬢</span>
              OZMAR<span className="text-[#1D9E75]">SPORTS</span>
            </Link>
            
            <div className="hidden lg:flex items-center gap-10 text-[10px] font-black uppercase tracking-[0.25em] text-slate-600">
              {[
                { id: 'picks', label: tNav('picks') },
                { id: 'results', label: tNav('track_record') },
                { id: 'servicios', label: 'SERVICIOS' },
                { id: 'premium', label: 'PREMIUM' }
              ].map((link) => (
                <Link key={link.id} href={`#${link.id}`} className="hover:text-[#1D9E75] transition-all relative group">
                  {link.label}
                  <span className="absolute -bottom-1 left-0 w-0 h-1 bg-[#1D9E75] transition-all group-hover:w-full" />
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-6">
              <LocaleSwitcher className="mr-4" />
              <Link href="/login" className="text-xs font-black uppercase tracking-widest text-slate-600 hover:text-[#1D9E75] hidden sm:block">
                {tAuth('login')}
              </Link>
              <Link href="/register" className="bg-[#1D9E75] text-slate-950 px-8 h-14 flex items-center justify-center font-black rounded-none text-xs tracking-widest hover:bg-emerald-400 transition-all shadow-[6px_6px_0px_#1D9E7520]">
                {tAuth('register').toUpperCase()}
              </Link>
            </div>
          </div>
        </nav>

        <main>
          {/* ⚡ Hero Section Dinámica */}
          <div id="inicio">
            {heroBlocks.length > 0 ? (
              <DynamicSection block={heroBlocks[0]} audience="guests" />
            ) : (
                <div className="h-[600px] bg-slate-50 flex items-center justify-center text-slate-900 border-b border-slate-200">
                   <span className="animate-pulse font-bebas text-4xl text-slate-300">OZMAR SPORTS ENGINE</span>
                </div>
            )}
          </div>

          {/* 📊 Partidos y Predicciones */}
          <div id="picks" className="py-20">
            <MatchesGrid />
          </div>

          {/* 📢 Banner Publicitario 1: Mid */}
          <div className="container max-w-[1400px] mx-auto px-6">
            <RotatingAdBanner slotName="landing_mid" variant="horizontal" intervalSeconds={15} className="rounded-3xl overflow-hidden border border-white/5" />
          </div>

          {/* 📢 Banner Publicitario 2: Top */}
          <div className="container max-w-[1400px] mx-auto px-6 mt-10">
            <RotatingAdBanner slotName="landing_top" variant="horizontal" intervalSeconds={20} className="rounded-3xl overflow-hidden border border-white/5" />
          </div>

          {/* 🏆 Tablas de Posiciones */}
          <div id="leagues" className="py-20">
            <StandingsSection />
          </div>

          {/* 🛠️ Servicios Dinámicos */}
          <div id="servicios">
             {serviceBlocks.map((block: any) => (
               <DynamicSection key={block.id} block={block} audience="guests" />
             ))}
          </div>

          {/* 📢 Banner Publicitario 3: Pre-CTA */}
          <div className="container max-w-[1400px] mx-auto px-6 py-10">
            <RotatingAdBanner slotName="page_interstitial" variant="inline" intervalSeconds={25} className="rounded-3xl overflow-hidden border border-white/5" />
          </div>

          {/* 📩 Registro y Cierre */}
          <section className="py-40 bg-slate-50 relative overflow-hidden border-y border-slate-200" id="premium">
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[30vw] font-black text-slate-900/[0.03] select-none pointer-events-none z-0 font-bebas uppercase">
                OZMAR
             </div>

             <div className="container max-w-[1400px] mx-auto px-6 relative z-10">
                <div className="grid lg:grid-cols-2 gap-24 items-center">
                  <div className="space-y-10">
                     <div className="space-y-4">
                        <h2 className="text-[100px] md:text-[140px] font-black leading-[0.8] text-slate-900 uppercase font-bebas -ml-2">
                          ENTRA EN <br /> LA <span className="text-[#1D9E75]">RED</span>
                        </h2>
                        <p className="text-slate-600 text-lg font-medium font-barlow max-w-md">
                          Accede a nuestro canal privado de Telegram y recibe notificaciones instantáneas de Value Bets antes de que las cuotas bajen.
                        </p>
                     </div>

                     <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-3">
                           <ShieldCheck className="w-10 h-10 text-[#1D9E75]" />
                           <h4 className="text-xs font-black uppercase tracking-widest text-slate-900">Seguridad Total</h4>
                           <p className="text-[10px] font-bold text-slate-600 uppercase leading-relaxed">Verificación de picks auditada por terceros mensualmente.</p>
                        </div>
                        <div className="space-y-3">
                           <TelegramIcon className="w-10 h-10 text-[#1D9E75]" />
                           <h4 className="text-xs font-black uppercase tracking-widest text-slate-900">Bot Telegram</h4>
                           <p className="text-[10px] font-bold text-slate-600 uppercase leading-relaxed">Comandos de IA en vivo para tus análisis personalizados.</p>
                        </div>
                     </div>
                  </div>

                  <RegisterForm />
                </div>
             </div>
          </section>
        </main>

        {/* 📢 Banner Publicitario 4: Pre-Footer */}
        <div className="bg-slate-50 border-t border-slate-100">
          <div className="container max-w-[1400px] mx-auto px-6 py-10">
            <RotatingAdBanner slotName="landing_footer" variant="horizontal" intervalSeconds={30} className="rounded-3xl overflow-hidden border border-slate-200 shadow-sm" />
          </div>
        </div>

        <footer className="bg-white text-slate-900 pt-32 pb-12 px-6 border-t border-slate-100">
          <div className="container max-w-[1400px] mx-auto px-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-20 mb-20">
              <div className="space-y-8 col-span-1 md:col-span-2 lg:col-span-1">
                <Link href="/" className="text-5xl font-black italic tracking-tighter text-slate-900 font-bebas">
                  <span className="text-[#1D9E75] not-italic">⬢</span> OZMAR<span className="text-[#1D9E75]">SPORTS</span>
                </Link>
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] leading-relaxed max-w-xs">
                  {tCommon('app.tagline')}
                </p>
                <div className="flex gap-4">
                    <Link href="#" className="w-10 h-10 border border-slate-100 flex items-center justify-center hover:bg-[#1D9E75] hover:text-white transition-all"><InstagramIcon size={20}/></Link>
                    <Link href="#" className="w-10 h-10 border border-slate-100 flex items-center justify-center hover:bg-[#1D9E75] hover:text-white transition-all"><YoutubeIcon size={20}/></Link>
                    <Link href="#" className="w-10 h-10 border border-slate-100 flex items-center justify-center hover:bg-[#1D9E75] hover:text-white transition-all"><XIcon size={20}/></Link>
                    <Link href="#" className="w-10 h-10 border border-slate-100 flex items-center justify-center hover:bg-[#1D9E75] hover:text-white transition-all"><TelegramIcon size={20}/></Link>
                </div>
              </div>

              <div className="space-y-8">
                <h5 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#1D9E75]">{tNav('dashboard')}</h5>
                <ul className="space-y-4 text-xs font-black uppercase text-slate-600 tracking-widest">
                  <li><Link href="/dashboard/picks" className="hover:text-[#1D9E75] transition-colors">{tNav('picks')}</Link></li>
                  <li><Link href="/dashboard/value-bets" className="hover:text-[#1D9E75] transition-colors">Sistema Value Bets</Link></li>
                  <li><Link href="/dashboard/insights" className="hover:text-[#1D9E75] transition-colors">Calculadora Dixon-Coles</Link></li>
                  <li><Link href="/track-record" className="hover:text-[#1D9E75] transition-colors">{tNav('track_record')}</Link></li>
                </ul>
              </div>

              <div className="space-y-8">
                <h5 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#1D9E75]">AYUDA</h5>
                <ul className="space-y-4 text-xs font-black uppercase text-slate-600 tracking-widest">
                  <li><Link href="https://t.me/ozmar_sports_bot" className="hover:text-[#1D9E75] transition-colors">Soporte Telegram</Link></li>
                  <li><Link href="/dashboard/billing" className="hover:text-[#1D9E75] transition-colors">Planes & Precios</Link></li>
                  <li><Link href="/terms" className="hover:text-[#1D9E75] transition-colors">Términos de Uso</Link></li>
                  <li><Link href="/privacy" className="hover:text-[#1D9E75] transition-colors">Política Privacidad</Link></li>
                </ul>
              </div>

              <div className="space-y-8">
                <h5 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#1D9E75]">CONTACTO</h5>
                <ul className="space-y-4 text-xs font-black uppercase text-slate-600 tracking-widest">
                  <li className="flex items-center gap-3"><Mail size={16} className="text-[#1D9E75]" /> info@ozmar-sports.com</li>
                  <li className="flex items-center gap-3"><Phone size={16} className="text-[#1D9E75]" /> +34 600 000 000</li>
                  <li className="flex items-center gap-3"><MapPin size={16} className="text-[#1D9E75]" /> Madrid, España</li>
                </ul>
              </div>
            </div>
            
            <div className="pt-12 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-8">
              <p className="text-[9px] font-black uppercase tracking-widest text-slate-700">© 2024 OZMAR SPORTS - {tCommon('common.back').toUpperCase()}</p>
              <div className="flex gap-10 items-center">
                 <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-emerald-500 rounded-full shadow-[0_0_10px_#10b98180]" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-emerald-500">API Status: Online</span>
                 </div>
                 <span className="text-[9px] font-black uppercase tracking-widest text-slate-700">Versión 1.4.2-PRO</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

