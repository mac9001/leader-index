import type { CuratedList, Leader } from '../types';
import {
  categoriesMap,
  countriesMap,
  dataset,
  erasMap,
  formatLifespan,
  regionsMap,
} from './db';

export const CATEGORY_GUIDES: Record<string, { overview: string; impact: string }> = {
  'rulers-statesmen': {
    overview: 'Rulers, monarchs, presidents, and statesmen shaped territorial borders, legal systems, fiscal institutions, and diplomatic treaties across empires and republics.',
    impact: 'Evaluating political leaders across centuries weighs administrative durability, institutional reforms, economic transformation, and geopolitical consequences alongside wars and crises.',
  },
  'military-conquerors': {
    overview: 'Military commanders and strategists mastered logistics, terrain, tactics, and coalition warfare, frequently redrawing regional maps within a single generation.',
    impact: 'Their campaigns spread languages, law codes, trade corridors, and defensive engineering far beyond battlefield victories, reshaping neighboring polities for centuries.',
  },
  'scientists-inventors': {
    overview: 'Scientists, mathematicians, engineers, and physicians replaced dogma with repeatable observation, mathematical proof, and experimental method—driving modern medicine, physics, chemistry, and computing.',
    impact: 'Discoveries in astronomy, electromagnetism, germ theory, genetics, and thermodynamics compound across generations, raising life expectancy and transforming global infrastructure.',
  },
  'philosophers-thinkers': {
    overview: 'Philosophers, political theorists, jurists, and economists supplied the conceptual grammar behind ethics, governance, natural rights, logic, and scientific reasoning.',
    impact: 'Even ideas debated in small academies or letters centuries ago echo directly inside modern constitutions, court systems, educational curricula, and economic policy.',
  },
  'religious-spiritual': {
    overview: 'Spiritual founders, reformers, theologians, and monastic scholars shaped moral codes, literacy, art, architecture, and daily community life for billions of people across millennia.',
    impact: 'Religious and philosophical traditions frequently preserved classical manuscripts, built enduring sanctuaries, and catalyzed social, charitable, and legal transformations.',
  },
  'writers-scholars': {
    overview: 'Epic poets, dramatists, novelists, historians, and lexicographers codified languages, documented forgotten eras, and explored human memory and society across every script and culture.',
    impact: 'Key literary works and historical chronicles survive longer than the empires that patronized them, shaping collective identity and inspiring later art, theater, and film.',
  },
  'artists-composers': {
    overview: 'Painters, sculptors, architects, and composers translated religion, science, and emotion into enduring visual form, civic space, and musical structure.',
    impact: 'Innovations in perspective, chiaroscuro, polyphony, orchestration, and monumental form continue to anchor museums, concert halls, and public squares worldwide.',
  },
  'explorers-reformers': {
    overview: 'Explorers, navigators, abolitionists, suffragists, and humanitarian reformers crossed uncharted oceans or challenged entrenched injustice to widen human knowledge and civic rights.',
    impact: 'By linking isolated hemispheres or extending liberty and education to marginalized groups, these figures accelerated cultural exchange and reshaped modern democratic norms.',
  },
};

