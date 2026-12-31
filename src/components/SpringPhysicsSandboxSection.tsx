import { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, Check, Copy, Play } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  SPRING_TUNING_PRESETS,
  analyzeSpringMetrics,
  buildCustomSpringComposeKt,
  buildSpringSvgPath,
  evaluateSpringAt,
  sampleSpringResponse,
} from '../utils/studioSpringAndSuite';

interface SpringPhysicsSandboxSectionProps {
  scheme: M3ColorScheme;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

export function SpringPhysicsSandboxSection({
  scheme,
  packageName,
  onTriggerSnackbar,
}: SpringPhysicsSandboxSectionProps) {
  const [dampingRatio, setDampingRatio] = useState(0.45);
  const [stiffness, setStiffness] = useState(380);
  const [replayCount, setReplayCount] = useState(0);
  const [puckProgress, setPuckProgress] = useState(1);
  const [cursorMs, setCursorMs] = useState(0);
  const [copied, setCopied] = useState(false);
  const rafRef = useRef<number | null>(null);

  const durationMs = 1400;
  const samples = useMemo(
    () => sampleSpringResponse(dampingRatio, stiffness, durationMs, 96),
    [dampingRatio, stiffness],
  );
  const metrics = useMemo(
    () => analyzeSpringMetrics(dampingRatio, stiffness),
    [dampingRatio, stiffness],
  );
  const svgW = 420;
  const svgH = 180;
  const curvePath = useMemo(
    () => buildSpringSvgPath(samples, svgW, svgH, 16),
    [samples],
  );
  const composeCode = useMemo(
    () => buildCustomSpringComposeKt(dampingRatio, stiffness, packageName),
    [dampingRatio, stiffness, packageName],
  );

  // Target baseline Y (where value == 1.0)
  const targetLineY = useMemo(() => {
    const maxVal = Math.max(1.35, ...samples.map((p) => p.value));
    const minVal = Math.min(-0.05, ...samples.map((p) => p.value));
    const innerH = svgH - 32;
    return 16 + innerH - ((1 - minVal) / (maxVal - minVal || 1)) * innerH;
  }, [samples]);

  // Run exact oscillator animation when triggered
  useEffect(() => {
    if (replayCount === 0) return;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const val = evaluateSpringAt(elapsed / 1000, dampingRatio, stiffness);
      setPuckProgress(val);
      setCursorMs(Math.min(durationMs, elapsed));
      if (elapsed < durationMs) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setPuckProgress(1);
        setCursorMs(0);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [replayCount, dampingRatio, stiffness]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeCode);
    } catch {
      // Clipboard may be restricted
    }
    setCopied(true);
    onTriggerSnackbar('Copied CustomSpringSpec Kotlin code');
    window.setTimeout(() => setCopied(false), 1600);
  };

  const cursorX = 16 + (cursorMs / durationMs) * (svgW - 32);

