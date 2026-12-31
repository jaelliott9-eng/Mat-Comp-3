import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  FileJson,
  Image as ImageIcon,
  Pipette,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Upload,
} from 'lucide-react';
import { AndroidClockAndSystemConfig } from '../utils/androidCustomizer';
import {
  AccessibilityAutoFixPatch,
  computeAccessibilityAutoFix,
  runAccessibilityAudit,
} from '../utils/accessibilityAudit';
import {
  ColorBlindnessMode,
  getColorBlindnessFilterId,
} from '../utils/colorBlindness';
import { ColorBlindnessBar } from './ColorBlindnessBar';
import { TonalRampExplorerSection } from './TonalRampExplorerSection';
import { ThemeParkKitSection } from './ThemeParkKitSection';
import { ThemeVariantMatrixSection } from './ThemeVariantMatrixSection';
import { WallpaperMeshGeneratorSection } from './WallpaperMeshGeneratorSection';
import { ThemeUploadHubSection } from './ThemeUploadHubSection';
import { PaletteStringImporterCard } from './PaletteStringImporterCard';
import { CircadianThemeSchedulerSection } from './CircadianThemeSchedulerSection';
import { ThemeStoryCardSection } from './ThemeStoryCardSection';
import { ThemeSplitCompareSection } from './ThemeSplitCompareSection';
import { SeasonalMoodPacksSection } from './SeasonalMoodPacksSection';
import { ScreenshotFramerSection } from './ScreenshotFramerSection';
import { ThemeQrBadgeSection } from './ThemeQrBadgeSection';
import { ColorVisionSimulatorSection } from './ColorVisionSimulatorSection';
import { WallpaperCropExtractorSection } from './WallpaperCropExtractorSection';
import { PrintableSpecDeckSection } from './PrintableSpecDeckSection';
import { ColorHarmonyWheelSection } from './ColorHarmonyWheelSection';
import { DarkElevationTunerSection } from './DarkElevationTunerSection';
import { ThemeChangelogBuilderSection } from './ThemeChangelogBuilderSection';
import { ChartPaletteBuilderSection } from './ChartPaletteBuilderSection';
import { WhiteLabelFlavorExporterSection } from './WhiteLabelFlavorExporterSection';
import { FeatureGraphicGeneratorSection } from './FeatureGraphicGeneratorSection';
import {
  ContrastLevel,
  M3ColorScheme,
  ShapeStyle,
  formatContrastBadge,
  getContrastRatio,
} from '../utils/m3Color';
import { StudioSavedPreset, TypographyMotionConfig } from '../utils/studioPresets';
import {
  ExtractedSeedCandidate,
  WALLPAPER_PRESETS,
  WallpaperPreset,
  extractSeedCandidatesFromRgba,
} from '../utils/wallpaperExtractor';

interface ColorSystemViewProps {
  seedHex: string;
  onSelectSeed: (hex: string) => void;
  scheme: M3ColorScheme;
  isDark: boolean;
  onOpenCustomPicker: () => void;
  onTriggerSnackbar: (msg: string) => void;
  onSyncWallpaperToPhone?: (wallpaperId: string, customImageUrl: string | null) => void;
  contrastLevel?: ContrastLevel;
  androidConfig?: AndroidClockAndSystemConfig;
  typographyConfig?: TypographyMotionConfig;
  onApplyAutoFix?: (patch: AccessibilityAutoFixPatch) => void;
  colorBlindnessMode?: ColorBlindnessMode;
  onChangeColorBlindnessMode?: (next: ColorBlindnessMode) => void;
  onOpenTokensImporter?: () => void;
  shapeStyle?: ShapeStyle;
  amoledBlack?: boolean;
  savedPresets?: StudioSavedPreset[];
  onApplyVariant?: (variant: {
    isDark: boolean;
    amoledBlack: boolean;
    contrastLevel: ContrastLevel;
  }) => void;
  onApplyUploadedTheme?: (theme: {
    seedHex: string;
    isDark: boolean;
    amoledBlack: boolean;
    contrastLevel: ContrastLevel;
    shapeStyle: ShapeStyle;
    name: string;
  }) => void;
  packageName?: string;
  onApplyCircadianSlot?: (slot: {
    seedHex: string;
    isDark: boolean;
    amoledBlack: boolean;
    label: string;
  }) => void;
}

