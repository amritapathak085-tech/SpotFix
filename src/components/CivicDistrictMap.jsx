import { useState } from 'react';
import { DISTRICTS } from '../data/sampleIssues';

const STATUS_PIN_COLORS = {
  Reported: '#38BDF8',
  'In Review': '#22D3EE',
  Dispatched: '#F59E0B',
  Resolved: '#10B981',
};

const DISTRICT_ZONES = [
  { name: 'D2 Northgate', x: 50, y: 18, full: DISTRICTS[1] },
  { name: 'D6 Westridge', x: 18, y: 38, full: DISTRICTS[5] },
  { name: 'D1 Civic Center', x: 50, y: 50, full: DISTRICTS[0] },
  { name: 'D4 Elmwood', x: 68, y: 38, full: DISTRICTS[3] },
  { name: 'D3 Harborfront', x: 28, y: 74, full: DISTRICTS[2] },
  { name: 'D5 Eastside', x: 78, y: 66, full: DISTRICTS[4] },
];

export function deriveDistrictFromCoords(x, y) {
  let closest = DISTRICT_ZONES[0];
  let bestDist = Infinity;
  for (const z of DISTRICT_ZONES) {
    const d = Math.hypot(x - z.x, y - z.y);
    if (d < bestDist) {
      bestDist = d;
      closest = z;
    }
  }
  return closest.full;
}

