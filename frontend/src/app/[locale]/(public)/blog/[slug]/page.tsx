import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogPostContent } from "@/components/blog/BlogPostContent";
import { Calendar, User, Clock, Share2, ArrowLeft, Sparkles } from "lucide-react";
import Link from "next/link";
import { ResilientImage } from "@/components/ui/ResilientImage";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { blogApi, seoApi } from "@/lib/api";
import { mapSeoPackageToMetadata, getJsonLdScript } from "@/lib/seo";

interface PageProps {
  params: { slug: string; locale: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  try {
    const post = await blogApi.getBySlug(params.slug);
    if (!post) return { title: "Post No Encontrado" };

    const seoPackage = await seoApi.getMetadata(`/blog/${params.slug}`, params.locale, post.id);
    return mapSeoPackageToMetadata(seoPackage);
  } catch (error) {
    console.error("[BlogPostPage] SEO Error:", error);
    // Fallback manual
    const post = await blogApi.getBySlug(params.slug).catch(() => null);
    if (!post) return { title: "Post No Encontrado" };

    return {
      title: `${post.title} | Ozmar Sport Blog`,
      description: post.meta_description || post.excerpt,
    };
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug, locale } = params;
  
  const [post, seoPackage] = await Promise.all([
    blogApi.getBySlug(slug).catch(() => null),
    seoApi.getMetadata(`/blog/${slug}`, locale).catch(() => null)
  ]);

  if (!post) {
    notFound();
  }

  const isEs = locale === "es";
  const publishDate = new Date(post.published_at);
  
  // Usar JSON-LD del paquete SEO si está disponible
  const jsonLd = seoPackage?.json_ld || [];

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={getJsonLdScript(jsonLd) || { __html: "" }}
      />

      {/* Header / Cover */}
      <div className="relative h-[40vh] md:h-[60vh] w-full overflow-hidden">
        {post.cover_image ? (
          <ResilientImage 
            src={post.cover_image} 
            alt={post.title} 
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-900 to-slate-950 flex items-center justify-center">
            <div className="absolute inset-0 bg-oz-grid opacity-10" />
            <span className="text-slate-800 font-black text-[10vw] opacity-10 font-bebas">OZMAR SPORT</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
        
        <div className="absolute bottom-0 left-0 w-full p-6 md:p-12">
          <div className="container mx-auto">
            <Link 
              href={`/${locale}/blog`}
              className="inline-flex items-center gap-2 text-primary text-sm font-bold uppercase tracking-widest mb-6 hover:gap-3 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              {isEs ? "Volver al blog" : "Back to blog"}
            </Link>
            
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white mb-6 font-bebas tracking-tight max-w-4xl leading-none">
              {post.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-6 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                {format(publishDate, "dd MMMM, yyyy", { locale: locale === "es" ? es : undefined })}
              </div>
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                Ozmar IA
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                5 min read
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 mt-12">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Article */}
          <article className="flex-grow max-w-4xl">
            <BlogPostContent content={post.content} />
            
            <div className="mt-12 pt-8 border-t border-white/5 flex items-center justify-between">
              <div className="flex gap-2">
                {post.tags?.map((tag: string) => (
                  <span key={tag} className="px-3 py-1 bg-slate-900 text-slate-400 text-xs rounded-full border border-slate-800">
                    #{tag}
                  </span>
                ))}
              </div>
              
              <button className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-bold uppercase tracking-widest">
                <Share2 className="w-4 h-4" />
                {isEs ? "Compartir" : "Share"}
              </button>
            </div>
          </article>

          {/* Sidebar */}
          <aside className="lg:w-80 shrink-0 space-y-8">
            <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl">
              <h4 className="text-white font-bold mb-4 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                {isEs ? "Sobre este artículo" : "About this article"}
              </h4>
              <p className="text-sm text-slate-400 leading-relaxed">
                {isEs 
                  ? "Este artículo ha sido generado por nuestra inteligencia artificial utilizando datos en tiempo real de más de 50 ligas profesionales."
                  : "This article has been generated by our AI using real-time data from over 50 professional leagues."}
              </p>
            </div>
            
            {/* CTA Widget */}
            <div className="p-6 bg-primary rounded-2xl text-black">
              <h4 className="text-xl font-black font-bebas uppercase mb-2">¿Quieres más?</h4>
              <p className="text-sm font-medium mb-6 opacity-80">
                Únete a nuestro plan Elite para recibir alertas de valor en tiempo real vía Telegram.
              </p>
              <Link 
                href={`/${locale}/pricing`}
                className="w-full py-3 bg-black text-white text-center rounded-xl text-sm font-bold block hover:bg-slate-900 transition-colors"
              >
                Ver Planes
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
