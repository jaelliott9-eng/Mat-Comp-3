import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Inbox,
  Loader2,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { M3ColorScheme, ShapeTokens } from '../utils/m3Color';
import { TypographyMotionConfig, resolveFontStack } from '../utils/studioPresets';
import {
  DEFAULT_ONBOARDING_SLIDES,
  PERMISSION_PRESETS,
  PermissionKind,
  UiStateKind,
  generateOnboardingCarouselKt,
  generatePermissionDialogKt,
  generateUiStateViewsKt,
} from '../utils/studioSuiteExtras';

interface OnboardingKitViewProps {
  scheme: M3ColorScheme;
  shapes: ShapeTokens;
  typographyConfig: TypographyMotionConfig;
  packageName: string;
  onTriggerSnackbar: (msg: string) => void;
  onSendKotlinToAi?: (title: string, kotlinCode: string) => void;
}

export function OnboardingKitView({
  scheme,
  shapes,
  typographyConfig,
  packageName,
  onTriggerSnackbar,
  onSendKotlinToAi,
}: OnboardingKitViewProps) {
  const [slides, setSlides] = useState(DEFAULT_ONBOARDING_SLIDES);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [permissionKind, setPermissionKind] = useState<PermissionKind>('notifications');
  const [uiStateKind, setUiStateKind] = useState<UiStateKind>('empty');
  const [codeTab, setCodeTab] = useState<'carousel' | 'permission' | 'state'>('carousel');
  const [copied, setCopied] = useState(false);

  const displayFont = resolveFontStack(typographyConfig.displayFont, typographyConfig.customFontName);
  const bodyFont = resolveFontStack(typographyConfig.bodyFont, typographyConfig.customFontName);

  const activeSlide = slides[activeSlideIdx];
  const activePermission = PERMISSION_PRESETS[permissionKind];

  const generatedCode = useMemo(() => {
    if (codeTab === 'permission') return generatePermissionDialogKt(permissionKind, packageName);
    if (codeTab === 'state') return generateUiStateViewsKt(uiStateKind, packageName);
    return generateOnboardingCarouselKt(slides, packageName);
  }, [codeTab, permissionKind, uiStateKind, slides, packageName]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedCode);
    } catch {
      // Ignore clipboard restriction
    }
    setCopied(true);
    onTriggerSnackbar(`Copied Compose ${codeTab} kit snippet`);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const PermissionIcon =
    permissionKind === 'location' ? MapPin : permissionKind === 'camera' ? Camera : Bell;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left: Interactive Previews */}
      <div className="xl:col-span-6 space-y-5">
        {/* Welcome Carousel */}
        <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Welcome Carousel Preview
            </h2>
            <span className="text-[11px] font-mono text-neutral-500">
              Slide {activeSlideIdx + 1} / {slides.length}
            </span>
          </div>

          <div
            data-testid="onboarding-carousel-preview"
            className="p-6 flex flex-col items-center text-center justify-between min-h-[210px] border border-black/10"
            style={{
              backgroundColor: scheme.surfaceContainerLow,
              color: scheme.onSurface,
              borderRadius: shapes.extraLarge,
              fontFamily: bodyFont,
            }}
          >
            <div className="space-y-2 my-auto">
              <div
                className="w-11 h-11 mx-auto rounded-2xl flex items-center justify-center font-bold text-sm"
                style={{
                  backgroundColor: scheme.primaryContainer,
                  color: scheme.onPrimaryContainer,
                }}
              >
                0{activeSlideIdx + 1}
              </div>
              <h3 className="text-lg font-bold" style={{ fontFamily: displayFont }}>
                {activeSlide.title}
              </h3>
              <p className="text-xs max-w-sm leading-relaxed" style={{ color: scheme.onSurfaceVariant }}>
                {activeSlide.subtitle}
              </p>
            </div>

            <div className="w-full flex items-center justify-between gap-2 pt-5">
              <button
                type="button"
                aria-label="Previous onboarding slide"
                disabled={activeSlideIdx === 0}
                onClick={() => setActiveSlideIdx((i) => Math.max(0, i - 1))}
                className="h-8 px-2.5 inline-flex items-center gap-1 text-xs font-medium rounded-lg border border-black/10 disabled:opacity-35 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Back
              </button>

              <div className="flex items-center gap-1.5">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Go to slide ${idx + 1}`}
                    onClick={() => setActiveSlideIdx(idx)}
                    className="h-2 rounded-full transition-all cursor-pointer"
                    style={{
                      width: idx === activeSlideIdx ? '20px' : '8px',
                      backgroundColor:
                        idx === activeSlideIdx ? scheme.primary : scheme.outlineVariant,
                    }}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (activeSlideIdx < slides.length - 1) {
                    setActiveSlideIdx((i) => i + 1);
                  } else {
                    onTriggerSnackbar('Onboarding flow completed!');
                  }
                }}
                className="h-8 px-3 inline-flex items-center gap-1 text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: scheme.primary,
                  color: scheme.onPrimary,
                  borderRadius: shapes.small,
                }}
              >
                {activeSlide.cta}
                {activeSlideIdx < slides.length - 1 && <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="slide-title-input" className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                Active Slide Title
              </label>
              <input
                id="slide-title-input"
                type="text"
                value={activeSlide.title}
                onChange={(e) => {
                  const val = e.target.value;
                  setSlides((prev) =>
                    prev.map((s, idx) => (idx === activeSlideIdx ? { ...s, title: val } : s)),
                  );
                }}
                className="w-full h-8 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
              />
            </div>
            <div>
              <label htmlFor="slide-cta-input" className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                Button Label
              </label>
              <input
                id="slide-cta-input"
                type="text"
                value={activeSlide.cta}
                onChange={(e) => {
                  const val = e.target.value;
                  setSlides((prev) =>
                    prev.map((s, idx) => (idx === activeSlideIdx ? { ...s, cta: val } : s)),
                  );
                }}
                className="w-full h-8 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
              />
            </div>
          </div>
        </section>

        {/* Permission Prompt & State Previews */}
        <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Android Permission Prompt
            </h2>
            <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950 gap-1">
              {(['notifications', 'location', 'camera'] as PermissionKind[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setPermissionKind(p);
                    setCodeTab('permission');
                  }}
                  className={`px-2.5 py-1 text-[11px] font-medium capitalize rounded-md cursor-pointer ${
                    permissionKind === p
                      ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                      : 'text-neutral-500'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div
            data-testid="permission-dialog-preview"
            className="p-5 space-y-3 border border-black/10"
            style={{
              backgroundColor: scheme.surfaceContainerHigh,
              color: scheme.onSurface,
              borderRadius: shapes.extraLarge,
            }}
          >
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
              >
                <PermissionIcon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold" style={{ fontFamily: displayFont }}>
                  {activePermission.title}
                </div>
                <div className="text-[10px] font-mono opacity-75">{activePermission.manifest}</div>
              </div>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: scheme.onSurfaceVariant }}>
              {activePermission.rationale}
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => onTriggerSnackbar('Permission deferred')}
                className="px-3 h-8 text-xs font-medium rounded-lg cursor-pointer"
                style={{ color: scheme.primary }}
              >
                Not Now
              </button>
              <button
                type="button"
                onClick={() => onTriggerSnackbar(`Simulated ${permissionKind} permission granted`)}
                className="px-3.5 h-8 text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: scheme.primary,
                  color: scheme.onPrimary,
                  borderRadius: shapes.small,
                }}
              >
                {activePermission.allowLabel}
              </button>
            </div>
          </div>

          <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                Loading, Empty &amp; Error States
              </h3>
              <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950 gap-1">
                {(['loading', 'empty', 'error'] as UiStateKind[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setUiStateKind(st);
                      setCodeTab('state');
                    }}
                    className={`px-2.5 py-1 text-[11px] font-medium capitalize rounded-md cursor-pointer ${
                      uiStateKind === st
                        ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                        : 'text-neutral-500'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div
              data-testid="ui-state-preview"
              className="p-5 flex flex-col items-center text-center gap-2 border border-black/10"
              style={{
                backgroundColor:
                  uiStateKind === 'error' ? scheme.errorContainer : scheme.surfaceContainerLow,
                color:
                  uiStateKind === 'error' ? scheme.onErrorContainer : scheme.onSurface,
                borderRadius: shapes.large,
              }}
            >
              {uiStateKind === 'loading' && (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" style={{ color: scheme.primary }} />
                  <div className="text-xs font-medium">Syncing dynamic tokens...</div>
                </>
              )}
              {uiStateKind === 'empty' && (
                <>
                  <Inbox className="w-6 h-6 opacity-75" style={{ color: scheme.primary }} />
                  <div className="text-xs font-semibold">No saved presets yet</div>
                  <div className="text-[11px] opacity-80">Save your active theme to reuse across apps.</div>
                </>
              )}
              {uiStateKind === 'error' && (
                <>
                  <AlertTriangle className="w-6 h-6" />
                  <div className="text-xs font-semibold">Couldn&apos;t refresh data</div>
                  <button
                    type="button"
                    onClick={() => onTriggerSnackbar('Retrying request...')}
                    className="mt-1 px-3 h-7 text-[11px] font-semibold rounded-lg cursor-pointer"
                    style={{ backgroundColor: scheme.error, color: scheme.onError }}
                  >
                    Retry
                  </button>
                </>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Right: Compose Kotlin Exporter */}
      <section className="xl:col-span-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3 xl:sticky xl:top-20">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950 gap-1">
            {(
              [
                { id: 'carousel', label: 'Carousel.kt' },
                { id: 'permission', label: 'Permission.kt' },
                { id: 'state', label: 'States.kt' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCodeTab(tab.id)}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  codeTab === tab.id
                    ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                    : 'text-neutral-500'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {onSendKotlinToAi && (
              <button
                type="button"
                onClick={() => onSendKotlinToAi(`Compose ${codeTab} Kit`, generatedCode)}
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

        <pre
          data-testid="onboarding-kit-code"
          className="p-4 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-[560px]"
        >
          <code>{generatedCode}</code>
        </pre>
      </section>
    </div>
  );
}