export const REGION_GUIDES: Record<string, { overview: string; context: string }> = {
  'western-europe': {
    overview: 'Western Europe contributed dense traditions spanning classical antiquity, medieval scholasticism, Renaissance art, Enlightenment philosophy, and Industrial Revolution science and engineering.',
    context: 'High literacy, printing presses, maritime trade, and overlapping universities amplified intellectual exchange across Italy, France, Britain, Germany, the Low Countries, and Iberia.',
  },
  'eastern-europe': {
    overview: 'Eastern Europe connects Byzantine, Slavic, Baltic, Ottoman, and Central European legacies—producing pioneering astronomers, composers, novelists, chemists, rulers, and revolutionary thinkers.',
    context: 'Borderland empires and deep scholarly networks across Poland, Russia, Ukraine, Bohemia, Hungary, and the Balkans drove landmark advances in literature, mathematics, physics, and statecraft.',
  },
  'north-america': {
    overview: 'North America spans Indigenous leaders and statespeople alongside constitutional founders, abolitionists, inventors, scientists, and cultural pioneers who reshaped modern global institutions.',
    context: 'Rapid industrialization, democratic experimentation, and research universities propelled figures from the United States, Canada, Mexico, and the Caribbean into world-historical prominence.',
  },
  'south-america': {
    overview: 'South America highlights pre-Columbian empire builders, Enlightenment-era independence liberators, celebrated modern poets and novelists, and political reformers across the Andes and Atlantic coast.',
    context: 'Interactions between Indigenous civilizations, Iberian colonial institutions, and 19th-century republican movements shaped distinct traditions in law, diplomacy, and literature.',
  },
  mena: {
    overview: 'The Middle East and North Africa (MENA) anchors the earliest chapters of recorded history—from Mesopotamian lawgivers and Egyptian pharaohs to classical Mediterranean thinkers and Islamic Golden Age polymaths.',
    context: 'Libraries and observatories in Baghdad, Cairo, Córdoba, and Damascus preserved and vastly expanded Greek, Persian, and Indian mathematics, astronomy, medicine, and philosophy.',
  },
  'sub-saharan-africa': {
    overview: 'Sub-Saharan Africa encompasses medieval empire builders, maritime monarchs, anti-colonial statesmen, scholars, and moral leaders from the Sahel, Horn of Africa, Central Africa, and Southern Africa.',
    context: 'Centers of trade and learning such as Timbuktu, Axum, Great Zimbabwe, and coastal Swahili towns sustained sophisticated diplomacy, architecture, and scholarship across centuries.',
  },
  'south-asia': {
    overview: 'South Asia spans ancient emperors, mathematicians who pioneered positional zero, spiritual founders, medieval poets, Mughal patrons, and 20th-century independence and scientific pioneers.',
    context: 'Continuity of scholarly, literary, and architectural traditions across the Indian subcontinent deeply influenced East Asia, Southeast Asia, the Middle East, and modern global science.',
  },
  'east-asia': {
    overview: 'East Asia unites ancient Chinese imperial unifiers, philosophers, and inventors with Japanese, Korean, and Mongol rulers, scholars, artists, and reformers across three millennia.',
    context: 'Printing, papermaking, compasses, civil-service examinations, classical historiography, and woodblock and ink aesthetics circulated widely throughout the region and westward along the Silk Road.',
  },
  'southeast-asia': {
    overview: 'Southeast Asia bridges maritime empires, classical temple-building monarchs, anti-colonial diplomats, and cultural reformers linking Indian Ocean and Pacific trade corridors.',
    context: 'Kingdoms across Thailand, Vietnam, Indonesia, Cambodia, Myanmar, and the Philippines synthesized local governance with rich religious, literary, and architectural exchanges.',
  },
  oceania: {
    overview: 'Oceania features pioneering explorers, suffragists, Indigenous leaders, biomedical scientists, and statesmen whose reforms and discoveries reverberated far beyond Australia, New Zealand, and the Pacific.',
    context: 'Although sparsely represented by absolute population in pre-modern global archives, Oceania pioneered landmark early achievements in universal suffrage, public health, nuclear physics, and Pacific navigation.',
  },
};

export const ERA_GUIDES: Record<string, string> = {
  ancient: 'The Ancient era (before ~500 BCE) witnessed the earliest states, legal codes, monumental architecture, and foundational religious and philosophical texts across Egypt, Mesopotamia, China, India, and the Mediterranean.',
  classical: 'The Classical era (~500 BCE–500 CE) produced sprawling empires, codified law, geometry, philosophy, tragedy, and transcontinental trade along the Silk Road and Mediterranean Sea.',
  medieval: 'The Medieval era (~500–1500 CE) spanned the Islamic Golden Age, Song and Tang China, Feudal Europe, West African empires, and monumental temple states across Asia and the Americas.',
  'early-modern': 'The Early Modern era (~1500–1800 CE) linked the globe by ocean navigation, sparked the Scientific Revolution and Enlightenment, and transformed printing, trade, and constitutional government.',
  'nineteenth-century': 'The Nineteenth Century (1801–1900) accelerated industrialization, electromagnetism, evolutionary biology, germ theory, abolition, national unification, and mass print literature.',
  'twentieth-century': 'The Twentieth Century (strictly deceased figures born ≤ 1945, died ≤ 2022) redefined modern physics, computing, genetics, spaceflight, civil rights, decolonization, and global diplomacy.',
};

