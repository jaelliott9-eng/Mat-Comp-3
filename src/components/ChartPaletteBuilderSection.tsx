import { useMemo, useState } from 'react';
import { BarChart3, Check, Copy, LineChart, PieChart } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  buildChartPaletteComposeKt,
  deriveChartSeriesPalette,
} from '../utils/studioMotionAndSuite';

interface ChartPaletteBuilderSectionProps {
  seedHex: string;
  scheme: M3ColorScheme;
  isDark: boolean;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

type ChartKind = 'bar' | 'line' | 'donut';

const SAMPLE_BARS = [74, 58, 86, 49, 68, 82];
const SAMPLE_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function ChartPaletteBuilderSection({
  seedHex,
  scheme,
  isDark,
  packageName,
  onTriggerSnackbar,
}: ChartPaletteBuilderSectionProps) {
  const [chartKind, setChartKind] = useState<ChartKind>('bar');
  const [seriesCount, setSeriesCount] = useState(5);
  const [highContrast, setHighContrast] = useState(false);
  const [copiedMode, setCopiedMode] = useState<'kt' | 'json' | null>(null);

  const series = useMemo(
    () => deriveChartSeriesPalette(seedHex, scheme, seriesCount, isDark, highContrast),
    [seedHex, scheme, seriesCount, isDark, highContrast],
  );

  const composeCode = useMemo(
    () => buildChartPaletteComposeKt(series, packageName),
    [series, packageName],
  );

  const handleCopy = async (mode: 'kt' | 'json') => {
    const text =
      mode === 'kt'
        ? composeCode
        : JSON.stringify(
            series.map((s) => ({
              label: s.label,
              hex: s.hex,
              source: s.roleSource,
              contrastVsSurface: s.contrastVsSurface,
            })),
            null,
            2,
          );
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard may be restricted
    }
    setCopiedMode(mode);
    onTriggerSnackbar(`Copied chart palette ${mode === 'kt' ? 'Kotlin' : 'JSON'}`);
    window.setTimeout(() => setCopiedMode(null), 1600);
  };

