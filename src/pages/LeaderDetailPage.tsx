import { Link, useParams } from 'react-router-dom';
import { LeaderCard } from '../components/LeaderCard';
import { SilhouetteIcon } from '../components/SilhouetteIcon';
import { TimelineComparer } from '../components/TimelineComparer';
import { WorldMap } from '../components/WorldMap';
import {
  buildLeaderFaqs,
  categoriesMap,
  computeLifespanOverlap,
  dataset,
  erasMap,
  formatEmpireRelationLabel,
  formatLandmarkRelationLabel,
  formatLifespan,
  formatYear,
  getEmpireProfileUrl,
  getLandmarkPhotoUrl,
  getLandmarkProfileUrl,
  getLeaderImageUrl,
  getLeaderRetroArtUrl,
  getLeaderStandings,
  leadersMap,
  regionsMap,
  tagsMap,
} from '../data/db';
import { buildLeaderExtendedProse } from '../data/prose';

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

  const standings = getLeaderStandings(leader);
  const faqs = buildLeaderFaqs(leader);
  const overlappingNames = overlappingPeers
    .map((oid) => leadersMap.get(oid)?.name)
    .filter((n): n is string => Boolean(n));
  const extendedProse = buildLeaderExtendedProse(leader, standings, overlappingNames);
  const linkedLandmarks = leader.landmarks ?? [];
  const linkedEmpires = leader.empires ?? [];

  const relatedIds = new Set([leader.id, ...relatedFigures.map((r) => r.item.id)]);
  const countryPeers = dataset.leaders
    .filter((other) => other.country_id === leader.country_id && !relatedIds.has(other.id))
    .slice(0, 6);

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

      <section className="section-block" aria-labelledby="standings-heading">
        <h2 id="standings-heading">Historical Standings &amp; Quick Facts</h2>
        <div className="standings-grid">
          <div className="standing-tile">
            <span>Global Rank</span>
            <strong>#{leader.rank}</strong>
            <small>of {dataset.counts.leaders.toLocaleString()} figures</small>
          </div>
          <Link to={`/countries/${leader.country_id}/`} className="standing-tile">
            <span>{leader.country_name}</span>
            <strong>#{standings.countryRank}</strong>
            <small>of {standings.countryTotal} in country</small>
          </Link>
          {region && (
            <Link to={`/regions/${region.id}/`} className="standing-tile">
              <span>{region.name}</span>
              <strong>#{standings.regionRank}</strong>
              <small>of {standings.regionTotal} in region</small>
            </Link>
          )}
          {category && (
            <Link to={`/categories/${category.id}/`} className="standing-tile">
              <span>{category.name.split(',')[0]}</span>
              <strong>#{standings.categoryRank}</strong>
              <small>of {standings.categoryTotal} in domain</small>
            </Link>
          )}
          {era && (
            <Link to={`/eras/${era.id}/`} className="standing-tile">
              <span>{era.name}</span>
              <strong>#{standings.eraRank}</strong>
              <small>of {standings.eraTotal} in era</small>
            </Link>
          )}
          <div className="standing-tile">
            <span>Lifespan vs Era Avg</span>
            <strong>{leader.lifespan_years} yrs</strong>
            <small>era avg {standings.eraAvgLifespan} yrs</small>
          </div>
        </div>
      </section>

      <section className="section-block editorial-card" aria-labelledby="about-leader-heading">
        <h2 id="about-leader-heading">Historical Context: {leader.name}</h2>
        <p>
          <strong>{leader.name}</strong> ({leader.years_display}) was a{' '}
          {leader.title_role.toLowerCase()} associated with {leader.polity} and born in{' '}
          {leader.birth_place} (modern-day{' '}
          <Link to={`/countries/${leader.country_id}/`}>{leader.country_name}</Link>). Ranked{' '}
          <strong>#{leader.rank} globally</strong> with an impact score of{' '}
          <strong>{leader.influence_score.toFixed(1)} / 100</strong>, {leader.name} stands{' '}
          <strong>#{standings.countryRank}</strong> among {standings.countryTotal} figures from{' '}
          {leader.country_name}
          {era ? (
            <>
              {' '}
              and <strong>#{standings.eraRank}</strong> in the{' '}
              <Link to={`/eras/${era.id}/`}>{era.name}</Link> era
            </>
          ) : null}
          .
        </p>
        <p>
          {leader.summary} Active primarily during <strong>{leader.active_period}</strong>,{' '}
          {leader.name} lived {formatLifespan(leader.lifespan_years)} (compared to an average of{' '}
          {standings.eraAvgLifespan} years among {standings.eraTotal} indexed contemporaries from
          the same era).
        </p>
        <p>
          <strong>Lasting Legacy:</strong> {leader.legacy}
          {leader.notable_works ? ` Notable works and achievements include: ${leader.notable_works}.` : ''}
        </p>
        <p>{extendedProse.eraDomain}</p>
        <p>{extendedProse.contemporariesAndRegion}</p>
      </section>

      {linkedLandmarks.length > 0 && (
        <section className="section-block" aria-labelledby="connected-landmarks-heading">
          <div className="cross-section-head">
            <div>
              <span className="domain-pill">Cross-Index &middot; Landmark Index</span>
              <h2 id="connected-landmarks-heading">World Landmarks Connected to {leader.name}</h2>
            </div>
            <Link to="/connections/" className="btn-secondary">
              View All Connections &rarr;
            </Link>
          </div>
          <div className="cross-grid">
            {linkedLandmarks.map((link) => (
              <article key={link.landmarkId} className="cross-card">
                {link.hasImage && (
                  <a href={getLandmarkProfileUrl(link.landmarkId)} target="_blank" rel="noreferrer">
                    <img
                      src={getLandmarkPhotoUrl(link.landmarkId)}
                      alt={`${link.name} in ${link.city}, ${link.country}`}
                      width={640}
                      height={360}
                      loading="lazy"
                      className="cross-thumb"
                    />
                  </a>
                )}
                <div className="cross-card-body">
                  <span className="domain-pill">{formatLandmarkRelationLabel(link.relationType)}</span>
                  <h3>
                    <a href={getLandmarkProfileUrl(link.landmarkId)} target="_blank" rel="noreferrer">
                      {link.name} &nearr;
                    </a>
                  </h3>
                  <p className="cross-link-line">
                    #{link.rank} in Landmark Index &middot; {link.city}, {link.country} &middot;{' '}
                    {link.yearDisplay}
                  </p>
                  <p className="muted cross-note">{link.note}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {linkedEmpires.length > 0 && (
        <section className="section-block" aria-labelledby="connected-empires-heading">
          <div className="cross-section-head">
            <div>
              <span className="domain-pill">Cross-Index &middot; Empire Index</span>
              <h2 id="connected-empires-heading">Empires &amp; Polities Connected to {leader.name}</h2>
            </div>
            <Link to="/connections/" className="btn-secondary">
              View All Connections &rarr;
            </Link>
          </div>
          <div className="cross-grid">
            {linkedEmpires.map((link) => (
              <article key={link.empireId} className="cross-card">
                <div className="cross-card-body">
                  <span className="domain-pill">{formatEmpireRelationLabel(link.relationType)}</span>
                  <h3>
                    <a href={getEmpireProfileUrl(link.empireId)} target="_blank" rel="noreferrer">
                      {link.name} ↗
                    </a>
                  </h3>
                  <p className="cross-link-line">
                    {formatYear(link.startYear)} &ndash; {formatYear(link.endYear)} &middot; Peak{' '}
                    {link.peakAreaMKm2}M km&sup2;
                  </p>
                  <p className="muted cross-note">{link.note}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="section-block" aria-labelledby="origin-map-heading">
        <h2 id="origin-map-heading">Birthplace &amp; Historical Map</h2>
        <p className="muted">
          Natural Earth projection centered on {leader.birth_place} ({leader.country_name}) with
          country borders, nearby historical figures, and regional context.
        </p>
        <WorldMap
          leaders={dataset.leaders}
          highlightId={leader.id}
          height={380}
          defaultZoom
          showLocalityList
        />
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
      {countryPeers.length > 0 && (
        <section className="section-block" aria-labelledby="country-peers-heading">
          <div className="cross-section-head">
            <h2 id="country-peers-heading">More Figures from {leader.country_name}</h2>
            <Link to={`/countries/${leader.country_id}/`} className="btn-secondary">
              View All {standings.countryTotal} &rarr;
            </Link>
          </div>
          <div className="leader-grid">
            {countryPeers.map((item) => (
              <LeaderCard key={item.id} leader={item} />
            ))}
          </div>
        </section>
      )}

      <section className="section-block" aria-labelledby="faq-heading">
        <h2 id="faq-heading">Frequently Asked Questions about {leader.name}</h2>
        <div className="faq-list">
          {faqs.map((faq) => (
            <details key={faq.q} className="faq-item" open>
              <summary>{faq.q}</summary>
              <p>{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
