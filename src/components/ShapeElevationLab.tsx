import { useMemo, useState } from 'react';
import { Check, Copy, Layers, Play } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  DEFAULT_SHAPE_ELEVATION_CONFIG,
  ELEVATION_LEVELS_DP,
  ElevationLevelDp,
  ShapeElevationConfig,
  buildCutCornerClipPath,
  computeTonalElevationHex,
  generateExpressiveShapesKotlin,
  getElevationTintPercent,
} from '../utils/expressiveLabs';

interface ShapeElevationLabProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

export function ShapeElevationLab({ scheme, onTriggerSnackbar }: ShapeElevationLabProps) {
  const [config, setConfig] = useState<ShapeElevationConfig>(DEFAULT_SHAPE_ELEVATION_CONFIG);
  const [morphed, setMorphed] = useState(false);
  const [copied, setCopied] = useState(false);

  const kotlinCode = useMemo(() => generateExpressiveShapesKotlin(config), [config]);

  const shapeStyleFor = (dp: number): React.CSSProperties =>
    config.cornerFamily === 'cut'
      ? { clipPath: buildCutCornerClipPath(dp), borderRadius: 0 }
      : { borderRadius: `${dp}px` };

  const activeMorphDp = morphed ? config.extraLargeDp : config.mediumDp;
  const activeMorphBg = computeTonalElevationHex(scheme.surface, scheme.primary, config.elevationDp);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(kotlinCode);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar('Copied Shapes.kt expressive snippet');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      aria-label="M3 Expressive Shape and Elevation Lab"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <Layers className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Expressive Shape &amp; Elevation Lab
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Compare rounded vs cut corners, preview live corner morphing, and inspect M3 tonal elevation (0dp–12dp).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
            {(['rounded', 'cut'] as const).map((fam) => {
              const active = config.cornerFamily === fam;
              return (
                <button
                  key={fam}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setConfig({ ...config, cornerFamily: fam })}
                  className={`px-2.5 py-1 text-xs font-medium capitalize rounded-md cursor-pointer ${
                    active ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs' : 'text-neutral-500'
                  }`}
                >
                  {fam}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            Copy Shapes.kt
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Controls */}
        <div className="lg:col-span-5 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              [
                { key: 'smallDp', label: 'Small', max: 20 },
                { key: 'mediumDp', label: 'Medium', max: 28 },
                { key: 'largeDp', label: 'Large', max: 32 },
                { key: 'extraLargeDp', label: 'Extra Large', max: 36 },
              ] as const
            ).map((s) => (
              <div key={s.key} className="space-y-1">
                <div className="flex justify-between text-[11px] font-mono text-neutral-600 dark:text-neutral-400">
                  <span>{s.label}</span>
                  <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                    {config[s.key]}dp
                  </span>
                </div>
                <input
                  type="range"
                  aria-label={`${s.label} corner radius`}
                  min={0}
                  max={s.max}
                  step={2}
                  value={config[s.key]}
                  onChange={(e) => setConfig({ ...config, [s.key]: Number(e.target.value) })}
                  className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
                />
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] font-mono text-neutral-600 dark:text-neutral-400">
              <span>Morph Duration</span>
              <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                {config.morphDurationMs}ms
              </span>
            </div>
            <input
              type="range"
              aria-label="Corner morph duration"
              min={120}
              max={600}
              step={20}
              value={config.morphDurationMs}
              onChange={(e) => setConfig({ ...config, morphDurationMs: Number(e.target.value) })}
              className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
              Active Tonal Elevation
            </span>
            <div className="grid grid-cols-6 gap-1.5">
              {ELEVATION_LEVELS_DP.map((dp: ElevationLevelDp) => {
                const active = config.elevationDp === dp;
                return (
                  <button
                    key={dp}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setConfig({ ...config, elevationDp: dp })}
                    className={`h-8 text-[11px] font-mono rounded-lg border cursor-pointer ${
                      active
                        ? 'border-transparent font-semibold'
                        : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                    }`}
                    style={
                      active ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer } : undefined
                    }
                  >
                    {dp}dp
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Morph Trigger */}
          <button
            type="button"
            onClick={() => setMorphed((m) => !m)}
            className="w-full h-9 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            {morphed
              ? `Morph Back to Medium (${config.mediumDp}dp)`
              : `Morph to Extra Large (${config.extraLargeDp}dp)`}
          </button>
        </div>

        {/* Live Previews */}
        <div className="lg:col-span-7 space-y-4">
          {/* Interactive Morphing Card */}
          <div
            className="p-5 flex flex-wrap items-center justify-between gap-4 border border-black/10 dark:border-white/10"
            onClick={() => setMorphed((m) => !m)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setMorphed((m) => !m);
              }
            }}
            style={{
              backgroundColor: activeMorphBg,
              color: scheme.onSurface,
              transition: `border-radius ${config.morphDurationMs}ms ease, clip-path ${config.morphDurationMs}ms ease, background-color 200ms ease`,
              cursor: 'pointer',
              ...shapeStyleFor(activeMorphDp),
            }}
          >
            <div className="space-y-1">
              <div className="text-[10px] font-mono uppercase tracking-wider opacity-70">
                {config.cornerFamily === 'cut' ? 'CutCornerShape' : 'RoundedCornerShape'} · {config.elevationDp}dp (+{getElevationTintPercent(config.elevationDp)}% primary tint)
              </div>
              <div className="text-sm font-semibold">
                Tap to Morph Surface ({activeMorphDp}dp)
              </div>
              <div className="text-xs opacity-75">
                Blended Hex: <span className="font-mono">{activeMorphBg}</span>
              </div>
            </div>
            <div
              className="px-4 h-9 inline-flex items-center text-xs font-semibold shrink-0"
              style={{
                backgroundColor: scheme.primary,
                color: scheme.onPrimary,
                ...shapeStyleFor(config.smallDp),
                transition: `border-radius ${config.morphDurationMs}ms ease`,
              }}
            >
              Small ({config.smallDp}dp)
            </div>
          </div>

          {/* 0dp - 12dp Tonal Elevation Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
            {ELEVATION_LEVELS_DP.map((dp) => {
              const hex = computeTonalElevationHex(scheme.surface, scheme.primary, dp);
              const selected = config.elevationDp === dp;
              return (
                <button
                  key={dp}
                  type="button"
                  onClick={() => setConfig({ ...config, elevationDp: dp })}
                  className={`p-3 text-left border transition-all cursor-pointer ${
                    selected
                      ? 'ring-2 ring-offset-1 ring-neutral-900 dark:ring-white border-transparent'
                      : 'border-black/10 dark:border-white/10'
                  }`}
                  style={{
                    backgroundColor: hex,
                    color: scheme.onSurface,
                    ...shapeStyleFor(config.mediumDp),
                  }}
                >
                  <div className="text-xs font-mono font-bold">{dp}dp</div>
                  <div className="text-[10px] font-mono opacity-75">+{getElevationTintPercent(dp)}%</div>
                  <div className="text-[10px] font-mono opacity-65 mt-1 truncate">{hex}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-52">
        <code>{kotlinCode}</code>
      </pre>
    </section>
  );
}
