"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Send, 
  MessageSquare, 
  User as UserIcon,
  Clock,
  ShieldCheck,
  AlertCircle
} from "lucide-react";
import { UserComment } from "@/lib/types";
import { contentApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

interface CommentSectionProps {
  sectionRef: string;
  initialComments?: UserComment[];
}

export function CommentSection({ sectionRef, initialComments = [] }: CommentSectionProps) {
  const [comments, setComments] = useState<UserComment[]>(initialComments);
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const data = await contentApi.getComments(sectionRef);
        setComments(data);
      } catch (err) {
        console.error("Error fetching comments:", err);
      }
    };

    if (initialComments.length === 0) {
      fetchComments();
    }
  }, [sectionRef, initialComments.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmitting(true);
    setError(null);
    setShowSuccess(false);

    try {
      await contentApi.createComment({
        section_ref: sectionRef,
        content: newComment
      });
      setNewComment("");
      setShowSuccess(true);
      // Ocultar mensaje de éxito después de 5 segundos
      setTimeout(() => setShowSuccess(false), 5000);
    } catch (err: any) {
      if (err.response?.status === 401) {
        setError("Debes iniciar sesión para comentar.");
      } else {
        setError("Hubo un error al enviar tu comentario. Inténtalo de nuevo.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-12">
      {/* Formulario de Comentario */}
      <div className="bg-slate-50 border border-slate-100 rounded-[2.5rem] p-8 md:p-12">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <MessageSquare size={20} className="text-primary" />
            </div>
            <h4 className="text-lg font-black uppercase tracking-widest text-slate-950 font-barlow-condensed">
              DEJA TU ANÁLISIS
            </h4>
          </div>
          
          <div className="relative">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Comparte tus predicciones o análisis del Mundial..."
              className="w-full bg-white border border-slate-200 rounded-3xl p-6 text-slate-700 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all min-h-[150px] font-medium"
              maxLength={1000}
            />
            <div className="absolute bottom-4 right-4 text-[10px] font-black text-slate-300 uppercase tracking-widest">
              {newComment.length}/1000
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest font-barlow-condensed">
              <ShieldCheck size={14} className="text-primary" />
              <span>LOS COMENTARIOS SON MODERADOS PARA MANTENER LA CALIDAD ÉLITE</span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !newComment.trim()}
              className={cn(
                "w-full md:w-auto px-12 py-4 bg-slate-950 text-white rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] transition-all flex items-center justify-center gap-3 group hover:bg-primary hover:text-slate-950 disabled:opacity-50 disabled:cursor-not-allowed",
                isSubmitting && "animate-pulse"
              )}
            >
              {isSubmitting ? "ENVIANDO..." : "PUBLICAR COMENTARIO"}
              <Send size={16} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </button>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 text-xs font-bold uppercase tracking-wider"
              >
                <AlertCircle size={16} />
                {error}
              </motion.div>
            )}
            {showSuccess && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-3 text-emerald-600 text-xs font-bold uppercase tracking-wider"
              >
                <ShieldCheck size={16} />
                COMENTARIO ENVIADO. APARECERÁ DESPUÉS DE LA MODERACIÓN ÉLITE.
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>

      {/* Lista de Comentarios */}
      <div className="space-y-8">
        <div className="flex items-center justify-between border-b border-slate-100 pb-6">
          <h4 className="text-sm font-black uppercase tracking-[0.3em] text-slate-400 font-barlow-condensed">
            DISCUSIÓN RECIENTE ({comments.length})
          </h4>
        </div>

        {comments.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto opacity-50">
              <MessageSquare size={24} className="text-slate-300" />
            </div>
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest font-barlow-condensed">
              SÉ EL PRIMERO EN ANALIZAR EL MUNDIAL
            </p>
          </div>
        ) : (
          <div className="grid gap-6">
            {comments.map((comment, idx) => (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="group p-8 bg-white border border-slate-100 rounded-[2rem] hover:border-primary/20 transition-all hover:shadow-xl hover:shadow-primary/5"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center border border-slate-200 text-slate-400 group-hover:bg-primary group-hover:text-slate-950 transition-colors">
                      <UserIcon size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-slate-950 font-barlow-condensed">
                        {comment.user?.username || "Analista Élite"}
                      </p>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                        <Clock size={12} />
                        <span>{formatDistanceToNow(new Date(comment.created_at), { addSuffix: true, locale: es })}</span>
                      </div>
                    </div>
                  </div>
                  {comment.user?.role === 'admin' && (
                    <span className="text-[9px] font-black bg-slate-950 text-white px-3 py-1 rounded-full uppercase tracking-tighter">
                      STAFF OZMAR
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-600 font-medium leading-relaxed">
                  {comment.content}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
