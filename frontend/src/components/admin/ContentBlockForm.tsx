"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";

const contentBlockSchema = z.object({
  title: z.string().optional(),
  section_slug: z.string().min(2),
  content_type: z.string(),
  config_json: z.any(),
  target_audience: z.string(),
  order_index: z.number().int(),
  is_active: z.boolean().default(true),
});

export const ContentBlockForm = ({ block, onSave, onDelete }: { block?: any, onSave: (data: any) => Promise<void>, onDelete?: () => Promise<void> }) => {
  const form = useForm({
    resolver: zodResolver(contentBlockSchema),
    defaultValues: block || {
      title: "",
      section_slug: "hero_slider",
      content_type: "slider",
      config_json: {},
      target_audience: "all",
      order_index: 0,
      is_active: true,
    }
  });

  const onSubmit = async (values: any) => {
    try {
      // Si config_json es string (desde un textarea por ejemplo), parsearlo
      if (typeof values.config_json === 'string') {
        values.config_json = JSON.parse(values.config_json);
      }
      await onSave(values);
      form.reset(values);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="section_slug"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-400">Slug de Sección</FormLabel>
                <FormControl>
                  <Input {...field} className="bg-slate-900 border-slate-700 text-white" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="content_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-400">Tipo de Contenido</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="bg-slate-900 border-slate-700 text-white">
                      <SelectValue placeholder="Selecciona tipo" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="bg-slate-900 border-slate-700 text-white">
                    <SelectItem value="slider">Slider de Noticias</SelectItem>
                    <SelectItem value="services_section">Sección de Servicios</SelectItem>
                    <SelectItem value="html">HTML Personalizado</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-slate-400">Título (Opcional)</FormLabel>
              <FormControl>
                <Input {...field} className="bg-slate-900 border-slate-700 text-white" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="config_json"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-slate-400">Configuración (JSON)</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  value={typeof field.value === 'object' ? JSON.stringify(field.value, null, 2) : field.value}
                  className="bg-slate-950 border-slate-700 text-emerald-400 font-mono h-40" 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-between items-center pt-4">
          {onDelete && (
            <Button type="button" variant="ghost" onClick={onDelete} className="text-red-400 hover:text-red-300 hover:bg-red-400/10">
              Eliminar
            </Button>
          )}
          <Button type="submit" className="bg-[#1D9E75] text-white hover:bg-[#1D9E75]/80 ml-auto">
            {block ? "Actualizar" : "Crear Bloque"}
          </Button>
        </div>
      </form>
    </Form>
  );
};
