import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Compass,
  Copy,
  Layers,
  Music,
  Play,
  Shield,
  Sparkles,
  Camera,
  Zap,
} from 'lucide-react';
import {
  AdaptiveIconSplashConfig,
  IconBackgroundFill,
  IconGlyphId,
  createDefaultAdaptiveIconSplashConfig,
  generateAdaptiveIconXml,
  generateIconBackgroundXml,
  generateSplashThemeXml,
  getAdaptiveMaskRadius,
  resolveIconColors,
  sanitizeAdaptiveIconSplashConfig,
} from '../utils/adaptiveIconSplash';
import { AppIconShape } from '../utils/androidCustomizer';
import { M3ColorScheme } from '../utils/m3Color';
import {
  STUDIO_FONT_OPTIONS,
  StudioFontFamilyId,
  TypographyMotionConfig,
  resolveFontStack,
} from '../utils/studioPresets';
import { AdaptiveIconZipExportSection } from './AdaptiveIconZipExportSection';

interface AdaptiveIconSplashViewProps {
  scheme: M3ColorScheme;
  config: AdaptiveIconSplashConfig;
  onChangeConfig: (next: AdaptiveIconSplashConfig) => void;
  typographyConfig: TypographyMotionConfig;
  onTriggerSnackbar: (msg: string) => void;
  onSendKotlinToAi?: (title: string, code: string) => void;
}

const GLYPH_OPTIONS: { id: IconGlyphId; label: string; icon: typeof Sparkles }[] = [
  { id: 'sparkles', label: 'Sparkles', icon: Sparkles },
  { id: 'compass', label: 'Compass', icon: Compass },
  { id: 'music', label: 'Audio', icon: Music },
  { id: 'camera', label: 'Camera', icon: Camera },
  { id: 'shield', label: 'Shield', icon: Shield },
  { id: 'bolt', label: 'Bolt', icon: Zap },
  { id: 'layers', label: 'Layers', icon: Layers },
  { id: 'monogram', label: 'Text Monogram', icon: Sparkles },
];

const MASK_OPTIONS: { id: AppIconShape | 'square'; label: string }[] = [
  { id: 'squircle', label: 'Squircle' },
  { id: 'circle', label: 'Circle' },
  { id: 'rounded-square', label: 'Rounded' },
  { id: 'teardrop', label: 'Teardrop' },
  { id: 'square', label: 'Legacy' },
];

function renderGlyphNode(
  config: AdaptiveIconSplashConfig,
  color: string,
  sizePx: number,
  fontStack: string,
) {
  if (config.glyph === 'monogram') {
    return (
      <span
        className="font-bold tracking-tight select-none leading-none"
        style={{
          color,
          fontSize: `${Math.round(sizePx * 0.88)}px`,
          fontFamily: fontStack,
        }}
      >
        {config.monogramText || 'M3'}
      </span>
    );
  }
  const found = GLYPH_OPTIONS.find((g) => g.id === config.glyph) ?? GLYPH_OPTIONS[0];
  const Icon = found.icon;
  return <Icon style={{ color, width: `${sizePx}px`, height: `${sizePx}px` }} />;
}

