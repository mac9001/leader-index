import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  dataset,
  EMPIRE_SITE_URL,
  formatLandmarkRelationLabel,
  getLandmarkPhotoUrl,
  getLandmarkProfileUrl,
  getLeaderImageUrl,
} from '../data/db';
import type { LeaderLandmarkRelationType } from '../types';

export function ConnectionsPage() {
  const [query, setQuery] = useState('');
  const [relation, setRelation] = useState<'all' | LeaderLandmarkRelationType>('all');

  const pairs = useMemo(() => {
    const out = [];
    for (const ld of dataset.leaders) {
      for (const link of ld.landmarks ?? []) {
        out.push({ leader: ld, link });
      }
    }
    return out;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pairs.filter(({ leader, link }) => {
      if (relation !== 'all' && link.relationType !== relation) return false;
      if (!q) return true;
      return (
        leader.name.toLowerCase().includes(q) ||
        leader.country_name.toLowerCase().includes(q) ||
        link.name.toLowerCase().includes(q) ||
        link.city.toLowerCase().includes(q) ||
        link.note.toLowerCase().includes(q)
      );
    });
  }, [pairs, query, relation]);

  const uniqueLeaders = useMemo(
    () => new Set(pairs.map((p) => p.leader.id)).size,
    [pairs]
  );
  const uniqueLandmarks = useMemo(
    () => new Set(pairs.map((p) => p.link.landmarkId)).size,
    [pairs]
  );

  const empireStats = useMemo(() => {
    let totalLinks = 0;
    const leaders = new Set<string>();
    const empires = new Set<string>();
    for (const ld of dataset.leaders) {
      for (const emp of ld.empires ?? []) {
        totalLinks += 1;
        leaders.add(ld.id);
        empires.add(emp.empireId);
      }
    }
    return { totalLinks, uniqueLeaders: leaders.size, uniqueEmpires: empires.size };
  }, []);

  return (
    <div className="container detail-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Landmarks &amp; Monuments</span>
      </nav>

      <section className="connections-hero">
        <span className="domain-pill">Cross-Index Archive &middot; Landmark Index</span>
        <h1>Historical Leaders &amp; World Landmarks</h1>
        <p className="muted connections-lead">
          Explore <strong>{pairs.length}</strong> verified links connecting{' '}
          <strong>{uniqueLeaders}</strong> historical figures to{' '}
          <strong>{uniqueLandmarks}</strong> iconic monuments, temples, bridges, and museums in
          Landmark Index.
        </p>

        <div className="connections-controls">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by leader, landmark, city, or country…"
            aria-label="Filter leader-landmark connections"
            className="select-control"
          />
          <select
            value={relation}
            onChange={(e) => setRelation(e.target.value as 'all' | LeaderLandmarkRelationType)}
            aria-label="Filter by relationship type"
            className="select-control"
          >
            <option value="all">All relationships ({pairs.length})</option>
            <option value="designed-by">Designed</option>
            <option value="commissioned-by">Commissioned</option>
            <option value="tomb-of">Resting place</option>
            <option value="named-after">Namesake of</option>
            <option value="associated-with">Associated with</option>
          </select>
        </div>
      </section>

      {empireStats.totalLinks > 0 && (
        <section className="editorial-card" aria-labelledby="empire-crossindex-heading">
          <div className="cross-section-head">
            <div>
              <span className="domain-pill">Cross-Index &middot; Empire Index</span>
              <h2 id="empire-crossindex-heading">Historical Leaders &amp; World Empires</h2>
            </div>
            <a
              href={`${EMPIRE_SITE_URL}/connections/`}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              Explore Empire Index Connections ↗
            </a>
          </div>
          <p className="muted">
            Beyond monuments, <strong>{empireStats.totalLinks}</strong> verified reverse links
            connect <strong>{empireStats.uniqueLeaders}</strong> figures in Leader Index to{' '}
            <strong>{empireStats.uniqueEmpires}</strong> historical polities in Empire Index. Open
            any linked leader profile to inspect their empire roles, eras, and peak territorial
            extent.
          </p>
        </section>
      )}

      <div className="cross-grid">
        {filtered.map(({ leader, link }) => {
          const showLeaderImg = leader.has_image && leader.cultural_status !== 'text-only';
          return (
            <article key={`${leader.id}-${link.landmarkId}`} className="cross-card">
              <div className="cross-pair-media">
                {showLeaderImg && (
                  <Link to={`/leaders/${leader.id}/`} className="cross-thumb-wrap">
                    <img
                      src={getLeaderImageUrl(leader.id)}
                      alt={`Portrait of ${leader.name} (${leader.years_display})`}
                      width={640}
                      height={360}
                      loading="lazy"
                      className="cross-thumb"
                    />
                  </Link>
                )}
                {link.hasImage && (
                  <a
                    href={getLandmarkProfileUrl(link.landmarkId)}
                    target="_blank"
                    rel="noreferrer"
                    className="cross-thumb-wrap"
                  >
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
              </div>
              <div className="cross-card-body">
                <span className="domain-pill">{formatLandmarkRelationLabel(link.relationType)}</span>
                <h2>
                  <Link to={`/leaders/${leader.id}/`}>{leader.name}</Link>
                </h2>
                <p className="cross-link-line">
                  <a href={getLandmarkProfileUrl(link.landmarkId)} target="_blank" rel="noreferrer">
                    <strong>{link.name}</strong> ({link.city}, {link.country}) &nearr;
                  </a>
                </p>
                <p className="muted cross-note">{link.note}</p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