  return (
    <section
      data-testid="spring-physics-sandbox"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4" style={{ color: scheme.primary }} />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Spring Physics Tuning Sandbox
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Tune Jetpack Compose <span className="font-mono">dampingRatio</span> and <span className="font-mono">stiffness</span> with a live damped-oscillator bounce graph.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setReplayCount((c) => c + 1)}
            className="m3-spring-fast m3-spring-press inline-flex items-center gap-1.5 px-3.5 h-8 text-xs font-semibold rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Play Bounce
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="m3-spring-fast m3-spring-press inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Kotlin'}
          </button>
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-1.5">
        {SPRING_TUNING_PRESETS.map((p) => {
          const active =
            Math.abs(p.dampingRatio - dampingRatio) < 0.02 &&
            Math.abs(p.stiffness - stiffness) < 10;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setDampingRatio(p.dampingRatio);
                setStiffness(p.stiffness);
                setReplayCount((c) => c + 1);
              }}
              className={`m3-spring-fast m3-spring-press px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                active
                  ? 'border-transparent'
                  : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
              }`}
              style={
                active
                  ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }
                  : undefined
              }
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Live Response Graph + Animated Track */}
        <div className="lg:col-span-7 space-y-4">
          <div
            className="rounded-2xl border border-black/10 dark:border-white/10 p-4 space-y-3"
            style={{ backgroundColor: scheme.surfaceContainerLow, color: scheme.onSurface }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
              <span className="font-semibold capitalize whitespace-nowrap">{metrics.regime} Response</span>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums opacity-80">
                <span className="whitespace-nowrap">Overshoot: {metrics.overshootPercent}%</span>
                <span className="whitespace-nowrap">Settle: {metrics.settlingTimeMs}ms</span>
                <span className="whitespace-nowrap">ω₀: {metrics.omega0}</span>
              </div>
            </div>

            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-44"
              aria-label="Spring damping and stiffness response curve"
            >
              {/* Grid lines */}
              <line x1="16" x2={svgW - 16} y1={targetLineY} y2={targetLineY} stroke={scheme.outline} strokeDasharray="5 4" strokeWidth="1" opacity="0.65" />
              <text x={svgW - 20} y={targetLineY - 5} textAnchor="end" fontSize="9" fill={scheme.onSurfaceVariant} className="font-mono">
                Target 1.0
              </text>
              <line x1="16" x2={svgW - 16} y1={svgH - 16} y2={svgH - 16} stroke={scheme.outlineVariant} strokeWidth="1" />
              <line x1="16" x2="16" y1="16" y2={svgH - 16} stroke={scheme.outlineVariant} strokeWidth="1" />

              {/* Spring Curve */}
              <path
                d={curvePath}
                fill="none"
                stroke={scheme.primary}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Live playback cursor */}
              {cursorMs > 0 && (
                <line
                  x1={cursorX}
                  x2={cursorX}
                  y1="16"
                  y2={svgH - 16}
                  stroke={scheme.tertiary}
                  strokeWidth="2"
                  strokeDasharray="3 3"
                />
              )}
            </svg>

            {/* Live Physics Motion Track */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-[10px] font-mono opacity-70">
                <span>Start (0.0)</span>
                <span>Target (1.0) · Live Position: {puckProgress.toFixed(2)}</span>
              </div>
              <div
                className="relative h-12 rounded-xl overflow-hidden"
                style={{ backgroundColor: scheme.surfaceContainerHighest }}
              >
                <div
                  className="absolute top-2 bottom-2 w-0.5 -translate-x-1/2 opacity-45"
                  style={{ left: '72%', backgroundColor: scheme.primary }}
                />
                <div
                  className="absolute top-1/2 w-8 h-8 rounded-full shadow-md flex items-center justify-center text-[10px] font-bold"
                  style={{
                    backgroundColor: scheme.primary,
                    color: scheme.onPrimary,
                    left: `${Math.max(6, Math.min(94, 8 + puckProgress * 64))}%`,
                    transform: `translate(-50%, -50%) scale(${0.92 + Math.min(0.25, Math.abs(puckProgress - 1) * 0.45)})`,
                  }}
                >
                  M3
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sliders + Kotlin Export */}
        <div className="lg:col-span-5 space-y-4">
          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="font-medium text-neutral-700 dark:text-neutral-300">
                  Damping Ratio (Bounce)
                </span>
                <span className="font-mono tabular-nums font-semibold">
                  {dampingRatio.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0.15}
                max={1.35}
                step={0.01}
                value={dampingRatio}
                onChange={(e) => {
                  setDampingRatio(Number(e.target.value));
                  setReplayCount((c) => c + 1);
                }}
                className="w-full cursor-pointer"
                style={{ accentColor: scheme.primary }}
              />
              <div className="flex justify-between text-[10px] text-neutral-500">
                <span>Bouncy (0.15)</span>
                <span>Critical (1.0)</span>
                <span>Heavy (1.35)</span>
              </div>
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="font-medium text-neutral-700 dark:text-neutral-300">
                  Stiffness (Speed)
                </span>
                <span className="font-mono tabular-nums font-semibold">
                  {stiffness}
                </span>
              </div>
              <input
                type="range"
                min={60}
                max={1500}
                step={10}
                value={stiffness}
                onChange={(e) => {
                  setStiffness(Number(e.target.value));
                  setReplayCount((c) => c + 1);
                }}
                className="w-full cursor-pointer"
                style={{ accentColor: scheme.primary }}
              />
              <div className="flex justify-between text-[10px] text-neutral-500">
                <span>Gentle (60)</span>
                <span>Medium (400)</span>
                <span>Snappy (1500)</span>
              </div>
            </label>
          </div>

          <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-48">
            <code>{composeCode}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
