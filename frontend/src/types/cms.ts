export type ContentBlockType = 'slider' | 'services_section' | 'html' | 'ad_slot' | 'quinielas_section';
export type TargetAudience = 'all' | 'guests' | 'registered' | 'premium';
export type ConfigJSON = Record<string, unknown>;

export interface ContentBlockValues {
  id?: number;
  title?: string;
  section_slug: string;
  content_type: ContentBlockType;
  config_json: ConfigJSON | string;
  target_audience: TargetAudience;
  order_index: number;
  is_active?: boolean;
}

export interface ContentBlockFormProps {
  block?: ContentBlockValues;
  onSave: (data: ContentBlockValues) => Promise<void>;
  onDelete?: () => Promise<void>;
}
