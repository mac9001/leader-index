import { Link, useParams } from 'react-router-dom';
import { LeaderCard } from '../components/LeaderCard';
import { WorldMap } from '../components/WorldMap';
import { CURATED_LISTS, curatedListsMap, leadersMap } from '../data/db';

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
            Explore eight cross-era lists drawn from the normalized top 1,000 historical figures archive.
          </p>
        </header>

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

      <div className="leader-grid">
        {leaders.map((leader) => (
          <LeaderCard key={leader.id} leader={leader} />
        ))}
      </div>
    </div>
  );
}
