PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS eras (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  start_year INTEGER,
  end_year INTEGER,
  sort_order INTEGER NOT NULL UNIQUE,
  description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS regions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL UNIQUE,
  description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS countries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  iso2 TEXT NOT NULL CHECK (length(iso2) = 2),
  region_id TEXT NOT NULL REFERENCES regions(id)
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL UNIQUE,
  description TEXT NOT NULL,
  silhouette_type TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS leaders (
  id TEXT PRIMARY KEY,
  rank INTEGER NOT NULL UNIQUE CHECK (rank >= 1 AND rank <= 1000),
  name TEXT NOT NULL UNIQUE,
  title_role TEXT NOT NULL,
  category_id TEXT NOT NULL REFERENCES categories(id),
  era_id TEXT NOT NULL REFERENCES eras(id),
  country_id TEXT NOT NULL REFERENCES countries(id),
  polity TEXT NOT NULL,
  birth_place TEXT NOT NULL,
  lat REAL NOT NULL CHECK (lat >= -90 AND lat <= 90),
  lon REAL NOT NULL CHECK (lon >= -180 AND lon <= 180),
  birth_year INTEGER NOT NULL CHECK (birth_year >= -3200 AND birth_year <= 1945),
  death_year INTEGER NOT NULL CHECK (death_year >= birth_year AND death_year <= 2022),
  lifespan_years INTEGER NOT NULL CHECK (lifespan_years >= 10 AND lifespan_years <= 125),
  years_display TEXT NOT NULL,
  active_period TEXT NOT NULL,
  influence_score REAL NOT NULL CHECK (influence_score >= 50 AND influence_score <= 100),
  silhouette TEXT NOT NULL CHECK (
    silhouette IN (
      'crown', 'sword', 'atom', 'scroll', 'flame', 'quill',
      'lyre', 'compass', 'laurel', 'scales', 'column', 'globe'
    )
  ),
  notable_works TEXT NOT NULL,
  summary TEXT NOT NULL,
  legacy TEXT NOT NULL,
  wikipedia_slug TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tags (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS leader_tags (
  leader_id TEXT NOT NULL REFERENCES leaders(id) ON DELETE CASCADE,
  tag_id TEXT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (leader_id, tag_id)
);

CREATE TABLE IF NOT EXISTS leader_relations (
  leader_id TEXT NOT NULL REFERENCES leaders(id) ON DELETE CASCADE,
  related_id TEXT NOT NULL REFERENCES leaders(id) ON DELETE CASCADE,
  relation_type TEXT NOT NULL CHECK (
    relation_type IN (
      'contemporary', 'mentor-student', 'rival-adversary',
      'dynasty-successor', 'intellectual-peer', 'same-polity'
    )
  ),
  PRIMARY KEY (leader_id, related_id),
  CHECK (leader_id <> related_id)
);

CREATE TABLE IF NOT EXISTS cultural_reviews (
  leader_id TEXT PRIMARY KEY REFERENCES leaders(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('cleared', 'care', 'text-only', 'hidden')),
  allow_cartoon INTEGER NOT NULL CHECK (allow_cartoon IN (0, 1)),
  reason TEXT NOT NULL,
  public_note TEXT NOT NULL,
  reviewed_by TEXT NOT NULL,
  reviewed_on TEXT NOT NULL,
  revisit_note TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_leaders_rank ON leaders(rank);
CREATE INDEX IF NOT EXISTS idx_leaders_category ON leaders(category_id);
CREATE INDEX IF NOT EXISTS idx_leaders_era ON leaders(era_id);
CREATE INDEX IF NOT EXISTS idx_leaders_country ON leaders(country_id);
CREATE INDEX IF NOT EXISTS idx_leaders_birth_year ON leaders(birth_year);