export function AdaptiveIconSplashView({
  scheme,
  config,
  onChangeConfig,
  typographyConfig,
  onTriggerSnackbar,
  onSendKotlinToAi,
}: AdaptiveIconSplashViewProps) {
  const [xmlTab, setXmlTab] = useState<'icon' | 'bg' | 'splash'>('icon');
  const [copied, setCopied] = useState(false);
  const [splashPhase, setSplashPhase] = useState<'idle' | 'playing' | 'done'>('idle');

  const patch = (next: Partial<AdaptiveIconSplashConfig>) => {
    onChangeConfig(sanitizeAdaptiveIconSplashConfig({ ...config, ...next }));
  };

  useEffect(() => {
    if (splashPhase !== 'playing') return;
    const t = window.setTimeout(() => setSplashPhase('done'), config.splashDurationMs);
    return () => window.clearTimeout(t);
  }, [splashPhase, config.splashDurationMs]);

  const colors = resolveIconColors(config, scheme);
  const monogramFontStack = resolveFontStack(config.monogramFont, typographyConfig.customFontName);
  const taglineFontStack = resolveFontStack(
    typographyConfig.labelFont,
    typographyConfig.customFontName,
  );

  const bgStyle =
    config.backgroundFill === 'solid'
      ? colors.bgStart
      : config.backgroundFill === 'linear-gradient'
        ? `linear-gradient(135deg, ${colors.bgStart} 0%, ${colors.bgEnd} 100%)`
        : `radial-gradient(circle at 28% 24%, ${colors.bgEnd} 0%, ${colors.bgStart} 72%)`;

  const xmlCode = useMemo(() => {
    if (xmlTab === 'icon') return generateAdaptiveIconXml(config);
    if (xmlTab === 'bg') return generateIconBackgroundXml(config, scheme);
    return generateSplashThemeXml(config, scheme);
  }, [xmlTab, config, scheme]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(xmlCode);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar('Copied Android icon/splash XML');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-neutral-900 dark:text-neutral-100">
            Adaptive Launcher Icon &amp; Android 12+ Splash Studio
          </h2>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Design layered adaptive icons, test OEM mask shapes &amp; monochrome theming, and animate your SplashScreen exit.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onChangeConfig(createDefaultAdaptiveIconSplashConfig());
            onTriggerSnackbar('Reset Adaptive Icon & Splash settings');
          }}
          className="px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
        >
          Reset Defaults
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <div className="xl:col-span-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Foreground Glyph
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {GLYPH_OPTIONS.map((g) => {
                const active = config.glyph === g.id;
                const Icon = g.icon;
                return (
                  <button
                    key={g.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => patch({ glyph: g.id })}
                    className={`p-2 rounded-xl border text-[11px] font-medium flex flex-col items-center gap-1 cursor-pointer ${
                      active
                        ? 'border-transparent'
                        : 'border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
                    }`}
                    style={
                      active ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer } : undefined
                    }
                  >
                    {g.id === 'monogram' ? (
                      <span className="font-bold text-xs leading-4">{config.monogramText || 'M3'}</span>
                    ) : (
                      <Icon className="w-4 h-4" />
                    )}
                    <span className="truncate w-full text-center">{g.label.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {config.glyph === 'monogram' && (
            <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
              <div>
                <label className="block text-[11px] text-neutral-500 mb-1">Monogram (1-3 chars)</label>
                <input
                  type="text"
                  maxLength={3}
                  value={config.monogramText}
                  onChange={(e) => patch({ monogramText: e.target.value })}
                  className="w-full h-8 px-2.5 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900"
                />
              </div>
              <div>
                <label className="block text-[11px] text-neutral-500 mb-1">Monogram Font</label>
                <select
                  value={config.monogramFont}
                  onChange={(e) => patch({ monogramFont: e.target.value as StudioFontFamilyId })}
                  className="w-full h-8 px-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900"
                >
                  {STUDIO_FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.id === 'custom' && typographyConfig.customFontName
                        ? `Custom: ${typographyConfig.customFontName}`
                        : f.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-neutral-700 dark:text-neutral-300">Foreground Scale</span>
              <span className="font-mono tabular-nums">{Math.round(config.foregroundScale * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.52}
              max={0.96}
              step={0.02}
              value={config.foregroundScale}
              onChange={(e) => patch({ foregroundScale: Number(e.target.value) })}
              className="w-full cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-neutral-700 dark:text-neutral-300">
              Background Layer Fill
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'solid', label: 'Solid Seed' },
                  { id: 'linear-gradient', label: 'Linear Grad' },
                  { id: 'radial-mesh', label: 'Radial Mesh' },
                ] as { id: IconBackgroundFill; label: string }[]
              ).map((fill) => {
                const active = config.backgroundFill === fill.id;
                return (
                  <button
                    key={fill.id}
                    type="button"
                    onClick={() => patch({ backgroundFill: fill.id })}
                    className={`h-8 text-xs font-medium rounded-lg border cursor-pointer ${
                      active ? 'border-transparent' : 'border-neutral-200 dark:border-neutral-800'
                    }`}
                    style={
                      active ? { backgroundColor: scheme.primary, color: scheme.onPrimary } : undefined
                    }
                  >
                    {fill.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span className="font-medium">Android 13+ Monochrome Layer</span>
              <input
                type="checkbox"
                checked={config.includeMonochromeLayer}
                onChange={(e) => patch({ includeMonochromeLayer: e.target.checked })}
                className="w-4 h-4 rounded"
              />
            </label>
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span className="font-medium">Override Seed with Custom Icon Colors</span>
              <input
                type="checkbox"
                checked={config.useCustomColors}
                onChange={(e) => patch({ useCustomColors: e.target.checked })}
                className="w-4 h-4 rounded"
              />
            </label>
            {config.useCustomColors && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <label className="flex items-center gap-2 text-xs">
                  <span>Bg</span>
                  <input
                    type="color"
                    value={config.customBgHex}
                    onChange={(e) => patch({ customBgHex: e.target.value })}
                    className="w-8 h-7 rounded cursor-pointer"
                  />
                  <span className="font-mono text-[11px]">{config.customBgHex}</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <span>Fg</span>
                  <input
                    type="color"
                    value={config.customFgHex}
                    onChange={(e) => patch({ customFgHex: e.target.value })}
                    className="w-8 h-7 rounded cursor-pointer"
                  />
                  <span className="font-mono text-[11px]">{config.customFgHex}</span>
                </label>
              </div>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
            <span className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Android 12+ SplashScreen Settings
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-neutral-500 mb-1">Bottom Brand Tagline</label>
                <input
                  type="text"
                  value={config.splashTagline}
                  onChange={(e) => patch({ splashTagline: e.target.value })}
                  className="w-full h-8 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-neutral-500 mb-1">
                  <span>Exit Duration</span>
                  <span className="font-mono tabular-nums">{config.splashDurationMs}ms</span>
                </div>
                <input
                  type="range"
                  min={400}
                  max={1500}
                  step={50}
                  value={config.splashDurationMs}
                  onChange={(e) => patch({ splashDurationMs: Number(e.target.value) })}
                  className="w-full cursor-pointer mt-1"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Live Previews + XML Output */}
        <div className="xl:col-span-7 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Launcher Mask & Monochrome Showcase */}
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                  Adaptive Mask Preview
                </span>
                <select
                  aria-label="Icon mask shape"
                  value={config.previewMask}
                  onChange={(e) => patch({ previewMask: e.target.value as AppIconShape | 'square' })}
                  className="h-7 px-2 text-[11px] rounded-md border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
                >
                  {MASK_OPTIONS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-around py-3">
                <div className="flex flex-col items-center gap-2">
                  <div
                    className="w-24 h-24 shadow-lg flex items-center justify-center relative overflow-hidden"
                    style={{
                      background: bgStyle,
                      borderRadius: getAdaptiveMaskRadius(config.previewMask),
                    }}
                  >
                    <div
                      className="flex items-center justify-center transition-transform"
                      style={{ transform: `scale(${config.foregroundScale})` }}
                    >
                      {renderGlyphNode(config, colors.fg, 48, monogramFontStack)}
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-neutral-500">Full Color Icon</span>
                </div>

                {config.includeMonochromeLayer && (
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className="w-24 h-24 shadow-md flex items-center justify-center"
                      style={{
                        backgroundColor: scheme.primaryContainer,
                        borderRadius: getAdaptiveMaskRadius(config.previewMask),
                      }}
                    >
                      <div style={{ transform: `scale(${config.foregroundScale})` }}>
                        {renderGlyphNode(config, scheme.onPrimaryContainer, 48, monogramFontStack)}
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-neutral-500">Themed Mono</span>
                  </div>
                )}
              </div>

              {/* OEM Mask Row */}
              <div className="grid grid-cols-5 gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
                {MASK_OPTIONS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => patch({ previewMask: m.id })}
                    className="flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <span
                      className="w-10 h-10 flex items-center justify-center shadow-xs"
                      style={{
                        background: bgStyle,
                        borderRadius: getAdaptiveMaskRadius(m.id),
                      }}
                    >
                      {renderGlyphNode(config, colors.fg, 18, monogramFontStack)}
                    </span>
                    <span className="text-[10px] text-neutral-500">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Splash Screen Animated Preview */}
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                  SplashScreen Launch Simulator
                </span>
                <button
                  type="button"
                  onClick={() => setSplashPhase('playing')}
                  className="inline-flex items-center gap-1 px-2.5 h-7 text-[11px] font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
                >
                  <Play className="w-3 h-3 fill-current shrink-0" />
                  Play Launch
                </button>
              </div>

              <div
                className="h-52 rounded-2xl border border-neutral-200 dark:border-neutral-800 flex flex-col items-center justify-between py-6 px-4 overflow-hidden transition-colors"
                style={{
                  backgroundColor: splashPhase === 'done' ? scheme.surface : colors.bgStart,
                }}
              >
                <div className="text-[10px] font-mono opacity-60" style={{ color: splashPhase === 'done' ? scheme.onSurface : colors.fg }}>
                  {splashPhase === 'done' ? 'MainActivity Ready' : 'Theme.App.Starting'}
                </div>

                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center transition-all"
                  style={{
                    backgroundColor: splashPhase === 'done' ? scheme.primaryContainer : 'rgba(255,255,255,0.14)',
                    transform: splashPhase === 'playing' ? 'scale(1.18)' : splashPhase === 'done' ? 'scale(0.85)' : 'scale(1)',
                    opacity: splashPhase === 'done' ? 0.9 : 1,
                    transitionDuration: `${config.splashDurationMs}ms`,
                  }}
                >
                  {renderGlyphNode(
                    config,
                    splashPhase === 'done' ? scheme.onPrimaryContainer : colors.fg,
                    32,
                    monogramFontStack,
                  )}
                </div>

                <div
                  className="text-xs font-medium tracking-wide text-center"
                  style={{
                    color: splashPhase === 'done' ? scheme.onSurfaceVariant : colors.fg,
                    fontFamily: taglineFontStack,
                  }}
                >
                  {splashPhase === 'done' ? 'Compose Content Mounted' : config.splashTagline}
                </div>
              </div>
            </div>
          </div>

          {/* XML Code Viewer */}
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950">
                {(
                  [
                    { id: 'icon', label: 'ic_launcher.xml' },
                    { id: 'bg', label: 'ic_launcher_background.xml' },
                    { id: 'splash', label: 'themes_splash.xml' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setXmlTab(t.id)}
                    className={`px-2.5 py-1 text-[11px] font-mono rounded-md cursor-pointer ${
                      xmlTab === t.id ? 'bg-white dark:bg-neutral-800 shadow-xs' : 'text-neutral-500'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                {onSendKotlinToAi && (
                  <button
                    type="button"
                    onClick={() => onSendKotlinToAi('Adaptive Icon & Splash Resources', xmlCode)}
                    className="inline-flex items-center gap-1 px-2.5 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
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
                  {copied ? 'Copied' : 'Copy XML'}
                </button>
              </div>
            </div>

            <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-60">
              <code>{xmlCode}</code>
            </pre>
          </div>
        </div>
      </div>

      <AdaptiveIconZipExportSection
        seedHex={scheme.primary}
        scheme={scheme}
        config={config}
        onTriggerSnackbar={onTriggerSnackbar}
      />
    </div>
  );
}
