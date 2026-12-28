import { Link, useParams } from 'react-router-dom';
import { LeaderCard } from '../components/LeaderCard';
import { WorldMap } from '../components/WorldMap';
import { categoriesMap, countriesMap, dataset, erasMap, regionsMap } from '../data/db';
import { buildGroupFaqs, buildGroupNarrative, buildGroupStats } from '../data/prose';

interface Props {
  kind: 'category' | 'region' | 'era' | 'country';
}

export function GroupPage({ kind }: Props) {
  const { id } = useParams<{ id: string }>();

  let title = 'Historical Figures';
  let description = '';

  if (kind === 'category' && id) {
    const cat = categoriesMap.get(id);
    title = cat?.name ?? id;
    description = cat?.description ?? '';
  } else if (kind === 'region' && id) {
    const reg = regionsMap.get(id);
    title = reg?.name ?? id;
    description = reg?.description ?? '';
  } else if (kind === 'era' && id) {
    const era = erasMap.get(id);
    title = era?.name ?? id;
    description = era?.description ?? '';
  } else if (kind === 'country' && id) {
    const country = countriesMap.get(id);
    title = country?.name ?? id;
    description = `Normalized, strictly deceased historical world figures associated with modern-day ${title}.`;
  }

  const items = dataset.leaders.filter((l) => {
    if (kind === 'category') return l.category_id === id;
    if (kind === 'region') return l.region_id === id;
    if (kind === 'era') return l.era_id === id;
    return l.country_id === id;
  });

  const stats = buildGroupStats(items);
  const narrative = id ? buildGroupNarrative(kind, id, items) : null;
  const faqs = id ? buildGroupFaqs(kind, id, items) : [];

  return (
    <div className="container group-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </nav>

      <header className="group-header">
        <h1>{title}</h1>
        {description && <p className="hero-lead">{description}</p>}
        <p className="results-meta">
          <strong>{items.length.toLocaleString()}</strong> historical figures in this collection
        </p>
      </header>

      <section className="standings-grid" aria-label="Collection summary">
        <div className="standing-tile">
          <span>Indexed Figures</span>
          <strong>{items.length.toLocaleString()}</strong>
          <small>of {dataset.counts.leaders.toLocaleString()} global</small>
        </div>
        {stats.topLeader && (
          <Link to={`/leaders/${stats.topLeader.id}/`} className="standing-tile">
            <span>Top Ranked</span>
            <strong>#{stats.topLeader.rank}</strong>
            <small>{stats.topLeader.name}</small>
          </Link>
        )}
        <div className="standing-tile">
          <span>Avg Lifespan</span>
          <strong>{stats.avgLifespan} yrs</strong>
          <small>documented span</small>
        </div>
      </section>

      <WorldMap
        leaders={items}
        height={320}
        defaultZoom={kind === 'country' || kind === 'region'}
      />

      {narrative && (
        <section className="section-block editorial-card">
          <h2>{narrative.heading}</h2>
          {narrative.paragraphs.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
          {narrative.neighborCountries.length > 0 && (
            <p className="muted">
              <strong>Explore neighboring countries{narrative.regionLink ? ` in ${narrative.regionLink.name}` : ''}:</strong>{' '}
              {narrative.regionLink && (
                <>
                  <Link to={`/regions/${narrative.regionLink.id}/`}>All {narrative.regionLink.name} figures</Link>
                  {' · '}
                </>
              )}
              {narrative.neighborCountries.map((nc, i) => (
                <span key={nc.id}>
                  {i > 0 ? ', ' : ''}
                  <Link to={`/countries/${nc.id}/`}>{nc.name}</Link>
                </span>
              ))}
              .
            </p>
          )}
        </section>
      )}

      <div className="leader-grid">
        {items.map((leader) => (
          <LeaderCard key={leader.id} leader={leader} />
        ))}
      </div>

      {faqs.length > 0 && (
        <section className="section-block" aria-labelledby="group-faq-heading">
          <h2 id="group-faq-heading">Frequently Asked Questions</h2>
          <div className="faq-list">
            {faqs.map((f) => (
              <details key={f.q} className="faq-item">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
