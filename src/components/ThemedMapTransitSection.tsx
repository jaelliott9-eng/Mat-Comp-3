import { useState } from 'react';
import { ChevronUp, Clock, Map as MapIcon, Navigation, Train } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface ThemedMapTransitSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

type TransitMode = 'drive' | 'transit' | 'walk';

const MODE_META: Record<
  TransitMode,
  { label: string; eta: string; distance: string; summary: string }
> = {
  drive: {
    label: 'Drive',
    eta: '14 min',
    distance: '4.2 mi',
    summary: 'Light traffic via Embarcadero Blvd',
  },
  transit: {
    label: 'Transit',
    eta: '22 min',
    distance: '3 stops',
    summary: 'Line M Express arriving in 4 min',
  },
  walk: {
    label: 'Walk',
    eta: '38 min',
    distance: '1.9 mi',
    summary: 'Mostly flat · waterfront path',
  },
};

export function ThemedMapTransitSection({
  scheme,
  onTriggerSnackbar,
}: ThemedMapTransitSectionProps) {
  const [mode, setMode] = useState<TransitMode>('drive');
  const [expanded, setExpanded] = useState(true);
  const meta = MODE_META[mode];

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MapIcon className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Themed Map &amp; Transit Sheet Preview
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Stylized vector map tinted to your active Material 3 surfaces, route polyline, ETA pill, and expandable bottom sheet.
            </p>
          </div>
        </div>
        <div className="inline-flex p-1 rounded-xl bg-neutral-100 dark:bg-neutral-950 gap-1 text-xs">
          {(['drive', 'transit', 'walk'] as TransitMode[]).map((id) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(id)}
                className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
                  active ? 'bg-white dark:bg-neutral-800 shadow-xs' : 'text-neutral-500'
                }`}
              >
                {MODE_META[id].label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="relative h-80 rounded-2xl overflow-hidden border border-black/10 dark:border-white/10"
        style={{ backgroundColor: scheme.surfaceContainer }}
      >
        {/* Stylized Vector Map SVG */}
        <svg
          viewBox="0 0 600 320"
          className="absolute inset-0 w-full h-full"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          {/* Water */}
          <path
            d="M0 0 L170 0 Q145 90 190 165 Q230 230 140 320 L0 320 Z"
            fill={scheme.primaryContainer}
            opacity="0.45"
          />
          {/* Parks */}
          <rect x="330" y="34" width="120" height="72" rx="18" fill={scheme.tertiaryContainer} opacity="0.55" />
          <rect x="440" y="180" width="110" height="90" rx="22" fill={scheme.secondaryContainer} opacity="0.5" />
          {/* Street Grid */}
          <g stroke={scheme.surfaceContainerLowest} strokeWidth="6" strokeLinecap="round" opacity="0.85">
            <line x1="120" y1="68" x2="600" y2="68" />
            <line x1="160" y1="148" x2="600" y2="148" />
            <line x1="120" y1="226" x2="600" y2="226" />
            <line x1="250" y1="0" x2="250" y2="320" />
            <line x1="380" y1="0" x2="380" y2="320" />
            <line x1="500" y1="0" x2="500" y2="320" />
          </g>
          {/* Active Route Polyline */}
          <path
            d={
              mode === 'drive'
                ? 'M210 218 L250 218 L250 148 L380 148 L380 68 L482 68'
                : mode === 'transit'
                  ? 'M210 218 L380 218 L380 68 L482 68'
                  : 'M210 218 L250 148 L380 110 L482 68'
            }
            fill="none"
            stroke={scheme.primary}
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={mode === 'walk' ? '2 14' : undefined}
          />
          {/* Origin Marker */}
          <circle cx="210" cy="218" r="14" fill={scheme.primary} opacity="0.22" />
          <circle cx="210" cy="218" r="7" fill={scheme.primary} stroke={scheme.surfaceContainerLowest} strokeWidth="3" />
          {/* Destination Pin */}
          <circle cx="482" cy="68" r="11" fill={scheme.tertiary} stroke={scheme.surfaceContainerLowest} strokeWidth="3" />
        </svg>

        {/* Floating ETA Pill */}
        <div
          className="absolute top-3 left-3 px-3 py-1.5 rounded-full shadow-md flex items-center gap-2 text-xs font-semibold"
          style={{
            backgroundColor: scheme.surfaceContainerLowest,
            color: scheme.onSurface,
          }}
        >
          <Clock className="w-3.5 h-3.5" style={{ color: scheme.primary }} />
          <span className="tabular-nums">{meta.eta}</span>
          <span className="opacity-60 font-normal">· {meta.distance}</span>
        </div>

        {/* Floating Recenter Button */}
        <button
          type="button"
          aria-label="Recenter map route"
          onClick={() => onTriggerSnackbar('Map camera centered on active route')}
          className="m3-spring-fast m3-spring-press absolute top-3 right-3 w-10 h-10 rounded-xl shadow-md flex items-center justify-center cursor-pointer"
          style={{
            backgroundColor: scheme.primaryContainer,
            color: scheme.onPrimaryContainer,
          }}
        >
          <Navigation className="w-4 h-4" />
        </button>

        {/* Expandable Bottom Sheet */}
        <div
          className="m3-spring absolute inset-x-3 bottom-3 rounded-2xl shadow-lg border border-black/10 dark:border-white/10 p-3.5"
          style={{
            backgroundColor: scheme.surfaceContainerHigh,
            color: scheme.onSurface,
          }}
        >
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="w-full flex flex-col items-center gap-2 cursor-pointer"
          >
            <span
              className="w-9 h-1 rounded-full opacity-40"
              style={{ backgroundColor: scheme.onSurfaceVariant }}
            />
            <div className="w-full flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-left min-w-0">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: scheme.primary,
                    color: scheme.onPrimary,
                  }}
                >
                  {mode === 'transit' ? (
                    <Train className="w-4 h-4" />
                  ) : (
                    <Navigation className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">
                    Ferry Building · {meta.eta}
                  </div>
                  <div className="text-[11px] opacity-75 truncate">{meta.summary}</div>
                </div>
              </div>
              <ChevronUp
                className="w-4 h-4 shrink-0 m3-spring"
                style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
              />
            </div>
          </button>

          {expanded && (
            <div className="pt-3 mt-3 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-2">
              <span className="text-[11px] opacity-75">
                Arrival 10:59 AM · {meta.distance}
              </span>
              <button
                type="button"
                onClick={() => onTriggerSnackbar(`Started ${meta.label.toLowerCase()} navigation`)}
                className="m3-spring-fast m3-spring-press px-3.5 h-8 rounded-full text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                Start
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
