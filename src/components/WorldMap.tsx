import { Link } from 'react-router-dom';
import type { Leader } from '../types';

interface Props {
  leaders: Leader[];
  highlightId?: string;
  height?: number;
}

function projectX(lon: number): number {
  return ((lon + 180) / 360) * 1000;
}

function projectY(lat: number): number {
  return ((90 - lat) / 180) * 500;
}

export function WorldMap({ leaders, highlightId, height = 340 }: Props) {
  const highlighted = highlightId ? leaders.find((l) => l.id === highlightId) : undefined;

  return (
    <div className="world-map-wrap">
      <svg
        viewBox="0 0 1000 500"
        className="world-map-svg"
        style={{ maxBlockSize: `${height}px` }}
        role="img"
        aria-label={`World birthplace map showing ${leaders.length} historical figures`}
      >
        <rect width="1000" height="500" fill="var(--surface-map)" rx="12" />
        <g stroke="var(--border-subtle)" strokeWidth="0.8" strokeDasharray="3 4" opacity="0.6">
          <line x1="0" y1="250" x2="1000" y2="250" />
          <line x1="500" y1="0" x2="500" y2="500" />
          <line x1="0" y1="125" x2="1000" y2="125" />
          <line x1="0" y1="375" x2="1000" y2="375" />
          <line x1="250" y1="0" x2="250" y2="500" />
          <line x1="750" y1="0" x2="750" y2="500" />
        </g>

        <g fill="var(--surface-land)" stroke="var(--border-subtle)" strokeWidth="0.9">
          <path d="M120 75L260 65L310 110L275 180L235 205L210 230L170 205L145 160L100 130Z" />
          <path d="M245 245L315 260L355 315L320 405L280 455L260 390L245 310Z" />
          <path d="M460 75L565 70L585 115L540 155L475 155L455 120Z" />
          <path d="M460 175L555 170L605 235L565 365L510 385L480 300L445 235Z" />
          <path d="M585 70L855 80L890 150L825 225L745 245L670 230L610 190L575 140Z" />
          <path d="M780 305L885 305L900 375L825 395L770 355Z" />
        </g>

        <g>
          {leaders.map((l) => {
            const cx = projectX(l.lon);
            const cy = projectY(l.lat);
            const isHighlighted = l.id === highlightId;
            return (
              <Link key={l.id} to={`/leaders/${l.id}/`}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHighlighted ? 6.5 : 2.7}
                  fill={isHighlighted ? 'var(--gold)' : 'var(--accent-bright)'}
                  fillOpacity={isHighlighted ? 1 : 0.7}
                  stroke={isHighlighted ? '#fff' : 'none'}
                  strokeWidth={isHighlighted ? 1.8 : 0}
                >
                  <title>{`${l.name} (${l.years_display}) — ${l.birth_place}`}</title>
                </circle>
              </Link>
            );
          })}
        </g>

        {highlighted && (
          <g pointerEvents="none">
            <circle
              cx={projectX(highlighted.lon)}
              cy={projectY(highlighted.lat)}
              r="14"
              fill="none"
              stroke="var(--gold)"
              strokeWidth="1.5"
              strokeOpacity="0.6"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
