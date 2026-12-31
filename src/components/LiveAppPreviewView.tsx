import { useState } from 'react';
import {
  BellRing,
  Bookmark,
  CarFront,
  Clock,
  Compass,
  FileCode2,
  GitBranch,
  GitCompareArrows,
  Grid2X2,
  Home,
  Languages,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  Map as MapIcon,
  Menu,
  Music,
  Play,
  Plus,
  QrCode,
  Search,
  Settings,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Vibrate,
  Watch,
  Zap,
} from 'lucide-react';
import { AdaptiveIconSplashConfig } from '../utils/adaptiveIconSplash';
import { AndroidClockAndSystemConfig } from '../utils/androidCustomizer';
import { ContrastLevel, M3ColorScheme, ShapeStyle, ShapeTokens } from '../utils/m3Color';
import { MaterialYouWidgetConfig } from '../utils/materialYouGrid';
import { NavFlowConfig } from '../utils/navFlowBuilder';
import {
  StudioSavedPreset,
  TypographyMotionConfig,
  resolveFontStack,
} from '../utils/studioPresets';
import { SharedThemePayload } from '../utils/studioSuiteExtras';
import { AdaptiveIconSplashView } from './AdaptiveIconSplashView';
import { ThemedIconPackMakerSection } from './ThemedIconPackMakerSection';
import { ClockAndAndroidCustomizerView } from './ClockAndAndroidCustomizerView';
import { ComposeMigrationLinterView } from './ComposeMigrationLinterView';
import { EdgeToEdgePredictiveView } from './EdgeToEdgePredictiveView';
import { HapticsAndAuditView } from './HapticsAndAuditView';
import { LocaleRtlPreviewView } from './LocaleRtlPreviewView';
import { MaterialYouGridView } from './MaterialYouGridView';
import { NavFlowBuilderView } from './NavFlowBuilderView';
import { NotificationsAndChartsView } from './NotificationsAndChartsView';
import { OnboardingKitView } from './OnboardingKitView';
import { PreviewMatrixView } from './PreviewMatrixView';
import { ShareAndSpecSheetView } from './ShareAndSpecSheetView';
import { SharedMotionLabView } from './SharedMotionLabView';
import { SvgVectorConverterView } from './SvgVectorConverterView';
import { TokenDiffComparatorView } from './TokenDiffComparatorView';
import { WearFoldablePreviewView } from './WearFoldablePreviewView';
import { DemoAppWebPreviewView } from './DemoAppWebPreviewView';
import {
  ColorBlindnessMode,
  getColorBlindnessFilterId,
} from '../utils/colorBlindness';
import { ColorBlindnessBar } from './ColorBlindnessBar';
import { LockHomeTemplatesSection } from './LockHomeTemplatesSection';
import { AutoTvFocusPreviewSection } from './AutoTvFocusPreviewSection';
import { DynamicPillIslandSection } from './DynamicPillIslandSection';
import { ThemedMapTransitSection } from './ThemedMapTransitSection';
import { WeatherForecastLabSection } from './WeatherForecastLabSection';

export type PreviewSubMode =
  | 'clock'
  | 'templates'
  | 'grid'
  | 'auto-tv'
  | 'island'
  | 'maps-weather'
  | 'demo'
  | 'icons'
  | 'navflow'
  | 'rtl'
  | 'edge'
  | 'audit'
  | 'wear'
  | 'motion'
  | 'matrix'
  | 'notifications'
  | 'vector'
  | 'diff'
  | 'share'
  | 'onboarding'
  | 'linter'
  | 'simulator';