export const LIST_ESSAYS: Record<string, { heading: string; paragraphs: string[] }> = {
  'empire-builders': {
    heading: 'How imperial scale shaped world history',
    paragraphs: [
      'Empire builders unified disparate languages, trade zones, and legal systems under centralized rule—creating road networks, standardized coinage, postal relays, and shared scripts that survived long after their dynasties fell.',
      'Comparing ancient, medieval, and early-modern rulers reveals recurring trade-offs between rapid conquest and durable administration: empires held together by codification and infrastructure typically outlasted purely military expansions.',
    ],
  },
  'scientific-revolutionaries': {
    heading: 'From observation to modern scientific consensus',
    paragraphs: [
      'Across astronomy, mechanics, chemistry, medicine, and computing, these figures transformed curiosity into repeatable experiment and mathematical law. Their discoveries build cumulatively—turning centuries-old notebooks into modern power grids, vaccines, satellites, and digital computers.',
      'Notice how centers of discovery shifted over time from Alexandria, Baghdad, and Beijing to Renaissance Italy, Enlightenment Europe, and global research institutions in the 19th and 20th centuries.',
    ],
  },
  'lawgivers-constitutions': {
    heading: 'Codes, charters, and enduring institutions',
    paragraphs: [
      'Military victories reshape borders quickly, yet legal codes and constitutions define daily life for centuries. Lawgivers translated competing customs into written principles governing property, taxation, civic duties, and individual rights.',
      'From ancient stone steles and classical senates to modern written constitutions, these figures show how institutional design limits arbitrary power and sustains stability across generations.',
    ],
  },
  'philosophers-of-ideas': {
    heading: 'Ideas that outlasted empires',
    paragraphs: [
      'Philosophers and theorists ask foundational questions about justice, knowledge, virtue, economics, and governance. Their arguments rarely change politics overnight, yet gradually redefine what societies consider rational, legitimate, or humane.',
      'Grouping thinkers across Mediterranean, Chinese, Indian, Islamic, European, and modern traditions highlights how independent civilizations grappled with remarkably similar ethical and civic dilemmas.',
    ],
  },
  'global-reformers': {
    heading: 'Advancing rights, emancipation, and reform',
    paragraphs: [
      'Reformers challenged inherited hierarchies—slavery, disenfranchisement, colonial domination, and legal inequality—through persuasive writing, civic organizing, legal advocacy, and moral persistence.',
      'Many saw only partial victories within their lifetimes, yet their movements established the legal frameworks and civic expectations defining modern human rights and representative governance.',
    ],
  },
  'literary-giants': {
    heading: 'Storytellers, historians, and architects of language',
    paragraphs: [
      'Poets, playwrights, novelists, and chroniclers standardize vernacular tongues, preserve cultural memory, and turn abstract historical shifts into lived human experience.',
      'From ancient epics and classical drama to 19th-century realist novels and 20th-century modernist prose, literary giants remain among the most widely read and translated figures in the entire archive.',
    ],
  },
  'renaissance-polymaths': {
    heading: 'Bridging art, engineering, and natural inquiry',
    paragraphs: [
      'Polymaths refused to divide human inquiry into narrow silos. Long before modern departmental specialization, architects studied optics, astronomers wrote poetry, and painters dissected anatomy to capture physical truth.',
      'This cross-disciplinary mindset—linking observation, craft, and mathematical proportion—produced enduring breakthroughs across both aesthetics and technology.',
    ],
  },
  'longest-lived-icons': {
    heading: 'Longevity across shifting historical eras',
    paragraphs: [
      'Living past 80 or 90 before modern antibiotics was extraordinarily rare. Among top-ranked figures, long life allowed thinkers, scientists, statesmen, and artists to mentor multiple generations and witness entire political epochs transform.',
      'Comparing their birth and death years against each era’s average lifespan illustrates how resilience, scholarship, and late-life output amplified historical influence.',
    ],
  },
};

