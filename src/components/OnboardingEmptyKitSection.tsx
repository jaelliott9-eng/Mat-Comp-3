import { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Inbox,
  Palette,
  Rocket,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { buildOnboardingKitComposeKt } from '../utils/studioMotionAndSuite';

interface OnboardingEmptyKitSectionProps {
  scheme: M3ColorScheme;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

const SLIDES = [
  {
    title: 'Dynamic Palettes',
    body: 'Extract balanced light and dark Material You roles from any wallpaper or seed hex.',
    icon: Palette,
    tag: 'Step 1 of 3',
  },
  {
    title: 'Accessible by Default',
    body: 'Verify WCAG contrast, color-blindness clarity, and 48dp touch targets live.',
    icon: ShieldCheck,
    tag: 'Step 2 of 3',
  },
  {
    title: 'Ship Straight to Studio',
    body: 'Export Jetpack Compose themes, Glance widgets, adaptive icons, and Gradle flavors.',
    icon: Rocket,
    tag: 'Step 3 of 3',
  },
];

export function OnboardingEmptyKitSection({
  scheme,
  packageName,
  onTriggerSnackbar,
}: OnboardingEmptyKitSectionProps) {
  const [surfaceMode, setSurfaceMode] = useState<'carousel' | 'empty'>('carousel');
  const [slideIdx, setSlideIdx] = useState(0);
  const [indicatorStyle, setIndicatorStyle] = useState<'dots' | 'pill' | 'bar'>('pill');
  const [ctaLabel, setCtaLabel] = useState('Get Started');
  const [copied, setCopied] = useState(false);

  const composeCode = useMemo(
    () => buildOnboardingKitComposeKt(indicatorStyle, ctaLabel, packageName),
    [indicatorStyle, ctaLabel, packageName],
  );

  const activeSlide = SLIDES[slideIdx];
  const SlideIcon = activeSlide.icon;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeCode);
    } catch {
      // Clipboard may be restricted
    }
    setCopied(true);
    onTriggerSnackbar('Copied onboarding Compose snippet');
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Onboarding Carousel &amp; Empty-State Kit
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Preview multi-step welcome slides, page indicators, and friendly zero-data screens with spring transitions.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-neutral-100 dark:bg-neutral-950 gap-1">
            {(['carousel', 'empty'] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={surfaceMode === m}
                onClick={() => setSurfaceMode(m)}
                className={`m3-spring-fast px-2.5 py-1 text-xs font-medium rounded-lg capitalize cursor-pointer ${
                  surfaceMode === m
                    ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                    : 'text-neutral-500'
                }`}
              >
                {m === 'carousel' ? 'Onboarding' : 'Empty State'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="m3-spring-fast m3-spring-press inline-flex items-center gap-1 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            Copy
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Interactive Preview Card */}
        <div
          className="lg:col-span-6 rounded-2xl border border-black/10 dark:border-white/10 p-6 min-h-[270px] flex flex-col justify-between"
          style={{ backgroundColor: scheme.surfaceContainerLow, color: scheme.onSurface }}
        >
          {surfaceMode === 'carousel' ? (
            <>
              <div key={slideIdx} className="animate-m3-enter space-y-3 text-center my-auto">
                <div
                  className="w-16 h-16 rounded-3xl mx-auto flex items-center justify-center shadow-sm"
                  style={{
                    backgroundColor: scheme.primaryContainer,
                    color: scheme.onPrimaryContainer,
                  }}
                >
                  <SlideIcon className="w-8 h-8" />
                </div>
                <div className="text-[11px] font-mono opacity-65">{activeSlide.tag}</div>
                <h3 className="font-display text-lg font-bold">{activeSlide.title}</h3>
                <p className="text-xs max-w-xs mx-auto leading-relaxed opacity-80">
                  {activeSlide.body}
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 gap-3">
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                  disabled={slideIdx === 0}
                  aria-label="Previous onboarding slide"
                  className="m3-spring-fast m3-spring-press px-2.5 h-8 rounded-lg text-xs font-medium inline-flex items-center gap-1 disabled:opacity-35 cursor-pointer"
                  style={{ color: scheme.primary }}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back
                </button>

                {/* Page Indicator */}
                <div className="flex items-center gap-1.5">
                  {SLIDES.map((s, idx) => {
                    const active = idx === slideIdx;
                    if (indicatorStyle === 'bar') {
                      return (
                        <button
                          key={s.title}
                          type="button"
                          aria-label={`Go to slide ${idx + 1}`}
                          onClick={() => setSlideIdx(idx)}
                          className="h-1.5 rounded-full m3-spring cursor-pointer"
                          style={{
                            width: active ? '28px' : '16px',
                            backgroundColor: active ? scheme.primary : scheme.outlineVariant,
                          }}
                        />
                      );
                    }
                    return (
                      <button
                        key={s.title}
                        type="button"
                        aria-label={`Go to slide ${idx + 1}`}
                        onClick={() => setSlideIdx(idx)}
                        className="h-2 rounded-full m3-spring cursor-pointer"
                        style={{
                          width: indicatorStyle === 'pill' && active ? '24px' : '8px',
                          backgroundColor: active ? scheme.primary : scheme.outlineVariant,
                        }}
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (slideIdx < SLIDES.length - 1) {
                      setSlideIdx((i) => i + 1);
                    } else {
                      onTriggerSnackbar('Onboarding completed!');
                    }
                  }}
                  className="m3-spring-fast m3-spring-press px-3.5 h-8 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
                >
                  {slideIdx === SLIDES.length - 1 ? ctaLabel : 'Next'}
                  {slideIdx < SLIDES.length - 1 && <ChevronRight className="w-3.5 h-3.5" />}
                </button>
              </div>
            </>
          ) : (
            <div className="animate-m3-enter my-auto text-center space-y-3 py-4">
              <div
                className="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
                style={{
                  backgroundColor: scheme.secondaryContainer,
                  color: scheme.onSecondaryContainer,
                }}
              >
                <Inbox className="w-8 h-8" />
              </div>
              <h3 className="font-display text-base font-bold">No Saved Palettes Yet</h3>
              <p className="text-xs max-w-xs mx-auto opacity-80 leading-relaxed">
                Start by sampling a wallpaper or creating your first Material You brand seed.
              </p>
              <button
                type="button"
                onClick={() => onTriggerSnackbar('Empty-state primary action tapped')}
                className="m3-spring-fast m3-spring-press px-4 h-9 rounded-full text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                {ctaLabel}
              </button>
            </div>
          )}
        </div>

        {/* Settings + Code */}
        <div className="lg:col-span-6 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="space-y-1">
              <span className="font-medium text-neutral-600 dark:text-neutral-400">Indicator Style</span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['dots', 'pill', 'bar'] as const).map((style) => (
                  <button
                    key={style}
                    type="button"
                    aria-pressed={indicatorStyle === style}
                    onClick={() => setIndicatorStyle(style)}
                    className={`m3-spring-fast h-8 rounded-lg border text-xs font-medium capitalize cursor-pointer ${
                      indicatorStyle === style
                        ? 'border-transparent'
                        : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                    }`}
                    style={
                      indicatorStyle === style
                        ? { backgroundColor: scheme.primary, color: scheme.onPrimary }
                        : undefined
                    }
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>
            <label className="space-y-1">
              <span className="font-medium text-neutral-600 dark:text-neutral-400">CTA Label</span>
              <input
                type="text"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
              />
            </label>
          </div>

          <pre className="p-3 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono overflow-x-auto max-h-48">
            <code>{composeCode}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
