import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SSR_OUT = path.join(ROOT, 'dist-ssr');
const SITE_URL = process.env.SITE_URL || 'https://leaderindex.fun';
const LANDMARK_SITE_URL = (process.env.VITE_LANDMARK_SITE_URL || 'https://landmark-index.mac9001.workers.dev').replace(/\/$/, '');
const GTM_ID = process.env.GTM_ID || '';
const GA_ID = process.env.GA_ID || '';
const ADSENSE_CLIENT = process.env.ADSENSE_CLIENT || '';
const MEDIA_URL = (process.env.VITE_MEDIA_URL || '').replace(/\/$/, '');

function headExtra() {
  const out = [];
  if (GTM_ID) {
    out.push(`<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');</script>`);
  }
  if (GA_ID) {
    out.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>`);
    out.push(`<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>`);
  }
  if (ADSENSE_CLIENT) {
    out.push(`<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>`);
  }
  return out.join('\n    ');
}

const BODY_EXTRA = GTM_ID
  ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
  : '';

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'leaders.json'), 'utf8'));

await build({
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: 'dist-ssr',
    emptyOutDir: true,
  },
  logLevel: 'silent',
});

const entryUrl = pathToFileURL(path.join(SSR_OUT, 'entry-server.js')).href;
const { render } = await import(entryUrl);
const { CURATED_LISTS } = await import(pathToFileURL(path.join(SSR_OUT, 'entry-server.js')).href);
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function writeRoute(routePath, title, description, extra = {}) {
  const appHtml = render(routePath);
  const canonical = `${SITE_URL}${routePath}`;
  let html = template.replace('<!--app-html-->', appHtml);
  const ogImage = extra.image || `${SITE_URL}/og.png`;
  const meta = [
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`,
  ];
  if (extra.jsonLd) {
    meta.push(
      `<script type="application/ld+json">${JSON.stringify(extra.jsonLd).replaceAll('<', '\\u003c')}</script>`
    );
  }
  html = html.replace('<!--head-extra-->', [...meta, headExtra()].filter(Boolean).join('\n    '));
  html = html.replace('<!--body-extra-->', BODY_EXTRA);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(description)}" />\n    <link rel="canonical" href="${escapeHtml(canonical)}" />`
  );

  const rel = routePath === '/' ? 'index.html' : path.join(routePath.slice(1), 'index.html');
  const outPath = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
}

const routes = [
  {
    path: '/',
    title: 'Leader Index — Top 1,000 Historical World Figures & Lifespan Timeline',
    description:
      'Normalized open-data archive of the top 1,000 historical world figures across six eras, eight domains, and over 100 nations, with a true-scale lifespan overlap comparer.',
  },
  {
    path: '/lists/',
    title: 'Curated Historical Rankings — Leader Index',
    description: 'Eight curated cross-era rankings of world statesmen, scientists, thinkers, writers, artists, and reformers.',
  },
  {
    path: '/retro-art/',
    title: 'Retro Art Edition — Leader Index',
    description: 'Stylized steampunk and retro-futurist tribute illustrations reimagining cleared historical figures from Leader Index.',
  },
  {
    path: '/connections/',
    title: 'Historical Leaders & World Landmarks — Leader Index',
    description: 'Explore verified connections between historical world figures and the monuments, tombs, and landmarks they built or inspired in Landmark Index.',
  },
  {
    path: '/about/',
    title: 'About Leader Index — Sources, Cutoff Policy & Method',
    description: 'How Leader Index selects and ranks 1,000 strictly deceased historical world figures, its cultural sensitivity policy, and open-data methodology.',
  },
  {
    path: '/contact/',
    title: 'Contact Leader Index',
    description: 'Report a historical correction, suggest a figure, or reach the Leader Index team.',
  },
  {
    path: '/privacy/',
    title: 'Privacy Policy — Leader Index',
    description: 'Privacy Policy for Leader Index (leaderindex.fun).',
  },
  {
    path: '/terms/',
    title: 'Terms of Use — Leader Index',
    description: 'Terms of Use for Leader Index (leaderindex.fun).',
  },
];

for (const list of CURATED_LISTS || []) {
  routes.push({
    path: `/lists/${list.id}/`,
    title: `${list.title} — Leader Index`,
    description: list.description,
  });
}

for (const c of data.categories) {
  routes.push({
    path: `/categories/${c.id}/`,
    title: `${c.name} — Leader Index`,
    description: c.description,
  });
}

for (const r of data.regions) {
  routes.push({
    path: `/regions/${r.id}/`,
    title: `${r.name} Historical Figures — Leader Index`,
    description: r.description,
  });
}

for (const e of data.eras) {
  routes.push({
    path: `/eras/${e.id}/`,
    title: `${e.name} Historical Figures — Leader Index`,
    description: e.description,
  });
}

