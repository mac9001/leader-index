import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LeaderCard } from '../components/LeaderCard';
import { SilhouetteIcon } from '../components/SilhouetteIcon';
import { TimelineComparer } from '../components/TimelineComparer';
import { WorldMap } from '../components/WorldMap';
import {
  CURATED_LISTS,
  categoriesMap,
  dataset,
  formatLifespan,
  getLeaderImageUrl,
} from '../data/db';
import { HOME_METHOD_PROSE } from '../data/prose';

type GroupingMode = 'categories' | 'regions' | 'eras';
type TierMode = 'top20' | 'top100' | 'all';

export function HomePage() {
  const [groupMode, setGroupMode] = useState<GroupingMode>('categories');
  const [selectedGroupId, setSelectedGroupId] = useState<string>('all');
  const [query, setQuery] = useState<string>('');
  const [tier, setTier] = useState<TierMode>('top100');
  const [visibleLimit, setVisibleLimit] = useState<number>(48);

  const spotlight = dataset.leaders[0];
  const spotlightCat = spotlight ? categoriesMap.get(spotlight.category_id) : undefined;
  const spotlightShowImg = Boolean(
    spotlight && spotlight.has_image && spotlight.cultural_status !== 'text-only'
  );

  const groupItems = useMemo(() => {
    if (groupMode === 'categories') {
      return dataset.categories.map((c) => ({
        id: c.id,
        name: c.name,
        count: dataset.leaders.filter((l) => l.category_id === c.id).length,
        href: `/categories/${c.id}/`,
      }));
    }
    if (groupMode === 'regions') {
      return dataset.regions.map((r) => ({
        id: r.id,
        name: r.name,
        count: dataset.leaders.filter((l) => l.region_id === r.id).length,
        href: `/regions/${r.id}/`,
      }));
    }
    return dataset.eras.map((e) => ({
      id: e.id,
      name: e.name,
      count: dataset.leaders.filter((l) => l.era_id === e.id).length,
      href: `/eras/${e.id}/`,
    }));
  }, [groupMode]);

  const filteredLeaders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dataset.leaders.filter((l) => {
      if (tier === 'top20' && l.rank > 20 && !q) return false;
      if (tier === 'top100' && l.rank > 100 && !q) return false;
      if (selectedGroupId !== 'all') {
        if (groupMode === 'categories' && l.category_id !== selectedGroupId) return false;
        if (groupMode === 'regions' && l.region_id !== selectedGroupId) return false;
        if (groupMode === 'eras' && l.era_id !== selectedGroupId) return false;
      }
      if (q) {
        const hay = `${l.name} ${l.title_role} ${l.polity} ${l.country_name} ${l.birth_place} ${l.notable_works}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, tier, selectedGroupId, groupMode]);

  const displayed = filteredLeaders.slice(0, visibleLimit);

  const handleGroupSwitch = (mode: GroupingMode) => {
    setGroupMode(mode);
    setSelectedGroupId('all');
  };

  return (
    <div className="container home-flow">
      <section className="hero-section" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">
            Open-Data Historical Archive &middot; Top {dataset.counts.leaders.toLocaleString()} Figures
          </p>
          <h1 id="hero-title">Historical World Leaders &amp; Figures</h1>
          <p className="hero-lead">
            Statesmen, commanders, scientists, philosophers, religious founders, writers, artists, and
            reformers across six eras and {dataset.counts.countries} nations. Strictly historical and
            deceased through 2022 &mdash; no living or active political figures.
          </p>
          <div className="kpi-strip">
            <div className="kpi-box">
              <strong>{dataset.counts.leaders.toLocaleString()}</strong>
              <span>Historical Figures</span>
            </div>
            <div className="kpi-box">
              <strong>{dataset.counts.countries}</strong>
              <span>Countries</span>
            </div>
            <div className="kpi-box">
              <strong>{dataset.counts.categories}</strong>
              <span>Domains</span>
            </div>
            <div className="kpi-box">
              <strong>{dataset.counts.eras}</strong>
              <span>Historical Eras</span>
            </div>
          </div>
        </div>

        {spotlight && (
          <aside className="spotlight-card" aria-label="Featured #1 Historical Figure">
            <div className="spotlight-head">
              <span className="rank-badge">#1 Ranked</span>
              <span className="domain-pill">{spotlightCat?.name.split(',')[0]}</span>
            </div>
            <div className="spotlight-visual">
              {spotlightShowImg ? (
                <img
                  src={getLeaderImageUrl(spotlight.id)}
                  alt={`Portrait of ${spotlight.name}`}
                  width={1280}
                  height={720}
                  fetchPriority="high"
                  className="spotlight-img"
                />
              ) : (
                <SilhouetteIcon type={spotlight.silhouette} className="spotlight-silhouette" />
              )}
            </div>
            <h2>{spotlight.name}</h2>
            <p className="muted">
              {spotlight.polity} &middot; {spotlight.years_display}
            </p>
            <p className="spotlight-summary">{spotlight.summary}</p>
            <div className="spotlight-stats">
              <span>{formatLifespan(spotlight.lifespan_years)}</span>
              <span>Impact {spotlight.influence_score.toFixed(1)}</span>
            </div>
            <Link to={`/leaders/${spotlight.id}/`} className="btn-primary">
              Inspect Profile &rarr;
            </Link>
          </aside>
        )}
      </section>

      <section className="section-block" aria-labelledby="map-heading">
        <div className="section-head">
          <div>
            <h2 id="map-heading">Global Birthplace Atlas</h2>
            <p className="muted">
              Showing {filteredLeaders.length.toLocaleString()} matching historical figures plotted by birthplace coordinates.
            </p>
          </div>
        </div>
        <WorldMap leaders={filteredLeaders} />
      </section>

      <TimelineComparer showPresets />

      <section className="section-block" aria-labelledby="lists-heading">
        <div className="explorer-top">
          <div>
            <h2 id="lists-heading">Curated Rankings</h2>
            <p className="muted">Cross-era lists slicing empires, science, law, literature, and reform.</p>
          </div>
          <Link to="/lists/" className="btn-secondary">
            View All {CURATED_LISTS.length} Lists &rarr;
          </Link>
        </div>
        <div className="curated-grid">
          {CURATED_LISTS.slice(0, 4).map((list) => (
            <Link key={list.id} to={`/lists/${list.id}/`} className="curated-card">
              <span className="eyebrow">{list.eyebrow}</span>
              <h3>{list.title}</h3>
              <p className="muted">{list.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="explorer-section" aria-labelledby="explorer-heading">
        <div className="explorer-top">
          <h2 id="explorer-heading">Browse the Index</h2>
          <div className="mode-switcher" role="tablist" aria-label="Group historical figures by">
            <button
              type="button"
              role="tab"
              aria-selected={groupMode === 'categories'}
              className={groupMode === 'categories' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => handleGroupSwitch('categories')}
            >
              Domains
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={groupMode === 'regions'}
              className={groupMode === 'regions' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => handleGroupSwitch('regions')}
            >
              World Regions
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={groupMode === 'eras'}
              className={groupMode === 'eras' ? 'tab-btn active' : 'tab-btn'}
              onClick={() => handleGroupSwitch('eras')}
            >
              Historical Eras
            </button>
          </div>
        </div>

        <div className="pill-rail">
          <button
            type="button"
            className={selectedGroupId === 'all' ? 'filter-pill active' : 'filter-pill'}
            onClick={() => setSelectedGroupId('all')}
          >
            All ({dataset.counts.leaders.toLocaleString()})
          </button>
          {groupItems.map((g) => (
            <button
              key={g.id}
              type="button"
              className={selectedGroupId === g.id ? 'filter-pill active' : 'filter-pill'}
              onClick={() => {
                setSelectedGroupId(g.id);
                setTier('all');
              }}
            >
              {g.name} <span>({g.count})</span>
            </button>
          ))}
        </div>

        <search className="search-toolbar">
          <div className="search-input-wrap">
            <label htmlFor="leader-search" className="visually-hidden">
              Search historical figures by name, role, polity, country, or work
            </label>
            <input
              id="leader-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleLimit(48);
              }}
              placeholder="Search 1,000 figures by name, role, polity, country, or notable work..."
              className="search-input"
            />
          </div>

          <div className="toolbar-filters">
            <div className="tier-group" role="group" aria-label="Rank slice">
              <button
                type="button"
                className={tier === 'top20' ? 'tier-btn active' : 'tier-btn'}
                onClick={() => setTier('top20')}
              >
                Top 20
              </button>
              <button
                type="button"
                className={tier === 'top100' ? 'tier-btn active' : 'tier-btn'}
                onClick={() => setTier('top100')}
              >
                Top 100
              </button>
              <button
                type="button"
                className={tier === 'all' ? 'tier-btn active' : 'tier-btn'}
                onClick={() => setTier('all')}
              >
                All 1,000
              </button>
            </div>
          </div>
        </search>

        <p className="results-meta">
          Showing <strong>{displayed.length}</strong> of{' '}
          <strong>{filteredLeaders.length.toLocaleString()}</strong> matching historical figures
          {selectedGroupId !== 'all' && (
            <>
              {' '}
              &middot;{' '}
              <Link to={groupItems.find((g) => g.id === selectedGroupId)?.href ?? '/'}>
                Open dedicated {groupItems.find((g) => g.id === selectedGroupId)?.name} page &rarr;
              </Link>
            </>
          )}
        </p>

        <div className="leader-grid">
          {displayed.map((leader) => (
            <LeaderCard key={leader.id} leader={leader} />
          ))}
        </div>

        {displayed.length < filteredLeaders.length && (
          <div className="load-more-wrap">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setVisibleLimit((prev) => prev + 60)}
            >
              Load 60 more figures ({filteredLeaders.length - displayed.length} remaining)
            </button>
          </div>
        )}
      </section>

      <section className="section-block editorial-card" aria-labelledby="method-heading">
        <h2 id="method-heading">{HOME_METHOD_PROSE.heading}</h2>
        {HOME_METHOD_PROSE.paragraphs.map((p) => (
          <p key={p.slice(0, 32)}>{p}</p>
        ))}
      </section>
    </div>
  );
}
