import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SEED_DIR = path.join(ROOT, 'db', 'seed');
const SCHEMA_PATH = path.join(ROOT, 'db', 'schema.sql');
const DB_PATH = path.join(ROOT, 'db', 'leaders.sqlite');
const OUT_JSON = path.join(ROOT, 'src', 'data', 'leaders.json');

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      // ignore CR
    } else if (ch === '\n') {
      row.push(field);
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    if (row.some((cell) => cell !== '')) rows.push(row);
  }
  if (rows.length === 0) return [];
  const headers = rows[0];
  return rows.slice(1).map((r) => {
    const obj = {};
    for (let i = 0; i < headers.length; i++) {
      obj[headers[i]] = r[i] ?? '';
    }
    return obj;
  });
}

function readSeed(name) {
  const filePath = path.join(SEED_DIR, `${name}.csv`);
  if (!fs.existsSync(filePath)) return [];
  return parseCsv(fs.readFileSync(filePath, 'utf8'));
}

function toNullableNum(val) {
  if (val === '' || val === null || val === undefined) return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

if (fs.existsSync(DB_PATH)) {
  fs.unlinkSync(DB_PATH);
}

const db = new DatabaseSync(DB_PATH);
db.exec(fs.readFileSync(SCHEMA_PATH, 'utf8'));

const eras = readSeed('eras');
const regions = readSeed('regions');
const countries = readSeed('countries');
const categories = readSeed('categories');
const tags = readSeed('tags');
const leaders = readSeed('leaders');
const leaderTags = readSeed('leader_tags');
const leaderRelations = readSeed('leader_relations');
const culturalReviews = readSeed('cultural_reviews');

db.exec('BEGIN');
try {
  const insEra = db.prepare(
    'INSERT INTO eras (id, name, start_year, end_year, sort_order, description) VALUES (?, ?, ?, ?, ?, ?)'
  );
  for (const r of eras) {
    insEra.run(r.id, r.name, toNullableNum(r.start_year), toNullableNum(r.end_year), Number(r.sort_order), r.description);
  }

  const insRegion = db.prepare(
    'INSERT INTO regions (id, name, sort_order, description) VALUES (?, ?, ?, ?)'
  );
  for (const r of regions) {
    insRegion.run(r.id, r.name, Number(r.sort_order), r.description);
  }

  const insCountry = db.prepare(
    'INSERT INTO countries (id, name, iso2, region_id) VALUES (?, ?, ?, ?)'
  );
  for (const r of countries) {
    insCountry.run(r.id, r.name, r.iso2, r.region_id);
  }

  const insCategory = db.prepare(
    'INSERT INTO categories (id, name, sort_order, description, silhouette_type) VALUES (?, ?, ?, ?, ?)'
  );
  for (const r of categories) {
    insCategory.run(r.id, r.name, Number(r.sort_order), r.description, r.silhouette_type);
  }

  const insTag = db.prepare('INSERT INTO tags (id, name) VALUES (?, ?)');
  for (const r of tags) {
    insTag.run(r.id, r.name);
  }

  const insLeader = db.prepare(`
    INSERT INTO leaders (
      id, rank, name, title_role, category_id, era_id, country_id, polity, birth_place,
      lat, lon, birth_year, death_year, lifespan_years, years_display, active_period,
      influence_score, silhouette, notable_works, summary, legacy, wikipedia_slug
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const r of leaders) {
    insLeader.run(
      r.id,
      Number(r.rank),
      r.name,
      r.title_role,
      r.category_id,
      r.era_id,
      r.country_id,
      r.polity,
      r.birth_place,
      Number(r.lat),
      Number(r.lon),
      Number(r.birth_year),
      Number(r.death_year),
      Number(r.lifespan_years),
      r.years_display,
      r.active_period,
      Number(r.influence_score),
      r.silhouette,
      r.notable_works,
      r.summary,
      r.legacy,
      r.wikipedia_slug
    );
  }

  const insLeaderTag = db.prepare(
    'INSERT INTO leader_tags (leader_id, tag_id) VALUES (?, ?)'
  );
  for (const r of leaderTags) {
    insLeaderTag.run(r.leader_id, r.tag_id);
  }

  const insRelation = db.prepare(
    'INSERT INTO leader_relations (leader_id, related_id, relation_type) VALUES (?, ?, ?)'
  );
  for (const r of leaderRelations) {
    insRelation.run(r.leader_id, r.related_id, r.relation_type);
  }

  const insReview = db.prepare(`
    INSERT INTO cultural_reviews (
      leader_id, status, allow_cartoon, reason, public_note, reviewed_by, reviewed_on, revisit_note
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const r of culturalReviews) {
    if ((r.status === 'care' || r.status === 'text-only') && !r.public_note.trim()) {
      throw new Error(`Cultural review for ${r.leader_id} (${r.status}) requires a non-empty public_note.`);
    }
    insReview.run(
      r.leader_id,
      r.status,
      Number(r.allow_cartoon),
      r.reason,
      r.public_note,
      r.reviewed_by,
      r.reviewed_on,
      r.revisit_note
    );
  }

  db.exec('COMMIT');
} catch (err) {
  db.exec('ROLLBACK');
  console.error('Database build failed:', err);
  process.exit(1);
}

const tagsByLeader = new Map();
for (const row of db.prepare('SELECT leader_id, tag_id FROM leader_tags').all()) {
  if (!tagsByLeader.has(row.leader_id)) tagsByLeader.set(row.leader_id, []);
  tagsByLeader.get(row.leader_id).push(row.tag_id);
}

const reviewsByLeader = new Map();
const hiddenIds = new Set();
for (const row of db.prepare('SELECT * FROM cultural_reviews').all()) {
  reviewsByLeader.set(row.leader_id, row);
  if (row.status === 'hidden') hiddenIds.add(row.leader_id);
}

const relsByLeader = new Map();
for (const row of db.prepare('SELECT leader_id, related_id, relation_type FROM leader_relations').all()) {
  if (hiddenIds.has(row.leader_id) || hiddenIds.has(row.related_id)) continue;
  if (!relsByLeader.has(row.leader_id)) relsByLeader.set(row.leader_id, []);
  relsByLeader.get(row.leader_id).push({
    relatedId: row.related_id,
    type: row.relation_type,
  });
}

const leaderLandmarks = readSeed('leader_landmarks');
const landmarksByLeader = new Map();
for (const r of leaderLandmarks) {
  if (!landmarksByLeader.has(r.leader_id)) landmarksByLeader.set(r.leader_id, []);
  landmarksByLeader.get(r.leader_id).push({
    landmarkId: r.landmark_id,
    name: r.landmark_name,
    rank: Number(r.landmark_rank),
    city: r.landmark_city,
    country: r.landmark_country,
    yearDisplay: r.landmark_year_display,
    hasImage: r.landmark_has_image === '1' || r.landmark_has_image === 'true',
    relationType: r.relation_type,
    note: r.note,
  });
}

const validLeaderIds = new Set(
  db
    .prepare('SELECT id FROM leaders')
    .all()
    .map((row) => row.id)
);

const leaderEmpires = readSeed('leader_empires');
const empiresByLeader = new Map();
for (const r of leaderEmpires) {
  if (!validLeaderIds.has(r.leader_id)) {
    throw new Error(`leader_empires.csv references unknown leader_id: ${r.leader_id} (empire_id: ${r.empire_id})`);
  }
  const startYear = Number(r.start_year);
  const endYear = Number(r.end_year);
  const peakAreaMKm2 = Number(r.peak_area_m_km2);
  if (!Number.isFinite(startYear) || !Number.isFinite(endYear) || !Number.isFinite(peakAreaMKm2)) {
    throw new Error(
      `leader_empires.csv has invalid numeric field for ${r.leader_id} / ${r.empire_id}: start=${r.start_year}, end=${r.end_year}, area=${r.peak_area_m_km2}`
    );
  }
  if (!empiresByLeader.has(r.leader_id)) empiresByLeader.set(r.leader_id, []);
  empiresByLeader.get(r.leader_id).push({
    empireId: r.empire_id,
    name: r.empire_name,
    startYear,
    endYear,
    peakAreaMKm2,
    relationType: r.relation_type,
    note: r.note,
  });
}

const IMG_DIR = path.join(ROOT, 'public', 'images', 'leaders');
const RETRO_DIR = path.join(ROOT, 'public', 'images', 'retro');

const exportedLeaders = db
  .prepare(
    `SELECT l.*, c.name AS country_name, c.iso2 AS country_iso2, c.region_id
     FROM leaders l
     JOIN countries c ON c.id = l.country_id
     ORDER BY l.rank ASC`
  )
  .all()
  .filter((l) => !hiddenIds.has(l.id))
  .map((l) => {
    const rev = reviewsByLeader.get(l.id);
    const cultural_status = rev ? rev.status : 'cleared';
    const allow_cartoon = rev ? Boolean(rev.allow_cartoon) : true;
    const cultural_note = rev && rev.public_note ? rev.public_note : null;
    const fileExists = fs.existsSync(path.join(IMG_DIR, `${l.id}.jpg`));
    const retroExists = fs.existsSync(path.join(RETRO_DIR, `${l.id}.jpg`));
    return {
      ...l,
      has_image: cultural_status === 'text-only' ? false : fileExists,
      has_retro_art: cultural_status === 'cleared' && allow_cartoon ? retroExists : false,
      cultural_status,
      allow_cartoon,
      cultural_note,
      tags: tagsByLeader.get(l.id) ?? [],
      relations: relsByLeader.get(l.id) ?? [],
      landmarks: landmarksByLeader.get(l.id) ?? [],
      empires: empiresByLeader.get(l.id) ?? [],
    };
  });

const usedCountries = new Set(exportedLeaders.map((l) => l.country_id));

const payload = {
  generatedAt: new Date().toISOString(),
  counts: {
    leaders: exportedLeaders.length,
    countries: usedCountries.size,
    categories: db.prepare('SELECT COUNT(*) AS c FROM categories').get().c,
    eras: db.prepare('SELECT COUNT(*) AS c FROM eras').get().c,
    regions: db.prepare('SELECT COUNT(*) AS c FROM regions').get().c,
  },
  eras: db.prepare('SELECT * FROM eras ORDER BY sort_order').all(),
  regions: db.prepare('SELECT * FROM regions ORDER BY sort_order').all(),
  countries: db
    .prepare('SELECT * FROM countries ORDER BY name')
    .all()
    .filter((c) => usedCountries.has(c.id)),
  categories: db.prepare('SELECT * FROM categories ORDER BY sort_order').all(),
  tags: db.prepare('SELECT * FROM tags ORDER BY name').all(),
  leaders: exportedLeaders,
};

fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
fs.writeFileSync(OUT_JSON, JSON.stringify(payload));
console.log(
  `Built db/leaders.sqlite and src/data/leaders.json: ${payload.counts.leaders} leaders across ${payload.counts.countries} countries (${reviewsByLeader.size} cultural reviews).`
);
