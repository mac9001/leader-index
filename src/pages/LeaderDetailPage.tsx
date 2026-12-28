import { Link, useParams } from 'react-router-dom';
import { LeaderCard } from '../components/LeaderCard';
import { SilhouetteIcon } from '../components/SilhouetteIcon';
import { TimelineComparer } from '../components/TimelineComparer';
import { WorldMap } from '../components/WorldMap';
import {
  categoriesMap,
  computeLifespanOverlap,
  dataset,
  erasMap,
  formatLifespan,
  getLeaderImageUrl,
  getLeaderRetroArtUrl,
  leadersMap,
  regionsMap,
  tagsMap,
} from '../data/db';

export function LeaderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const leader = id ? leadersMap.get(id) : undefined;

  if (!leader) {
    return (
      <div className="container not-found">
        <h1>Historical Figure Not Found</h1>
        <p className="muted">We could not find an entry with ID &ldquo;{id}&rdquo;.</p>
        <Link to="/" className="btn-primary">
          Return to Leader Index
        </Link>
      </div>
    );
  }

  const category = categoriesMap.get(leader.category_id);
  const era = erasMap.get(leader.era_id);
  const region = regionsMap.get(leader.region_id);
  const showImage = leader.has_image && leader.cultural_status !== 'text-only';
  const showRetroArt =
    Boolean(leader.has_retro_art) && leader.cultural_status === 'cleared' && leader.allow_cartoon;

  const relatedFigures = leader.relations
    .map((r) => ({ relation: r, item: leadersMap.get(r.relatedId) }))
    .filter((entry): entry is { relation: typeof entry.relation; item: NonNullable<typeof entry.item> } =>
      Boolean(entry.item)
    );

  const overlappingPeers = dataset.leaders
    .filter((other) => other.id !== leader.id && computeLifespanOverlap(leader, other) >= 15)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 4)
    .map((other) => other.id);

  const timelineSeed = [leader.id, ...overlappingPeers];

  return (
    <div className="container detail-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        {category && <Link to={`/categories/${category.id}/`}>{category.name}</Link>}
        <span aria-hidden="true">/</span>
        <span aria-current="page">{leader.name}</span>
      </nav>

      {leader.cultural_note && (
        <aside className="cultural-banner" role="note">
          <strong>Cultural Note:</strong> {leader.cultural_note}
        </aside>
      )}

      <article className="detail-hero">
        <div className="detail-visual">
          {showImage ? (
            <img
              src={getLeaderImageUrl(leader.id)}
              alt={`Portrait of ${leader.name} (${leader.years_display})`}
              width={1280}
              height={720}
              fetchPriority="high"
              className="detail-img"
            />
          ) : (
            <SilhouetteIcon type={leader.silhouette} className="detail-silhouette" />
          )}
          <span className="detail-rank-tag">Global Rank #{leader.rank}</span>
        </div>

        <div className="detail-main">
          <div className="detail-badges">
            {category && <span className="domain-pill">{category.name.split(',')[0]}</span>}
            {leader.tags.map((t) => (
              <span key={t} className="tag-chip">
                {tagsMap.get(t)?.name ?? t}
              </span>
            ))}
          </div>

          <h1>{leader.name}</h1>
          <p className="detail-subtitle">{leader.title_role}</p>

          <p className="detail-summary">{leader.summary}</p>
          <p className="detail-significance">
            <strong>Historical Legacy:</strong> {leader.legacy}
          </p>

          <dl className="spec-grid">
            <div>
              <dt>Polity / Tradition</dt>
              <dd>{leader.polity}</dd>
            </div>
            <div>
              <dt>Modern Country</dt>
              <dd>
                <Link to={`/countries/${leader.country_id}/`}>{leader.country_name}</Link>
              </dd>
            </div>
            <div>
              <dt>World Region</dt>
              <dd>
                {region ? <Link to={`/regions/${region.id}/`}>{region.name}</Link> : leader.region_id}
              </dd>
            </div>
            <div>
              <dt>Historical Era</dt>
              <dd>
                {era ? <Link to={`/eras/${era.id}/`}>{era.name}</Link> : leader.era_id}
              </dd>
            </div>
            <div>
              <dt>Lifespan Dates</dt>
              <dd>
                {leader.years_display} ({formatLifespan(leader.lifespan_years)})
              </dd>
            </div>
            <div>
              <dt>Active Period</dt>
              <dd>{leader.active_period}</dd>
            </div>
            <div>
              <dt>Birthplace</dt>
              <dd>{leader.birth_place}</dd>
            </div>
            <div>
              <dt>Impact Score</dt>
              <dd>{leader.influence_score.toFixed(1)} / 100</dd>
            </div>
            <div>
              <dt>Notable Works / Achievements</dt>
              <dd>{leader.notable_works}</dd>
            </div>
          </dl>

          <div className="detail-actions">
            <a
              href={`https://en.wikipedia.org/wiki/${encodeURIComponent(leader.wikipedia_slug)}`}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              Wikipedia Reference &nearr;
            </a>
          </div>
        </div>
      </article>

      <section className="section-block" aria-labelledby="origin-map-heading">
        <h2 id="origin-map-heading">Birthplace Coordinates</h2>
        <p className="muted">
          {leader.lat.toFixed(4)}&deg;, {leader.lon.toFixed(4)}&deg; &middot; {leader.birth_place} (
          {leader.country_name})
        </p>
        <WorldMap leaders={dataset.leaders} highlightId={leader.id} height={300} />
      </section>

      <TimelineComparer
        initialIds={timelineSeed}
        title={`Contemporaries & Lifespan: ${leader.name}`}
      />

      {showRetroArt && (
        <section id="retro-art" className="section-block" aria-labelledby="retro-art-heading">
          <div className="retro-section-head">
            <div>
              <span className="domain-pill">Stylized Alternate</span>
              <h2 id="retro-art-heading">Retro Art Edition</h2>
            </div>
            <Link to="/retro-art/" className="btn-secondary">
              Browse Full Retro Art Gallery &rarr;
            </Link>
          </div>
          <div className="retro-edition-card">
            <img
              src={getLeaderRetroArtUrl(leader.id)}
              alt={`Stylized steampunk retro-art illustration of ${leader.name}`}
              width={1344}
              height={756}
              loading="lazy"
              className="retro-img"
            />
            <p className="muted retro-caption">
              Over-the-top steampunk / retro-futurist tribute illustration created separately from
              the classical portrait archive.
            </p>
          </div>
        </section>
      )}

      {relatedFigures.length > 0 && (
        <section className="section-block" aria-labelledby="related-heading">
          <h2 id="related-heading">Connected Historical Figures</h2>
          <div className="leader-grid">
            {relatedFigures.map(({ item }) => (
              <LeaderCard key={item.id} leader={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
