import { useMemo, useState } from 'react';
import { Check, Copy, Vibrate } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  HAPTIC_PRESETS,
  HapticPatternStep,
  generateHapticKotlinCode,
} from '../utils/studioExpansion';

interface HapticsGestureStudioProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

export function HapticsGestureStudio({ scheme, onTriggerSnackbar }: HapticsGestureStudioProps) {
  const [presetId, setPresetId] = useState(HAPTIC_PRESETS[0].id);
  const [steps, setSteps] = useState<HapticPatternStep[]>(HAPTIC_PRESETS[0].steps);
  const [pulseActive, setPulseActive] = useState(false);
  const [copied, setCopied] = useState(false);

  const preset = HAPTIC_PRESETS.find((p) => p.id === presetId) ?? HAPTIC_PRESETS[0];
  const kotlinCode = useMemo(() => generateHapticKotlinCode(preset, steps), [preset, steps]);

  const selectPreset = (id: string) => {
    const found = HAPTIC_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setPresetId(id);
    setSteps(found.steps.map((s) => ({ ...s })));
  };

  const triggerPreview = () => {
    setPulseActive(true);
    window.setTimeout(() => setPulseActive(false), 380);

    // Safe feature-detected device vibration
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(steps.map((s) => Math.max(0, Math.round(s.durationMs))));
      } catch {
        // Ignore blocked vibrate call in headless/desktop browsers
      }
    }
    onTriggerSnackbar(`Simulated "${preset.label}" haptic pattern`);
  };

  const updateStep = (idx: number, patch: Partial<HapticPatternStep>) => {
    setSteps((prev) => prev.map((step, i) => (i === idx ? { ...step, ...patch } : step)));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(kotlinCode);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar('Copied Android VibrationEffect Kotlin code');
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      aria-label="Android Gesture and Haptic Pattern Studio"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <Vibrate className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Android Gesture &amp; Haptic Pattern Studio
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Pair tactile vibration waveforms with gestures and export Kotlin <span className="font-mono">VibrationEffect</span> helpers.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={triggerPreview}
            className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
          >
            <Vibrate className="w-3.5 h-3.5" />
            Test Pulse
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Kotlin'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {HAPTIC_PRESETS.map((p) => {
          const active = p.id === presetId;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={active}
              onClick={() => selectPreset(p.id)}
              className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                active ? 'border-transparent' : 'border-neutral-200 dark:border-neutral-800'
              }`}
              style={
                active ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer } : undefined
              }
            >
              <div className="text-xs font-semibold truncate">{p.label}</div>
              <div className="text-[10px] opacity-75 truncate">{p.gesture}</div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-6 space-y-3">
          {/* Animated Waveform Visualizer */}
          <div
            className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 flex items-end justify-center gap-3 min-h-[120px] transition-transform"
            style={{
              backgroundColor: scheme.surfaceContainerLow,
              transform: pulseActive ? 'scale(1.02)' : 'scale(1)',
            }}
          >
            {steps.map((s, idx) => {
              const barPct = Math.max(8, Math.round((s.amplitude / 255) * 100));
              const isPause = s.amplitude === 0;
              return (
                <div key={idx} className="flex flex-col items-center gap-1.5 flex-1 max-w-[68px]">
                  <div className="w-full h-16 flex items-end justify-center">
                    <div
                      className="w-full rounded-t-md transition-all"
                      style={{
                        height: `${isPause ? 8 : barPct}%`,
                        backgroundColor: isPause ? 'rgba(120,120,120,0.28)' : scheme.primary,
                      }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-neutral-500 tabular-nums">
                    {s.durationMs}ms
                  </span>
                </div>
              );
            })}
          </div>

          {/* Step sliders */}
          <div className="space-y-2">
            {steps.map((s, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center text-[11px] font-mono">
                <span className="col-span-2 text-neutral-500">Step {idx + 1}</span>
                <label className="col-span-5 flex items-center gap-2">
                  <span className="w-10 text-neutral-500">{s.durationMs}ms</span>
                  <input
                    type="range"
                    min={10}
                    max={120}
                    value={s.durationMs}
                    onChange={(e) => updateStep(idx, { durationMs: Number(e.target.value) })}
                    className="flex-1 min-w-0 accent-neutral-900 dark:accent-white cursor-pointer"
                  />
                </label>
                <label className="col-span-5 flex items-center gap-2">
                  <span className="w-10 text-neutral-500">A{s.amplitude}</span>
                  <input
                    type="range"
                    min={0}
                    max={255}
                    step={5}
                    value={s.amplitude}
                    onChange={(e) => updateStep(idx, { amplitude: Number(e.target.value) })}
                    className="flex-1 min-w-0 accent-neutral-900 dark:accent-white cursor-pointer"
                  />
                </label>
              </div>
            ))}
          </div>
        </div>

        <pre className="lg:col-span-6 p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-64">
          <code>{kotlinCode}</code>
        </pre>
      </div>
    </section>
  );
}
