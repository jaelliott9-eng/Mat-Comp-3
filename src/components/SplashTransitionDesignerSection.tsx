import { useMemo, useState } from 'react';
import { Check, Copy, Play, Sparkles } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  SPLASH_EXIT_PRESETS,
  SplashExitPresetId,
  generateSplashScreenKt,
  generateSplashThemeXml,
} from '../utils/studioCraftPack';

interface SplashTransitionDesignerSectionProps {
  scheme: M3ColorScheme;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

type SplashBgRole = 'primaryContainer' | 'primary' | 'surface' | 'obsidian';

export function SplashTransitionDesignerSection({
  scheme,
  packageName = 'com.studio.m3.app',
  onTriggerSnackbar,
}: SplashTransitionDesignerSectionProps) {
  const [preset, setPreset] = useState<SplashExitPresetId>('zoom-fade');
  const [durationMs, setDurationMs] = useState(460);
  const [bgRole, setBgRole] = useState<SplashBgRole>('primaryContainer');
  const [codeTab, setCodeTab] = useState<'kotlin' | 'xml'>('kotlin');
  const [exiting, setExiting] = useState(false);
  const [copied, setCopied] = useState(false);

  const splashBgHex =
    bgRole === 'primaryContainer'
      ? scheme.primaryContainer
      : bgRole === 'primary'
        ? scheme.primary
        : bgRole === 'obsidian'
          ? '#0A0A0E'
          : scheme.surface;

  const splashFgHex =
    bgRole === 'primaryContainer'
      ? scheme.onPrimaryContainer
      : bgRole === 'primary'
        ? scheme.onPrimary
        : bgRole === 'obsidian'
          ? scheme.primary
          : scheme.primary;

  const codeOutput = useMemo(
    () =>
      codeTab === 'kotlin'
        ? generateSplashScreenKt({ preset, durationMs, packageName })
        : generateSplashThemeXml(splashBgHex, scheme.surfaceContainerHigh),
    [codeTab, preset, durationMs, packageName, splashBgHex, scheme.surfaceContainerHigh],
  );

  const replayLaunch = () => {
    setExiting(false);
    window.setTimeout(() => {
      setExiting(true);
    }, 280);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeOutput);
      setCopied(true);
      onTriggerSnackbar(`Copied SplashScreen ${codeTab === 'kotlin' ? 'Kotlin' : 'XML'}`);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      onTriggerSnackbar('Clipboard blocked — copy snippet manually');
    }
  };

  const exitTransform = (() => {
    if (!exiting) return 'translateY(0%) scale(1)';
    if (preset === 'lift-reveal') return 'translateY(-102%) scale(1)';
    if (preset === 'zoom-fade') return 'scale(1.22)';
    if (preset === 'elastic-pop') return 'scale(0.65)';
    return 'scale(1)';
  })();

  return (
    <section
      aria-labelledby="splash-designer-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2
              id="splash-designer-heading"
              className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Splash-to-Home Transition Designer
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Choreograph an Android 12+ SplashScreen exit animation, replay it live, and copy ready <span className="font-mono">core-splashscreen</span> setup code.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={replayLaunch}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-lg text-xs font-semibold cursor-pointer shrink-0"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          <Play className="w-3.5 h-3.5" />
          Replay Launch
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Live Mini Phone Stage */}
        <div className="lg:col-span-4 flex justify-center">
          <div className="relative w-full max-w-[230px] aspect-[9/17] rounded-[2rem] border-4 border-neutral-900 dark:border-neutral-700 overflow-hidden shadow-md">
            {/* Underlying Home Screen */}
            <div
              className="absolute inset-0 p-4 flex flex-col justify-between"
              style={{ backgroundColor: scheme.surface, color: scheme.onSurface }}
            >
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-mono opacity-70">
                  <span>09:41</span>
                  <span>5G</span>
                </div>
                <div
                  className="h-14 rounded-2xl p-3 flex items-center gap-2.5"
                  style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
                >
                  <div
                    className="w-7 h-7 rounded-full"
                    style={{ backgroundColor: scheme.primary }}
                  />
                  <div className="space-y-1 flex-1">
                    <div className="h-2 w-2/3 rounded-full bg-current opacity-80" />
                    <div className="h-1.5 w-1/2 rounded-full bg-current opacity-45" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div
                    className="h-20 rounded-xl"
                    style={{ backgroundColor: scheme.secondaryContainer }}
                  />
                  <div
                    className="h-20 rounded-xl"
                    style={{ backgroundColor: scheme.tertiaryContainer }}
                  />
                </div>
              </div>
              <div
                className="h-10 rounded-full"
                style={{ backgroundColor: scheme.surfaceContainerHigh }}
              />
            </div>

            {/* Animated Splash Layer */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-3"
              style={{
                backgroundColor: splashBgHex,
                opacity: exiting && preset !== 'lift-reveal' ? 0 : 1,
                transform: exitTransform,
                transitionProperty: 'transform, opacity',
                transitionDuration: `${durationMs}ms`,
                transitionTimingFunction:
                  preset === 'elastic-pop'
                    ? 'cubic-bezier(0.36, 0, 0.66, -0.56)'
                    : 'cubic-bezier(0.2, 0, 0, 1)',
              }}
            >
              <div
                className="w-16 h-16 rounded-3xl flex items-center justify-center shadow-sm"
                style={{
                  backgroundColor: bgRole === 'primary' ? scheme.onPrimary : scheme.primaryContainer,
                  color: bgRole === 'primary' ? scheme.primary : scheme.onPrimaryContainer,
                }}
              >
                <Sparkles className="w-8 h-8" />
              </div>
              <span
                className="text-xs font-display font-bold tracking-wide"
                style={{ color: splashFgHex }}
              >
                M3 Studio
              </span>
            </div>
          </div>
        </div>

        {/* Controls + Code Output */}
        <div className="lg:col-span-8 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {SPLASH_EXIT_PRESETS.map((p) => {
              const active = preset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setPreset(p.id);
                    setExiting(false);
                  }}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer ${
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
                  <div className="text-xs font-semibold">{p.label}</div>
                  <div className="text-[10px] opacity-80 leading-tight mt-0.5">{p.hint}</div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-neutral-500">Exit Duration</span>
                <span className="font-mono font-semibold">{durationMs}ms</span>
              </div>
              <input
                type="range"
                min={240}
                max={1000}
                step={20}
                value={durationMs}
                onChange={(e) => setDurationMs(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </label>

            <div className="space-y-1">
              <span className="block text-xs text-neutral-500">Splash Background</span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'primaryContainer', label: 'Tonal' },
                    { id: 'primary', label: 'Primary' },
                    { id: 'surface', label: 'Surface' },
                    { id: 'obsidian', label: 'Obsidian' },
                  ] as { id: SplashBgRole; label: string }[]
                ).map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-pressed={bgRole === b.id}
                    onClick={() => {
                      setBgRole(b.id);
                      setExiting(false);
                    }}
                    className={`px-2.5 h-7 rounded-md border text-[11px] font-medium cursor-pointer ${
                      bgRole === b.id
                        ? 'border-transparent'
                        : 'border-neutral-200 dark:border-neutral-700'
                    }`}
                    style={
                      bgRole === b.id
                        ? { backgroundColor: scheme.primary, color: scheme.onPrimary }
                        : undefined
                    }
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex p-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setCodeTab('kotlin')}
                  className={`px-2.5 py-1 text-xs font-mono rounded-md cursor-pointer ${
                    codeTab === 'kotlin' ? 'bg-white dark:bg-neutral-800 shadow-xs' : 'text-neutral-500'
                  }`}
                >
                  Splash.kt
                </button>
                <button
                  type="button"
                  onClick={() => setCodeTab('xml')}
                  className={`px-2.5 py-1 text-xs font-mono rounded-md cursor-pointer ${
                    codeTab === 'xml' ? 'bg-white dark:bg-neutral-800 shadow-xs' : 'text-neutral-500'
                  }`}
                >
                  splash.xml
                </button>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-60">
              <code>{codeOutput}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
