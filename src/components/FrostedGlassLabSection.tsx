import { useMemo, useState } from 'react';
import { Check, Copy, Layers } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { buildFrostedGlassComposeKt } from '../utils/studioSpringAndSuite';

interface FrostedGlassLabSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

export function FrostedGlassLabSection({
  scheme,
  onTriggerSnackbar,
}: FrostedGlassLabSectionProps) {
  const [blurPx, setBlurPx] = useState(16);
  const [tintAlpha, setTintAlpha] = useState(0.58);
  const [borderWidthDp, setBorderWidthDp] = useState(1);
  const [grainOn, setGrainOn] = useState(true);
  const [copied, setCopied] = useState(false);

  const composeCode = useMemo(
    () => buildFrostedGlassComposeKt(blurPx, tintAlpha, borderWidthDp),
    [blurPx, tintAlpha, borderWidthDp],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeCode);
    } catch {
      // ignore
    }
    setCopied(true);
    onTriggerSnackbar('Copied frosted RenderEffect Modifier snippet');
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Frosted Glass &amp; Blur Surface Lab
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Preview Android 12+ <span className="font-mono">RenderEffect</span> blur cards, translucent surface tints, grain texture, and hairline borders.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="m3-spring-fast m3-spring-press inline-flex items-center gap-1.5 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy Modifier'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div
          className="lg:col-span-6 relative rounded-2xl overflow-hidden min-h-[220px] flex items-center justify-center p-6"
          style={{
            background: `radial-gradient(circle at 20% 25%, ${scheme.primary} 0%, transparent 55%), radial-gradient(circle at 80% 75%, ${scheme.tertiary} 0%, transparent 55%), linear-gradient(135deg, ${scheme.secondaryContainer}, ${scheme.surfaceContainerHighest})`,
          }}
        >
          <div
            className="relative w-full max-w-sm rounded-3xl p-5 space-y-2 shadow-xl overflow-hidden m3-spring"
            style={{
              backgroundColor: `rgba(255, 255, 255, ${tintAlpha})`,
              backdropFilter: `blur(${blurPx}px)`,
              WebkitBackdropFilter: `blur(${blurPx}px)`,
              border: `${borderWidthDp}px solid rgba(255, 255, 255, 0.55)`,
              color: '#171717',
            }}
          >
            {grainOn && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.07]"
                style={{
                  backgroundImage:
                    'repeating-radial-gradient(circle at 0 0, #000 0, #000 1px, transparent 1px, transparent 4px)',
                }}
              />
            )}
            <div className="relative z-10 text-xs font-mono uppercase tracking-wider opacity-70">
              RenderEffect · {blurPx}dp Blur
            </div>
            <div className="relative z-10 font-display text-lg font-bold">
              Frosted Material Sheet
            </div>
            <p className="relative z-10 text-xs leading-relaxed opacity-85">
              Translucent glass adapts gracefully over vibrant wallpaper meshes and scrolled media headers.
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="font-medium text-neutral-600 dark:text-neutral-400">Backdrop Blur</span>
                <span className="font-mono tabular-nums">{blurPx}dp</span>
              </div>
              <input
                type="range"
                min={2}
                max={32}
                value={blurPx}
                onChange={(e) => setBlurPx(Number(e.target.value))}
                className="w-full cursor-pointer"
                style={{ accentColor: scheme.primary }}
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="font-medium text-neutral-600 dark:text-neutral-400">Surface Tint Alpha</span>
                <span className="font-mono tabular-nums">{Math.round(tintAlpha * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.15}
                max={0.88}
                step={0.03}
                value={tintAlpha}
                onChange={(e) => setTintAlpha(Number(e.target.value))}
                className="w-full cursor-pointer"
                style={{ accentColor: scheme.primary }}
              />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2">
              <span className="font-medium text-neutral-600 dark:text-neutral-400">Border</span>
              <input
                type="range"
                min={0}
                max={3}
                step={0.5}
                value={borderWidthDp}
                onChange={(e) => setBorderWidthDp(Number(e.target.value))}
                className="w-24 cursor-pointer"
                style={{ accentColor: scheme.primary }}
              />
              <span className="font-mono tabular-nums">{borderWidthDp}dp</span>
            </label>
            <button
              type="button"
              aria-pressed={grainOn}
              onClick={() => setGrainOn((g) => !g)}
              className="m3-spring-fast px-3 h-8 rounded-lg border border-neutral-200 dark:border-neutral-700 font-medium cursor-pointer"
            >
              Grain Overlay: {grainOn ? 'On' : 'Off'}
            </button>
          </div>
          <pre className="p-3 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono overflow-x-auto max-h-40">
            <code>{composeCode}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
