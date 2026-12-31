import { useMemo, useState } from 'react';
import { CarFront, Check, ChevronLeft, ChevronRight, Copy, Navigation, Pause, Play, Tv } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { buildAutoTvThemeComposeKt } from '../utils/studioMotionAndSuite';

interface AutoTvFocusPreviewSectionProps {
  scheme: M3ColorScheme;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

const TV_CARDS = [
  { id: 'c1', title: 'Material Docs', subtitle: '48 min · Design Series' },
  { id: 'c2', title: 'Compose Live', subtitle: '22 min · Keynote' },
  { id: 'c3', title: 'Tonal Studies', subtitle: '14 min · Workshop' },
  { id: 'c4', title: 'Color Lab', subtitle: '36 min · Deep Dive' },
];

export function AutoTvFocusPreviewSection({
  scheme,
  packageName,
  onTriggerSnackbar,
}: AutoTvFocusPreviewSectionProps) {
  const [mode, setMode] = useState<'auto' | 'tv'>('auto');
  const [focusIdx, setFocusIdx] = useState(0);
  const [focusRingDp, setFocusRingDp] = useState(4);
  const [playing, setPlaying] = useState(true);
  const [copied, setCopied] = useState(false);

  const composeCode = useMemo(
    () => buildAutoTvThemeComposeKt(mode, focusRingDp, packageName),
    [mode, focusRingDp, packageName],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeCode);
    } catch {
      // Clipboard may be restricted
    }
    setCopied(true);
    onTriggerSnackbar(`Copied Android ${mode === 'auto' ? 'Auto' : 'TV'} focus-ring Compose code`);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {mode === 'auto' ? (
            <CarFront className="w-4 h-4 text-neutral-500" />
          ) : (
            <Tv className="w-4 h-4 text-neutral-500" />
          )}
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Android Auto &amp; TV Focus-Ring Preview
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Inspect high-glare cockpit cards and 10-foot living-room focus rings with spring-animated outlines.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-neutral-100 dark:bg-neutral-950 gap-1">
            <button
              type="button"
              aria-pressed={mode === 'auto'}
              onClick={() => {
                setMode('auto');
                setFocusIdx(0);
              }}
              className={`m3-spring-fast inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                mode === 'auto'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-500'
              }`}
            >
              <CarFront className="w-3.5 h-3.5" />
              Android Auto
            </button>
            <button
              type="button"
              aria-pressed={mode === 'tv'}
              onClick={() => {
                setMode('tv');
                setFocusIdx(0);
              }}
              className={`m3-spring-fast inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                mode === 'tv'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-500'
              }`}
            >
              <Tv className="w-3.5 h-3.5" />
              Android TV
            </button>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="m3-spring-fast m3-spring-press inline-flex items-center gap-1.5 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            Copy Code
          </button>
        </div>
      </div>

      {/* Viewport Frame */}
      {mode === 'auto' ? (
        <div
          className="rounded-2xl p-4 sm:p-5 border-4 border-neutral-900 dark:border-neutral-800 shadow-lg grid grid-cols-1 md:grid-cols-12 gap-4"
          style={{ backgroundColor: '#0E1116', color: '#F5F7FA' }}
        >
          {/* Nav Turn Card */}
          <button
            type="button"
            onClick={() => setFocusIdx(0)}
            className="md:col-span-7 p-5 rounded-2xl text-left flex flex-col justify-between min-h-[190px] m3-spring cursor-pointer"
            style={{
              backgroundColor: scheme.primaryContainer,
              color: scheme.onPrimaryContainer,
              boxShadow: focusIdx === 0 ? `0 0 0 ${focusRingDp}px ${scheme.primary}` : 'none',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide opacity-75">
                  Next Turn · 76dp Target
                </div>
                <div className="text-2xl sm:text-3xl font-bold mt-1">Turn Right in 350m</div>
              </div>
              <span
                className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                <Navigation className="w-6 h-6" />
              </span>
            </div>
            <div className="text-sm font-medium opacity-85">
              Embarcadero Blvd · ETA 14 min · 6.2 km
            </div>
          </button>

          {/* Media Tile */}
          <div
            onClick={() => setFocusIdx(1)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') setFocusIdx(1);
            }}
            className="md:col-span-5 p-5 rounded-2xl flex flex-col justify-between min-h-[190px] m3-spring cursor-pointer"
            style={{
              backgroundColor: '#1A2029',
              color: '#F5F7FA',
              boxShadow: focusIdx === 1 ? `0 0 0 ${focusRingDp}px ${scheme.primary}` : 'none',
            }}
          >
            <div>
              <div className="text-xs font-mono opacity-65">NOW PLAYING</div>
              <div className="text-xl font-bold mt-1">Harmonic Drift</div>
              <div className="text-sm opacity-75">Tonal Studies LP</div>
            </div>
            <div className="flex items-center justify-between gap-2 pt-3">
              <div className="flex-1 h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full m3-spring"
                  style={{ width: playing ? '62%' : '38%', backgroundColor: scheme.primary }}
                />
              </div>
              <button
                type="button"
                aria-label={playing ? 'Pause car audio' : 'Play car audio'}
                onClick={(e) => {
                  e.stopPropagation();
                  setPlaying((p) => !p);
                }}
                className="m3-spring-fast m3-spring-press w-12 h-12 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          className="rounded-2xl p-5 sm:p-6 border-4 border-neutral-900 dark:border-neutral-800 shadow-xl space-y-5"
          style={{ backgroundColor: '#101218', color: '#F4F5F8' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-widest opacity-60">10-Foot Living Room UI</div>
              <div className="font-display text-xl font-bold">Featured Channels</div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Focus previous TV card"
                onClick={() => setFocusIdx((i) => (i - 1 + TV_CARDS.length) % TV_CARDS.length)}
                className="m3-spring-fast m3-spring-press w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Focus next TV card"
                onClick={() => setFocusIdx((i) => (i + 1) % TV_CARDS.length)}
                className="m3-spring-fast m3-spring-press w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {TV_CARDS.map((card, i) => {
              const focused = focusIdx === i;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setFocusIdx(i)}
                  className="p-4 rounded-2xl text-left flex flex-col justify-between min-h-[132px] m3-spring cursor-pointer"
                  style={{
                    backgroundColor: focused ? scheme.primaryContainer : '#1E232E',
                    color: focused ? scheme.onPrimaryContainer : '#E5E7EB',
                    transform: focused ? 'scale(1.06)' : 'scale(1)',
                    boxShadow: focused ? `0 0 0 ${focusRingDp}px ${scheme.primary}` : 'none',
                  }}
                >
                  <span className="text-[10px] font-mono uppercase opacity-70">
                    {focused ? 'Focused' : `Channel ${i + 1}`}
                  </span>
                  <div>
                    <div className="text-sm font-bold">{card.title}</div>
                    <div className="text-[11px] opacity-75">{card.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Ring Slider + Code */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <label className="lg:col-span-4 text-xs space-y-1.5">
          <div className="flex justify-between">
            <span className="font-medium text-neutral-600 dark:text-neutral-400">Focus Ring Width</span>
            <span className="font-mono tabular-nums">{focusRingDp}dp</span>
          </div>
          <input
            type="range"
            min={2}
            max={8}
            step={1}
            value={focusRingDp}
            onChange={(e) => setFocusRingDp(Number(e.target.value))}
            className="w-full cursor-pointer"
            style={{ accentColor: scheme.primary }}
          />
        </label>
        <pre className="lg:col-span-8 p-3 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono overflow-x-auto max-h-40">
          <code>{composeCode}</code>
        </pre>
      </div>
    </section>
  );
}
