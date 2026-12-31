import { useMemo, useState } from 'react';
import { Check, CloudSun, Copy, Maximize2, Minimize2, Sparkles, Zap } from 'lucide-react';
import { M3ColorScheme, ShapeTokens } from '../utils/m3Color';
import { generateSharedTransitionMotionKt } from '../utils/liveWeatherAndDevices';
import {
  MOTION_PRESETS,
  MotionPresetId,
  TypographyMotionConfig,
  resolveFontStack,
} from '../utils/studioPresets';

interface SharedMotionLabViewProps {
  scheme: M3ColorScheme;
  shapes: ShapeTokens;
  typographyConfig: TypographyMotionConfig;
  packageName: string;
  onTriggerSnackbar: (msg: string) => void;
  onSendKotlinToAi?: (title: string, kotlinCode: string) => void;
}

export function SharedMotionLabView({
  scheme,
  shapes,
  typographyConfig,
  packageName,
  onTriggerSnackbar,
  onSendKotlinToAi,
}: SharedMotionLabViewProps) {
  const [expanded, setExpanded] = useState(false);
  const [springPreset, setSpringPreset] = useState<MotionPresetId>(
    typographyConfig.motionPreset,
  );
  const [slowMo, setSlowMo] = useState(false);
  const [copied, setCopied] = useState(false);

  const springMeta =
    MOTION_PRESETS.find((p) => p.id === springPreset) ?? MOTION_PRESETS[0];

  const transitionDurationMs = Math.round(springMeta.durationMs * (slowMo ? 2.6 : 1));
  const transitionTiming = springMeta.cubicBezierCss;

  const displayFont = resolveFontStack(typographyConfig.displayFont, typographyConfig.customFontName);
  const bodyFont = resolveFontStack(typographyConfig.bodyFont, typographyConfig.customFontName);

  const kotlinCode = useMemo(
    () => generateSharedTransitionMotionKt(springPreset, packageName),
    [springPreset, packageName],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(kotlinCode);
    } catch {
      // Ignore clipboard permission failure
    }
    setCopied(true);
    onTriggerSnackbar('Copied SharedTransitionLab.kt');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Interactive Shared Bounds Stage */}
      <section className="xl:col-span-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4" style={{ color: scheme.primary }} />
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              SharedTransitionLayout Morph Stage
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-pressed={slowMo}
              onClick={() => setSlowMo((v) => !v)}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg border cursor-pointer ${
                slowMo
                  ? 'border-neutral-900 dark:border-white bg-neutral-100 dark:bg-neutral-800'
                  : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300'
              }`}
            >
              {slowMo ? 'Slow-Mo (0.35x)' : '1x Speed'}
            </button>
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg cursor-pointer"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              {expanded ? 'Collapse Hero' : 'Morph to Detail'}
            </button>
          </div>
        </div>

        {/* Spring Curve Picker */}
        <div className="grid grid-cols-3 gap-2">
          {MOTION_PRESETS.map((preset) => {
            const active = springPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSpringPreset(preset.id)}
                className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                  active
                    ? 'border-transparent shadow-xs'
                    : 'border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
                }`}
                style={
                  active
                    ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }
                    : undefined
                }
              >
                <div className="text-xs font-semibold truncate">{preset.label}</div>
                <div className="text-[10px] font-mono opacity-80 mt-0.5">
                  {preset.durationMs}ms
                </div>
              </button>
            );
          })}
        </div>

        {/* Animated Surface */}
        <div
          className="relative min-h-[290px] rounded-2xl p-4 flex items-center justify-center overflow-hidden"
          style={{
            backgroundColor: scheme.surface,
            border: `1px solid ${scheme.outlineVariant}`,
            fontFamily: bodyFont,
          }}
        >
          <button
            type="button"
            data-testid="shared-morph-target"
            data-expanded={String(expanded)}
            onClick={() => setExpanded((v) => !v)}
            className="text-left shadow-lg cursor-pointer overflow-hidden flex flex-col justify-between"
            style={{
              width: expanded ? '100%' : '230px',
              minHeight: expanded ? '245px' : '124px',
              padding: expanded ? '22px' : '16px',
              borderRadius: expanded ? shapes.extraLarge : shapes.large,
              backgroundColor: expanded ? scheme.primaryContainer : scheme.surfaceContainerHigh,
              color: expanded ? scheme.onPrimaryContainer : scheme.onSurface,
              transition: `all ${transitionDurationMs}ms ${transitionTiming}`,
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: scheme.primary,
                    color: scheme.onPrimary,
                    transition: `all ${transitionDurationMs}ms ${transitionTiming}`,
                  }}
                >
                  <CloudSun className="w-4 h-4" />
                </span>
                <div>
                  <div
                    className="text-sm font-bold"
                    style={{ fontFamily: displayFont }}
                  >
                    {expanded ? 'Detail Hero Destination' : 'Compact Card'}
                  </div>
                  <div className="text-[11px] opacity-80">
                    key = &quot;hero-card&quot; · {springMeta.label}
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-mono opacity-75">
                {expanded ? 'Tap to shrink' : 'Tap to morph'}
              </span>
            </div>

            {expanded && (
              <div className="mt-4 pt-3 border-t border-black/10 dark:border-white/10 space-y-2">
                <p className="text-xs leading-relaxed opacity-90">
                  Compose SharedTransitionLayout interpolates corner radii ({shapes.large} &rarr;{' '}
                  {shapes.extraLarge}), bounds, and typography cleanly along your spring curve.
                </p>
                <div className="flex items-center gap-2 text-[11px] font-mono font-semibold">
                  <span>Duration: {transitionDurationMs}ms</span>
                  <span>·</span>
                  <span>Damping: {springPreset}</span>
                </div>
              </div>
            )}
          </button>
        </div>
      </section>

      {/* SharedTransitionLayout Kotlin Output */}
      <section className="xl:col-span-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              SharedTransitionLab.kt
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              ExperimentalSharedTransitionApi boundsTransform synced to {springMeta.label}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {onSendKotlinToAi && (
              <button
                type="button"
                onClick={() => onSendKotlinToAi('SharedTransitionLayout', kotlinCode)}
                className="inline-flex items-center gap-1.5 px-2.5 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Ask AI
              </button>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg cursor-pointer"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Code'}
            </button>
          </div>
        </div>

        <pre className="p-4 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-[380px]">
          <code>{kotlinCode}</code>
        </pre>
      </section>
    </div>
  );
}
