import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { categoriesMap, dataset, getLeaderRetroArtUrl } from '../data/db';

export function RetroArtPage() {
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('all');

  const retroLeaders = useMemo(
    () =>
      dataset.leaders.filter(
        (l) => Boolean(l.has_retro_art) && l.cultural_status === 'cleared' && l.allow_cartoon
      ),
    []
  );

  const availableCategories = useMemo(() => {
    const ids = new Set(retroLeaders.map((l) => l.category_id));
    return dataset.categories.filter((c) => ids.has(c.id));
  }, [retroLeaders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return retroLeaders.filter((l) => {
      if (categoryId !== 'all' && l.category_id !== categoryId) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.title_role.toLowerCase().includes(q) ||
        l.polity.toLowerCase().includes(q) ||
        l.country_name.toLowerCase().includes(q)
      );
    });
  }, [retroLeaders, query, categoryId]);

  return (
    <div className="container detail-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Retro Art</span>
      </nav>

      <section className="retro-hero">
        <span className="domain-pill">Stylized Gallery &middot; Separate Collection</span>
        <h1>Retro Art Edition</h1>
        <p className="retro-lead">
          Over-the-top steampunk and pulpy retro-futurist illustrations reimagining{' '}
          <strong>{retroLeaders.length}</strong> historical figures from the archive. Kept separate
          from the classical portraits, and culturally reviewed to exclude <code>text-only</code>{' '}
          and <code>care</code> entries.
        </p>

        <div className="retro-controls">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name, role, or country…"
            aria-label="Filter retro art gallery"
            className="select-control retro-search"
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            aria-label="Filter by domain"
            className="select-control"
          >
            <option value="all">All domains ({retroLeaders.length})</option>
            {availableCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="retro-empty">
          <p className="muted">
            {retroLeaders.length === 0
              ? 'No retro art images have been published yet.'
              : 'No retro art entries match your current filter.'}
          </p>
        </div>
      ) : (
        <section aria-label="Retro art gallery">
          <div className="retro-grid">
            {filtered.map((leader) => {
              const cat = categoriesMap.get(leader.category_id);
              return (
                <Link key={leader.id} to={`/leaders/${leader.id}/#retro-art`} className="retro-card-link">
                  <article className="retro-card">
                    <div className="retro-card-media">
                      <img
                        src={getLeaderRetroArtUrl(leader.id)}
                        alt={`Stylized steampunk retro-art illustration of ${leader.name}`}
                        width={1344}
                        height={756}
                        loading="lazy"
                        className="retro-img"
                      />
                      <span className="rank-badge retro-rank">#{leader.rank}</span>
                    </div>
                    <div className="retro-card-body">
                      <h2>{leader.name}</h2>
                      <p className="card-location">
                        {leader.polity} &middot; {leader.years_display}
                      </p>
                      <p className="retro-card-meta">
                        {cat?.name.split(',')[0] ?? leader.category_id}
                      </p>
                    </div>
                  </article>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
