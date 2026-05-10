"use client"

import { NewsSlider, type NewsItem } from "./NewsSlider"
import { ServicesShowcase, type ServiceItem } from "./ServicesShowcase"

// ─── Tipos ────────────────────────────────────────────────────────────────────

type SliderConfig = {
  items:    NewsItem[]
  autoplay: boolean
}

type ServicesConfig = {
  services: ServiceItem[]
}

type ContentType = 'slider' | 'services_section' | string

type Block = {
  content_type: ContentType
  config_json:  SliderConfig & ServicesConfig
  title:        string
}

type Props = {
  block:    Block
  audience: string
}

// ─── Componente ───────────────────────────────────────────────────────────────

export function DynamicSection({ block, audience }: Props) {
  const { content_type, config_json, title } = block

  switch (content_type) {
    case 'slider':
      return (
        <NewsSlider
          items={config_json.items}
          autoplay={config_json.autoplay}
        />
      )

    case 'services_section':
      return (
        <ServicesShowcase
          services={config_json.services}
          audience={audience}
          title={title}
        />
      )

    default:
      return (
        <div className="py-20 text-center bg-slate-900/50 border-y border-white/5">
          <h2 className="text-2xl font-black text-white">{title}</h2>
          <p className="text-slate-400">
            Bloque dinámico: <span className="font-mono">{content_type}</span>
          </p>
        </div>
      )
  }
}
