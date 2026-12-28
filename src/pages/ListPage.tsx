import { Link, useParams } from 'react-router-dom';
import { LeaderCard } from '../components/LeaderCard';
import { WorldMap } from '../components/WorldMap';
import { CURATED_LISTS, curatedListsMap, leadersMap } from '../data/db';
import { LISTS_INDEX_FAQS, buildListFaqs, buildListNarrative } from '../data/prose';

export function ListPage() {
  const { id } = useParams<{ id: string }>();

  if (!id) {
    return (
      <div className="container group-flow">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Top Lists</span>
        </nav>

        <header className="group-header">
          <h1>Curated Historical Rankings</h1>
          <p className="hero-lead">
            Explore eight cross-era lists drawn from the normalized top 1,000 strictly deceased
            historical figures archive.
          </p>
        </header>

        <section className="section-block editorial-card">
          <h2>Comparing enduring impact across domains and centuries</h2>
          <p>
            Every curated list slices the 1,000-entry Leader Index archive by theme, achievement tag,
            or longevity—letting readers compare ancient emperors with modern constitutional architects,
            or track how scientific discovery and literature spread across regions over three millennia.
          </p>
        </section>

        <div className="curated-grid">
          {CURATED_LISTS.map((list) => (
            <Link key={list.id} to={`/lists/${list.id}/`} className="curated-card">
              <span className="eyebrow">{list.eyebrow}</span>
              <h2>{list.title}</h2>
              <p className="muted">{list.description}</p>
              <span className="rank-badge">{list.leaderIds.length} figures</span>
            </Link>
          ))}
        </div>

        <section className="section-block">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-list">
            {LISTS_INDEX_FAQS.map((f) => (
              <details key={f.q} className="faq-item">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const list = curatedListsMap.get(id);
  if (!list) {
    return (
      <div className="container not-found">
        <h1>List Not Found</h1>
        <p className="muted">We could not find a curated ranking with ID &ldquo;{id}&rdquo;.</p>
        <Link to="/lists/" className="btn-primary">
          Browse All Lists
        </Link>
      </div>
    );
  }

  const leaders = list.leaderIds
    .map((lid) => leadersMap.get(lid))
    .filter((l): l is NonNullable<typeof l> => Boolean(l));
  const narrative = buildListNarrative(list, leaders);
  const faqs = buildListFaqs(list, leaders);

  return (
    <div className="container group-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to="/lists/">Top Lists</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{list.title}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{list.eyebrow}</p>
        <h1>{list.title}</h1>
        <p className="hero-lead">{list.description}</p>
      </header>

      <WorldMap leaders={leaders} height={300} />

      <section className="section-block editorial-card">
        <h2>{narrative.heading}</h2>
        {narrative.paragraphs.map((p) => (
          <p key={p.slice(0, 32)}>{p}</p>
        ))}
      </section>

      <div className="leader-grid">
        {leaders.map((leader) => (
          <LeaderCard key={leader.id} leader={leader} />
        ))}
      </div>

      <section className="section-block">
        <h2>Frequently Asked Questions</h2>
        <div className="faq-list">
          {faqs.map((f) => (
            <details key={f.q} className="faq-item">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
