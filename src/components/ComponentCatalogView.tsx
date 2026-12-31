import { useMemo, useState } from 'react';
import { ScanEye, Search } from 'lucide-react';
import {
  CATALOG_CATEGORIES,
  ComponentCategory,
  ComponentId,
  InspectorConfig,
  filterCatalogComponents,
  getDefaultInspectorConfig,
} from '../utils/m3Catalog';
import { M3ColorScheme, ShapeTokens } from '../utils/m3Color';
import {
  CatalogDensityMode,
  getCatalogDensityMetrics,
} from '../utils/glanceAndTokens';
import {
  TypographyMotionConfig,
  resolveFontStack,
} from '../utils/studioPresets';
import { CodeInspectorPanel } from './CodeInspectorPanel';
import { M3InteractiveWidgets } from './M3InteractiveWidgets';
import { ShapeElevationLab } from './ShapeElevationLab';
import { StateLayerRippleLab } from './StateLayerRippleLab';
import { NotificationBannerDesignerSection } from './NotificationBannerDesignerSection';
import { HomescreenSetupPlannerSection } from './HomescreenSetupPlannerSection';
import { ThemedIconPackMakerSection } from './ThemedIconPackMakerSection';
import { FolderBadgeStylerSection } from './FolderBadgeStylerSection';
import { AodLockClockStudioSection } from './AodLockClockStudioSection';
import { CustomKeyboardThemerSection } from './CustomKeyboardThemerSection';
import { SettingsScreenBuilderSection } from './SettingsScreenBuilderSection';
import { ToastTooltipCoachmarkSection } from './ToastTooltipCoachmarkSection';
import { AppShortcutsMenuSection } from './AppShortcutsMenuSection';
import { AdaptiveIconZipExportSection } from './AdaptiveIconZipExportSection';
import { ProgressShimmerLabSection } from './ProgressShimmerLabSection';
import { ShareSheetDesignerSection } from './ShareSheetDesignerSection';
import { OnboardingEmptyKitSection } from './OnboardingEmptyKitSection';
import { SearchBarLabSection } from './SearchBarLabSection';
import { MediaPlayerStudioSection } from './MediaPlayerStudioSection';
import { ChatBubbleStudioSection } from './ChatBubbleStudioSection';
import { CalculatorDialerLabSection } from './CalculatorDialerLabSection';
import { PricingPaywallKitSection } from './PricingPaywallKitSection';
import { DateTimeDialogSuiteSection } from './DateTimeDialogSuiteSection';
import { NavRailDrawerKitSection } from './NavRailDrawerKitSection';
import { BiometricPinThemerSection } from './BiometricPinThemerSection';
import { EmailInboxSwipeSection } from './EmailInboxSwipeSection';
import { CalendarAgendaKitSection } from './CalendarAgendaKitSection';
import { FormOtpWizardSection } from './FormOtpWizardSection';
import { AudioWaveformRecorderSection } from './AudioWaveformRecorderSection';
import { FileManagerQueueSection } from './FileManagerQueueSection';
import { PhotoGalleryLightboxSection } from './PhotoGalleryLightboxSection';
import { ListStateMachineSection } from './ListStateMachineSection';
import { PermissionsRationaleSection } from './PermissionsRationaleSection';
import { resolveM3SpringCssVars } from '../utils/studioMotionAndSuite';

interface ComponentCatalogViewProps {
  scheme: M3ColorScheme;
  shapes: ShapeTokens;
  typographyConfig: TypographyMotionConfig;
  selectedId: ComponentId;
  onSelectId: (id: ComponentId) => void;
  inspectorConfig: InspectorConfig;
  onChangeInspector: (next: InspectorConfig) => void;
  onTriggerSnackbar: (message: string) => void;
  onSendToAi?: (title: string, code: string) => void;
  seedHex?: string;
  packageName?: string;
}

