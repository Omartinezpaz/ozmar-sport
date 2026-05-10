"use client";

import React from "react";
import { User, Calendar, Clock, Share2, Facebook, Twitter, Link as LinkIcon } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface BlogPostContentProps {
  content: string;
}

export const BlogPostContent: React.FC<BlogPostContentProps> = ({ content }) => {
  return (
    <div className="prose prose-invert prose-emerald max-w-none 
      prose-headings:font-bebas prose-headings:tracking-tight 
      prose-h1:text-4xl md:prose-h1:text-5xl prose-h1:mb-8
      prose-h2:text-3xl prose-h2:text-primary prose-h2:mt-12 prose-h2:mb-6
      prose-p:text-slate-300 prose-p:text-lg prose-p:leading-relaxed
      prose-strong:text-white prose-strong:font-bold
      prose-blockquote:border-l-primary prose-blockquote:bg-primary/5 prose-blockquote:rounded-r-xl prose-blockquote:py-4
      prose-li:text-slate-300
      prose-img:rounded-3xl prose-img:border prose-img:border-white/10">
      <ReactMarkdown 
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({node, ...props}) => <h1 className="text-3xl md:text-5xl font-bold text-white mb-8 mt-12" {...props} />,
          h2: ({node, ...props}) => <h2 className="text-2xl md:text-3xl font-bold text-primary mb-6 mt-10" {...props} />,
          h3: ({node, ...props}) => <h3 className="text-xl md:text-2xl font-bold text-white mb-4 mt-8" {...props} />,
          p: ({node, ...props}) => <p className="text-slate-300 text-lg leading-relaxed mb-6" {...props} />,
          li: ({node, ...props}) => <li className="text-slate-300 ml-6 mb-2 list-disc" {...props} />,
          ul: ({node, ...props}) => <ul className="mb-6" {...props} />,
          ol: ({node, ...props}) => <ol className="mb-6 list-decimal ml-6" {...props} />,
          blockquote: ({node, ...props}) => (
            <blockquote className="border-l-4 border-primary pl-6 py-2 italic text-slate-400 mb-8 bg-primary/5 rounded-r-xl" {...props} />
          ),
          code: ({node, ...props}) => (
            <code className="bg-slate-800 text-primary px-1.5 py-0.5 rounded font-mono text-sm" {...props} />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

