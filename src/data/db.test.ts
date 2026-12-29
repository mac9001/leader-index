import { describe, expect, it } from 'vitest';
import {
  categoriesMap,
  computeLifespanOverlap,
  countriesMap,
  dataset,
  erasMap,
  formatLifespan,
  formatOverlapLabel,
  formatYear,
  leadersMap,
  regionsMap,
  CURATED_LISTS,
} from './db';
import { buildGroupFaqs, buildGroupNarrative, buildLeaderExtendedProse, buildListFaqs, buildListNarrative } from './prose';

describe('Leader Index normalized historical dataset', () => {
  it('contains exactly 1,000 unique figures ranked 1..1000', () => {
    expect(dataset.counts.leaders).toBe(1000);
    expect(dataset.leaders).toHaveLength(1000);
    expect(leadersMap.size).toBe(1000);

    const ranks = dataset.leaders.map((l) => l.rank);
    expect(ranks[0]).toBe(1);
    expect(ranks[999]).toBe(1000);
    expect(new Set(ranks).size).toBe(1000);
  });

  it('enforces strict deceased historical cutoff (birth <= 1945, death <= 2022)', () => {
    for (const l of dataset.leaders) {
      expect(l.birth_year).toBeLessThanOrEqual(1945);
      expect(l.death_year).toBeLessThanOrEqual(2022);
      expect(l.death_year).toBeGreaterThanOrEqual(l.birth_year);
      expect(l.lifespan_years).toBeGreaterThanOrEqual(10);
      expect(l.lifespan_years).toBeLessThanOrEqual(125);
    }
  });

  it('has valid foreign keys, coordinates, and cultural sensitivity invariants', () => {
    for (const l of dataset.leaders) {
      expect(categoriesMap.has(l.category_id)).toBe(true);
      expect(erasMap.has(l.era_id)).toBe(true);
      expect(countriesMap.has(l.country_id)).toBe(true);
      expect(regionsMap.has(l.region_id)).toBe(true);
      expect(l.lat).toBeGreaterThanOrEqual(-90);
      expect(l.lat).toBeLessThanOrEqual(90);
      expect(l.lon).toBeGreaterThanOrEqual(-180);
      expect(l.lon).toBeLessThanOrEqual(180);

      if (l.cultural_status === 'text-only') {
        expect(l.has_image).toBe(false);
        expect(l.has_retro_art ?? false).toBe(false);
        expect(l.cultural_note).toBeTruthy();
      }
      if (l.cultural_status === 'care') {
        expect(l.cultural_note).toBeTruthy();
        expect(l.allow_cartoon).toBe(false);
        expect(l.has_retro_art ?? false).toBe(false);
      }
    }
  });

  it('formats historical years and computes BCE/CE lifespan overlap accurately', () => {
    expect(formatYear(-470)).toBe('470 BCE');
    expect(formatYear(476)).toBe('476 CE');
    expect(formatYear(1776)).toBe('1776');
    expect(formatLifespan(76)).toBe('76 yrs');

    // Socrates (-470..-399) and Plato (-428..-348): overlapped 29 yrs (-428 to -399)
    expect(
      computeLifespanOverlap(
        { birth_year: -470, death_year: -399 },
        { birth_year: -428, death_year: -348 }
      )
    ).toBe(29);

    // Augustus (-63..14) and Julius Caesar (-100..-44): overlapped 19 yrs (-63 to -44)
    expect(
      computeLifespanOverlap(
        { birth_year: -63, death_year: 14 },
        { birth_year: -100, death_year: -44 }
      )
    ).toBe(19);

    // Across BCE/CE gap: Cicero (-106..-43) and Trajan (53..117) -> gap = 95 yrs (no year 0)
    expect(
      computeLifespanOverlap(
        { birth_year: -106, death_year: -43 },
        { birth_year: 53, death_year: 117 }
      )
    ).toBe(-95);

    expect(formatOverlapLabel(29)).toBe('Overlapped 29 yrs');
    expect(formatOverlapLabel(-95)).toBe('95 yrs apart');
  });

  it('builds rich editorial prose and FAQs across regions (incl. Oceania), lists, and countries', () => {
    for (const r of dataset.regions) {
      const items = dataset.leaders.filter((l) => l.region_id === r.id);
      expect(buildGroupNarrative('region', r.id, items).paragraphs.length).toBe(3);
      expect(buildGroupFaqs('region', r.id, items).length).toBe(3);
    }
    for (const list of CURATED_LISTS) {
      const ls = list.leaderIds.map((id) => leadersMap.get(id)!).filter(Boolean);
      expect(buildListNarrative(list, ls).paragraphs.length).toBeGreaterThanOrEqual(3);
      expect(buildListFaqs(list, ls).length).toBe(3);
    }
    const chula = leadersMap.get('chulalongkorn')!;
    const ext = buildLeaderExtendedProse(chula, {
      countryRank: 1, countryTotal: 2, regionRank: 1, regionTotal: 10, categoryRank: 10, categoryTotal: 200, eraRank: 20, eraTotal: 200, eraAvgLifespan: 68,
    }, ['Queen Victoria', 'Meiji']);
    expect(ext.eraDomain.length).toBeGreaterThan(80);
    expect(ext.contemporariesAndRegion.length).toBeGreaterThan(80);
  });

  it('includes validated reverse links to Empire Index (245 links including augustus -> roman-empire)', () => {
    const allLinks = dataset.leaders.flatMap((l) => l.empires ?? []);
    expect(allLinks).toHaveLength(245);

    const augustus = leadersMap.get('augustus');
    expect(augustus?.empires?.some((e) => e.empireId === 'roman-empire')).toBe(true);
  });
});
