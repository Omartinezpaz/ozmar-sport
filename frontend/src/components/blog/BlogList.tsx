"use client";

import React from "react";
import { BlogCard } from "./BlogCard";

interface BlogListProps {
  posts: any[];
  locale: string;
}

export const BlogList: React.FC<BlogListProps> = ({ posts, locale }) => {
  if (!posts || posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center mb-6 border border-slate-800">
          <span className="text-4xl text-slate-700">⚽</span>
        </div>
        <h3 className="text-2xl font-bold text-white mb-2">No hay artículos todavía</h3>
        <p className="text-slate-500 max-w-md">
          Nuestro analista IA está procesando los últimos datos para generar contenido de alto valor. ¡Vuelve pronto!
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {posts.map((post) => (
        <BlogCard key={post.id} post={post} locale={locale} />
      ))}
    </div>
  );
};
