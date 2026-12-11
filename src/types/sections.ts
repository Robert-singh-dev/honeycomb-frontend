export type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

export interface SpacingGroup {
  margin_top_desktop?: string | number | null;
  margin_bottom_desktop?: string | number | null;
  padding_top_desktop?: string | number | null;
  padding_bottom_desktop?: string | number | null;
  margin_top_mobile?: string | number | null;
  margin_bottom_mobile?: string | number | null;
  padding_top_mobile?: string | number | null;
  padding_bottom_mobile?: string | number | null;
  section_id?: string | null;
  section_classes?: string | null;
}

export interface AcfLinkField {
  title?: string;
  url?: string;
  target?: string;
}

export interface AcfImageField {
  ID?: number;
  id?: number;
  url?: string;
  alt?: string;
  title?: string;
  width?: number;
  height?: number;
}

export interface BaseSectionData {
  acf_fc_layout: string;
  acf_fc_layout_disabled?: boolean | number;
  layout_hidden?: boolean | number | string;
  spacing_enabled?: boolean | number;
  spacing_group?: SpacingGroup | null;
  section_id?: string;
  section_classes?: string;
  // Hydrated extras for sections whose subfields aren't exposed in ACF REST JSON
  _hydrated?: unknown;
  [key: string]: unknown;
}

export type PageSection = BaseSectionData;

export interface WordPressAcfFields {
  page_components?: PageSection[] | null;
  page_sections?: PageSection[] | null;
  [key: string]: unknown;
}

export interface YoastHeadJson {
  title?: string;
  description?: string;
  canonical?: string;
  robots?: Record<string, string>;
  og_locale?: string;
  og_type?: string;
  og_title?: string;
  og_description?: string;
  og_url?: string;
  og_site_name?: string;
  og_image?: Array<{
    url?: string;
    width?: number;
    height?: number;
    type?: string;
  }>;
  twitter_card?: string;
  twitter_title?: string;
  twitter_description?: string;
  schema?: Record<string, unknown>;
}