interface LiveAppPreviewViewProps {
  scheme: M3ColorScheme;
  shapes: ShapeTokens;
  seedHex: string;
  isDark: boolean;
  shapeStyle: ShapeStyle;
  contrastLevel: ContrastLevel;
  amoledBlack: boolean;
  savedPresets: StudioSavedPreset[];
  onToggleAmoledBlack: (next: boolean) => void;
  onApplySharedPayload: (payload: SharedThemePayload) => void;
  subMode: PreviewSubMode;
  onChangeSubMode: (mode: PreviewSubMode) => void;
  gridWidgets: MaterialYouWidgetConfig[];
  onChangeGridWidgets: (next: MaterialYouWidgetConfig[]) => void;
  androidConfig: AndroidClockAndSystemConfig;
  onChangeAndroidConfig: (next: AndroidClockAndSystemConfig) => void;
  typographyConfig: TypographyMotionConfig;
  adaptiveIconConfig: AdaptiveIconSplashConfig;
  onChangeAdaptiveIconConfig: (next: AdaptiveIconSplashConfig) => void;
  navFlowConfig: NavFlowConfig;
  onChangeNavFlowConfig: (next: NavFlowConfig) => void;
  packageName: string;
  appName?: string;
  onToggleDark?: (next: boolean) => void;
  onOpenGradleChecklist?: () => void;
  colorBlindnessMode?: ColorBlindnessMode;
  onChangeColorBlindnessMode?: (next: ColorBlindnessMode) => void;
  onTriggerSnackbar: (msg: string) => void;
  onSendKotlinToAi?: (title: string, kotlinCode: string) => void;
}

