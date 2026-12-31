import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BatteryCharging,
  Check,
  Copy,
  Layers,
  RotateCcw,
  ShieldCheck,
  Signal,
  Sparkles,
  Wifi,
} from 'lucide-react';
import { AndroidClockAndSystemConfig } from '../utils/androidCustomizer';
import {
  CutoutDisplayMode,
  EdgeToEdgeConfig,
  NavBarScrimMode,
  SystemBarIconMode,
  computePredictiveBackTransform,
  createDefaultEdgeToEdgeConfig,
  generateEdgeToEdgeActivityKt,
} from '../utils/edgeToEdgeAndHaptics';
import { M3ColorScheme, ShapeTokens } from '../utils/m3Color';
import { WALLPAPER_PRESETS } from '../utils/wallpaperExtractor';

interface EdgeToEdgePredictiveViewProps {
  scheme: M3ColorScheme;
  shapes: ShapeTokens;
  androidConfig: AndroidClockAndSystemConfig;
  packageName: string;
  onTriggerSnackbar: (msg: string) => void;
  onSendKotlinToAi?: (title: string, code: string) => void;
}

export function EdgeToEdgePredictiveView({
  scheme,
  shapes,
  androidConfig,
  packageName,
  onTriggerSnackbar,
  onSendKotlinToAi,
}: EdgeToEdgePredictiveViewProps) {
  const [config, setConfig] = useState<EdgeToEdgeConfig>(() =>
    createDefaultEdgeToEdgeConfig(),
  );
  const [showInsetGuides, setShowInsetGuides] = useState(true);
  const [copied, setCopied] = useState(false);

  const transform = useMemo(
    () => computePredictiveBackTransform(config.predictiveBackProgress),
    [config.predictiveBackProgress],
  );

  const kotlinOutput = useMemo(
    () => generateEdgeToEdgeActivityKt(config, packageName),
    [config, packageName],
  );

  const presetWallpaper = WALLPAPER_PRESETS.find(
    (w) => w.id === androidConfig.wallpaperId,
  );
  const bgUrl =
    androidConfig.wallpaperId === 'custom' && androidConfig.customWallpaperUrl
      ? androidConfig.customWallpaperUrl
      : presetWallpaper?.imageUrl ?? null;

  const statusTextColor =
    config.statusBarIcons === 'dark-icons' ? '#111827' : '#FFFFFF';

  const navBarOverlayBg =
    config.navBarScrim === 'transparent'
      ? 'transparent'
      : config.navBarScrim === 'translucent'
        ? 'rgba(255, 255, 255, 0.28)'
        : 'rgba(0, 0, 0, 0.52)';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(kotlinOutput);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar('Copied MainActivityEdgeToEdge.kt');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Interactive Android 15 Device Simulator */}
      <div className="xl:col-span-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 flex flex-col items-center gap-3">
        <div className="flex items-center justify-between w-full text-xs">
          <span className="font-semibold text-neutral-800 dark:text-neutral-200">
            Edge-to-Edge &amp; Back Gesture Frame
          </span>
          <span className="font-mono text-[11px] text-neutral-500 tabular-nums">
            Back: {Math.round(config.predictiveBackProgress * 100)}%
          </span>
        </div>

        <div
          data-testid="edge-to-edge-phone"
          className="relative w-full max-w-[332px] h-[590px] border-[9px] border-neutral-900 dark:border-neutral-800 shadow-2xl overflow-hidden bg-neutral-950"
          style={{ borderRadius: `${androidConfig.screenCornerRadiusDp + 6}px` }}
        >
          {/* Underlying Destination (Revealed during Predictive Back) */}
          <div
            className="absolute inset-0 flex flex-col justify-between p-5"
            style={{
              backgroundColor: scheme.surfaceContainerLowest,
              color: scheme.onSurface,
            }}
          >
            <div className="pt-8 space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider opacity-60">
                Previous Destination
              </div>
              <div className="text-lg font-display font-bold">Launcher Home</div>
              <p className="text-xs opacity-75">
                Revealed behind the scaling foreground route as the user drags from the edge.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pb-8">
              <div
                className="h-20 rounded-2xl p-3 flex flex-col justify-end text-xs font-semibold"
                style={{
                  backgroundColor: scheme.primaryContainer,
                  color: scheme.onPrimaryContainer,
                }}
              >
                Weather
              </div>
              <div
                className="h-20 rounded-2xl p-3 flex flex-col justify-end text-xs font-semibold"
                style={{
                  backgroundColor: scheme.secondaryContainer,
                  color: scheme.onSecondaryContainer,
                }}
              >
                Focus
              </div>
            </div>
          </div>

          {/* Scrim behind foreground card */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{ backgroundColor: `rgba(0,0,0,${transform.scrimOpacity})` }}
          />

          {/* Foreground Edge-to-Edge Screen Layer */}
          <div
            data-testid="predictive-back-foreground"
            className="absolute inset-0 flex flex-col justify-between overflow-hidden shadow-2xl transition-transform duration-75"
            style={{
              transform: `translateX(${transform.translateX}px) scale(${transform.scale})`,
              borderRadius: `${transform.cornerRadiusDp}px`,
              backgroundColor: scheme.surface,
              color: scheme.onSurface,
            }}
          >
            {/* Full-bleed hero wallpaper extending under status bar */}
            <div className="relative h-56 shrink-0 overflow-hidden">
              {bgUrl ? (
                <img
                  src={bgUrl}
                  alt="Edge-to-edge backdrop"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className="w-full h-full"
                  style={{
                    background: `linear-gradient(135deg, ${scheme.primary}, ${scheme.tertiary})`,
                  }}
                />
              )}

              {/* Status Bar WindowInset Guide */}
              <div
                className="absolute top-0 inset-x-0 px-5 pt-2.5 pb-1.5 flex items-center justify-between text-[11px] font-mono tabular-nums transition-colors"
                style={{
                  color: statusTextColor,
                  backgroundColor: showInsetGuides
                    ? 'rgba(56, 189, 248, 0.22)'
                    : 'transparent',
                  borderBottom: showInsetGuides
                    ? '1px dashed rgba(56, 189, 248, 0.7)'
                    : 'none',
                }}
              >
                <span>9:41</span>
                <span className="w-3 h-3 rounded-full bg-black border border-neutral-800" />
                <span className="inline-flex items-center gap-1">
                  <Signal className="w-3 h-3" />
                  <Wifi className="w-3 h-3" />
                  <BatteryCharging className="w-3.5 h-3.5" />
                </span>
              </div>

              <div
                className="absolute bottom-3 left-4 right-4 px-3 py-2 rounded-xl backdrop-blur-md"
                style={{
                  backgroundColor: 'rgba(15, 23, 42, 0.45)',
                  color: '#FFFFFF',
                }}
              >
                <div className="text-xs font-semibold">Detail Destination</div>
                <div className="text-[10px] opacity-80">
                  Cutout: {config.cutoutMode} · safeDrawingPadding:{' '}
                  {config.enableSafeDrawingPadding ? 'On' : 'Off'}
                </div>
              </div>
            </div>

            {/* Middle Screen Body */}
            <div
              className="flex-1 p-4 space-y-3 overflow-y-auto"
              style={{
                paddingTop: config.enableSafeDrawingPadding ? '16px' : '6px',
              }}
            >
              <div
                className="p-3.5 space-y-1.5"
                style={{
                  backgroundColor: scheme.surfaceContainerLow,
                  borderRadius: shapes.large,
                }}
              >
                <div className="text-xs font-semibold flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" style={{ color: scheme.primary }} />
                  WindowInsets.safeDrawing
                </div>
                <p className="text-[11px] leading-relaxed opacity-80">
                  Content bleeds smoothly behind transparent system bars while interactive controls stay clear of cutouts and gesture strips.
                </p>
              </div>

              {/* Left Edge Predictive Back Chevron Indicator */}
              {config.predictiveBackProgress > 0 && (
                <div
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium shadow-md"
                  style={{
                    backgroundColor: scheme.primary,
                    color: scheme.onPrimary,
                  }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Swiping back...
                </div>
              )}
            </div>

            {/* Bottom Navigation Bar WindowInset Guide */}
            <div
              className="px-4 py-2.5 flex items-center justify-center transition-colors"
              style={{
                backgroundColor: navBarOverlayBg,
                borderTop: showInsetGuides
                  ? '1px dashed rgba(244, 114, 182, 0.7)'
                  : 'none',
              }}
            >
              <span
                className="h-1 rounded-full"
                style={{
                  width: `${androidConfig.gesturePillWidthDp}px`,
                  backgroundColor:
                    config.navBarScrim === 'scrim'
                      ? '#FFFFFF'
                      : scheme.onSurfaceVariant,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Controls + Compose Code Export */}
      <div className="xl:col-span-7 space-y-5">
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Android 15 Edge-to-Edge &amp; Predictive Back Controls
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Configure transparent SystemBarStyle contrast, cutouts, and preview back-swipe scale transforms.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setConfig(createDefaultEdgeToEdgeConfig())}
              className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="edge-status-icons"
                className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
              >
                Status Bar Icons
              </label>
              <select
                id="edge-status-icons"
                value={config.statusBarIcons}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    statusBarIcons: e.target.value as SystemBarIconMode,
                  })
                }
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
              >
                <option value="auto">Auto (System Theme)</option>
                <option value="light-icons">Light Icons (Dark Scrim)</option>
                <option value="dark-icons">Dark Icons (Light Bg)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="edge-navbar-scrim"
                className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
              >
                Navigation Bar Style
              </label>
              <select
                id="edge-navbar-scrim"
                value={config.navBarScrim}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    navBarScrim: e.target.value as NavBarScrimMode,
                  })
                }
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
              >
                <option value="transparent">Full Transparent</option>
                <option value="translucent">Translucent Tint</option>
                <option value="scrim">Protected Dark Scrim</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="edge-cutout-mode"
                className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
              >
                Display Cutout Mode
              </label>
              <select
                id="edge-cutout-mode"
                value={config.cutoutMode}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    cutoutMode: e.target.value as CutoutDisplayMode,
                  })
                }
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
              >
                <option value="shortEdges">shortEdges (M3 Default)</option>
                <option value="always">always (Android 15)</option>
                <option value="default">default</option>
              </select>
            </div>
          </div>

          {/* Predictive Back Gesture Scrubber */}
          <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="predictive-back-slider"
                className="text-xs font-semibold text-neutral-800 dark:text-neutral-200"
              >
                Predictive Back Gesture Scrub ({Math.round(config.predictiveBackProgress * 100)}%)
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setConfig({
                      ...config,
                      predictiveBackProgress:
                        config.predictiveBackProgress > 0.4 ? 0 : 0.72,
                    })
                  }
                  className="px-2.5 py-1 text-[11px] font-medium rounded-lg cursor-pointer"
                  style={{
                    backgroundColor: scheme.primaryContainer,
                    color: scheme.onPrimaryContainer,
                  }}
                >
                  {config.predictiveBackProgress > 0.4
                    ? 'Release Swipe'
                    : 'Simulate Back Swipe'}
                </button>
              </div>
            </div>

            <input
              id="predictive-back-slider"
              type="range"
              min={0}
              max={1}
              step={0.04}
              value={config.predictiveBackProgress}
              onChange={(e) =>
                setConfig({
                  ...config,
                  predictiveBackProgress: Number(e.target.value),
                })
              }
              className="w-full cursor-pointer"
              style={{ accentColor: scheme.primary }}
            />

            <div className="flex flex-wrap items-center gap-5 pt-1 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showInsetGuides}
                  onChange={(e) => setShowInsetGuides(e.target.checked)}
                  className="w-4 h-4 rounded accent-neutral-900"
                />
                Show Safe WindowInset Guides
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.enableSafeDrawingPadding}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      enableSafeDrawingPadding: e.target.checked,
                    })
                  }
                  className="w-4 h-4 rounded accent-neutral-900"
                />
                Apply `.safeDrawingPadding()`
              </label>
            </div>
          </div>
        </div>

        {/* Kotlin MainActivity Export */}
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" style={{ color: scheme.primary }} />
              <h3 className="font-display text-sm font-semibold">
                MainActivityEdgeToEdge.kt
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {onSendKotlinToAi && (
                <button
                  type="button"
                  onClick={() =>
                    onSendKotlinToAi('Android 15 Edge-to-Edge Activity', kotlinOutput)
                  }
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

          <pre className="p-4 rounded-xl bg-neutral-950 text-neutral-100 text-xs font-mono leading-relaxed overflow-x-auto max-h-80">
            <code>{kotlinOutput}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
