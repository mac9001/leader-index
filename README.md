# Leader Index (`leaderindex.fun`)

Normalized open-data archive and static reference site of the **top 1,000 historical world figures** across six eras, eight domains, ten world regions, and over 100 nations — featuring a true-scale **Historical Lifespan & Overlap Comparer**.

Part of the [mainindex.fun](https://mainindex.fun) open-data reference network (`data-current="leaders"`).

## Scope & Editorial Policy

- **Strictly historical & deceased:** Every entry has `birth_year <= 1945` and `death_year <= 2022`. Living or currently active political, cultural, and corporate figures are intentionally excluded.
- **Cultural sensitivity:** Implements `db/seed/cultural_reviews.csv` (`cleared`, `care`, `text-only`, `hidden`) following the Index network's cultural review policy.

## Quick Start

```sh
npm install
python scripts/generate_seed.py
npm run db
npm run typecheck
npm run lint
npm test
npm run build
```

## Architecture

- `db/schema.sql` — Normalized SQLite schema with foreign keys, historical date checks, relations, and cultural review table.
- `scripts/seed_parts/` — Modular Python source lists compiled by `scripts/generate_seed.py` into `db/seed/*.csv`.
- `scripts/build-db.mjs` — Node 22 `node:sqlite` loader producing `db/leaders.sqlite` and `src/data/leaders.json`.
- `scripts/prerender.mjs` — SSR static prerenderer generating all routes with Schema.org `Person` JSON-LD, OpenGraph tags, `sitemap.xml`, `robots.txt`, and `404.html`.
- `src/` — Vite + React 19 + TypeScript 5.8 explorer with an interactive **Lifespan & Overlap Comparer**, birthplace coordinate atlas, curated rankings, and legal/about pages.