export function buildGroupStats(items: Leader[]) {
  const sorted = [...items].sort((a, b) => a.rank - b.rank);
  const topLeader = sorted[0] ?? null;
  const avgLifespan = items.length
    ? Math.round(items.reduce((sum, l) => sum + l.lifespan_years, 0) / items.length)
    : 0;
  const minBirth = items.length ? Math.min(...items.map((l) => l.birth_year)) : 0;
  const maxDeath = items.length ? Math.max(...items.map((l) => l.death_year)) : 0;
  const catCounts = new Map<string, number>();
  for (const l of items) {
    catCounts.set(l.category_id, (catCounts.get(l.category_id) ?? 0) + 1);
  }
  const topCatId = [...catCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  return { topLeader, avgLifespan, minBirth, maxDeath, topCatId, catCounts };
}

function fmtYearShort(y: number): string {
  if (y < 0) return `${Math.abs(y)} BCE`;
  if (y < 1000) return `${y} CE`;
  return String(y);
}

export function buildGroupNarrative(
  kind: 'category' | 'region' | 'era' | 'country',
  id: string,
  items: Leader[]
) {
  const st = buildGroupStats(items);
  const span = items.length ? `${fmtYearShort(st.minBirth)} – ${fmtYearShort(st.maxDeath)}` : '—';
  const top = st.topLeader;

  if (kind === 'country') {
    const country = countriesMap.get(id);
    const cname = country?.name ?? id;
    const regionId = top?.region_id ?? items[0]?.region_id ?? 'western-europe';
    const reg = regionsMap.get(regionId);
    const regGuide = REGION_GUIDES[regionId] ?? REGION_GUIDES['western-europe'];
    const catId = st.topCatId ?? 'rulers-statesmen';
    const cat = categoriesMap.get(catId);
    const catGuide = CATEGORY_GUIDES[catId] ?? CATEGORY_GUIDES['rulers-statesmen'];
    const era = top ? erasMap.get(top.era_id) : undefined;
    const eraText = top ? (ERA_GUIDES[top.era_id] ?? ERA_GUIDES.modern) : '';
    const neighborIds = [...new Set(dataset.leaders.filter((l) => l.region_id === regionId && l.country_id !== id).map((l) => l.country_id))]
      .slice(0, 6);

    return {
      heading: `Historical Context: ${cname}`,
      paragraphs: [
        `Leader Index profiles ${items.length.toLocaleString()} strictly deceased historical ${items.length === 1 ? 'figure' : 'figures'} associated with modern-day ${cname}, spanning ${span} with an average documented lifespan of ${st.avgLifespan} years. ${top ? `The highest-ranked figure is ${top.name} (#${top.rank} globally, impact score ${top.influence_score.toFixed(1)} / 100), remembered as a ${top.title_role.toLowerCase()} active during ${top.active_period} (${era?.name ?? top.era_id}).` : ''}`,
        `${regGuide.overview} ${regGuide.context}`,
        `The primary domain represented is ${cat?.name ?? catId}. ${catGuide.overview} ${catGuide.impact} ${eraText}`.trim(),
      ],
      neighborCountries: neighborIds
        .map((cid) => ({ id: cid, name: countriesMap.get(cid)?.name ?? cid }))
        .filter((x) => Boolean(x.name)),
      regionLink: reg ? { id: reg.id, name: reg.name } : null,
    };
  }

  if (kind === 'region') {
    const reg = regionsMap.get(id);
    const rg = REGION_GUIDES[id] ?? REGION_GUIDES['western-europe'];
    const countriesCount = new Set(items.map((l) => l.country_id)).size;
    const topNames = [...items].sort((a, b) => a.rank - b.rank).slice(0, 4).map((l) => l.name).join(', ');
    const cat = st.topCatId ? categoriesMap.get(st.topCatId) : undefined;
    const catGuide = st.topCatId ? CATEGORY_GUIDES[st.topCatId] : undefined;
    return {
      heading: `Historical Figures of ${reg?.name ?? id}`,
      paragraphs: [
        `${rg.overview} Leader Index includes ${items.length.toLocaleString()} historical figures across ${countriesCount} modern countries in ${reg?.name ?? id}, spanning ${span} with an average lifespan of ${st.avgLifespan} years.`,
        `${rg.context}${topNames ? ` Leading entries include ${topNames}.` : ''}`,
        `${catGuide ? `The largest domain here is ${cat?.name ?? st.topCatId}: ${catGuide.overview} ${catGuide.impact}` : ''} Explore the regional map and profiles below to compare birthplaces, overlapping lifespans, and connected world landmarks.`,
      ],
      neighborCountries: [],
      regionLink: null,
    };
  }

  if (kind === 'category') {
    const cat = categoriesMap.get(id);
    const cg = CATEGORY_GUIDES[id] ?? CATEGORY_GUIDES['rulers-statesmen'];
    const countriesCount = new Set(items.map((l) => l.country_id)).size;
    return {
      heading: `About ${cat?.name ?? id} in World History`,
      paragraphs: [
        `${cg.overview} Our archive ranks ${items.length.toLocaleString()} figures in this domain across ${countriesCount} modern countries, spanning ${span} with an average lifespan of ${st.avgLifespan} years.`,
        cg.impact,
        `${top ? `The highest-ranked figure in this domain is ${top.name} (#${top.rank} overall, ${top.years_display}, ${top.country_name}).` : ''} Use the Natural Earth distribution map and individual biographies below to trace how ideas and institutions traveled across regions and eras.`,
      ],
      neighborCountries: [],
      regionLink: null,
    };
  }

  const era = erasMap.get(id);
  const eg = ERA_GUIDES[id] ?? ERA_GUIDES.modern;
  const countriesCount = new Set(items.map((l) => l.country_id)).size;
  return {
    heading: `Historical Overview: ${era?.name ?? id}`,
    paragraphs: [
      `${eg} Leader Index profiles ${items.length.toLocaleString()} figures from ${era?.name ?? id} across ${countriesCount} modern countries (average lifespan ${st.avgLifespan} yrs).`,
      `${top ? `The top-ranked figure of the era is ${top.name} (#${top.rank} globally, ${top.years_display}, ${top.polity}).` : ''} Every profile includes lifespan overlap comparisons showing which contemporaries were alive simultaneously across distant civilizations.`,
      `Because Leader Index applies a strict deceased historical cutoff (birth ≤ 1945, death ≤ 2022), modern entries emphasize completed historical legacies rather than active contemporary politics.`,
    ],
    neighborCountries: [],
    regionLink: null,
  };
}

export function buildGroupFaqs(
  kind: 'category' | 'region' | 'era' | 'country',
  id: string,
  items: Leader[]
): Array<{ q: string; a: string }> {
  const st = buildGroupStats(items);
  const label =
    kind === 'country'
      ? (countriesMap.get(id)?.name ?? id)
      : kind === 'region'
        ? (regionsMap.get(id)?.name ?? id)
        : kind === 'category'
          ? (categoriesMap.get(id)?.name ?? id)
          : (erasMap.get(id)?.name ?? id);
  return [
    {
      q: `How many historical figures are indexed for ${label}?`,
      a: `Leader Index includes ${items.length.toLocaleString()} strictly deceased historical ${items.length === 1 ? 'figure' : 'figures'} associated with ${label}.`,
    },
    {
      q: `Who ranks highest from ${label}?`,
      a: st.topLeader
        ? `${st.topLeader.name} (${st.topLeader.years_display}, ${st.topLeader.title_role}) ranks highest at #${st.topLeader.rank} globally.`
        : `No ranked figure recorded.`,
    },
    {
      q: `What time span and average lifespan do figures from ${label} cover?`,
      a: items.length
        ? `Entries span ${fmtYearShort(st.minBirth)} to ${fmtYearShort(st.maxDeath)}, with an average documented lifespan of ${st.avgLifespan} years.`
        : `No lifespan data recorded.`,
    },
  ];
}

export function buildListNarrative(list: CuratedList, leaders: Leader[]) {
  const st = buildGroupStats(leaders);
  const essay = LIST_ESSAYS[list.id] ?? {
    heading: `Context for ${list.title}`,
    paragraphs: [list.description],
  };
  return {
    heading: essay.heading,
    paragraphs: [
      ...essay.paragraphs,
      `This curated selection brings together ${leaders.length} figures spanning ${fmtYearShort(st.minBirth)} to ${fmtYearShort(st.maxDeath)} (average lifespan ${st.avgLifespan} years).${st.topLeader ? ` ${st.topLeader.name} (#${st.topLeader.rank} overall) leads the group by global archive ranking.` : ''} Open any card below for birthplace mapping, contemporaries overlap timelines, and verified landmark connections.`,
    ],
  };
}

export function buildListFaqs(list: CuratedList, leaders: Leader[]): Array<{ q: string; a: string }> {
  const st = buildGroupStats(leaders);
  return [
    {
      q: `How many figures appear in ${list.title}?`,
      a: `${list.title} highlights ${leaders.length} ranked historical figures selected from the 1,000-entry Leader Index archive.`,
    },
    {
      q: `Who is the highest-ranked figure on ${list.title}?`,
      a: st.topLeader
        ? `${st.topLeader.name} (#${st.topLeader.rank}, ${st.topLeader.years_display}) ranks highest on ${list.title}.`
        : `See the ranked entries above.`,
    },
    {
      q: 'Are living political figures included in Leader Index rankings?',
      a: 'No — Leader Index enforces a strict historical cutoff (birth ≤ 1945, death ≤ 2022) so all rankings evaluate completed historical legacies.',
    },
  ];
}

export function buildLeaderExtendedProse(
  leader: Leader,
  standings: {
    countryRank: number;
    countryTotal: number;
    regionRank: number;
    regionTotal: number;
    categoryRank: number;
    categoryTotal: number;
    eraRank: number;
    eraTotal: number;
    eraAvgLifespan: number;
  },
  overlappingNames: string[]
) {
  const era = erasMap.get(leader.era_id);
  const cat = categoriesMap.get(leader.category_id);
  const reg = regionsMap.get(leader.region_id);
  const eraText = ERA_GUIDES[leader.era_id] ?? ERA_GUIDES.modern;
  const catGuide = CATEGORY_GUIDES[leader.category_id] ?? CATEGORY_GUIDES['rulers-statesmen'];
  const regGuide = REGION_GUIDES[leader.region_id] ?? REGION_GUIDES['western-europe'];
  const impactPct = Math.round(((1000 - leader.rank) / 1000) * 100);

  return {
    eraDomain: `Placing ${leader.name} in the top ${Math.max(1, 100 - impactPct)}% of the archive (#${standings.categoryRank} of ${standings.categoryTotal} in ${cat?.name ?? leader.category_id}), ${era?.name ?? leader.era_id} context matters. ${eraText} ${catGuide.impact}`,
    contemporariesAndRegion: `Across ${reg?.name ?? leader.region_id}, ${leader.name} ranks #${standings.regionRank} of ${standings.regionTotal} indexed figures. ${regGuide.overview}${overlappingNames.length ? ` Notable contemporaries whose lifespans overlapped significantly with ${leader.name} (${formatLifespan(leader.lifespan_years)}) include ${overlappingNames.join(', ')}.` : ''}`,
  };
}

export const LISTS_INDEX_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'How are the curated historical rankings selected?',
    a: 'Each list slices the normalized 1,000-entry archive by domain, historical tag, or documented longevity—combining statesmen, scientists, writers, thinkers, reformers, and polymaths.',
  },
  {
    q: 'Why does Leader Index exclude living leaders?',
    a: 'By applying a strict deceased cutoff (birth ≤ 1945, death ≤ 2022), every ranking compares enduring historical outcomes rather than current headlines.',
  },
  {
    q: 'Can I compare figures from different eras on one timeline?',
    a: 'Yes — every list and biography connects directly to our true-scale lifespan overlap comparer and Natural Earth birthplace maps.',
  },
];

export const HOME_METHOD_PROSE = {
  heading: 'How Leader Index selects & ranks 1,000 historical world figures',
  paragraphs: [
    'Leader Index is a normalized open-data encyclopedia of 1,000 strictly deceased historical figures (born 1945 or earlier, died 2022 or earlier) spanning rulers, commanders, scientists, philosophers, spiritual leaders, writers, artists, and reformers across six historical eras and over 100 modern countries.',
    'Each profile pairs a curated biography, polity, birthplace coordinates, impact score, and cultural-sensitivity metadata with Natural Earth regional mapping, a true-scale BCE/CE lifespan overlap comparer, FAQs, and verified links to the monuments, palaces, and landmarks they shaped in Landmark Index.',
  ],
};