export default function CivicDistrictMap({
  mode = 'explore',
  issues = [],
  selectedIssueId = null,
  onSelectIssue,
  pickerCoords = null,
  onPickLocation,
  heightClass = 'h-[380px]',
}) {
  const [hoveredId, setHoveredId] = useState(null);

  const handleCanvasClick = (event) => {
    if (mode !== 'picker' || !onPickLocation) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.round(
      Math.min(94, Math.max(6, ((event.clientX - rect.left) / rect.width) * 100))
    );
    const y = Math.round(
      Math.min(92, Math.max(8, ((event.clientY - rect.top) / rect.height) * 100))
    );
    onPickLocation({
      x,
      y,
      district: deriveDistrictFromCoords(x, y),
    });
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#0A1324]">
      <div
        onClick={handleCanvasClick}
        role={mode === 'picker' ? 'button' : 'region'}
        tabIndex={mode === 'picker' ? 0 : undefined}
        aria-label={
          mode === 'picker'
            ? 'Interactive city sector map. Click to set issue coordinates.'
            : 'Municipal district issue map'
        }
        onKeyDown={(e) => {
          if (mode === 'picker' && (e.key === 'Enter' || e.key === ' ') && onPickLocation) {
            e.preventDefault();
            onPickLocation({ x: 50, y: 50, district: DISTRICTS[0] });
          }
        }}
        className={`relative w-full select-none overflow-hidden ${heightClass} ${
          mode === 'picker' ? 'cursor-crosshair' : ''
        }`}
      >
        {/* Architectural Urban Sector SVG Grid */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <pattern id="civicGrid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path
                d="M 10 0 L 0 0 0 10"
                fill="none"
                stroke="rgba(148,163,184,0.08)"
                strokeWidth="0.25"
              />
            </pattern>
          </defs>
          <rect width="100" height="100" fill="#091223" />
          <rect width="100" height="100" fill="url(#civicGrid)" />

          {/* Harbor / Waterway Corridor */}
          <path
            d="M 0 82 Q 26 76 48 86 T 100 79 L 100 100 L 0 100 Z"
            fill="rgba(6, 182, 212, 0.08)"
          />
          <path
            d="M 0 82 Q 26 76 48 86 T 100 79"
            fill="none"
            stroke="rgba(34, 211, 238, 0.25)"
            strokeWidth="0.4"
          />

          {/* Major Municipal Corridors */}
          <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(148,163,184,0.2)" strokeWidth="0.55" />
          <line x1="50" y1="0" x2="50" y2="100" stroke="rgba(148,163,184,0.2)" strokeWidth="0.55" />
          <line x1="12" y1="22" x2="88" y2="70" stroke="rgba(148,163,184,0.12)" strokeWidth="0.4" />
          <line x1="20" y1="78" x2="78" y2="14" stroke="rgba(148,163,184,0.12)" strokeWidth="0.4" />
          <circle
            cx="50"
            cy="50"
            r="16"
            fill="none"
            stroke="rgba(34,211,238,0.15)"
            strokeWidth="0.35"
            strokeDasharray="1.5 1.5"
          />
        </svg>

        {/* District Labels */}
        {DISTRICT_ZONES.map((zone) => (
          <div
            key={zone.name}
            style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-[10px] font-medium tracking-wide text-slate-500/90 whitespace-nowrap"
          >
            {zone.name}
          </div>
        ))}

        {/* Issue Pins (Explore & Single Modes) */}
        {mode !== 'picker' &&
          issues.map((issue) => {
            const isSelected = issue.id === selectedIssueId;
            const isHovered = issue.id === hoveredId;
            const color = STATUS_PIN_COLORS[issue.status] || '#38BDF8';

            return (
              <button
                key={issue.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onSelectIssue) onSelectIssue(issue);
                }}
                onMouseEnter={() => setHoveredId(issue.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  left: `${issue.coordinates.x}%`,
                  top: `${issue.coordinates.y}%`,
                }}
                aria-label={`${issue.id}: ${issue.title} (${issue.status})`}
                className="group absolute -translate-x-1/2 -translate-y-1/2 p-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-full"
              >
                <span
                  style={{ backgroundColor: color }}
                  className={`block rounded-full border-2 border-[#070D19] transition-transform duration-150 ${
                    isSelected
                      ? 'h-4.5 w-4.5 scale-125 ring-4 ring-cyan-400/35'
                      : 'h-3.5 w-3.5 group-hover:scale-125'
                  }`}
                />
                {(isSelected || isHovered) && (
                  <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md border border-slate-700 bg-[#070D19]/95 px-2.5 py-1 text-[11px] font-medium text-slate-100 shadow-lg">
                    <span className="font-mono text-cyan-300">{issue.id}</span> · {issue.address}
                  </span>
                )}
              </button>
            );
          })}

        {/* Picker Pin */}
        {mode === 'picker' && pickerCoords && (
          <div
            style={{ left: `${pickerCoords.x}%`, top: `${pickerCoords.y}%` }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-full"
          >
            <div className="flex flex-col items-center">
              <div className="rounded-md border border-cyan-400/50 bg-[#070D19]/95 px-2 py-0.5 font-mono text-[11px] text-cyan-200 whitespace-nowrap">
                Pin ({pickerCoords.x}, {pickerCoords.y})
              </div>
              <div className="mt-1 h-4 w-4 rounded-full border-2 border-[#070D19] bg-cyan-400 ring-4 ring-cyan-400/30" />
            </div>
          </div>
        )}
      </div>

      {/* Clean Map Legend Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 bg-[#08101F] px-4 py-2.5 text-xs text-slate-400">
        {mode === 'picker' ? (
          <span>Click anywhere on the sector grid to place the incident pin.</span>
        ) : (
          <div className="flex flex-wrap items-center gap-4">
            {Object.entries(STATUS_PIN_COLORS).map(([label, hex]) => (
              <span key={label} className="inline-flex items-center gap-1.5">
                <span
                  style={{ backgroundColor: hex }}
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  aria-hidden="true"
                />
                <span>{label}</span>
              </span>
            ))}
          </div>
        )}
        <span className="font-mono text-[11px] text-slate-500 tabular-nums">
          {mode === 'picker' && pickerCoords
            ? `Sector ${pickerCoords.x}E / ${pickerCoords.y}N`
            : `${issues.length} mapped ${issues.length === 1 ? 'record' : 'records'}`}
        </span>
      </div>
    </div>
  );
}
