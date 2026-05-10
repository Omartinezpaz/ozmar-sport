'use client';

import { useState } from 'react';
import { Layout, Palette, Plus, Newspaper, Tv, Sparkles, ArrowRight, X } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminContent } from '@/hooks/useAdminContent';
import { ContentBlockForm } from '@/components/admin/ContentBlockForm';
import { AdSlotManager } from '@/components/admin/AdSlotManager';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useT } from '@/hooks/useTranslations';

export default function AdminCMSPage() {
  const t = useT('admin');
  const [activeTab, setActiveTab] = useState('blocks');
  const { blocks, ads, isLoading, createBlock, updateBlock, uploadAdImage, deleteBlock } = useAdminContent();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingBlockId, setEditingBlockId] = useState<number | null>(null);

  if (isLoading) {
    return (
      <div className="space-y-12 animate-pulse">
        <div className="h-24 bg-card border border-border" />
        <div className="h-[600px] bg-card border border-border" />
      </div>
    );
  }

  return (
    <div className="space-y-16 animate-in fade-in duration-700">
      {/* Header Zen - DARK SEGMENT */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 bg-white/5 p-12 -mx-12 -mt-12 border-b border-border relative overflow-hidden">
        <div className="absolute inset-0 bg-oz-grid opacity-10 pointer-events-none" />
        <div className="space-y-4 relative z-10">
          <div className="flex items-center gap-3">
             <div className="w-2 h-2 bg-primary rounded-full shadow-[0_0_10px_rgba(16,185,129,1)]" />
             <span className="text-[10px] font-black uppercase tracking-[0.5em] text-primary">{t('cms.header.subtitle')}</span>
          </div>
          <h1 
            className="text-6xl md:text-8xl font-bebas font-black text-slate-300 leading-none uppercase"
            dangerouslySetInnerHTML={{ __html: t('cms.header.title') }}
          />
        </div>

        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.3em] text-slate-300 hover:text-primary transition-all group pb-2 relative z-10"
        >
          {showAddForm ? <X size={16} /> : <Plus size={16} />}
          <span>{showAddForm ? t('cms.header.cancel_button') : t('cms.header.add_button')}</span>
          <div className="w-8 h-px bg-slate-500 group-hover:w-12 group-hover:bg-primary transition-all duration-500" />
        </button>
      </header>

      {/* Creation Modal/Section */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-card border border-border p-12 space-y-12"
          >
            <div className="flex items-center gap-3">
               <Sparkles size={14} className="text-primary" />
               <h3 className="text-2xl font-bebas font-black text-slate-300 uppercase">{t('cms.blocks.configure_title')}</h3>
            </div>
            <ContentBlockForm 
              onSave={async (data) => {
                await createBlock(data);
                setShowAddForm(false);
                toast.success(t('cms.toasts.created'));
              }} 
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Tabs - WHITE SEGMENT */}
      <div className="flex items-center gap-12 bg-card -mx-12 px-12 py-6 border-y border-border">
        {[
          { id: 'blocks', label: t('cms.tabs.blocks'), icon: Newspaper },
          { id: 'ads', label: t('cms.tabs.ads'), icon: Tv },
          { id: 'theme', label: t('cms.tabs.theme'), icon: Palette },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] transition-all relative py-2",
              activeTab === tab.id ? "text-primary" : "text-slate-400 hover:text-slate-300"
            )}
          >
            <tab.icon size={12} />
            {tab.label}
            {activeTab === tab.id && (
              <motion.div layoutId="activeTab" className="absolute bottom-[-24px] left-0 w-full h-1 bg-primary" />
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="min-h-[600px]">
        {activeTab === 'blocks' && (
          <div className="space-y-8">
            {blocks.length === 0 ? (
              <div className="py-32 border border-dashed border-border flex flex-col items-center justify-center space-y-6">
                 <Layout size={40} className="text-slate-500/20" />
                 <p className="text-[10px] font-black text-slate-500/40 uppercase tracking-[0.4em]">{t('cms.blocks.empty')}</p>
              </div>
            ) : (
              <div className="grid gap-8">
                {blocks.map((block) => {
                  const isEditing = editingBlockId === block.id;
                  return (
                    <div 
                      key={block.id} 
                      className={cn(
                        "bg-[#0a1219] border transition-all duration-500 rounded-2xl",
                        isEditing ? "border-primary p-12" : "border-border p-10 hover:border-slate-600 hover:bg-white/[0.02]"
                      )}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                        <div className="flex items-center gap-8">
                           <div className="w-12 h-12 border border-border rounded-xl flex items-center justify-center text-emerald-500 font-bebas text-2xl bg-white/5">
                              {block.order_index}
                           </div>
                           <div className="space-y-1">
                              <h3 className="text-3xl font-bebas font-black text-slate-300 uppercase tracking-tight">{block.title || t('cms.blocks.untitled')}</h3>
                              <div className="flex items-center gap-4">
                                 <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">ID: {block.section_slug}</span>
                                 <div className="w-1 h-1 bg-border rounded-full" />
                                 <span className={cn(
                                   "text-[9px] font-black uppercase tracking-widest",
                                   block.is_active ? "text-primary" : "text-slate-500"
                                 )}>
                                   {block.is_active ? t('cms.blocks.status_active') : t('cms.blocks.status_paused')}
                                 </span>
                              </div>
                           </div>
                        </div>

                        {!isEditing && (
                          <button 
                            onClick={() => setEditingBlockId(block.id)}
                            className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 hover:text-primary transition-all group"
                          >
                            <span>{t('cms.blocks.configure_button')}</span>
                            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                          </button>
                        )}
                        {isEditing && (
                          <button 
                            onClick={() => setEditingBlockId(null)}
                            className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 hover:text-slate-300 transition-all"
                          >
                            {t('cms.blocks.close_editor')}
                          </button>
                        )}
                      </div>

                      <AnimatePresence>
                        {isEditing && (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-16 pt-16 border-t border-border overflow-hidden"
                          >
                            <ContentBlockForm 
                              block={block} 
                              onSave={async (updates) => {
                                await updateBlock(block.id, updates);
                                setEditingBlockId(null);
                                toast.success(t('cms.toasts.updated'));
                              }}
                              onDelete={async () => {
                               await deleteBlock(block.id);
                                setEditingBlockId(null);
                                toast.success(t('cms.toasts.deleted'));
                              }}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'ads' && (
          <div className="bg-card border border-border p-12">
            <AdSlotManager 
              slots={ads} 
              onUpload={async (name, file) => {
                await uploadAdImage(name, file);
                toast.success(t('cms.toasts.ad_updated'));
              }} 
            />
          </div>
        )}

        {activeTab === 'theme' && (
          <div className="bg-card border border-border p-24 text-center space-y-8">
             <Palette size={48} className="mx-auto text-slate-700" />
             <div className="space-y-4">
               <h3 className="text-4xl font-bebas font-black text-slate-300 uppercase tracking-tight">Identidad Visual</h3>
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] max-w-md mx-auto leading-loose">
                 Modulo de gestion de tokens, tipografia y paletas cromaticas en tiempo real.
               </p>
             </div>
             <div className="pt-8">
                <div className="inline-flex items-center gap-3 px-6 py-2 border border-border text-[9px] font-black text-slate-500 uppercase tracking-widest">
                   Acceso Restringido · Nivel Elite
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
