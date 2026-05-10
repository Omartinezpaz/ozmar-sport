"use client";

import React, { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ContentBlockFormProps, ContentBlockValues } from "@/types/cms";
import { cn } from "@/lib/utils";
import { parseConfigJSON } from "@/lib/type-guards";
import { getDefaultBlockValues } from "@/lib/content-block-defaults";
import { contentBlockSchema } from "@/lib/schemas/content-block";
import { validateConfigByType } from "@/lib/schemas/config-schemas";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { 
  Save, 
  Trash2, 
  Eye, 
  Code, 
  Layers, 
  Users, 
  Settings2,
  ArrowRight
} from "lucide-react";

// Minimalist Preview Components (Simplified versions of the real ones)
const PreviewHero = ({ title }: { title: string }) => (
  <div className="bg-card border border-border p-12 text-center space-y-8 rounded-2xl">
    <span className="text-[8px] font-black uppercase tracking-[0.4em] text-primary">PREVIEW: HERO</span>
    <h1 className="text-5xl font-bebas text-slate-300 leading-none uppercase">{title || "Sin Titulo"}</h1>
    <div className="flex justify-center">
      <div className="w-12 h-px bg-border" />
    </div>
  </div>
);

const PreviewServices = ({ title }: { title: string }) => (
  <div className="bg-card border border-border p-12 space-y-8 rounded-2xl">
    <div className="flex justify-between items-end">
      <div className="space-y-2">
        <span className="text-[8px] font-black uppercase tracking-[0.4em] text-primary">PREVIEW: SERVICIOS</span>
        <h2 className="text-3xl font-bebas text-slate-300 uppercase">{title || "Sin Titulo"}</h2>
      </div>
      <ArrowRight size={16} className="text-slate-700" />
    </div>
    <div className="grid grid-cols-3 gap-4">
      {[1, 2, 3].map((i) => <div key={i} className="h-20 border border-border rounded-lg" />)}
    </div>
  </div>
);

export const ContentBlockForm = ({ block, onSave, onDelete }: ContentBlockFormProps) => {
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  
  const form = useForm<ContentBlockValues>({
    resolver: zodResolver(contentBlockSchema),
    defaultValues: block || getDefaultBlockValues()
  });

  const watchedValues = useWatch({ control: form.control });
  const [jsonError, setJsonError] = useState<string | null>(null);

  const onSubmit = async (values: ContentBlockValues) => {
    try {
      const parsedConfig = parseConfigJSON(values.config_json);
      const validation = validateConfigByType(values.content_type, parsedConfig);
      
      if (!validation.success) {
        toast.error(`Error en Configuración: ${validation.error}`);
        return;
      }

      await onSave({ ...values, config_json: parsedConfig });
      toast.success("Contenido actualizado con éxito");
    } catch (err) {
      toast.error("Error al guardar los cambios");
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-12 items-start">
      {/* Editor Side */}
      <div className="space-y-12">
        <div className="flex items-center gap-8 border-b border-border pb-4">
          <button 
            onClick={() => setActiveTab('edit')}
            className={cn(
              "text-[10px] font-black uppercase tracking-[0.3em] transition-all",
              activeTab === 'edit' ? "text-primary" : "text-slate-500 hover:text-slate-300"
            )}
          >
            Configuracion
          </button>
          <button 
            onClick={() => setActiveTab('preview')}
            className={cn(
              "text-[10px] font-black uppercase tracking-[0.3em] transition-all lg:hidden",
              activeTab === 'preview' ? "text-primary" : "text-slate-500 hover:text-slate-300"
            )}
          >
            Vista Previa
          </button>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
          {/* Header Info */}
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-3">
              <Label className="text-[9px] font-black uppercase tracking-widest text-slate-500">Identificador (Slug)</Label>
              <Input
                {...form.register("section_slug")}
                className="h-11 bg-background/50 text-slate-300 font-bold"
                placeholder="ej: hero_main"
              />
            </div>
            <div className="space-y-3">
              <Label className="text-[9px] font-black uppercase tracking-widest text-slate-500">Tipo de Bloque</Label>
              <select 
                {...form.register("content_type")}
                className="w-full h-11 rounded-xl border border-input bg-background/50 px-3 text-xs font-bold text-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background transition-colors cursor-pointer"
              >
                <option value="slider">Heroe / Slider</option>
                <option value="services_section">Seccion Servicios</option>
                <option value="html">HTML Personalizado</option>
                <option value="ad_slot">Espacio Publicitario</option>
                <option value="quinielas_section">Quinielas</option>
              </select>
            </div>
          </div>

          {/* Title */}
          <div className="space-y-3">
            <Label className="text-[9px] font-black uppercase tracking-widest text-slate-500">Titulo del Bloque</Label>
            <Input
              {...form.register("title")}
              className="h-14 text-xl font-bebas uppercase tracking-tight text-slate-300"
              placeholder="INGRESA EL TÍTULO VISUAL..."
            />
          </div>

          {/* JSON Config */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-[9px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                <Code size={12} /> Configuracion Avanzada (JSON)
              </Label>
              {jsonError && <span className="text-[8px] font-black text-red-500 uppercase tracking-widest animate-pulse">Error de sintaxis</span>}
            </div>
            <Textarea
              {...form.register("config_json")}
              className={cn(
                "min-h-64 bg-background/70 p-6 text-[10px] font-mono text-slate-300 resize-none",
                jsonError && "border-red-500/60"
              )}
              onChange={(e) => {
                const val = e.target.value;
                try {
                  if (val.trim()) JSON.parse(val);
                  setJsonError(null);
                } catch {
                  setJsonError("Invalid JSON");
                }
                form.setValue("config_json", val);
              }}
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-8 border-t border-border">
            {onDelete ? (
              <Button
                type="button" 
                onClick={onDelete}
                variant="destructive"
                className="h-10 px-4 text-[10px] font-black uppercase tracking-[0.2em]"
              >
                <Trash2 size={14} /> Eliminar Bloque
              </Button>
            ) : <div />}

            <Button
              type="submit"
              className="h-10 px-5 gap-3 text-[10px] font-black uppercase tracking-[0.2em]"
            >
              <Save size={14} />
              <span>Guardar Cambios</span>
            </Button>
          </div>
        </form>
      </div>

      {/* Preview Side - Desktop Only Hidden on Mobile if activeTab !== 'preview' */}
      <div className={cn(
        "space-y-12 lg:sticky lg:top-32",
        activeTab === 'edit' ? "hidden lg:block" : "block"
      )}>
        <div className="flex items-center gap-3 border-b border-border pb-4">
           <Eye size={12} className="text-primary" />
           <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500">Monitor de Salida</span>
        </div>

        <div className="bg-slate-900/30 border border-dashed border-border rounded-2xl p-12 min-h-[500px] flex flex-col justify-center">
          {watchedValues.content_type === "slider" && <PreviewHero title={watchedValues.title || ""} />}
          {watchedValues.content_type === "services_section" && <PreviewServices title={watchedValues.title || ""} />}
          
          {!["slider", "services_section"].includes(watchedValues.content_type || "") && (
            <div className="text-center space-y-6">
              <Settings2 size={40} className="mx-auto text-slate-700" />
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">
                Previsualizacion no disponible para este tipo de contenido
              </p>
            </div>
          )}
          
          <div className="mt-12 space-y-4">
            <div className="flex items-center gap-3">
              <Users size={12} className="text-slate-500" />
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Audiencia Objetivo: Todos los Usuarios</span>
            </div>
            <div className="flex items-center gap-3">
              <Layers size={12} className="text-slate-500" />
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Prioridad en Cascada: 0</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