export function ColorSystemView({
  seedHex,
  onSelectSeed,
  scheme,
  isDark,
  onOpenCustomPicker,
  onTriggerSnackbar,
  onSyncWallpaperToPhone,
  contrastLevel,
  androidConfig,
  typographyConfig,
  onApplyAutoFix,
  colorBlindnessMode = 'normal',
  onChangeColorBlindnessMode,
  onOpenTokensImporter,
  shapeStyle = 'standard',
  amoledBlack = false,
  savedPresets = [],
  onApplyVariant,
  onApplyUploadedTheme,
  packageName,
  onApplyCircadianSlot,
}: ColorSystemViewProps) {
  const visionFilterId = getColorBlindnessFilterId(colorBlindnessMode);
  const [selectedPreset, setSelectedPreset] = useState<WallpaperPreset>(WALLPAPER_PRESETS[0]);
  const [extractedSeeds, setExtractedSeeds] = useState<ExtractedSeedCandidate[]>(
    WALLPAPER_PRESETS[0].fallbackSeeds,
  );
  const [customImageUrl, setCustomImageUrl] = useState<string | null>(null);

  const runCanvasExtraction = (imgSrc: string, fallback: ExtractedSeedCandidate[]) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const w = 64;
        const h = 64;
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setExtractedSeeds(fallback);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h).data;
        const seeds = extractSeedCandidatesFromRgba(data, 4);
        setExtractedSeeds(seeds.length > 0 ? seeds : fallback);
      } catch {
        setExtractedSeeds(fallback);
      }
    };
    img.onerror = () => setExtractedSeeds(fallback);
    img.src = imgSrc;
  };

  useEffect(() => {
    if (customImageUrl) return;
    runCanvasExtraction(selectedPreset.imageUrl, selectedPreset.fallbackSeeds);
  }, [selectedPreset, customImageUrl]);

  const handleUploadWallpaper = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomImageUrl(reader.result);
        runCanvasExtraction(reader.result, WALLPAPER_PRESETS[0].fallbackSeeds);
        onTriggerSnackbar(`Extracted seeds from ${file.name}`);
      }
    };
    reader.readAsDataURL(file);
  };

  const rolePairs: { label: string; bg: string; fg: string; token: string }[] = [
    { label: 'Primary / OnPrimary', bg: scheme.primary, fg: scheme.onPrimary, token: 'primary' },
    { label: 'Primary Container', bg: scheme.primaryContainer, fg: scheme.onPrimaryContainer, token: 'primaryContainer' },
    { label: 'Secondary / OnSecondary', bg: scheme.secondary, fg: scheme.onSecondary, token: 'secondary' },
    { label: 'Secondary Container', bg: scheme.secondaryContainer, fg: scheme.onSecondaryContainer, token: 'secondaryContainer' },
    { label: 'Tertiary / OnTertiary', bg: scheme.tertiary, fg: scheme.onTertiary, token: 'tertiary' },
    { label: 'Tertiary Container', bg: scheme.tertiaryContainer, fg: scheme.onTertiaryContainer, token: 'tertiaryContainer' },
    { label: 'Error / OnError', bg: scheme.error, fg: scheme.onError, token: 'error' },
    { label: 'Surface / OnSurface', bg: scheme.surface, fg: scheme.onSurface, token: 'surface' },
    { label: 'Surface Container', bg: scheme.surfaceContainer, fg: scheme.onSurface, token: 'surfaceContainer' },
    { label: 'Surface Container High', bg: scheme.surfaceContainerHigh, fg: scheme.onSurface, token: 'surfaceContainerHigh' },
    { label: 'Inverse Surface', bg: scheme.inverseSurface, fg: scheme.inverseOnSurface, token: 'inverseSurface' },
    { label: 'Surface Highest', bg: scheme.surfaceContainerHighest, fg: scheme.onSurfaceVariant, token: 'surfaceContainerHighest' },
  ];

  const auditReport = useMemo(() => {
    if (!contrastLevel || !androidConfig || !typographyConfig) return null;
    return runAccessibilityAudit(scheme, contrastLevel, androidConfig, typographyConfig, isDark);
  }, [scheme, contrastLevel, androidConfig, typographyConfig, isDark]);

  const autoFixPatch = useMemo(() => {
    if (!auditReport || !contrastLevel || !androidConfig || !typographyConfig) return null;
    return computeAccessibilityAutoFix(auditReport, contrastLevel, androidConfig, typographyConfig);
  }, [auditReport, contrastLevel, androidConfig, typographyConfig]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Material You Color System &amp; Wallpaper Extractor
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-0.5">
            Sample dominant seed colors from curated Android wallpapers or inspect WCAG contrast across {isDark ? 'Dark' : 'Light'} roles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenTokensImporter && (
            <button
              type="button"
              onClick={onOpenTokensImporter}
              className="inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5" />
              Import Tokens JSON
            </button>
          )}
          <button
            type="button"
            onClick={onOpenCustomPicker}
            className="inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <Pipette className="w-3.5 h-3.5" />
            Custom Eyedropper &amp; Hex
          </button>
        </div>
      </div>

      {/* Wallpaper Seed Extractor Card */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-neutral-500" />
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Dynamic Wallpaper Seed Extractor
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onSyncWallpaperToPhone && (
              <button
                type="button"
                onClick={() =>
                  onSyncWallpaperToPhone(
                    customImageUrl ? 'custom' : selectedPreset.id,
                    customImageUrl,
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg cursor-pointer"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Sync to Phone Backdrop</span>
              </button>
            )}
            <label className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Wallpaper</span>
              <input type="file" accept="image/*" onChange={handleUploadWallpaper} className="hidden" />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Curated Wallpapers */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {WALLPAPER_PRESETS.map((wp) => {
              const active = !customImageUrl && selectedPreset.id === wp.id;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => {
                    setCustomImageUrl(null);
                    setSelectedPreset(wp);
                    onSelectSeed(wp.fallbackSeeds[0].hex);
                    onTriggerSnackbar(`Extracted seed from ${wp.title}`);
                  }}
                  className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-neutral-900 dark:border-white ring-1 ring-neutral-900 dark:ring-white'
                      : 'border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
                  }`}
                >
                  <img
                    src={wp.imageUrl}
                    alt={wp.title}
                    className="w-full h-24 object-cover rounded-lg mb-2"
                  />
                  <div className="text-xs font-semibold truncate text-neutral-900 dark:text-neutral-100">
                    {wp.title}
                  </div>
                  <div className="text-[11px] truncate text-neutral-500 dark:text-neutral-400">
                    {wp.subtitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Extracted Swatch Candidates */}
          <div className="lg:col-span-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                {customImageUrl ? 'Uploaded Wallpaper Seeds' : `${selectedPreset.title} Palette`}
              </span>
              <span className="font-mono tabular-nums text-neutral-500">
                Active: {seedHex}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {extractedSeeds.map((cand) => {
                const isSelected = seedHex.toUpperCase() === cand.hex.toUpperCase();
                return (
                  <button
                    key={cand.hex + cand.roleLabel}
                    type="button"
                    onClick={() => {
                      onSelectSeed(cand.hex);
                      onTriggerSnackbar(`Applied ${cand.roleLabel} (${cand.hex})`);
                    }}
                    className={`p-2.5 rounded-xl border flex items-center gap-3 text-left cursor-pointer ${
                      isSelected
                        ? 'border-neutral-900 dark:border-white bg-white dark:bg-neutral-900'
                        : 'border-neutral-200 dark:border-neutral-800 bg-white/70 dark:bg-neutral-900/60'
                    }`}
                  >
                    <span
                      className="w-8 h-8 rounded-lg shrink-0 border border-black/15 flex items-center justify-center"
                      style={{ backgroundColor: cand.hex }}
                    >
                      {isSelected && <Check className="w-4 h-4 text-white drop-shadow" />}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate text-neutral-900 dark:text-neutral-100">
                        {cand.roleLabel}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-neutral-500">
                        {cand.hex} · {cand.score}%
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Full-App WCAG Accessibility Audit */}
      {auditReport && (
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-neutral-500" />
              <div>
                <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  Accessibility &amp; Contrast Audit ({auditReport.scorePercent}%)
                </h2>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {auditReport.passedCount} pass · {auditReport.warnCount} warn ·{' '}
                  {auditReport.failCount} fail across role pairs, clock readability, and body scale.
                </p>
              </div>
            </div>

            {autoFixPatch && autoFixPatch.summary.length > 0 && onApplyAutoFix && (
              <button
                type="button"
                onClick={() => onApplyAutoFix(autoFixPatch)}
                className="inline-flex items-center gap-1.5 px-3.5 h-8 text-xs font-semibold rounded-lg cursor-pointer"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Auto-Fix ({autoFixPatch.summary.length})</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {auditReport.findings.map((finding) => (
              <div
                key={finding.id}
                className={`p-2.5 rounded-xl border flex items-start gap-2 text-xs ${
                  finding.severity === 'pass'
                    ? 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/60'
                    : finding.severity === 'warn'
                      ? 'border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/30'
                      : 'border-red-200 dark:border-red-900/60 bg-red-50/60 dark:bg-red-950/30'
                }`}
              >
                {finding.severity === 'pass' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertTriangle
                    className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                      finding.severity === 'warn'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  />
                )}
                <div className="min-w-0">
                  <div className="font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                    {finding.label}
                  </div>
                  <div className="text-[11px] text-neutral-600 dark:text-neutral-400">
                    {finding.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Color-Blindness Vision Simulator */}
      {onChangeColorBlindnessMode && (
        <ColorBlindnessBar
          mode={colorBlindnessMode}
          onChangeMode={onChangeColorBlindnessMode}
          scheme={scheme}
        />
      )}

      {/* M3 Tonal Role Pair Grid */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"
        style={visionFilterId ? { filter: `url(#${visionFilterId})` } : undefined}
      >
        {rolePairs.map((pair) => {
          const ratio = getContrastRatio(pair.bg, pair.fg);
          const badge = formatContrastBadge(ratio);
          return (
            <div
              key={pair.token}
              className="rounded-xl p-4 border border-black/10 dark:border-white/10 flex flex-col justify-between min-h-[104px]"
              style={{ backgroundColor: pair.bg, color: pair.fg }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold">{pair.label}</div>
                  <div className="text-[11px] font-mono opacity-80">{pair.token}</div>
                </div>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-black/15 text-current tabular-nums">
                  {ratio}:1 · {badge}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums pt-4 opacity-90">
                <span>BG {pair.bg}</span>
                <span>FG {pair.fg}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full 0-100 Tonal Palette Ramp Explorer & Harmonic Seeds */}
      <TonalRampExplorerSection
        seedHex={seedHex}
        onSelectSeed={onSelectSeed}
        onTriggerSnackbar={onTriggerSnackbar}
        scheme={scheme}
        filterId={visionFilterId}
      />

      {/* Light / Dark / AMOLED / High-Contrast Variant Matrix */}
      <ThemeVariantMatrixSection
        seedHex={seedHex}
        scheme={scheme}
        onApplyVariant={onApplyVariant}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Before / After Theme Split-Compare Slider */}
      <ThemeSplitCompareSection
        scheme={scheme}
        seedHex={seedHex}
        isDark={isDark}
      />

      {/* Remade Seasonal & Mood Theme Packs */}
      <SeasonalMoodPacksSection
        scheme={scheme}
        activeSeedHex={seedHex}
        activeIsDark={isDark}
        onApplyPack={(pack) => {
          onSelectSeed(pack.seedHex);
          onApplyUploadedTheme?.(pack);
        }}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Material You Wallpaper & Mesh Generator */}
      <WallpaperMeshGeneratorSection
        scheme={scheme}
        seedHex={seedHex}
        onSyncWallpaperToPhone={onSyncWallpaperToPhone}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Samsung Good Lock Theme Park Compatibility Kit & Exporter */}
      <ThemeParkKitSection
        scheme={scheme}
        seedHex={seedHex}
        isDark={isDark}
        shapeStyle={shapeStyle}
        onTriggerSnackbar={onTriggerSnackbar}
        onImportThemeParkPack={(pack) => {
          onSelectSeed(pack.seedHex);
          onApplyUploadedTheme?.({
            seedHex: pack.seedHex,
            isDark: pack.isDark,
            amoledBlack,
            contrastLevel: contrastLevel ?? 'standard',
            shapeStyle: pack.shapeStyle,
            name: pack.name,
          });
        }}
      />

      {/* Shareable Theme Story Card */}
      <ThemeStoryCardSection
        scheme={scheme}
        seedHex={seedHex}
        isDark={isDark}
        fontName={
          typographyConfig?.displayFont === 'custom'
            ? typographyConfig.customFontName || 'Custom'
            : typographyConfig?.displayFont || 'Inter'
        }
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Google Play / Showcase Screenshot Framer */}
      <ScreenshotFramerSection
        scheme={scheme}
        seedHex={seedHex}
        isDark={isDark}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Scannable Theme QR Code Badge */}
      <ThemeQrBadgeSection
        scheme={scheme}
        seedHex={seedHex}
        isDark={isDark}
        amoledBlack={amoledBlack}
        shapeStyle={shapeStyle}
        contrastLevel={contrastLevel ?? 'standard'}
        displayFont={typographyConfig?.displayFont}
        bodyFont={typographyConfig?.bodyFont}
        clockFont={typographyConfig?.clockFont}
        motionPreset={typographyConfig?.motionPreset}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Theme Upload & Auto-Publish Hub */}
      <ThemeUploadHubSection
        scheme={scheme}
        seedHex={seedHex}
        isDark={isDark}
        amoledBlack={amoledBlack}
        contrastLevel={contrastLevel ?? 'standard'}
        shapeStyle={shapeStyle}
        onApplyUploadedTheme={onApplyUploadedTheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Clipboard / CSS / Coolors Palette Importer */}
      <PaletteStringImporterCard
        scheme={scheme}
        seedHex={seedHex}
        onSelectSeed={onSelectSeed}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Time-of-Day (Circadian) Theme Scheduler */}
      <CircadianThemeSchedulerSection
        scheme={scheme}
        packageName={packageName}
        onApplySlot={onApplyCircadianSlot}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Color-Blindness & Vision Matrix Simulator */}
      <ColorVisionSimulatorSection
        scheme={scheme}
        activeMode={colorBlindnessMode}
        onSelectMode={onChangeColorBlindnessMode}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Photo Wallpaper Extractor & Crop Tester */}
      <WallpaperCropExtractorSection
        scheme={scheme}
        seedHex={seedHex}
        onSelectSeed={onSelectSeed}
        onSyncWallpaperToPhone={onSyncWallpaperToPhone}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Printable Theme Spec Sheet (HTML / PDF Deck) */}
      <PrintableSpecDeckSection
        scheme={scheme}
        seedHex={seedHex}
        isDark={isDark}
        shapeStyle={shapeStyle}
        fontDisplay={
          typographyConfig?.displayFont === 'custom'
            ? typographyConfig.customFontName || 'Custom'
            : typographyConfig?.displayFont || 'Inter'
        }
        fontBody={
          typographyConfig?.bodyFont === 'custom'
            ? typographyConfig.customFontName || 'Custom'
            : typographyConfig?.bodyFont || 'Inter'
        }
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Interactive Color Harmony Wheel */}
      <ColorHarmonyWheelSection
        scheme={scheme}
        seedHex={seedHex}
        onSelectSeed={onSelectSeed}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Dark-Mode Elevation & Low-Light Tuner */}
      <DarkElevationTunerSection
        scheme={scheme}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Theme Release Notes & Changelog Builder */}
      <ThemeChangelogBuilderSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Data Visualization & Chart Palette Builder */}
      <ChartPaletteBuilderSection
        seedHex={seedHex}
        scheme={scheme}
        isDark={isDark}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* White-Label Multi-Flavor Gradle Exporter */}
      <WhiteLabelFlavorExporterSection
        seedHex={seedHex}
        scheme={scheme}
        amoledBlack={amoledBlack}
        savedPresets={savedPresets}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Play Store Feature Graphic & Banner Generator */}
      <FeatureGraphicGeneratorSection
        seedHex={seedHex}
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />
    </div>
  );
}
