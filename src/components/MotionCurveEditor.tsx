import { useMemo, useRef, useState } from 'react';
import { Activity, Check, Copy, Play } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  CustomMotionCurveConfig,
  MOTION_CURVE_PRESETS,
  generateCustomMotionKotlin,
  resolveCssEasingFromConfig,
} from '../utils/studioNextGen';

interface MotionCurveEditorProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

const SVG_W = 200;
const SVG_H = 236;
const PAD_X = 38;
const PAD_TOP = 72;
const INNER = 124;

export function MotionCurveEditor({ scheme, onTriggerSnackbar }: MotionCurveEditorProps) {
  const [cfg, setCfg] = useState<CustomMotionCurveConfig>(MOTION_CURVE_PRESETS[0].config);
  const [activePresetId, setActivePresetId] = useState<string | null>(MOTION_CURVE_PRESETS[0].id);
  const [dragging, setDragging] = useState<'p1' | 'p2' | null>(null);
  const [raceActive, setRaceActive] = useState(false);
  const [copied, setCopied] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const cssEasing = useMemo(() => resolveCssEasingFromConfig(cfg), [cfg]);
  const kotlinCode = useMemo(() => generateCustomMotionKotlin(cfg), [cfg]);

  const toX = (t: number) => PAD_X + t * INNER;
  const toY = (v: number) => PAD_TOP + (1 - v) * INNER;

  const updateHandleFromPointer = (clientX: number, clientY: number, handle: 'p1' | 'p2') => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * SVG_W;
    const ny = ((clientY - rect.top) / rect.height) * SVG_H;
    const x = Math.max(0, Math.min(1, (nx - PAD_X) / INNER));
    const y = Math.max(-0.2, Math.min(1.5, 1 - (ny - PAD_TOP) / INNER));
    setActivePresetId(null);
    setCfg((prev) =>
      handle === 'p1'
        ? { ...prev, mode: 'bezier', x1: Number(x.toFixed(2)), y1: Number(y.toFixed(2)) }
        : { ...prev, mode: 'bezier', x2: Number(x.toFixed(2)), y2: Number(y.toFixed(2)) },
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(kotlinCode);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar('Copied motion easing Kotlin spec');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      aria-label="Material 3 Motion Curve and Spring Graph Editor"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <Activity className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Motion Curve &amp; Spring Graph Editor
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Drag Bezier control handles or tune spring physics and race against linear easing before copying Kotlin.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950">
            {(['bezier', 'spring'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setCfg({ ...cfg, mode: m })}
                className={`px-2.5 py-1 text-xs font-medium capitalize rounded-md cursor-pointer ${
                  cfg.mode === m ? 'bg-white dark:bg-neutral-800 shadow-xs text-neutral-900 dark:text-neutral-100' : 'text-neutral-500'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            Copy Spec
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {MOTION_CURVE_PRESETS.map((preset) => {
          const isActive = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                setActivePresetId(preset.id);
                setCfg(preset.config);
              }}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg border cursor-pointer ${
                isActive ? 'border-transparent' : 'border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
              style={
                isActive
                  ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }
                  : undefined
              }
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Interactive SVG Curve */}
        <div className="lg:col-span-4 flex flex-col items-center">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="w-52 h-60 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 touch-none select-none"
            onPointerMove={(e) => {
              if (!dragging) return;
              updateHandleFromPointer(e.clientX, e.clientY, dragging);
            }}
            onPointerUp={() => setDragging(null)}
            onPointerLeave={() => setDragging(null)}
          >
            {/* Grid */}
            <rect
              x={PAD_X}
              y={PAD_TOP}
              width={INNER}
              height={INNER}
              fill="none"
              stroke="currentColor"
              className="text-neutral-200 dark:text-neutral-800"
              strokeWidth={1}
            />
            <line
              x1={toX(0)}
              y1={toY(0)}
              x2={toX(1)}
              y2={toY(1)}
              stroke="currentColor"
              className="text-neutral-300 dark:text-neutral-700"
              strokeDasharray="4 4"
            />
            {/* Handle stems */}
            <line
              x1={toX(0)}
              y1={toY(0)}
              x2={toX(cfg.x1)}
              y2={toY(cfg.y1)}
              stroke={scheme.primary}
              strokeOpacity={0.5}
              strokeWidth={1.5}
            />
            <line
              x1={toX(1)}
              y1={toY(1)}
              x2={toX(cfg.x2)}
              y2={toY(cfg.y2)}
              stroke={scheme.tertiary}
              strokeOpacity={0.5}
              strokeWidth={1.5}
            />
            {/* Bezier path */}
            <path
              d={`M ${toX(0)} ${toY(0)} C ${toX(cfg.x1)} ${toY(cfg.y1)}, ${toX(cfg.x2)} ${toY(cfg.y2)}, ${toX(1)} ${toY(1)}`}
              fill="none"
              stroke={scheme.primary}
              strokeWidth={3}
              strokeLinecap="round"
            />
            {/* Draggable handles */}
            <circle
              cx={toX(cfg.x1)}
              cy={toY(cfg.y1)}
              r={8}
              fill={scheme.primary}
              stroke="#FFFFFF"
              strokeWidth={2}
              className="cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDragging('p1');
              }}
            />
            <circle
              cx={toX(cfg.x2)}
              cy={toY(cfg.y2)}
              r={8}
              fill={scheme.tertiary}
              stroke="#FFFFFF"
              strokeWidth={2}
              className="cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDragging('p2');
              }}
            />
          </svg>
          <span className="mt-1.5 text-[10px] font-mono text-neutral-500">
            {cssEasing}
          </span>
        </div>

        {/* Sliders + Race Track */}
        <div className="lg:col-span-8 space-y-4">
          {cfg.mode === 'bezier' ? (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {(
                [
                  { key: 'x1', label: 'X1', min: 0, max: 1, step: 0.05 },
                  { key: 'y1', label: 'Y1', min: -0.2, max: 1.5, step: 0.05 },
                  { key: 'x2', label: 'X2', min: 0, max: 1, step: 0.05 },
                  { key: 'y2', label: 'Y2', min: -0.2, max: 1.5, step: 0.05 },
                  { key: 'durationMs', label: 'ms', min: 100, max: 900, step: 20 },
                ] as const
              ).map((s) => (
                <label key={s.key} className="space-y-1 text-[11px] font-mono">
                  <div className="flex justify-between text-neutral-500">
                    <span>{s.label}</span>
                    <span className="font-semibold text-neutral-900 dark:text-neutral-100">{cfg[s.key]}</span>
                  </div>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={cfg[s.key]}
                    onChange={(e) => setCfg({ ...cfg, [s.key]: Number(e.target.value) })}
                    className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
                  />
                </label>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="space-y-1 text-[11px] font-mono">
                <div className="flex justify-between text-neutral-500">
                  <span>Damping Ratio</span>
                  <span className="font-semibold text-neutral-900 dark:text-neutral-100">{cfg.dampingRatio.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.35}
                  max={1.0}
                  step={0.05}
                  value={cfg.dampingRatio}
                  onChange={(e) => setCfg({ ...cfg, dampingRatio: Number(e.target.value) })}
                  className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
                />
              </label>
              <label className="space-y-1 text-[11px] font-mono">
                <div className="flex justify-between text-neutral-500">
                  <span>Stiffness</span>
                  <span className="font-semibold text-neutral-900 dark:text-neutral-100">{cfg.stiffness}</span>
                </div>
                <input
                  type="range"
                  min={150}
                  max={1000}
                  step={20}
                  value={cfg.stiffness}
                  onChange={(e) => setCfg({ ...cfg, stiffness: Number(e.target.value) })}
                  className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
                />
              </label>
              <label className="space-y-1 text-[11px] font-mono">
                <div className="flex justify-between text-neutral-500">
                  <span>Preview ms</span>
                  <span className="font-semibold text-neutral-900 dark:text-neutral-100">{cfg.durationMs}ms</span>
                </div>
                <input
                  type="range"
                  min={200}
                  max={900}
                  step={20}
                  value={cfg.durationMs}
                  onChange={(e) => setCfg({ ...cfg, durationMs: Number(e.target.value) })}
                  className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
                />
              </label>
            </div>
          )}

          {/* Live Race Track */}
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-300">
                Animation Race Track (Custom vs Linear)
              </span>
              <button
                type="button"
                onClick={() => setRaceActive((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 h-7 text-[11px] font-semibold rounded-lg cursor-pointer"
                style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
              >
                <Play className="w-3 h-3" />
                Run Race
              </button>
            </div>

            <div className="space-y-2">
              <div className="relative h-7 rounded-full bg-neutral-200/70 dark:bg-neutral-800 overflow-hidden px-1 flex items-center">
                <span
                  className="h-5 w-16 rounded-full text-[10px] font-mono font-bold flex items-center justify-center transition-transform"
                  style={{
                    backgroundColor: scheme.primary,
                    color: scheme.onPrimary,
                    transform: raceActive ? 'translateX(220px)' : 'translateX(0px)',
                    transitionDuration: `${cfg.durationMs}ms`,
                    transitionTimingFunction: cssEasing,
                  }}
                >
                  Custom
                </span>
              </div>
              <div className="relative h-7 rounded-full bg-neutral-200/70 dark:bg-neutral-800 overflow-hidden px-1 flex items-center">
                <span
                  className="h-5 w-16 rounded-full text-[10px] font-mono font-medium bg-neutral-600 text-white flex items-center justify-center transition-transform"
                  style={{
                    transform: raceActive ? 'translateX(220px)' : 'translateX(0px)',
                    transitionDuration: `${cfg.durationMs}ms`,
                    transitionTimingFunction: 'linear',
                  }}
                >
                  Linear
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-48">
        <code>{kotlinCode}</code>
      </pre>
    </section>
  );
}
