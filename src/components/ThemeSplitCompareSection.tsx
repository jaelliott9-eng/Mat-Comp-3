import { useMemo, useState } from 'react';
import { Bell, Columns2, Heart, Play, Sparkles } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  SPLIT_COMPARE_TARGETS,
  SplitCompareTargetId,
  computeCompareScheme,
} from '../utils/studioRemixPack';

interface ThemeSplitCompareSectionProps {
  scheme: M3ColorScheme;
  seedHex: string;
  isDark: boolean;
}

function MiniPreviewCanvas({
  palette,
  label,
}: {
  palette: M3ColorScheme;
  label: string;
}) {
  return (
    <div
      className="w-full h-full p-5 flex flex-col justify-between gap-4 select-none"
      style={{ backgroundColor: palette.surface, color: palette.onSurface }}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className="px-2.5 py-1 rounded-full text-[11px] font-semibold"
          style={{
            backgroundColor: palette.secondaryContainer,
            color: palette.onSecondaryContainer,
          }}
        >
          {label}
        </span>
        <Bell className="w-4 h-4 opacity-75" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          className="rounded-2xl p-4 space-y-2"
          style={{
            backgroundColor: palette.primaryContainer,
            color: palette.onPrimaryContainer,
          }}
        >
          <div className="text-[10px] font-mono uppercase opacity-75">Weather Widget</div>
          <div className="font-display text-3xl font-bold leading-none tabular-nums">68°</div>
          <div className="text-xs opacity-85">Crisp &amp; Breezy · AQI 24</div>
        </div>

        <div
          className="rounded-2xl p-4 flex flex-col justify-between"
          style={{
            backgroundColor: palette.surfaceContainerHigh,
            color: palette.onSurface,
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold">Solstice Tape</span>
            <Heart className="w-3.5 h-3.5 opacity-70" />
          </div>
          <div className="flex items-center gap-2 pt-3">
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
            >
              <Play className="w-3.5 h-3.5 ml-0.5" />
            </span>
            <div
              className="flex-1 h-1.5 rounded-full overflow-hidden"
              style={{ backgroundColor: palette.surfaceContainerHighest }}
            >
              <div
                className="h-full w-3/5 rounded-full"
                style={{ backgroundColor: palette.primary }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold"
            style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
          >
            Primary Action
          </span>
          <span
            className="px-3.5 py-1.5 rounded-full text-xs font-medium"
            style={{
              backgroundColor: palette.tertiaryContainer,
              color: palette.onTertiaryContainer,
            }}
          >
            Accent Chip
          </span>
        </div>
        <span className="text-[11px] font-mono opacity-70">{palette.primary}</span>
      </div>
    </div>
  );
}

export function ThemeSplitCompareSection({
  scheme,
  seedHex,
  isDark,
}: ThemeSplitCompareSectionProps) {
  const [targetId, setTargetId] = useState<SplitCompareTargetId>('amoled');
  const [splitPct, setSplitPct] = useState(50);

  const compare = useMemo(
    () => computeCompareScheme(seedHex, isDark, targetId),
    [seedHex, isDark, targetId],
  );

  return (
    <section
      aria-labelledby="split-compare-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Columns2 className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2
              id="split-compare-heading"
              className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Before / After Theme Split-Compare Slider
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Drag the divider to compare your active theme side-by-side against AMOLED Pure-Black, High Contrast, Opposite Mode, or Warm Sunset.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap lg:flex-nowrap gap-1.5 shrink-0">
          {SPLIT_COMPARE_TARGETS.map((t) => {
            const active = targetId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTargetId(t.id)}
                className={`px-2.5 h-8 rounded-lg border text-xs font-medium cursor-pointer ${
                  active
                    ? 'border-transparent font-semibold'
                    : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                }`}
                style={
                  active ? { backgroundColor: scheme.primary, color: scheme.onPrimary } : undefined
                }
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Split Stage */}
      <div className="relative rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 min-h-[250px]">
        {/* Right / Comparison Layer */}
        <MiniPreviewCanvas palette={compare.scheme} label={compare.label} />

        {/* Left / Active Layer Clipped */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
        >
          <MiniPreviewCanvas
            palette={scheme}
            label={`Active (${isDark ? 'Dark' : 'Light'})`}
          />
        </div>

        {/* Divider Line & Handle */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.45)]"
          style={{ left: `${splitPct}%` }}
        >
          <div className="w-7 h-7 rounded-full bg-white text-neutral-900 shadow-md border border-neutral-300 flex items-center justify-center absolute top-1/2 -translate-x-1/2 -translate-y-1/2">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Invisible Full-Width Range Scrubber */}
        <input
          type="range"
          min={5}
          max={95}
          value={splitPct}
          onChange={(e) => setSplitPct(Number(e.target.value))}
          aria-label="Split comparison divider position"
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>

      <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500">
        <span>Active: {seedHex} ({splitPct}%)</span>
        <span>Comparing: {compare.label} ({100 - splitPct}%)</span>
      </div>
    </section>
  );
}
