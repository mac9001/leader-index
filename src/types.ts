export type SilhouetteType =
  | 'crown'
  | 'sword'
  | 'atom'
  | 'scroll'
  | 'flame'
  | 'quill'
  | 'lyre'
  | 'compass'
  | 'laurel'
  | 'scales'
  | 'column'
  | 'globe';

export type CulturalStatus = 'cleared' | 'care' | 'text-only';

export interface Era {
  id: string;
  name: string;
  start_year: number | null;
  end_year: number | null;
  sort_order: number;
  description: string;
}

export interface Region {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Country {
  id: string;
  name: string;
  iso2: string;
  region_id: string;
}

export interface Category {
  id: string;
  name: string;
  sort_order: number;
  description: string;
  silhouette_type: SilhouetteType;
}

export interface Tag {
  id: string;
  name: string;
}

export type LeaderLandmarkRelationType =
  | 'designed-by'
  | 'commissioned-by'
  | 'named-after'
  | 'tomb-of'
  | 'associated-with';

export interface LeaderLandmarkLink {
  landmarkId: string;
  name: string;
  rank: number;
  city: string;
  country: string;
  yearDisplay: string;
  hasImage: boolean;
  relationType: LeaderLandmarkRelationType;
  note: string;
}

export type LeaderEmpireRelationType =
  | 'founder'
  | 'peak-ruler'
  | 'reformer'
  | 'general'
  | 'philosopher-scholar'
  | 'final-ruler';

export interface LeaderEmpireLink {
  empireId: string;
  name: string;
  startYear: number;
  endYear: number;
  peakAreaMKm2: number;
  relationType: LeaderEmpireRelationType;
  note: string;
}

export interface LeaderRelation {
  relatedId: string;
  type:
    | 'contemporary'
    | 'mentor-student'
    | 'rival-adversary'
    | 'dynasty-successor'
    | 'intellectual-peer'
    | 'same-polity';
}

export interface Leader {
  id: string;
  rank: number;
  name: string;
  title_role: string;
  category_id: string;
  era_id: string;
  country_id: string;
  country_name: string;
  country_iso2: string;
  region_id: string;
  polity: string;
  birth_place: string;
  lat: number;
  lon: number;
  birth_year: number;
  death_year: number;
  lifespan_years: number;
  years_display: string;
  active_period: string;
  influence_score: number;
  silhouette: SilhouetteType;
  notable_works: string;
  summary: string;
  legacy: string;
  wikipedia_slug: string;
  has_image: boolean;
  has_retro_art?: boolean;
  cultural_status: CulturalStatus;
  allow_cartoon: boolean;
  cultural_note: string | null;
  tags: string[];
  relations: LeaderRelation[];
  landmarks?: LeaderLandmarkLink[];
  empires?: LeaderEmpireLink[];
}

export interface CuratedList {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  leaderIds: string[];
}

export interface LeadersDataset {
  generatedAt: string;
  counts: {
    leaders: number;
    countries: number;
    categories: number;
    eras: number;
    regions: number;
  };
  eras: Era[];
  regions: Region[];
  countries: Country[];
  categories: Category[];
  tags: Tag[];
  leaders: Leader[];
}
