'use client';

import { useState } from 'react';
import { Layout, Palette, Save, Plus, Newspaper, Tv, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { useAdminContent } from '@/hooks/useAdminContent';
import { ContentBlockForm } from '@/components/admin/ContentBlockForm';
import { AdSlotManager } from '@/components/admin/AdSlotManager';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminCMSPage() {
  const [activeTab, setActiveTab] = useState('blocks');
  const { blocks, ads, isLoading, createBlock, updateBlock, uploadAdImage, deleteBlock } = useAdminContent();
  const [showAddForm, setShowAddForm] = useState(false);

  if (isLoading) {
    return (
      <div className="p-8 max-w-6xl mx-auto space-y-8">
        <Skeleton className="h-20 w-full bg-slate-900" />
        <Skeleton className="h-[400px] w-full bg-slate-900" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black text-white flex items-center gap-3 font-bebas tracking-wider uppercase">
            <Layout className="text-[#1D9E75]" size={32} />
            Gestión de Contenido (CMS)
          </h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">
            Personaliza la experiencia visual y comercial de Ozmar Sport
          </p>
        </div>
        <Button 
          className="bg-[#1D9E75] hover:bg-white hover:text-slate-950 text-white gap-2 font-black text-xs tracking-widest uppercase transition-all"
          onClick={() => setShowAddForm(!showAddForm)}
        >
          <Plus size={18} />
          {showAddForm ? "Cancelar" : "Nuevo Bloque"}
        </Button>
      </div>

      {showAddForm && (
        <Card className="bg-slate-950 border-2 border-[#1D9E75]/30 p-8 rounded-3xl animate-in zoom-in-95 duration-300">
          <CardHeader>
            <CardTitle className="text-white font-bebas text-2xl uppercase">Configurar Nuevo Bloque</CardTitle>
          </CardHeader>
          <CardContent>
            <ContentBlockForm 
              onSave={async (data) => {
                await createBlock(data);
                setShowAddForm(false);
                toast.success("Bloque creado correctamente");
              }} 
            />
          </CardContent>
        </Card>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <TabsList className="bg-slate-950 border border-slate-800 p-1">
          <TabsTrigger value="blocks" className="gap-2 font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-[#1D9E75]">
            <Newspaper size={14} /> Bloques Activos
          </TabsTrigger>
          <TabsTrigger value="ads" className="gap-2 font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-[#1D9E75]">
            <Tv size={14} /> Publicidad & Slots
          </TabsTrigger>
          <TabsTrigger value="theme" className="gap-2 font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-[#1D9E75]">
            <Palette size={14} /> Apariencia
          </TabsTrigger>
        </TabsList>

        <TabsContent value="blocks" className="space-y-6 outline-none">
          {blocks.length === 0 ? (
            <div className="text-center py-20 bg-slate-900/50 rounded-3xl border border-dashed border-slate-800">
               <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">No hay bloques dinámicos configurados</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {blocks.map((block) => (
                <Card key={block.id} className="bg-slate-900 border-slate-800 overflow-hidden group hover:border-[#1D9E75]/30 transition-all">
                  <CardHeader className="bg-slate-950/50 flex flex-row items-center justify-between border-b border-slate-800">
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 bg-[#1D9E75]/10 rounded-lg flex items-center justify-center text-[#1D9E75] font-black font-bebas">
                          {block.order_index}
                       </div>
                       <div>
                          <CardTitle className="text-white font-bebas text-xl uppercase tracking-wider">{block.title || "Bloque sin título"}</CardTitle>
                          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">SLUG: {block.section_slug} · AUDIENCIA: {block.target_audience}</p>
                       </div>
                    </div>
                    <div className="flex items-center gap-2">
                       <span className={`w-2 h-2 rounded-full ${block.is_active ? 'bg-emerald-500' : 'bg-slate-600'}`} />
                       <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{block.is_active ? 'ACTIVO' : 'PAUSADO'}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="p-8">
                    <ContentBlockForm 
                      block={block} 
                      onSave={async (updates) => {
                        await updateBlock(block.id, updates);
                        toast.success("Cambios guardados");
                      }}
                      onDelete={async () => {
                        await deleteBlock(block.id);
                        toast.success("Bloque desactivado");
                      }}
                    />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="ads" className="outline-none">
          <AdSlotManager 
            slots={ads} 
            onUpload={async (name, file) => {
              await uploadAdImage(name, file);
              toast.success("Imagen de anuncio actualizada");
            }} 
          />
        </TabsContent>

        <TabsContent value="theme" className="outline-none">
          <Card className="bg-slate-900 border-slate-800 p-12 text-center">
             <Palette size={48} className="mx-auto text-slate-700 mb-6" />
             <h3 className="text-white font-bebas text-2xl uppercase tracking-widest mb-4">Personalización Visual Avanzada</h3>
             <p className="text-slate-500 max-w-md mx-auto text-sm font-medium leading-relaxed">
               Esta sección permitirá cambiar los tokens de color globales, tipografías y estilos de botones en tiempo real. Próximamente disponible.
             </p>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