  const donutStops = useMemo(() => {
    const totalWeight = series.reduce((sum, _, i) => sum + SAMPLE_BARS[i % SAMPLE_BARS.length], 0);
    let cursor = 0;
    return series
      .map((s, i) => {
        const share = (SAMPLE_BARS[i % SAMPLE_BARS.length] / totalWeight) * 100;
        const start = cursor;
        cursor += share;
        return `${s.hex} ${start.toFixed(1)}% ${cursor.toFixed(1)}%`;
      })
      .join(', ');
  }, [series]);

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Data Visualization &amp; Chart Palette Builder
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Auto-derived multi-series colors tuned for bar, line, and donut legibility against your theme surface.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-neutral-100 dark:bg-neutral-950 gap-1">
            {(
              [
                { id: 'bar', label: 'Bar', icon: BarChart3 },
                { id: 'line', label: 'Line', icon: LineChart },
                { id: 'donut', label: 'Donut', icon: PieChart },
              ] as { id: ChartKind; label: string; icon: typeof BarChart3 }[]
            ).map((opt) => {
              const Icon = opt.icon;
              const active = chartKind === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setChartKind(opt.id)}
                  className={`m3-spring-fast m3-spring-press inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                      : 'text-neutral-500 dark:text-neutral-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => handleCopy('json')}
            className="m3-spring-fast m3-spring-press inline-flex items-center gap-1 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 cursor-pointer"
          >
            {copiedMode === 'json' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            JSON
          </button>
          <button
            type="button"
            onClick={() => handleCopy('kt')}
            className="m3-spring-fast m3-spring-press inline-flex items-center gap-1 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            {copiedMode === 'kt' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            Copy Kotlin
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <label className="inline-flex items-center gap-2">
          <span className="font-medium text-neutral-600 dark:text-neutral-400">Series Count</span>
          <input
            type="range"
            min={3}
            max={6}
            step={1}
            value={seriesCount}
            onChange={(e) => setSeriesCount(Number(e.target.value))}
            className="w-24 cursor-pointer"
            style={{ accentColor: scheme.primary }}
          />
          <span className="font-mono tabular-nums text-neutral-900 dark:text-neutral-100">{seriesCount}</span>
        </label>

        <button
          type="button"
          aria-pressed={highContrast}
          onClick={() => setHighContrast((v) => !v)}
          className={`m3-spring-fast m3-spring-press px-3 h-8 rounded-lg border text-xs font-medium cursor-pointer ${
            highContrast
              ? 'border-transparent'
              : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
          }`}
          style={highContrast ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer } : undefined}
        >
          High Contrast Boost: {highContrast ? 'On' : 'Off'}
        </button>
      </div>

      {/* Chart Stage + Series Swatches */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div
          className="lg:col-span-7 rounded-2xl border border-black/10 dark:border-white/10 p-5 flex flex-col justify-between min-h-[240px]"
          style={{ backgroundColor: scheme.surfaceContainerLow, color: scheme.onSurface }}
        >
          <div className="flex items-center justify-between text-xs mb-3">
            <span className="font-semibold">
              {chartKind === 'bar'
                ? 'Weekly Engagement Breakdown'
                : chartKind === 'line'
                  ? 'Multi-Series Velocity Trend'
                  : 'Channel Share Distribution'}
            </span>
            <span className="font-mono text-[11px] opacity-70">
              {isDark ? 'Dark' : 'Light'} Surface
            </span>
          </div>

          {chartKind === 'bar' && (
            <div className="flex-1 flex items-end justify-around gap-3 pt-4 pb-2 border-b" style={{ borderColor: scheme.outlineVariant }}>
              {series.map((s, i) => (
                <div key={s.label} className="flex-1 flex flex-col items-center gap-2 max-w-[60px]">
                  <span className="text-[10px] font-mono tabular-nums opacity-75">
                    {SAMPLE_BARS[i]}%
                  </span>
                  <div
                    className="w-full rounded-t-xl m3-spring"
                    style={{
                      height: `${Math.round(SAMPLE_BARS[i] * 1.45)}px`,
                      backgroundColor: s.hex,
                    }}
                  />
                  <span className="text-[11px] font-medium opacity-80">{SAMPLE_LABELS[i]}</span>
                </div>
              ))}
            </div>
          )}

          {chartKind === 'line' && (
            <div className="flex-1 flex items-center justify-center py-2">
              <svg viewBox="0 0 360 150" className="w-full h-40 overflow-visible" aria-label="Multi-series line chart preview">
                {[30, 75, 120].map((y) => (
                  <line
                    key={y}
                    x1="12"
                    x2="348"
                    y1={y}
                    y2={y}
                    stroke={scheme.outlineVariant}
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                ))}
                {series.slice(0, 4).map((s, idx) => {
                  const pts = [
                    [16, 120 - idx * 14],
                    [96, 86 - idx * 11 + (idx % 2) * 18],
                    [180, 96 - idx * 14],
                    [264, 52 + idx * 9],
                    [344, 34 + idx * 15],
                  ];
                  const d = pts.map(([x, y], p) => `${p === 0 ? 'M' : 'L'} ${x} ${Math.max(12, Math.min(134, y))}`).join(' ');
                  return (
                    <g key={s.label}>
                      <path
                        d={d}
                        fill="none"
                        stroke={s.hex}
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="m3-spring"
                      />
                      {pts.map(([x, y], p) => (
                        <circle
                          key={p}
                          cx={x}
                          cy={Math.max(12, Math.min(134, y))}
                          r="4"
                          fill={s.hex}
                          stroke={scheme.surfaceContainerLow}
                          strokeWidth="2"
                        />
                      ))}
                    </g>
                  );
                })}
              </svg>
            </div>
          )}

          {chartKind === 'donut' && (
            <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-6 py-2">
              <div
                className="relative w-36 h-36 rounded-full shrink-0 m3-spring flex items-center justify-center"
                style={{ background: `conic-gradient(${donutStops})` }}
              >
                <div
                  className="w-20 h-20 rounded-full flex flex-col items-center justify-center text-center"
                  style={{ backgroundColor: scheme.surfaceContainerLow }}
                >
                  <span className="text-lg font-bold tabular-nums">{series.length}</span>
                  <span className="text-[10px] opacity-70">Series</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                {series.map((s, i) => (
                  <div key={s.label} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.hex }} />
                    <span className="font-medium truncate">{s.label}</span>
                    <span className="font-mono text-[10px] opacity-70 tabular-nums">{SAMPLE_BARS[i]}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Series Cards */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
          {series.map((s) => (
            <div
              key={s.label}
              className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-[10px] font-bold font-mono"
                  style={{ backgroundColor: s.hex, color: s.onHex }}
                >
                  {s.index + 1}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                    {s.label} · {s.hex}
                  </div>
                  <div className="text-[10px] text-neutral-500 truncate">
                    {s.roleSource} · Hue {s.hue}°
                  </div>
                </div>
              </div>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold tabular-nums shrink-0 ${
                  s.contrastVsSurface >= 3
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                }`}
              >
                {s.contrastVsSurface}:1
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
