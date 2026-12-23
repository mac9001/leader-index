# AGENTS.md: Leader Index

Shared Index-network rules, R2 media conventions, and content pipelines live in [`mac9001/agent-code`](https://github.com/mac9001/agent-code). Read `agent-code/AGENTS.md` and `agent-code/docs/content/cultural-sensitivity-review.md` first.

## Commands

Requires Node.js 22.5+ (built-in `node:sqlite`) and Python 3.10+.

| Command | What it does |
| --- | --- |
| `python scripts/generate_seed.py` | Compile `scripts/seed_parts/*.py` into validated `db/seed/*.csv` (top 1,000 figures) |
| `npm run db` | Load `db/seed/*.csv` into `db/leaders.sqlite`, enforce `cultural_reviews.csv`, export `src/data/leaders.json` |
| `npm run typecheck` | Run `tsc -b --noEmit` |
| `npm run lint` | Run `oxlint src scripts` |
| `npm test` | Run Vitest dataset, cutoff, cultural-review, and timeline tests (`src/data/db.test.ts`) |
| `npm run build` | `tsc -b && vite build && node scripts/prerender.mjs` (outputs `dist/` with prerendered routes, `sitemap.xml`, `robots.txt`, `404.html`) |

## Data & Editorial Rules

- **Strict historical-only cutoff:** Every figure must be a historically attested, deceased human with `birth_year <= 1945` and `death_year <= 2022`. No living people, no active/recent officeholders, and no mythical deities.
- **No Year 0:** Lifespan and overlap math adjusts by `1` when spanning `BCE` to `CE` (`-63` to `14` = `76` years).
- **Cultural sensitivity (`db/seed/cultural_reviews.csv`):**
  - `text-only` (Islamic prophets and early sacred companions): `build-db.mjs` and `prerender.mjs` force `has_image: false` and display `cultural_note`. Never generate portraits or cartoon artwork for `text-only` entries.
  - `care` (living-religion founders/teachers and Indigenous historical leaders): `allow_cartoon = 0` and respectful `cultural_note` shown on the profile page.
  - `hidden`: omitted from `src/data/leaders.json`, relations, and sitemap.
- **Source of truth:** Modular Python lists in `scripts/seed_parts/` -> `db/seed/*.csv` -> `db/leaders.sqlite` -> `src/data/leaders.json`.

## Hosting & R2 (Planned)

- **Domain:** `leaderindex.fun` (not registered/connected yet). Network hub ID: `leaders`.
- **Cloudflare Worker:** `wrangler.jsonc` configured with `"name": "leader-index"`, `"workers_dev": true`, `"previews": { "enabled": true }`.
- **R2 media bucket:** `leader-index-media` (`ENAM`, custom domain `https://leader.mainindex.fun`, CORS `allow-leader-index-public-read` GET/HEAD `*`). `src/data/db.ts` reads `VITE_MEDIA_URL`.
- **Build-time env vars:** `SITE_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_MEDIA_URL`.
- **Windows PowerShell 5.1:** Use `npm.cmd` and `npx.cmd` instead of `npm` / `npx`.
- **Workflow:** One open PR per repo; never push directly to `main` once a remote is created; ask before spending credits, creating domains/DNS, or posting socially.
