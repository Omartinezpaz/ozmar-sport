"use client";

import React from "react";
import Link from "next/link";
import { ResilientImage } from "@/components/ui/ResilientImage";
import { Calendar, User, Tag, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface BlogCardProps {
  post: {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    cover_image?: string;
    published_at: string;
    tags: string[];
    is_ai_generated: boolean;
  };
  locale: string;
}

export const BlogCard: React.FC<BlogCardProps> = ({ post, locale }) => {
  const publishDate = new Date(post.published_at);

  return (
    <div className="group relative bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden hover:border-emerald-500/50 transition-all duration-300 flex flex-col h-full">
      {/* AI Badge */}
      {post.is_ai_generated && (
        <div className="absolute top-4 right-4 z-10">
          <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-widest border border-emerald-500/30 rounded backdrop-blur-md">
            AI Generated
          </span>
        </div>
      )}

      {/* Image Placeholder / Cover */}
      <div className="aspect-video w-full bg-slate-800 relative overflow-hidden">
        {post.cover_image ? (
          <ResilientImage
            src={post.cover_image}
            alt={post.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
            <span className="text-slate-700 font-bold text-4xl opacity-20">OZMAR SPORT</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60" />
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex items-center gap-4 mb-4 text-xs text-slate-400">
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {format(publishDate, "dd MMM, yyyy", { locale: locale === "es" ? es : undefined })}
          </div>
          <div className="flex items-center gap-1">
            <User className="w-3 h-3" />
            Ozmar IA
          </div>
        </div>

        <h3 className="text-xl font-bold text-white mb-3 group-hover:text-emerald-400 transition-colors line-clamp-2">
          <Link href={post.slug ? `/${locale}/blog/${post.slug}` : "#"}>
            {post.title}
          </Link>
        </h3>

        <p className="text-slate-400 text-sm mb-6 line-clamp-3 leading-relaxed">
          {post.excerpt}
        </p>

        <div className="mt-auto flex items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {post.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="text-[10px] text-slate-500 bg-slate-800/50 px-2 py-0.5 rounded border border-slate-700">
                #{tag}
              </span>
            ))}
          </div>
          
          <Link 
            href={post.slug ? `/${locale}/blog/${post.slug}` : "#"}
            className="flex items-center gap-1 text-emerald-400 text-sm font-semibold group/link"
          >
            Leer más
            <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
};
