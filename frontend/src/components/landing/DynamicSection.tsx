"use client";

import React from "react";
import { NewsSlider } from "./NewsSlider";
import { ServicesShowcase } from "./ServicesShowcase";

export const DynamicSection = ({ block, audience }: { block: any; audience: string }) => {
  const { content_type, config_json, title } = block;
  
  switch(content_type) {
    case 'slider':
      return <NewsSlider items={config_json.items} autoplay={config_json.autoplay} />;
    case 'services_section':
      return <ServicesShowcase services={config_json.services} audience={audience} title={title} />;
    default:
      return (
        <div className="py-20 text-center bg-slate-100">
          <h2 className="text-2xl font-black">{title}</h2>
          <p className="text-slate-500">Bloque dinámico: {content_type}</p>
        </div>
      );
  }
};
