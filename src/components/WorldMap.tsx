import { geoCircle, geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import countriesTopo from 'world-atlas/countries-110m.json';
import type { Leader } from '../types';

const W = 880;
const H = 430;

const topo = countriesTopo as unknown as Topology<{
  countries: GeometryCollection;
  land: GeometryCollection;
}>;
const worldLand = feature(topo, topo.objects.land);
const countryBorders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
const graticule = geoGraticule10();

function formatCoords(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${ns}, ${Math.abs(lon).toFixed(4)}° ${ew}`;
}

interface Props {
  leaders: Leader[];
  highlightId?: string;
  height?: number;
  defaultZoom?: boolean;
  showToolbar?: boolean;
  showLocalityList?: boolean;
}

export function WorldMap({
  leaders,
  highlightId,
  height = 400,
  defaultZoom = Boolean(highlightId),
  showToolbar = true,
  showLocalityList = false,
}: Props) {
  const highlighted = useMemo(
    () => (highlightId ? leaders.find((l) => l.id === highlightId) : undefined),
    [leaders, highlightId]
  );

  const canZoom = Boolean(highlighted || (leaders.length > 0 && leaders.length < 400));
  const [zoom, setZoom] = useState(defaultZoom && canZoom);

  const uid = useId().replace(/:/g, '');
  const frameClipId = `ld-frame-${uid}`;
  const landClipId = `ld-land-${uid}`;

  const { path, project, isZoomed } = useMemo(() => {
    const projection = geoNaturalEarth1();
    let zoomed = false;

    if (zoom && highlighted) {
      const latPad = 12;
      const lonPad = 21;
      const s = Math.max(-82, highlighted.lat - latPad);
      const n = Math.min(82, highlighted.lat + latPad);
      const w = Math.max(-178, highlighted.lon - lonPad);
      const e = Math.min(178, highlighted.lon + lonPad);
      projection.fitExtent(
        [
          [26, 26],
          [W - 26, H - 26],
        ],
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'MultiPoint',
            coordinates: [
              [w, s],
              [e, n],
              [w, n],
              [e, s],
            ],
          },
        }
      );
      zoomed = true;
    } else if (zoom && leaders.length > 0) {
      const lats = leaders.map((l) => l.lat);
      const lons = leaders.map((l) => l.lon);
      const lonSpan = Math.max(...lons) - Math.min(...lons);
      if (lonSpan < 200) {
        const latPad = Math.max(8, (Math.max(...lats) - Math.min(...lats)) * 0.16);
        const lonPad = Math.max(12, lonSpan * 0.16);
        const s = Math.max(-82, Math.min(...lats) - latPad);
        const n = Math.min(82, Math.max(...lats) + latPad);
        const w = Math.max(-178, Math.min(...lons) - lonPad);
        const e = Math.min(178, Math.max(...lons) + lonPad);
        projection.fitExtent(
          [
            [28, 28],
            [W - 28, H - 28],
          ],
          {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'MultiPoint',
              coordinates: [
                [w, s],
                [e, n],
                [w, n],
                [e, s],
              ],
            },
          }
        );
        zoomed = true;
      } else {
        projection.fitExtent(
          [
            [8, 8],
            [W - 8, H - 8],
          ],
          { type: 'Sphere' }
        );
      }
    } else {
      projection.fitExtent(
        [
          [8, 8],
          [W - 8, H - 8],
        ],
        { type: 'Sphere' }
      );
    }

    return {
      path: geoPath(projection),
      project: (lon: number, lat: number) => projection([lon, lat]),
      isZoomed: zoomed,
    };
  }, [zoom, highlighted, leaders]);

  const landPath = path(worldLand) ?? '';
  const bordersPath = path(countryBorders) ?? '';
  const spherePath = path({ type: 'Sphere' }) ?? '';
  const graticulePath = path(graticule) ?? '';

  const rangePath = useMemo(() => {
    if (!highlighted) return '';
    const circle = geoCircle().center([highlighted.lon, highlighted.lat]).radius(4.5).precision(3)();
    return path(circle) ?? '';
  }, [highlighted, path]);

  const visiblePeers = useMemo(() => {
    const out: Array<{ item: Leader; x: number; y: number }> = [];
    for (const l of leaders) {
      if (l.id === highlightId) continue;
      const xy = project(l.lon, l.lat);
      if (!xy) continue;
      const [x, y] = xy;
      if (isZoomed && (x < -16 || x > W + 16 || y < -16 || y > H + 16)) continue;
      out.push({ item: l, x, y });
    }
    return out;
  }, [leaders, highlightId, project, isZoomed]);

  const highlightedXY = highlighted ? project(highlighted.lon, highlighted.lat) : null;
  const osmUrl = highlighted
    ? `https://www.openstreetmap.org/?mlat=${highlighted.lat}&mlon=${highlighted.lon}#map=10/${highlighted.lat}/${highlighted.lon}`
    : '';

  return (
    <div className="world-map-wrap">
      {showToolbar && canZoom && (
        <div className="map-toolbar">
          <button
            type="button"
            className={!zoom ? 'on' : ''}
            onClick={() => setZoom(false)}
          >
            World view
          </button>
          <button
            type="button"
            className={zoom ? 'on' : ''}
            onClick={() => setZoom(true)}
          >
            Zoom to region
          </button>
          {highlighted && (
            <span className="map-toolbar-meta muted">
              {visiblePeers.length.toLocaleString()} nearby / mapped {visiblePeers.length === 1 ? 'figure' : 'figures'}
            </span>
          )}
        </div>
      )}

      <div className="map-frame">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="world-map-svg"
          style={{ maxBlockSize: `${height}px` }}
          role="img"
          aria-label={
            highlighted
              ? `Natural Earth birthplace map showing ${highlighted.name} (${highlighted.birth_place})`
              : `Natural Earth world birthplace map showing ${leaders.length} historical figures`
          }
        >
          <defs>
            <clipPath id={frameClipId}>
              <rect width={W} height={H} rx={10} />
            </clipPath>
            <clipPath id={landClipId}>
              <path d={landPath} />
            </clipPath>
          </defs>

          <g clipPath={`url(#${frameClipId})`}>
            <rect className="map-ocean" width={W} height={H} />
            <path className="map-sphere" d={spherePath} />
            <path className="map-graticule" d={graticulePath} />
            <path className="map-land" d={landPath} />
            <path className="map-borders" d={bordersPath} />

            {rangePath && (
              <g className="map-range" clipPath={`url(#${landClipId})`}>
                <path d={rangePath} />
                <title>Approximate historical origin sphere (~500 km radius)</title>
              </g>
            )}

            <g>
              {visiblePeers.map(({ item: l, x, y }) => (
                <Link key={l.id} to={`/leaders/${l.id}/`}>
                  <circle
                    className="map-pin-peer"
                    cx={x}
                    cy={y}
                    r={isZoomed ? 3.4 : 2.3}
                  >
                    <title>{`${l.name} (${l.years_display}) — ${l.birth_place}`}</title>
                  </circle>
                </Link>
              ))}
            </g>

            {highlighted && highlightedXY && (
              <g transform={`translate(${highlightedXY[0]},${highlightedXY[1]})`}>
                <circle className="map-pin-ring" r={15} />
                <circle className="map-pin-ring-inner" r={9.5} />
                <circle className="map-pin-active" r={5.8}>
                  <title>{`${highlighted.name} (${highlighted.years_display}) — ${highlighted.birth_place}`}</title>
                </circle>
              </g>
            )}
          </g>
        </svg>
      </div>

      {showLocalityList && highlighted && (
        <ul className="map-locality-list">
          <li>
            <span className="map-dot" aria-hidden="true" />
            <strong>{highlighted.birth_place}</strong>
            <span className="muted">
              {' '}
              &middot; <Link to={`/countries/${highlighted.country_id}/`}>{highlighted.country_name}</Link>
            </span>
            <span className="map-site-tag">{formatCoords(highlighted.lat, highlighted.lon)}</span>
            <p className="muted map-locality-note">
              <span>{highlighted.polity}</span>
              <span> &middot; {highlighted.active_period}</span>
              <span> &middot; </span>
              <a href={osmUrl} target="_blank" rel="noreferrer">
                OpenStreetMap &nearr;
              </a>
            </p>
          </li>
        </ul>
      )}
    </div>
  );
}
