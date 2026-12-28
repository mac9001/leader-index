import { Link, useParams } from 'react-router-dom';
import { LeaderCard } from '../components/LeaderCard';
import { WorldMap } from '../components/WorldMap';
import { categoriesMap, countriesMap, dataset, erasMap, regionsMap } from '../data/db';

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
    description = `Normalized historical figures associated with ${title}.`;
  }

  const items = dataset.leaders.filter((l) => {
    if (kind === 'category') return l.category_id === id;
    if (kind === 'region') return l.region_id === id;
    if (kind === 'era') return l.era_id === id;
    return l.country_id === id;
  });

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

      <WorldMap
        leaders={items}
        height={320}
        defaultZoom={kind === 'country' || kind === 'region'}
      />

      <div className="leader-grid">
        {items.map((leader) => (
          <LeaderCard key={leader.id} leader={leader} />
        ))}
      </div>
    </div>
  );
}