export function LiveAppPreviewView({
  scheme,
  shapes,
  seedHex,
  isDark,
  shapeStyle,
  contrastLevel,
  amoledBlack,
  savedPresets,
  onToggleAmoledBlack,
  onApplySharedPayload,
  subMode,
  onChangeSubMode,
  gridWidgets,
  onChangeGridWidgets,
  androidConfig,
  onChangeAndroidConfig,
  typographyConfig,
  adaptiveIconConfig,
  onChangeAdaptiveIconConfig,
  navFlowConfig,
  onChangeNavFlowConfig,
  packageName,
  appName,
  onToggleDark,
  onOpenGradleChecklist,
  colorBlindnessMode = 'normal',
  onChangeColorBlindnessMode,
  onTriggerSnackbar,
  onSendKotlinToAi,
}: LiveAppPreviewViewProps) {
  const visionFilterId = getColorBlindnessFilterId(colorBlindnessMode);
  const [simNav, setSimNav] = useState(0);
  const [liked, setLiked] = useState(true);

  const displayFontStack = resolveFontStack(
    typographyConfig.displayFont,
    typographyConfig.customFontName,
  );
  const bodyFontStack = resolveFontStack(
    typographyConfig.bodyFont,
    typographyConfig.customFontName,
  );
  const labelFontStack = resolveFontStack(
    typographyConfig.labelFont,
    typographyConfig.customFontName,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Android System, Clock Face &amp; Material You Preview
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-0.5">
            Customize lock clocks, launcher grids, adaptive icons &amp; splash screens, navigation graphs, and RTL/accessibility scaling.
          </p>
        </div>

        {/* Sub-Mode Switcher */}
        <div
          role="tablist"
          aria-label="Live preview modes"
          className="flex flex-nowrap sm:flex-wrap overflow-x-auto max-w-full p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 sm:w-fit gap-1"
        >
          {(
            [
              { id: 'clock', label: 'Clock & Android', icon: Clock },
              { id: 'templates', label: 'Widget Templates', icon: LayoutTemplate },
              { id: 'grid', label: 'Material You Grid', icon: LayoutGrid },
              { id: 'auto-tv', label: 'Auto & TV', icon: CarFront },
              { id: 'island', label: 'Pill & Island', icon: Sparkles },
              { id: 'maps-weather', label: 'Maps & Weather', icon: MapIcon },
              { id: 'demo', label: 'Demo App', icon: Smartphone },
              { id: 'icons', label: 'Icons & Splash', icon: Sparkles },
              { id: 'navflow', label: 'Nav Flow', icon: GitBranch },
              { id: 'rtl', label: 'RTL & Scale', icon: Languages },
              { id: 'edge', label: 'Edge & Back', icon: Layers },
              { id: 'audit', label: 'Haptics & A11y', icon: Vibrate },
              { id: 'wear', label: 'Wear & Foldable', icon: Watch },
              { id: 'motion', label: 'Motion Lab', icon: Zap },
              { id: 'matrix', label: '@Preview Matrix', icon: Grid2X2 },
              { id: 'notifications', label: 'Notifs & Charts', icon: BellRing },
              { id: 'vector', label: 'SVG → Vector', icon: FileCode2 },
              { id: 'diff', label: 'Token Diff', icon: GitCompareArrows },
              { id: 'share', label: 'Share & Spec', icon: QrCode },
              { id: 'onboarding', label: 'Onboarding Kit', icon: Sparkles },
              { id: 'linter', label: 'M2 → M3 Linter', icon: ShieldAlert },
              { id: 'simulator', label: 'App Simulator', icon: Smartphone },
            ] as { id: PreviewSubMode; label: string; icon: typeof Clock }[]
          ).map((tab) => {
            const Icon = tab.icon;
            const active = subMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeSubMode(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {onChangeColorBlindnessMode && (
        <ColorBlindnessBar
          mode={colorBlindnessMode}
          onChangeMode={onChangeColorBlindnessMode}
          scheme={scheme}
        />
      )}

      <div
        className="space-y-6"
        style={visionFilterId ? { filter: `url(#${visionFilterId})` } : undefined}
      >
      {subMode === 'demo' && (
        <DemoAppWebPreviewView
          scheme={scheme}
          seedHex={seedHex}
          isDark={isDark}
          amoledBlack={amoledBlack}
          shapeStyle={shapeStyle}
          contrastLevel={contrastLevel}
          onToggleDark={onToggleDark}
          onToggleAmoled={onToggleAmoledBlack}
          androidConfig={androidConfig}
          typographyConfig={typographyConfig}
          gridWidgets={gridWidgets}
          appName={appName}
          packageName={packageName}
          onOpenGradleChecklist={onOpenGradleChecklist}
        />
      )}

      {subMode === 'clock' && (
        <ClockAndAndroidCustomizerView
          scheme={scheme}
          seedHex={seedHex}
          config={androidConfig}
          onChangeConfig={onChangeAndroidConfig}
          typographyConfig={typographyConfig}
          onTriggerSnackbar={onTriggerSnackbar}
          onSendKotlinToAi={onSendKotlinToAi}
          gridWidgets={gridWidgets}
        />
      )}

      {subMode === 'templates' && (
        <LockHomeTemplatesSection
          scheme={scheme}
          isDark={isDark}
          onTriggerSnackbar={onTriggerSnackbar}
        />
      )}

      {subMode === 'grid' && (
        <MaterialYouGridView
          scheme={scheme}
          widgets={gridWidgets}
          onChangeWidgets={onChangeGridWidgets}
          typographyConfig={typographyConfig}
          packageName={packageName}
          onTriggerSnackbar={onTriggerSnackbar}
          onSendKotlinToAi={onSendKotlinToAi}
        />
      )}

      {subMode === 'auto-tv' && (
        <AutoTvFocusPreviewSection
          scheme={scheme}
          packageName={packageName}
          onTriggerSnackbar={onTriggerSnackbar}
        />
      )}

      {subMode === 'island' && (
        <DynamicPillIslandSection
          scheme={scheme}
          onTriggerSnackbar={onTriggerSnackbar}
        />
      )}

      {subMode === 'maps-weather' && (
        <div className="space-y-6">
          <ThemedMapTransitSection
            scheme={scheme}
            onTriggerSnackbar={onTriggerSnackbar}
          />
          <WeatherForecastLabSection scheme={scheme} />
        </div>
      )}

      {subMode === 'icons' && (
        <div className="space-y-6">
          <AdaptiveIconSplashView
            scheme={scheme}
            config={adaptiveIconConfig}
            onChangeConfig={onChangeAdaptiveIconConfig}
            typographyConfig={typographyConfig}
            onTriggerSnackbar={onTriggerSnackbar}
            onSendKotlinToAi={onSendKotlinToAi}
          />
          <ThemedIconPackMakerSection
            scheme={scheme}
            onTriggerSnackbar={onTriggerSnackbar}
          />
        </div>
      )}

      {subMode === 'navflow' && (
        <NavFlowBuilderView
          scheme={scheme}
          shapes={shapes}
          flow={navFlowConfig}
          onChangeFlow={onChangeNavFlowConfig}
          typographyConfig={typographyConfig}
          packageName={packageName}
          onTriggerSnackbar={onTriggerSnackbar}
          onSendKotlinToAi={onSendKotlinToAi}
        />
      )}

      {subMode === 'rtl' && (
        <LocaleRtlPreviewView
          scheme={scheme}
          shapes={shapes}
          typographyConfig={typographyConfig}
          onTriggerSnackbar={onTriggerSnackbar}
        />
      )}

      {subMode === 'edge' && (
        <EdgeToEdgePredictiveView
          scheme={scheme}
          shapes={shapes}
          androidConfig={androidConfig}
          packageName={packageName}
          onTriggerSnackbar={onTriggerSnackbar}
          onSendKotlinToAi={onSendKotlinToAi}
        />
      )}

      {subMode === 'audit' && (
        <HapticsAndAuditView
          scheme={scheme}
          androidConfig={androidConfig}
          typographyConfig={typographyConfig}
          widgets={gridWidgets}
          packageName={packageName}
          onTriggerSnackbar={onTriggerSnackbar}
          onSendKotlinToAi={onSendKotlinToAi}
        />
      )}

      {subMode === 'wear' && (
        <WearFoldablePreviewView
          scheme={scheme}
          shapes={shapes}
          androidConfig={androidConfig}
          typographyConfig={typographyConfig}
          packageName={packageName}
          onTriggerSnackbar={onTriggerSnackbar}
          onSendKotlinToAi={onSendKotlinToAi}
        />
      )}

      {subMode === 'motion' && (
        <SharedMotionLabView
          scheme={scheme}
          shapes={shapes}
          typographyConfig={typographyConfig}
          packageName={packageName}
          onTriggerSnackbar={onTriggerSnackbar}
          onSendKotlinToAi={onSendKotlinToAi}
        />
      )}

      {subMode === 'matrix' && (
        <PreviewMatrixView
          seedHex={seedHex}
          shapes={shapes}
          amoledBlack={amoledBlack}
          onToggleAmoledBlack={onToggleAmoledBlack}
          typographyConfig={typographyConfig}
          packageName={packageName}
          onTriggerSnackbar={onTriggerSnackbar}
          onSendKotlinToAi={onSendKotlinToAi}
        />
      )}

      {subMode === 'notifications' && (
        <NotificationsAndChartsView
          scheme={scheme}
          shapes={shapes}
          typographyConfig={typographyConfig}
          packageName={packageName}
          onTriggerSnackbar={onTriggerSnackbar}
          onSendKotlinToAi={onSendKotlinToAi}
        />
      )}

      {subMode === 'vector' && (
        <SvgVectorConverterView
          scheme={scheme}
          shapes={shapes}
          packageName={packageName}
          onTriggerSnackbar={onTriggerSnackbar}
          onSendKotlinToAi={onSendKotlinToAi}
        />
      )}

      {subMode === 'diff' && (
        <TokenDiffComparatorView
          scheme={scheme}
          shapes={shapes}
          seedHex={seedHex}
          isDark={isDark}
          contrastLevel={contrastLevel}
          amoledBlack={amoledBlack}
          shapeStyle={shapeStyle}
          savedPresets={savedPresets}
          onTriggerSnackbar={onTriggerSnackbar}
          onSendKotlinToAi={onSendKotlinToAi}
        />
      )}

      {subMode === 'share' && (
        <ShareAndSpecSheetView
          scheme={scheme}
          shapes={shapes}
          seedHex={seedHex}
          isDark={isDark}
          amoledBlack={amoledBlack}
          shapeStyle={shapeStyle}
          contrastLevel={contrastLevel}
          typographyConfig={typographyConfig}
          androidConfig={androidConfig}
          packageName={packageName}
          appName={appName}
          onApplySharedPayload={onApplySharedPayload}
          onTriggerSnackbar={onTriggerSnackbar}
        />
      )}

      {subMode === 'onboarding' && (
        <OnboardingKitView
          scheme={scheme}
          shapes={shapes}
          typographyConfig={typographyConfig}
          packageName={packageName}
          onTriggerSnackbar={onTriggerSnackbar}
          onSendKotlinToAi={onSendKotlinToAi}
        />
      )}

      {subMode === 'linter' && (
        <ComposeMigrationLinterView
          scheme={scheme}
          shapes={shapes}
          onTriggerSnackbar={onTriggerSnackbar}
          onSendKotlinToAi={onSendKotlinToAi}
        />
      )}

      {subMode === 'simulator' && (
        <div className="flex justify-center py-2">
          <div
            className="relative w-full max-w-[360px] h-[680px] border-[9px] border-neutral-900 dark:border-neutral-800 shadow-2xl overflow-hidden flex flex-col justify-between"
            style={{
              backgroundColor: scheme.surface,
              color: scheme.onSurface,
              borderRadius: `${androidConfig.screenCornerRadiusDp + 8}px`,
              fontFamily: bodyFontStack,
            }}
          >
            {/* Top App Bar */}
            <div
              className="px-4 py-3 flex items-center justify-between"
              style={{ backgroundColor: scheme.surfaceContainerLow }}
            >
              <Menu className="w-5 h-5" />
              <span
                className="text-sm font-semibold"
                style={{ fontFamily: displayFontStack }}
              >
                Studio Feed
              </span>
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold"
                style={{
                  backgroundColor: scheme.primaryContainer,
                  color: scheme.onPrimaryContainer,
                  fontFamily: labelFontStack,
                }}
              >
                EV
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div
                className="h-11 px-4 rounded-full flex items-center gap-2.5"
                style={{ backgroundColor: scheme.surfaceContainerHigh, color: scheme.onSurfaceVariant }}
              >
                <Search className="w-4 h-4" />
                <span className="text-xs">Search Material 3 patterns...</span>
              </div>

              {/* Hero Card */}
              <div
                className="overflow-hidden"
                style={{
                  backgroundColor: scheme.surfaceContainerLow,
                  borderRadius: shapes.large,
                }}
              >
                <img
                  src="/src/assets/images/m3_card_architecture_1797510072076.jpg"
                  alt="Architecture study"
                  className="w-full h-36 object-cover"
                />
                <div className="p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-sm font-semibold"
                      style={{ fontFamily: displayFontStack }}
                    >
                      Dynamic Surface Tokens
                    </span>
                    <button
                      type="button"
                      aria-label="Toggle bookmark"
                      onClick={() => setLiked((v) => !v)}
                      className="p-1.5 rounded-full cursor-pointer"
                      style={{
                        backgroundColor: liked ? scheme.primaryContainer : 'transparent',
                        color: liked ? scheme.onPrimaryContainer : scheme.onSurfaceVariant,
                      }}
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: scheme.onSurfaceVariant }}>
                    Adaptive corner radii ({shapes.large}) and tonal elevations synced with seed {seedHex}.
                  </p>
                </div>
              </div>

              {/* Compact Media Card */}
              <div
                className="p-3 flex items-center gap-3"
                style={{
                  backgroundColor: scheme.secondaryContainer,
                  color: scheme.onSecondaryContainer,
                  borderRadius: shapes.medium,
                }}
              >
                <img
                  src="/src/assets/images/m3_album_artwork_1797510072330.jpg"
                  alt="Soundtrack"
                  className="w-11 h-11 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div
                    className="text-xs font-semibold truncate"
                    style={{ fontFamily: displayFontStack }}
                  >
                    Harmonic Drift
                  </div>
                  <div className="text-[11px] opacity-80 truncate">Tonal Studies LP</div>
                </div>
                <button
                  type="button"
                  aria-label="Play audio sample"
                  onClick={() => onTriggerSnackbar('Playback toggled in simulator')}
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
                  style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                </button>
              </div>
            </div>

            {/* FAB */}
            <button
              type="button"
              onClick={() => onTriggerSnackbar('Created new Compose preset')}
              aria-label="Create preset"
              className="absolute right-4 bottom-20 w-12 h-12 flex items-center justify-center shadow-lg m3-spring m3-spring-press hover:scale-105 cursor-pointer"
              style={{
                backgroundColor: scheme.tertiaryContainer,
                color: scheme.onTertiaryContainer,
                borderRadius: shapes.large,
              }}
            >
              <Plus className="w-5 h-5" />
            </button>

            {/* Bottom Navigation Bar */}
            <div
              className="px-3 py-2 flex items-center justify-around"
              style={{ backgroundColor: scheme.surfaceContainer }}
            >
              {[
                { label: 'Home', icon: Home },
                { label: 'Discover', icon: Compass },
                { label: 'Audio', icon: Music },
                { label: 'Settings', icon: Settings },
              ].map((item, i) => {
                const Icon = item.icon;
                const active = simNav === i;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setSimNav(i)}
                    className="flex flex-col items-center gap-0.5 cursor-pointer"
                  >
                    <span
                      className="w-12 h-7 rounded-full flex items-center justify-center m3-spring"
                      style={{
                        backgroundColor: active ? scheme.primaryContainer : 'transparent',
                        color: active ? scheme.onPrimaryContainer : scheme.onSurfaceVariant,
                      }}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span
                      className="text-[10px] font-medium"
                      style={{ fontFamily: labelFontStack }}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
