export type ProjectStatus = 'Published' | 'Draft';

export type AccentTone = 'olive' | 'charcoal' | 'sand' | 'stone';

export interface PortfolioProject {
  id: string | number;
  title: string;
  slug: string;
  description: string;
  overview: string;
  image_url: string;
  live_url: string;
  category: string;
  technologies: string[];
  status: ProjectStatus;
  featured: boolean;
  display_order: number;
  mockup_variant: string;
  accent_tone: AccentTone;
  is_demo: boolean;
  ownerUid?: string;
  created_at: string;
  updated_at: string;
}

export type ProjectFilterGroup =
  | 'all'
  | 'featured'
  | 'ecommerce'
  | 'business'
  | 'editorial'
  | 'platforms';
