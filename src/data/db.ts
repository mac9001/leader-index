import rawData from './leaders.json';
import type {
  Category,
  Country,
  CuratedList,
  Era,
  Leader,
  LeadersDataset,
  Region,
  Tag,
} from '../types';

export const dataset = rawData as LeadersDataset;

export const erasMap = new Map<string, Era>(dataset.eras.map((e) => [e.id, e]));
export const regionsMap = new Map<string, Region>(dataset.regions.map((r) => [r.id, r]));
export const countriesMap = new Map<string, Country>(dataset.countries.map((c) => [c.id, c]));
export const categoriesMap = new Map<string, Category>(dataset.categories.map((c) => [c.id, c]));
export const tagsMap = new Map<string, Tag>(dataset.tags.map((t) => [t.id, t]));
export const leadersMap = new Map<string, Leader>(dataset.leaders.map((l) => [l.id, l]));

export const MEDIA_BASE = (import.meta.env.VITE_MEDIA_URL ?? '').replace(/\/$/, '');

export function getLeaderImageUrl(id: string): string {
  return `${MEDIA_BASE}/images/leaders/${id}.jpg`;
}

export function getLeaderRetroArtUrl(id: string): string {
  return `${MEDIA_BASE}/images/retro/${id}.jpg`;
}

export function formatYear(year: number): string {
  if (year < 0) return `${Math.abs(year)} BCE`;
  if (year < 1000) return `${year} CE`;
  return String(year);
}

export function formatLifespan(years: number): string {
  return `${years} yrs`;
}

/**
 * Returns years alive simultaneously (> 0) or negative gap in years between
 * the death of the earlier figure and birth of the later figure (accounting
 * for the absence of year 0 in the historical BCE/CE calendar).
 */
export function computeLifespanOverlap(
  a: { birth_year: number; death_year: number },
  b: { birth_year: number; death_year: number }
): number {
  const start = Math.max(a.birth_year, b.birth_year);
  const end = Math.min(a.death_year, b.death_year);
  if (start <= end) {
    let overlap = end - start;
    if (start < 0 && end > 0) overlap -= 1;
    return overlap;
  }
  let gap = start - end;
  if (end < 0 && start > 0) gap -= 1;
  return -gap;
}

export function formatOverlapLabel(overlap: number): string {
  if (overlap > 0) return `Overlapped ${overlap} ${overlap === 1 ? 'yr' : 'yrs'}`;
  if (overlap === 0) return 'Same transition year';
  const apart = Math.abs(overlap);
  return `${apart} ${apart === 1 ? 'yr' : 'yrs'} apart`;
}

function topBy(predicate: (l: Leader) => boolean, limit = 15): string[] {
  return dataset.leaders.filter(predicate).slice(0, limit).map((l) => l.id);
}

export const CURATED_LISTS: CuratedList[] = [
  {
    id: 'empire-builders',
    title: 'Great Empire Builders',
    eyebrow: 'Sovereignty & Statecraft',
    description: 'Top-ranked rulers and conquerors who forged multi-regional empires and administrative systems.',
    leaderIds: topBy((l) => l.tags.includes('empire-builder')),
  },
  {
    id: 'scientific-revolutionaries',
    title: 'Architects of Modern Science',
    eyebrow: 'Discovery & Proof',
    description: 'Scientists, mathematicians, and inventors whose breakthroughs reshaped physics, biology, chemistry, and medicine.',
    leaderIds: topBy((l) => l.category_id === 'scientists-inventors'),
  },
  {
    id: 'lawgivers-constitutions',
    title: 'Lawgivers & Constitutional Architects',
    eyebrow: 'Institutions & Rights',
    description: 'Codifiers, jurists, and founders behind lasting legal codes, charters, and democratic frameworks.',
    leaderIds: topBy((l) => l.tags.includes('lawgiver') || l.tags.includes('constitutional-architect')),
  },
  {
    id: 'philosophers-of-ideas',
    title: 'Foundational Thinkers',
    eyebrow: 'Reason & Inquiry',
    description: 'Moral philosophers, political theorists, and economists whose frameworks shaped civilizations across centuries.',
    leaderIds: topBy((l) => l.category_id === 'philosophers-thinkers'),
  },
  {
    id: 'global-reformers',
    title: 'Abolitionists & Rights Reformers',
    eyebrow: 'Conscience & Change',
    description: 'Historical champions of abolition, suffrage, independence, civil rights, and humanitarian reform.',
    leaderIds: topBy(
      (l) =>
        l.tags.includes('abolitionist') ||
        l.tags.includes('civil-rights') ||
        l.tags.includes('womens-rights') ||
        l.tags.includes('humanitarian')
    ),
  },
  {
    id: 'literary-giants',
    title: 'Masters of World Literature',
    eyebrow: 'Poetry, Drama & Prose',
    description: 'Epic poets, dramatists, novelists, and chroniclers who defined global storytelling and historiography.',
    leaderIds: topBy((l) => l.category_id === 'writers-scholars'),
  },
  {
    id: 'renaissance-polymaths',
    title: 'Polymaths & Renaissance Creators',
    eyebrow: 'Cross-Disciplinary Genius',
    description: 'Artists, architects, and scholars whose mastery bridged science, engineering, art, and philosophy.',
    leaderIds: topBy((l) => l.tags.includes('polymath') || l.tags.includes('renaissance')),
  },
  {
    id: 'longest-lived-icons',
    title: 'Longest-Lived Icons',
    eyebrow: 'Centuries in One Life',
    description: 'Top-100 ranked figures who lived the longest documented lives across shifting historical eras.',
    leaderIds: [...dataset.leaders]
      .filter((l) => l.rank <= 250)
      .sort((a, b) => b.lifespan_years - a.lifespan_years || a.rank - b.rank)
      .slice(0, 15)
      .map((l) => l.id),
  },
];

export const curatedListsMap = new Map<string, CuratedList>(CURATED_LISTS.map((list) => [list.id, list]));