export function ComponentCatalogView({
  scheme,
  shapes,
  typographyConfig,
  selectedId,
  onSelectId,
  inspectorConfig,
  onChangeInspector,
  onTriggerSnackbar,
  onSendToAi,
  seedHex,
  packageName,
}: ComponentCatalogViewProps) {
  const [category, setCategory] = useState<ComponentCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [densityMode, setDensityMode] = useState<CatalogDensityMode>('standard');
  const [showHeatmap, setShowHeatmap] = useState(false);

  const density = useMemo(() => getCatalogDensityMetrics(densityMode), [densityMode]);
  const motionProfile = useMemo(
    () => resolveM3SpringCssVars(typographyConfig.motionPreset),
    [typographyConfig.motionPreset],
  );

  const filtered = useMemo(
    () => filterCatalogComponents(category, searchQuery),
    [category, searchQuery],
  );

  const selectedMeta =
    filtered.find((item) => item.id === selectedId) ||
    filterCatalogComponents('all', '').find((item) => item.id === selectedId) ||
    filtered[0];

  const handleChooseComponent = (id: ComponentId) => {
    onSelectId(id);
    onChangeInspector(getDefaultInspectorConfig(id));
  };

  return (
    <div className="space-y-6">
      {/* Header + Search + Category Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Material 3 Component Catalog
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-0.5">
            Inspect interactive Jetpack Compose widgets driven by your live dynamic color scheme and shape tokens.
          </p>
        </div>

        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search M3 components..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 pl-9 pr-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
          />
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-1.5">
        {CATALOG_CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                active
                  ? 'border-transparent'
                  : 'border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 bg-white dark:bg-neutral-900'
              }`}
              style={
                active ? { backgroundColor: scheme.primary, color: scheme.onPrimary } : undefined
              }
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Main Workspace: Component Grid + Interactive Stage */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Component Selector List */}
        <div className="xl:col-span-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-2.5 max-h-[580px] overflow-y-auto pr-1">
          {filtered.map((item) => {
            const active = selectedMeta?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleChooseComponent(item.id)}
                className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-900'
                    : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 hover:bg-neutral-50 dark:hover:bg-neutral-900/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                    {item.name}
                  </span>
                  <span
                    className="px-2 py-0.5 text-[10px] font-mono rounded-md capitalize"
                    style={{
                      backgroundColor: active ? scheme.primaryContainer : undefined,
                      color: active ? scheme.onPrimaryContainer : undefined,
                    }}
                  >
                    {item.category}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                  {item.composeSymbol}
                </div>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <div className="p-6 text-center text-xs text-neutral-500 border border-dashed border-neutral-300 dark:border-neutral-700 rounded-xl">
              No components match "{searchQuery}".
            </div>
          )}
        </div>

        {/* Live Stage + Inspector */}
        {selectedMeta && (
          <div className="xl:col-span-7 space-y-5">
            {/* Density & 48dp Touch-Target Heatmap Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-neutral-500 mr-1">Density:</span>
                {(['comfortable', 'standard', 'compact'] as CatalogDensityMode[]).map((mode) => {
                  const active = densityMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setDensityMode(mode)}
                      className={`px-2.5 py-1 text-[11px] font-medium capitalize rounded-lg border cursor-pointer ${
                        active
                          ? 'border-transparent'
                          : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                      }`}
                      style={
                        active ? { backgroundColor: scheme.primary, color: scheme.onPrimary } : undefined
                      }
                    >
                      {mode}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <span
                  className="px-2 py-0.5 rounded-md text-[10px] font-mono font-medium"
                  style={{
                    backgroundColor: scheme.surfaceContainerHigh,
                    color: scheme.onSurfaceVariant,
                  }}
                >
                  Motion: {motionProfile.label} ({motionProfile.durationMs}ms)
                </span>
                <button
                  type="button"
                  aria-pressed={showHeatmap}
                  onClick={() => setShowHeatmap((v) => !v)}
                  className={`m3-spring-fast m3-spring-press inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg border cursor-pointer ${
                    showHeatmap
                      ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  <ScanEye className="w-3.5 h-3.5" />
                  <span>48dp Heatmap {showHeatmap ? 'On' : 'Off'}</span>
                </button>
              </div>
            </div>

            <div
              className="relative rounded-2xl border border-neutral-200 dark:border-neutral-800 min-h-[250px] flex flex-col items-center justify-center overflow-hidden m3-spring"
              style={{
                backgroundColor: scheme.surfaceContainerLowest,
                padding: `${density.stagePaddingPx}px`,
                gap: `${density.widgetGapPx}px`,
                fontFamily: resolveFontStack(
                  inspectorConfig.fontOverride && inspectorConfig.fontOverride !== 'inherit'
                    ? inspectorConfig.fontOverride
                    : typographyConfig.bodyFont,
                  typographyConfig.customFontName,
                ),
              }}
            >
              {showHeatmap && (
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(245, 158, 11, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(245, 158, 11, 0.14) 1px, transparent 1px)',
                    backgroundSize: '48px 48px',
                  }}
                />
              )}

              <div
                key={selectedMeta.id}
                className={`relative z-10 flex flex-col items-center justify-center animate-m3-enter m3-spring ${
                  showHeatmap
                    ? '[&_button]:outline-2 [&_button]:outline-dashed [&_button]:outline-amber-500 [&_button]:outline-offset-2'
                    : ''
                }`}
                style={{
                  transform: `scale(${density.scaleFactor})`,
                  gap: `${density.widgetGapPx}px`,
                }}
              >
                <M3InteractiveWidgets
                  config={inspectorConfig}
                  onChangeConfig={onChangeInspector}
                  scheme={scheme}
                  shapes={shapes}
                  onTriggerSnackbar={onTriggerSnackbar}
                />
              </div>

              {showHeatmap && (
                <div className="relative z-10 mt-2 px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-500/40 text-[11px] font-mono text-amber-900 dark:text-amber-200">
                  {density.failingTargetsCount === 0
                    ? `PASS · All targets ≥48dp (min btn ${density.minButtonHeightDp}dp, chip ${density.chipHeightDp}dp)`
                    : `WARN · ${density.failingTargetsCount} tight target${density.failingTargetsCount > 1 ? 's' : ''} <48dp (min btn ${density.minButtonHeightDp}dp, chip ${density.chipHeightDp}dp)`}
                </div>
              )}
            </div>

            <CodeInspectorPanel
              meta={selectedMeta}
              config={inspectorConfig}
              onChange={onChangeInspector}
              scheme={scheme}
              typographyConfig={typographyConfig}
              onTriggerSnackbar={onTriggerSnackbar}
              onSendToAi={onSendToAi}
            />
          </div>
        )}
      </div>

      {/* Expressive Shape & Elevation Lab + State Layer & Ripple Tester */}
      <ShapeElevationLab scheme={scheme} onTriggerSnackbar={onTriggerSnackbar} />
      <StateLayerRippleLab scheme={scheme} onTriggerSnackbar={onTriggerSnackbar} />

      {/* Rich Notification & Live Progress Designer */}
      <NotificationBannerDesignerSection
        scheme={scheme}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Full Homescreen Setup Planner */}
      <HomescreenSetupPlannerSection
        scheme={scheme}
        seedHex={seedHex ?? scheme.primary}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Themed Icon Pack Maker */}
      <ThemedIconPackMakerSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Folder & Notification Badge Styler */}
      <FolderBadgeStylerSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Always-On Display (AOD) & Lock Screen Clock Studio */}
      <AodLockClockStudioSection
        scheme={scheme}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Custom Keyboard (Gboard-Style) Themer */}
      <CustomKeyboardThemerSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Android Settings Screen & Switch Matrix Builder */}
      <SettingsScreenBuilderSection
        scheme={scheme}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Toast, Tooltip & Spotlight Coachmark Designer */}
      <ToastTooltipCoachmarkSection
        scheme={scheme}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* App Icon Long-Press Shortcut Menu (shortcuts.xml) */}
      <AppShortcutsMenuSection
        scheme={scheme}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Adaptive Icon & Splash Screen Android Studio ZIP Package */}
      <AdaptiveIconZipExportSection
        seedHex={seedHex ?? scheme.primary}
        scheme={scheme}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Pull-to-Refresh, Shimmer & Progress Indicator Lab */}
      <ProgressShimmerLabSection
        scheme={scheme}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Android Share Sheet & Bottom Sheet Designer */}
      <ShareSheetDesignerSection
        scheme={scheme}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Onboarding Carousel & Empty-State Kit */}
      <OnboardingEmptyKitSection
        scheme={scheme}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Search Bar & Autocomplete Filter Lab */}
      <SearchBarLabSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Media Player & Now-Playing Card Studio */}
      <MediaPlayerStudioSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Chat & Messaging Bubble Studio */}
      <ChatBubbleStudioSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Calculator & Phone Dialer Keypad Lab */}
      <CalculatorDialerLabSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Pricing, Paywall & Checkout Kit */}
      <PricingPaywallKitSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Date/Time Picker & Dialog Suite */}
      <DateTimeDialogSuiteSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Navigation Rail, Drawer & Collapsing Top Bar Kit */}
      <NavRailDrawerKitSection scheme={scheme} />

      {/* Biometric Prompt & PIN Keypad Themer */}
      <BiometricPinThemerSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Email Inbox & Swipe Actions Kit */}
      <EmailInboxSwipeSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Calendar & Agenda Kit */}
      <CalendarAgendaKitSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Form Validation, OTP & Wizard Suite */}
      <FormOtpWizardSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Audio Waveform & Voice Recorder */}
      <AudioWaveformRecorderSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* File Manager & Upload Queue */}
      <FileManagerQueueSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Photo Gallery & Lightbox EXIF Sheet */}
      <PhotoGalleryLightboxSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* List State Machine Preview */}
      <ListStateMachineSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Permissions & Rationale Dialog Kit */}
      <PermissionsRationaleSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />
    </div>
  );
}
