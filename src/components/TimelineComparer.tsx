import { useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import {
  computeLifespanOverlap,
  dataset,
  formatOverlapLabel,
  formatYear,
} from '../data/db';
import type { Leader } from '../types';

interface CohortPreset {
  id: string;
  label: string;
  match: (l: Leader) => boolean;
}

const COHORT_PRESETS: CohortPreset[] = [
  {
    id: 'axial',
    label: 'Axial Age (6th–4th c. BCE)',
    match: (l) => l.birth_year >= -620 && l.birth_year <= -360 && l.rank <= 200,
  },
  {
    id: 'renaissance',
    label: 'High Renaissance',
    match: (l) => l.birth_year >= 1445 && l.birth_year <= 1525 && l.rank <= 250,
  },
  {
    id: 'revolutions',
    label: 'Age of Revolutions',
    match: (l) => l.birth_year >= 1720 && l.birth_year <= 1785 && l.rank <= 250,
  },
  {
    id: 'quantum',
    label: 'Quantum & Modern Science',
    match: (l) =>
      l.category_id === 'scientists-inventors' &&
      l.birth_year >= 1865 &&
      l.birth_year <= 1920 &&
      l.rank <= 400,
  },
];

interface Props {
  initialIds?: string[];
  title?: string;
  showPresets?: boolean;
}

export function TimelineComparer({
  initialIds,
  title = 'Historical Lifespan & Overlap Comparer',
  showPresets = false,
}: Props) {
  const defaultIds = useMemo(() => {
    if (initialIds && initialIds.length > 0) {
      return initialIds.filter((id) => dataset.leaders.some((l) => l.id === id)).slice(0, 8);
    }
    return dataset.leaders.filter(COHORT_PRESETS[1].match).slice(0, 6).map((l) => l.id);
  }, [initialIds]);

  const pickerLeaders = useMemo(() => dataset.leaders.slice(0, 250), []);

  const [selectedIds, setSelectedIds] = useState<string[]>(defaultIds);
  const [addCandidate, setAddCandidate] = useState<string>(pickerLeaders[0]?.id ?? '');

  const items: Leader[] = selectedIds
    .map((id) => dataset.leaders.find((l) => l.id === id))
    .filter((l): l is Leader => Boolean(l));

  const anchor = items[0];
  const minYear = items.length > 0 ? Math.min(...items.map((l) => l.birth_year)) : 0;
  const maxYear = items.length > 0 ? Math.max(...items.map((l) => l.death_year)) : 100;
  const rawSpan = Math.max(10, maxYear - minYear);
  const pad = Math.max(5, Math.round(rawSpan * 0.04));
  const axisStart = minYear - pad;
  const axisEnd = maxYear + pad;
  const axisSpan = Math.max(10, axisEnd - axisStart);
  const midYear = Math.round((axisStart + axisEnd) / 2);

  const handleAdd = () => {
    if (!addCandidate || selectedIds.includes(addCandidate) || selectedIds.length >= 8) return;
    setSelectedIds((prev) => [...prev, addCandidate]);
  };

  const handleRemove = (id: string) => {
    if (selectedIds.length <= 2) return;
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  };

  const applyPreset = (preset: CohortPreset) => {
    const matched = dataset.leaders.filter(preset.match).slice(0, 6).map((l) => l.id);
    if (matched.length >= 2) setSelectedIds(matched);
  };

  return (
    <section className="timeline-panel" aria-labelledby="timeline-heading">
      <div className="timeline-header">
        <div>
          <h2 id="timeline-heading">{title}</h2>
          <p className="muted">
            Compare true-scale lifespans (up to 8 figures) and simultaneous years alive relative to the first figure listed.
          </p>
        </div>
        <div className="timeline-controls">
          <label htmlFor="timeline-add-select" className="visually-hidden">
            Add historical figure to lifespan comparison
          </label>
          <select
            id="timeline-add-select"
            value={addCandidate}
            onChange={(e) => setAddCandidate(e.target.value)}
            className="select-control"
          >
            {pickerLeaders.map((l) => (
              <option key={l.id} value={l.id}>
                #{l.rank} {l.name} ({l.years_display})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleAdd}
            disabled={selectedIds.length >= 8 || selectedIds.includes(addCandidate)}
            className="btn-secondary"
          >
            + Add
          </button>
        </div>
      </div>

      {showPresets && (
        <div className="pill-rail" aria-label="Historical cohort presets">
          {COHORT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="filter-pill"
              onClick={() => applyPreset(preset)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}

      <div className="timeline-stage" role="region" aria-label="Chronological lifespan comparison">
        <div className="timeline-axis-row" aria-hidden="true">
          <span className="timeline-axis-spacer" />
          <div className="timeline-axis-ticks">
            <span>{formatYear(axisStart)}</span>
            <span>{formatYear(midYear)}</span>
            <span>{formatYear(axisEnd)}</span>
          </div>
          <span className="timeline-axis-spacer-end" />
        </div>

        <div className="timeline-rows">
          {items.map((leader, idx) => {
            const leftPct = Math.max(0, Math.min(98, ((leader.birth_year - axisStart) / axisSpan) * 100));
            const widthPct = Math.max(2, ((leader.death_year - leader.birth_year) / axisSpan) * 100);
            const overlap = idx > 0 && anchor ? computeLifespanOverlap(anchor, leader) : null;
            const overlapClass =
              overlap === null
                ? 'overlap-pill anchor'
                : overlap > 0
                ? 'overlap-pill live'
                : 'overlap-pill apart';

            return (
              <div key={leader.id} className="timeline-row">
                <div className="timeline-label">
                  <Link to={`/leaders/${leader.id}/`} className="timeline-name">
                    {leader.name}
                  </Link>
                  <span className="timeline-dates">
                    {leader.years_display} &middot; {leader.lifespan_years} yrs
                  </span>
                </div>

                <div className="timeline-track">
                  <div
                    className={idx === 0 ? 'timeline-bar anchor' : 'timeline-bar'}
                    style={
                      {
                        '--bar-start': `${leftPct}%`,
                        '--bar-width': `${Math.min(100 - leftPct, widthPct)}%`,
                      } as CSSProperties
                    }
                    title={`${leader.name}: ${leader.years_display} (${leader.lifespan_years} yrs)`}
                  />
                </div>

                <div className="timeline-row-meta">
                  <span className={overlapClass}>
                    {idx === 0 ? 'Reference' : formatOverlapLabel(overlap!)}
                  </span>
                  {selectedIds.length > 2 && (
                    <button
                      type="button"
                      className="timeline-remove"
                      onClick={() => handleRemove(leader.id)}
                      aria-label={`Remove ${leader.name} from timeline`}
                    >
                      &times;
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
