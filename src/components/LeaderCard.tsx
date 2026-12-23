import { Link } from 'react-router-dom';
import { categoriesMap, formatLifespan, getLeaderImageUrl } from '../data/db';
import type { Leader } from '../types';
import { SilhouetteIcon } from './SilhouetteIcon';

interface Props {
  leader: Leader;
}

export function LeaderCard({ leader }: Props) {
  const category = categoriesMap.get(leader.category_id);
  const showImage = leader.has_image && leader.cultural_status !== 'text-only';

  return (
    <div className="leader-card-wrap">
      <Link to={`/leaders/${leader.id}/`} className="leader-card-link">
        <article className="leader-card">
          {showImage && (
            <img
              src={getLeaderImageUrl(leader.id)}
              alt={`Portrait of ${leader.name} (${leader.years_display})`}
              width={1280}
              height={720}
              loading="lazy"
              className="card-img"
            />
          )}

          <header className="card-top">
            <span className="rank-badge">#{leader.rank}</span>
            <div className="silhouette-badge" aria-hidden="true">
              <SilhouetteIcon type={leader.silhouette} className="card-silhouette" />
            </div>
            {leader.cultural_status !== 'cleared' && (
              <span className="cultural-pill">
                {leader.cultural_status === 'text-only' ? 'Text-only' : 'Care note'}
              </span>
            )}
          </header>

          <div className="card-body">
            <h3 className="card-title">{leader.name}</h3>
            <p className="card-location">
              {leader.polity} &middot; {leader.years_display}
            </p>
            <p className="card-subtitle">{leader.title_role}</p>
          </div>

          <dl className="card-metrics">
            <div>
              <dt>Lifespan</dt>
              <dd>{formatLifespan(leader.lifespan_years)}</dd>
            </div>
            <div>
              <dt>Impact</dt>
              <dd>{leader.influence_score.toFixed(1)}</dd>
            </div>
            <div>
              <dt>Domain</dt>
              <dd>{category?.name.split(',')[0].split(' ')[0] ?? leader.category_id}</dd>
            </div>
          </dl>
        </article>
      </Link>
    </div>
  );
}
