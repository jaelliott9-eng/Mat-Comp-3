import { useState } from 'react';
import { Eye, Moon, Sun } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface ReadabilityGlareLabSectionProps {
  scheme: M3ColorScheme;
}

type EnvironmentMode = 'normal' | 'sunlight' | 'dim-night' | 'warm-lens';

export function ReadabilityGlareLabSection({
  scheme,
}: ReadabilityGlareLabSectionProps) {
  const [env, setEnv] = useState<EnvironmentMode>('sunlight');
  const [lineHeight, setLineHeight] = useState(1.55);
  const [trackingPx, setTrackingPx] = useState(0.2);

  const filterStyle =
    env === 'sunlight'
      ? 'brightness(1.18) contrast(0.76) saturate(0.85)'
      : env === 'dim-night'
        ? 'brightness(0.42) contrast(0.95)'
        : env === 'warm-lens'
          ? 'sepia(0.38) saturate(0.92) contrast(0.92)'
          : 'none';

  const statusLabel =
    env === 'sunlight'
      ? 'Direct Sunlight Glare'
      : env === 'dim-night'
        ? '10% Bedtime Brightness'
        : env === 'warm-lens'
          ? 'Aging-Eye Warm Tint'
          : 'Balanced Indoor';

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sun className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Outdoor Glare, Dim-Screen &amp; Readability Lab
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Stress-test body legibility under direct sunlight, dim nighttime viewing, warm lens aging, and relaxed line spacing.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'normal', label: 'Indoor', icon: Eye },
              { id: 'sunlight', label: 'Sunlight', icon: Sun },
              { id: 'dim-night', label: 'Dim 10%', icon: Moon },
              { id: 'warm-lens', label: 'Warm Tint', icon: Eye },
            ] as { id: EnvironmentMode; label: string; icon: typeof Eye }[]
          ).map((opt) => {
            const active = env === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setEnv(opt.id)}
                className={`m3-spring-fast m3-spring-press px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                  active
                    ? 'border-transparent'
                    : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                }`}
                style={active ? { backgroundColor: scheme.primary, color: scheme.onPrimary } : undefined}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div
          className="lg:col-span-7 relative rounded-2xl p-5 border border-black/10 dark:border-white/10 overflow-hidden m3-spring"
          style={{
            backgroundColor: scheme.surfaceContainerLow,
            color: scheme.onSurface,
            filter: filterStyle,
          }}
        >
          {env === 'sunlight' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(125deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.08) 45%, rgba(255,255,255,0.28) 100%)',
              }}
            />
          )}
          <div className="relative z-10 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono opacity-75">
              <span>{statusLabel}</span>
              <span>
                LH {lineHeight.toFixed(2)} · Track +{trackingPx.toFixed(1)}px
              </span>
            </div>
            <h3 className="font-display text-lg font-bold">
              Field Readability Check
            </h3>
            <p
              className="text-sm"
              style={{ lineHeight, letterSpacing: `${trackingPx}px` }}
            >
              Clear visual hierarchy should survive bright outdoor glare, late-night dim screens, and warm-tinted vision without sacrificing comfort or speed of scanning.
            </p>
            <div className="pt-2 flex gap-2">
              <span
                className="px-3 py-1 rounded-full text-xs font-semibold"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                Primary CTA
              </span>
              <span
                className="px-3 py-1 rounded-full text-xs font-medium"
                style={{ backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer }}
              >
                Secondary Chip
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3 text-xs">
          <label className="block space-y-1">
            <div className="flex justify-between">
              <span className="font-medium text-neutral-600 dark:text-neutral-400">Line Height</span>
              <span className="font-mono tabular-nums">{lineHeight.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={1.2}
              max={2.0}
              step={0.05}
              value={lineHeight}
              onChange={(e) => setLineHeight(Number(e.target.value))}
              className="w-full cursor-pointer"
              style={{ accentColor: scheme.primary }}
            />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between">
              <span className="font-medium text-neutral-600 dark:text-neutral-400">Letter Spacing</span>
              <span className="font-mono tabular-nums">+{trackingPx.toFixed(1)}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={1.4}
              step={0.1}
              value={trackingPx}
              onChange={(e) => setTrackingPx(Number(e.target.value))}
              className="w-full cursor-pointer"
              style={{ accentColor: scheme.primary }}
            />
          </label>
        </div>
      </div>
    </section>
  );
}
