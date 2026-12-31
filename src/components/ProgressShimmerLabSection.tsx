import { useMemo, useState } from 'react';
import { Check, Copy, Loader2, RefreshCw } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  ProgressVariant,
  buildProgressLabComposeKt,
} from '../utils/studioMotionAndSuite';

interface ProgressShimmerLabSectionProps {
  scheme: M3ColorScheme;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

export function ProgressShimmerLabSection({
  scheme,
  packageName,
  onTriggerSnackbar,
}: ProgressShimmerLabSectionProps) {
  const [variant, setVariant] = useState<ProgressVariant>('wavy');
  const [progress, setProgress] = useState(64);
  const [trackHeightDp, setTrackHeightDp] = useState(8);
  const [wavyAmplitudeDp, setWavyAmplitudeDp] = useState(4);
  const [shimmerActive, setShimmerActive] = useState(true);
  const [ptrKey, setPtrKey] = useState(0);
  const [copied, setCopied] = useState(false);

  const composeCode = useMemo(
    () => buildProgressLabComposeKt(variant, trackHeightDp, wavyAmplitudeDp, packageName),
    [variant, trackHeightDp, wavyAmplitudeDp, packageName],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeCode);
    } catch {
      // Clipboard may be restricted
    }
    setCopied(true);
    onTriggerSnackbar('Copied Compose loading indicator snippet');
    window.setTimeout(() => setCopied(false), 1600);
  };

  const wavePath = `M 0 12 Q 12 ${12 - wavyAmplitudeDp * 1.4}, 24 12 T 48 12 T 72 12 T 96 12 T 120 12 T 144 12 T 168 12 T 192 12 T 216 12 T 240 12 T 264 12 T 288 12 T 312 12 T 336 12 T 360 12`;
  const circumference = 2 * Math.PI * 28;
  const dashOffset = circumference * (1 - progress / 100);

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Loader2 className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Pull-to-Refresh, Shimmer &amp; Progress Indicator Lab
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Customize Material 3 Expressive wavy, linear, and circular indicators, skeleton shimmer sweeps, and spring refresh badges.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPtrKey((k) => k + 1);
              onTriggerSnackbar('Triggered spring pull-to-refresh bounce');
            }}
            className="m3-spring-fast m3-spring-press inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Trigger Refresh Bounce
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="m3-spring-fast m3-spring-press inline-flex items-center gap-1.5 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Compose'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Live Stage */}
        <div
          className="lg:col-span-7 rounded-2xl border border-black/10 dark:border-white/10 p-5 flex flex-col justify-between gap-5"
          style={{ backgroundColor: scheme.surfaceContainerLow, color: scheme.onSurface }}
        >
          {/* Pull to Refresh Badge */}
          <div className="flex justify-center">
            <div
              key={ptrKey}
              className="animate-m3-ptr w-11 h-11 rounded-full shadow-md flex items-center justify-center"
              style={{
                backgroundColor: scheme.surfaceContainerHighest,
                color: scheme.primary,
                border: `1px solid ${scheme.outlineVariant}`,
              }}
            >
              <RefreshCw className="w-5 h-5" />
            </div>
          </div>

          {/* Primary Indicator Preview */}
          <div className="flex flex-col items-center gap-2 py-2">
            {variant === 'linear' && (
              <div className="w-full max-w-md space-y-1.5">
                <div className="flex justify-between text-[11px] font-mono tabular-nums opacity-75">
                  <span>LinearProgressIndicator</span>
                  <span>{progress}%</span>
                </div>
                <div
                  className="w-full rounded-full overflow-hidden"
                  style={{
                    height: `${trackHeightDp}px`,
                    backgroundColor: scheme.surfaceContainerHighest,
                  }}
                >
                  <div
                    className="h-full rounded-full m3-spring"
                    style={{ width: `${progress}%`, backgroundColor: scheme.primary }}
                  />
                </div>
              </div>
            )}

            {variant === 'wavy' && (
              <div className="w-full max-w-md space-y-1.5">
                <div className="flex justify-between text-[11px] font-mono tabular-nums opacity-75">
                  <span>LinearWavyProgressIndicator</span>
                  <span>{progress}%</span>
                </div>
                <div className="relative h-7 flex items-center gap-2">
                  <div className="relative h-6 overflow-hidden" style={{ width: `${progress}%` }}>
                    <svg
                      viewBox="0 0 360 24"
                      className="w-[360px] h-6 max-w-none animate-m3-wave"
                      aria-label="Wavy progress indicator preview"
                    >
                      <path
                        d={wavePath}
                        fill="none"
                        stroke={scheme.primary}
                        strokeWidth={trackHeightDp}
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <div
                    className="flex-1 rounded-full"
                    style={{
                      height: `${Math.max(4, trackHeightDp - 2)}px`,
                      backgroundColor: scheme.surfaceContainerHighest,
                    }}
                  />
                </div>
              </div>
            )}

            {variant === 'circular' && (
              <div className="flex items-center gap-4">
                <svg viewBox="0 0 72 72" className="w-20 h-20 -rotate-90" aria-label="Circular progress indicator preview">
                  <circle
                    cx="36"
                    cy="36"
                    r="28"
                    fill="none"
                    stroke={scheme.surfaceContainerHighest}
                    strokeWidth={trackHeightDp}
                  />
                  <circle
                    cx="36"
                    cy="36"
                    r="28"
                    fill="none"
                    stroke={scheme.primary}
                    strokeWidth={trackHeightDp}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="m3-spring"
                  />
                </svg>
                <div className="text-xs">
                  <div className="font-mono text-lg font-bold tabular-nums">{progress}%</div>
                  <div className="opacity-70">Circular stroke {trackHeightDp}dp</div>
                </div>
              </div>
            )}
          </div>

          {/* Skeleton Shimmer Card */}
          <div
            className="p-3.5 rounded-xl flex items-center gap-3"
            style={{ backgroundColor: scheme.surfaceContainer }}
          >
            <div
              className={`w-10 h-10 rounded-full shrink-0 ${shimmerActive ? 'animate-m3-shimmer' : ''}`}
              style={{
                backgroundImage: `linear-gradient(90deg, ${scheme.surfaceContainerHighest} 25%, ${scheme.primaryContainer} 50%, ${scheme.surfaceContainerHighest} 75%)`,
                backgroundColor: scheme.surfaceContainerHighest,
              }}
            />
            <div className="flex-1 space-y-2">
              <div
                className={`h-3 rounded-full w-3/4 ${shimmerActive ? 'animate-m3-shimmer' : ''}`}
                style={{
                  backgroundImage: `linear-gradient(90deg, ${scheme.surfaceContainerHighest} 25%, ${scheme.primaryContainer} 50%, ${scheme.surfaceContainerHighest} 75%)`,
                  backgroundColor: scheme.surfaceContainerHighest,
                }}
              />
              <div
                className={`h-2.5 rounded-full w-1/2 ${shimmerActive ? 'animate-m3-shimmer' : ''}`}
                style={{
                  backgroundImage: `linear-gradient(90deg, ${scheme.surfaceContainerHighest} 25%, ${scheme.primaryContainer} 50%, ${scheme.surfaceContainerHighest} 75%)`,
                  backgroundColor: scheme.surfaceContainerHighest,
                }}
              />
            </div>
          </div>
        </div>

        {/* Controls + Code */}
        <div className="lg:col-span-5 space-y-3.5">
          <div className="flex flex-wrap gap-1.5">
            {(['wavy', 'linear', 'circular'] as ProgressVariant[]).map((v) => {
              const active = variant === v;
              return (
                <button
                  key={v}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setVariant(v)}
                  className={`m3-spring-fast m3-spring-press px-3 py-1.5 text-xs font-medium rounded-lg border capitalize cursor-pointer ${
                    active
                      ? 'border-transparent'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                  }`}
                  style={active ? { backgroundColor: scheme.primary, color: scheme.onPrimary } : undefined}
                >
                  {v}
                </button>
              );
            })}
            <button
              type="button"
              aria-pressed={shimmerActive}
              onClick={() => setShimmerActive((s) => !s)}
              className="m3-spring-fast m3-spring-press px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 cursor-pointer"
            >
              Shimmer: {shimmerActive ? 'Play' : 'Paused'}
            </button>
          </div>

          <div className="space-y-2.5 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="font-medium text-neutral-600 dark:text-neutral-400">Progress</span>
                <span className="font-mono tabular-nums">{progress}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={95}
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="w-full cursor-pointer"
                style={{ accentColor: scheme.primary }}
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="font-medium text-neutral-600 dark:text-neutral-400">Stroke / Track</span>
                <span className="font-mono tabular-nums">{trackHeightDp}dp</span>
              </div>
              <input
                type="range"
                min={4}
                max={12}
                value={trackHeightDp}
                onChange={(e) => setTrackHeightDp(Number(e.target.value))}
                className="w-full cursor-pointer"
                style={{ accentColor: scheme.primary }}
              />
            </label>
            {variant === 'wavy' && (
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span className="font-medium text-neutral-600 dark:text-neutral-400">Wave Amplitude</span>
                  <span className="font-mono tabular-nums">{wavyAmplitudeDp}dp</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={7}
                  value={wavyAmplitudeDp}
                  onChange={(e) => setWavyAmplitudeDp(Number(e.target.value))}
                  className="w-full cursor-pointer"
                  style={{ accentColor: scheme.primary }}
                />
              </label>
            )}
          </div>

          <pre className="p-3 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono overflow-x-auto max-h-40">
            <code>{composeCode}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
