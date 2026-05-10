import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingHero } from "@/components/landing/LandingHero";
import { FeatureGrid } from "@/components/landing/FeatureGrid";
import { ServicesShowcase } from "@/components/landing/ServicesShowcase";
import { NewsSlider } from "@/components/landing/NewsSlider";
import { PricingSection } from "@/components/landing/PricingSection";
import { ProofWidget } from "@/components/landing/ProofWidget";
import { StandingsSection } from "@/components/landing/StandingsSection";
import { MatchesGrid } from "@/components/landing/MatchesGrid";
import { RegisterForm } from "@/components/landing/RegisterForm";
import { PromotedShowcase } from "@/components/landing/PromotedShowcase";
import { getTranslations } from "next-intl/server";
import { Viewport, Metadata } from 'next';
import { LandingFooter } from "@/components/landing/LandingFooter"; // [STABILITY_PATCH_v5.4]
import { InstagramIcon, YoutubeIcon, XIcon, TelegramIcon } from "@/components/ui/BrandIcons";
import { Mail, Trophy, ArrowRight, Zap, ShieldCheck, Activity, Globe, Star } from "lucide-react";
import { seoApi } from "@/lib/api";
import { mapSeoPackageToMetadata, getJsonLdScript } from "@/lib/seo";
import Link from "next/link";

export const viewport: Viewport = { 
  themeColor: '#ffffff',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false
};

// 📈 SEO Optimization: Dynamic Metadata
export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  try {
    const seoPackage = await seoApi.getMetadata('/', locale);
    return mapSeoPackageToMetadata(seoPackage);
  } catch (error) {
    console.error("[HomePage] SEO Error:", error);
    const t = await getTranslations({ locale, namespace: 'common' });
    return {
      title: t('app.seo_title'),
      description: t('app.seo_description'),
      keywords: t('app.seo_keywords').split(', '),
      openGraph: {
        title: t('app.og_title'),
        description: t('app.og_description'),
        images: [`/api/og?title=OZMAR%20SPORT&subtitle=Inteligencia%20Artificial%20Deportiva`],
        type: "website"
      }
    };
  }
}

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