for (const c of data.countries) {
  routes.push({
    path: `/countries/${c.id}/`,
    title: `Historical Figures from ${c.name} — Leader Index`,
    description: `Explore influential historical world figures associated with ${c.name}.`,
  });
}

const categoriesMap = new Map(data.categories.map((c) => [c.id, c]));
const erasMap = new Map(data.eras.map((e) => [e.id, e]));

function formatIsoYear(year) {
  if (typeof year !== 'number' || !Number.isFinite(year) || year <= 0) return undefined;
  return String(Math.trunc(year)).padStart(4, '0');
}

for (const l of data.leaders) {
  const showImage = Boolean(l.has_image && l.cultural_status !== 'text-only');
  const cat = categoriesMap.get(l.category_id);
  const era = erasMap.get(l.era_id);
  const landmarks = l.landmarks || [];
  const imageUrl = showImage ? `${MEDIA_URL || SITE_URL}/images/leaders/${l.id}.jpg` : undefined;
  const faqEntities = [
    {
      '@type': 'Question',
      name: `When did ${l.name} live?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${l.name} lived ${l.years_display} (${l.lifespan_years} yrs), active primarily during ${l.active_period}.`,
      },
    },
    {
      '@type': 'Question',
      name: `Where was ${l.name} born?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${l.name} was born in ${l.birth_place} (modern-day ${l.country_name}), associated with ${l.polity}.`,
      },
    },
    {
      '@type': 'Question',
      name: `What is ${l.name} best known for?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${l.title_role}. ${l.notable_works ? `Notable works and achievements include: ${l.notable_works}.` : l.summary}`,
      },
    },
    {
      '@type': 'Question',
      name: `What historical era and field does ${l.name} belong to?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${l.name} is classified in the ${era?.name ?? l.era_id} era under ${cat?.name ?? l.category_id}, with an archive impact score of ${Number(l.influence_score).toFixed(1)} / 100.`,
      },
    },
  ];
  if (landmarks.length > 0) {
    faqEntities.push({
      '@type': 'Question',
      name: `Which world landmarks are connected to ${l.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${l.name} is linked to ${landmarks.map((lm) => `${lm.name} (${lm.city}, ${lm.country})`).join(', ')} in Landmark Index.`,
      },
    });
  }

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Leader Index', item: `${SITE_URL}/` },
  ];
  if (cat) {
    breadcrumbItems.push({ '@type': 'ListItem', position: 2, name: cat.name, item: `${SITE_URL}/categories/${cat.id}/` });
  }
  breadcrumbItems.push({
    '@type': 'ListItem',
    position: breadcrumbItems.length + 1,
    name: l.country_name,
    item: `${SITE_URL}/countries/${l.country_id}/`,
  });
  breadcrumbItems.push({
    '@type': 'ListItem',
    position: breadcrumbItems.length + 1,
    name: l.name,
    item: `${SITE_URL}/leaders/${l.id}/`,
  });

  const description = `${l.name} (${l.years_display}), ${l.title_role}. ${l.summary}`.slice(0, 160);
  const personLd = {
    '@type': 'Person',
    name: l.name,
    jobTitle: l.title_role,
    description: l.summary,
    url: `${SITE_URL}/leaders/${l.id}/`,
    birthPlace: l.birth_place,
    nationality: l.country_name,
    birthDate: formatIsoYear(l.birth_year),
    deathDate: formatIsoYear(l.death_year),
    knowsAbout: cat ? cat.name : undefined,
    sameAs: l.wikipedia_slug ? [`https://en.wikipedia.org/wiki/${l.wikipedia_slug}`] : undefined,
    subjectOf:
      landmarks.length > 0
        ? landmarks.map((lm) => ({
            '@type': 'TouristAttraction',
            name: lm.name,
            url: `${LANDMARK_SITE_URL}/landmarks/${lm.landmarkId}/`,
          }))
        : undefined,
  };
  if (imageUrl) {
    personLd.image = imageUrl;
  }

  routes.push({
    path: `/leaders/${l.id}/`,
    title: `${l.name} (${l.years_display}) — Biography, Timeline & Legacy | Leader Index`,
    description,
    extra: {
      image: imageUrl,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          personLd,
          {
            '@type': 'FAQPage',
            mainEntity: faqEntities,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbItems,
          },
        ],
      },
    },
  });
}

for (const r of routes) {
  writeRoute(r.path, r.title, r.description, r.extra);
}

fs.copyFileSync(path.join(DIST, 'index.html'), path.join(DIST, '404.html'));
fs.writeFileSync(
  path.join(DIST, 'robots.txt'),
  `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`,
  'utf8'
);

const sitemapUrls = routes
  .map((r) => `  <url><loc>${escapeHtml(`${SITE_URL}${r.path}`)}</loc></url>`)
  .join('\n');
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`,
  'utf8'
);

fs.rmSync(SSR_OUT, { recursive: true, force: true });
console.log(`Prerendered ${routes.length} routes + sitemap.xml + robots.txt + 404.html.`);