export default async function Home({ params: { locale } }: { params: { locale: string } }) {
  const tCommon = await getTranslations('common');
  const tHome = await getTranslations('landing.home');
  const tNews = await getTranslations('landing.news_slider');

  // Fetch dynamic content
  const [heroBlocks, seoPackage] = await Promise.all([
    fetchContent('hero_slider'),
    seoApi.getMetadata('/', locale).catch(() => null)
  ]);

  // Structured Data (JSON-LD)
  const jsonLd = seoPackage?.json_ld || [{
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Ozmar Sport",
    "operatingSystem": "Web",
    "applicationCategory": "SportsApplication"
  }];

  return (
    <main className="min-h-screen bg-slate-950 text-white font-body selection:bg-emerald-500 selection:text-slate-950 pb-32 overflow-x-hidden relative pt-[120px] md:pt-[140px]">
      
      {/* 🚀 Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={getJsonLdScript(jsonLd) || { __html: "" }}
      />

      {/* 🚀 Gamer Elite Background System */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-slate-950" />
        <div className="absolute inset-0 gamer-grid opacity-20" />
        <div className="absolute top-0 right-0 w-[1200px] h-[1200px] bg-emerald-500/[0.03] rounded-full blur-[150px]" />
        <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-blue-500/[0.02] rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10">
        <LandingHeader />
        
        {/* ⚡ Hero Hub (Gamer Elite) */}
        <section className="bg-transparent relative z-20 pb-16">
          <div className="container max-w-[1500px] mx-auto px-8">
            <div className="grid lg:grid-cols-12 gap-12 items-stretch">
              
              {/* Terminal Slider (75%) */}
              <div className="lg:col-span-9 h-[500px] md:h-[700px] rounded-[4rem] overflow-hidden border border-white/5 bg-slate-900/50 backdrop-blur-xl shadow-2xl relative group">
                <NewsSlider items={heroBlocks?.length > 0 ? heroBlocks : [
                  {
                    id: 1,
                    title: tNews("item1.title"),
                    excerpt: tNews("item1.excerpt"),
                    image_url: "https://images.unsplash.com/photo-1551958219-acbc608c6377?q=80&w=2070",
                    cta_text: tNews("item1.cta"),
                    cta_link: "/dashboard/analytics",
                    badge: tNews("item1.badge")
                  },
                  {
                    id: 2,
                    title: tNews("item2.title"),
                    excerpt: tNews("item2.excerpt"),
                    image_url: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=2036",
                    cta_text: tNews("item2.cta"),
                    cta_link: "/quinielas/mundial-2026",
                    badge: tNews("item2.badge")
                  }
                ]} />
              </div>

              {/* Sidebar Insights (25%) */}
              <div className="lg:col-span-3 hidden lg:flex flex-col gap-8">
                 <div className="flex-1 rounded-[3rem] overflow-hidden border border-white/5 bg-slate-900/40 group relative">
                    <PromotedShowcase slotName="home-top-sidebar" position="sidebar" />
                 </div>
                  <div className="p-10 rounded-[2.5rem] border border-emerald-500/10 bg-emerald-500/5 backdrop-blur-sm space-y-4">
                    <div className="flex items-center gap-3">
                       <ShieldCheck className="text-emerald-500" size={20} />
                       <h4 className="text-emerald-500 font-display font-black text-2xl tracking-tight uppercase">{tHome("no_gambling.title")}</h4>
                    </div>
                    <p className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500 leading-relaxed">
                       {tHome("no_gambling.description")}
                    </p>
                  </div>
              </div>
            </div>
          </div>
        </section>

        {/* 🏛️ The Hero Section - Main H1 for SEO */}
        <section className="relative">
          <h1 className="sr-only">{tCommon("app.seo_title")}</h1>
          <LandingHero />
        </section>

        {/* 🛠 Technology Stack - Tactical Hub (Gamer Elite) */}
        <section id="tecnologia" className="bg-slate-950 text-white relative z-10 py-32 lg:py-48 border-y border-white/5">
          <div className="container max-w-[1500px] mx-auto px-8">
            <div className="mb-24 space-y-6">
               <div className="flex items-center gap-6">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                  <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500 mb-2 block">{tHome("technology.badge")}</span>
               </div>
               <h2 className="text-7xl md:text-9xl font-display font-black text-white uppercase tracking-tighter leading-none">
                  {tHome("technology.title")} <span className="text-emerald-500 italic">{tHome("technology.title_highlight")}</span>
               </h2>
               <p className="text-slate-500 text-xl lg:text-3xl max-w-4xl font-medium uppercase tracking-tight leading-relaxed">
                  {tHome("technology.description").split(tHome("technology.deep_learning") || "DEEP LEARNING")[0]} 
                  <span className="text-white font-black">{tHome("technology.deep_learning") || "DEEP LEARNING"}</span>
                  {tHome("technology.description").split(tHome("technology.deep_learning") || "DEEP LEARNING")[1]}
               </p>
            </div>
            <FeatureGrid dark={true} />
          </div>
        </section>

        {/* 📊 High-Performance Live Feed - Gamer Elite */}
        <section id="picks" className="py-32 lg:py-48 relative overflow-hidden bg-slate-950 border-b border-white/5">
            <div className="container max-w-[1500px] mx-auto px-8 relative z-10">
              <div className="mb-24 flex flex-col md:flex-row md:items-end justify-between gap-12">
                <div className="space-y-6">
                   <div className="flex items-center gap-6">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
                      <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500 block">{tHome("matches.badge")}</span>
                   </div>
                   <h2 className="text-7xl md:text-9xl font-display font-black text-white uppercase tracking-tighter leading-none">
                      {tHome("matches.title")} <span className="text-emerald-500 italic">{tHome("matches.title_highlight")}</span>
                   </h2>
                </div>
                <Link href="/dashboard" className="h-20 px-12 bg-slate-900 border border-white/5 text-white rounded-2xl font-display font-black text-xl tracking-widest flex items-center gap-4 hover:bg-emerald-500 hover:text-slate-950 transition-all shadow-2xl">
                   {tHome("matches.view_all")} <ArrowRight size={20} />
                </Link>
              </div>
              <MatchesGrid />
            </div>
        </section>

        {/* 🏆 World Cup Elite CTA - Gamer Elite Tactical */}
        <section className="py-32 lg:py-48 bg-slate-950 relative overflow-hidden border-y border-white/5">
            <div className="container max-w-[1500px] mx-auto px-8 relative z-10">
              <div className="relative bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-[4rem] p-16 lg:p-24 overflow-hidden group shadow-2xl">
                  <div className="absolute inset-0 gamer-grid opacity-10" />
                  <div className="absolute -top-24 -right-24 w-[600px] h-[600px] bg-emerald-500/[0.05] rounded-full blur-[100px] group-hover:bg-emerald-500/[0.08] transition-all" />
                  <div className="grid lg:grid-cols-2 gap-24 items-center relative z-10">
                    <div className="space-y-10">
                        <div className="inline-flex items-center gap-4 bg-emerald-500/10 border border-emerald-500/20 px-6 py-2 rounded-full">
                          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">{tHome("world_cup.badge")}</span>
                        </div>
                        
                        <h2 className="text-[clamp(80px,10vw,160px)] font-display font-black leading-[0.8] tracking-tighter uppercase text-white">
                          {tHome("world_cup.title_1")} <br /><span className="text-emerald-500 italic">{tHome("world_cup.title_2")}</span>
                        </h2>
                        
                        <p className="text-slate-500 font-display font-black uppercase tracking-tight text-2xl lg:text-3xl max-w-xl leading-none">
                          {tHome("world_cup.description")}
                        </p>
 
                        <Link href="/quinielas/mundial-2026" className="h-24 px-16 bg-emerald-500 text-slate-950 rounded-[2.5rem] font-display font-black text-3xl tracking-widest inline-flex items-center gap-6 hover:bg-emerald-400 transition-all shadow-2xl shadow-emerald-500/20 group/btn">
                          {tHome("world_cup.cta")} <ArrowRight size={32} className="group-btn:translate-x-3 transition-transform" />
                        </Link>
                    </div>
                    
                    <div className="hidden lg:flex justify-end relative">
                        <div className="absolute inset-0 bg-emerald-500/5 blur-[120px] rounded-full animate-pulse" />
                        <div className="relative">
                          <Trophy size={260} className="text-white/5 filter drop-shadow-[0_0_50px_rgba(16,185,129,0.1)]" />
                          <div className="absolute inset-0 flex items-center justify-center">
                              <Trophy size={180} className="text-emerald-500 opacity-20" />
                          </div>
                        </div>
                    </div>
                  </div>
              </div>
            </div>
        </section>

        {/* 💎 Alpha Services Showcase - Gamer Elite Context */}
        <section id="servicios" className="bg-slate-950 py-32 lg:py-48 border-y border-white/5 text-white">
          <div className="container max-w-[1500px] mx-auto px-8">
            <div className="mb-24 space-y-6">
               <div className="flex items-center gap-6">
                  <div className="w-1.5 h-10 bg-emerald-500 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.4)]" />
                  <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500 block">{tHome("services.badge")}</span>
               </div>
               <h2 className="text-7xl md:text-9xl font-display font-black text-white uppercase tracking-tighter leading-none">
                  {tHome("services.title")} <span className="text-emerald-500 italic">{tHome("services.title_highlight")}</span>
               </h2>
            </div>
            <ServicesShowcase />
          </div>
        </section>

        {/* 🏁 League Standings - Gamer Elite Dark */}
        <section id="clasificacion" className="py-32 lg:py-48 bg-slate-950 border-b border-white/5">
            <div className="container max-w-[1500px] mx-auto px-8">
               <div className="mb-24">
                  <h3 className="text-6xl font-display font-black text-white uppercase tracking-tighter">{tHome("standings.title")}</h3>
                  <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.4em] mt-4">{tHome("standings.badge")}</p>
               </div>
               <StandingsSection />
            </div>
        </section>

        {/* 💰 Elite Plans & Pricing - Gamer Elite Canvas */}
        <section id="pricing" className="bg-slate-900/20 backdrop-blur-3xl py-32 lg:py-48 border-y border-white/5">
          <div className="container max-w-[1500px] mx-auto px-8">
            <div className="mb-24 text-center space-y-6">
               <span className="text-[10px] font-black uppercase tracking-[0.5em] text-emerald-500 mb-2 block">{tHome("pricing.badge")}</span>
               <h2 className="text-7xl md:text-[160px] font-display font-black text-white uppercase tracking-tighter leading-[0.8]">{tHome("pricing.title")} <span className="text-emerald-500 italic">{tHome("pricing.title_highlight")}</span></h2>
               <p className="text-slate-500 text-2xl font-display font-black uppercase tracking-tight max-w-3xl mx-auto">{tHome("pricing.description")}</p>
            </div>
            <PricingSection />
          </div>
        </section>

        {/* 📈 Proof of Performance Node */}
        <section id="rendimiento" className="py-32 lg:py-48 bg-slate-950 text-white border-y border-slate-800">
          <div className="container max-w-[1500px] mx-auto px-8">
             <ProofWidget />
          </div>
        </section>

        {/* 📝 Final Terminal Registration - Gamer Elite */}
        <section id="registro" className="relative pt-32 pb-64 overflow-hidden bg-slate-950">
          <div className="container max-w-[1500px] mx-auto px-8 relative z-10">
            <div className="max-w-5xl mx-auto">
               <RegisterForm />
            </div>
          </div>
        </section>

        <LandingFooter />
      </div>
    </main>
  );
}
