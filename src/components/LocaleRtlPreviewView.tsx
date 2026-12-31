import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Home,
  Search,
  Settings,
  Compass,
  Bell,
} from 'lucide-react';
import {
  LOCALE_PREVIEW_PACKS,
  LocalePreviewPack,
  PreviewLocaleId,
  evaluateLocaleAccessibilityRisk,
  generateLocaleMultiPreviewKt,
} from '../utils/localePreview';
import { M3ColorScheme, ShapeTokens } from '../utils/m3Color';
import { TypographyMotionConfig, resolveFontStack } from '../utils/studioPresets';

interface LocaleRtlPreviewViewProps {
  scheme: M3ColorScheme;
  shapes: ShapeTokens;
  typographyConfig: TypographyMotionConfig;
  onTriggerSnackbar: (msg: string) => void;
}

export function LocaleRtlPreviewView({
  scheme,
  shapes,
  typographyConfig,
  onTriggerSnackbar,
}: LocaleRtlPreviewViewProps) {
  const [selectedLocale, setSelectedLocale] = useState<PreviewLocaleId>('ar-SA');
  const [stressFontScale, setStressFontScale] = useState(1.3);
  const [forceRtlToggle, setForceRtlToggle] = useState<'auto' | 'rtl' | 'ltr'>('auto');
  const [copied, setCopied] = useState(false);

  const baselinePack = LOCALE_PREVIEW_PACKS[0];
  const stressPack =
    LOCALE_PREVIEW_PACKS.find((p) => p.id === selectedLocale) ?? LOCALE_PREVIEW_PACKS[1];

  const effectiveDirection: 'ltr' | 'rtl' =
    forceRtlToggle === 'auto' ? stressPack.direction : forceRtlToggle;

  const audit = useMemo(
    () => evaluateLocaleAccessibilityRisk(selectedLocale, stressFontScale),
    [selectedLocale, stressFontScale],
  );
  const previewKt = useMemo(
    () => generateLocaleMultiPreviewKt(selectedLocale, stressFontScale),
    [selectedLocale, stressFontScale],
  );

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

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(previewKt);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar('Copied Locale & FontScale Compose previews');
    window.setTimeout(() => setCopied(false), 1800);
  };

  const renderPreviewPhone = (
    pack: LocalePreviewPack,
    dir: 'ltr' | 'rtl',
    scale: number,
    badgeLabel: string,
  ) => (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-neutral-900 dark:text-neutral-100">{badgeLabel}</span>
        <span className="font-mono text-[11px] text-neutral-500 uppercase">
          {dir} · {scale.toFixed(2)}x
        </span>
      </div>

      <div
        dir={dir}
        className="rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-sm"
        style={{ backgroundColor: scheme.surface, color: scheme.onSurface }}
      >
        {/* Top App Bar */}
        <div
          className="px-3.5 py-2.5 flex items-center gap-2.5"
          style={{ backgroundColor: scheme.surfaceContainer }}
        >
          <ArrowLeft className={`w-4 h-4 shrink-0 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
          <span
            className="font-semibold truncate flex-1"
            style={{
              fontFamily: displayFontStack,
              fontSize: `${Math.round(15 * scale)}px`,
            }}
          >
            {pack.topTitle}
          </span>
          <Search className="w-4 h-4 shrink-0" />
        </div>

        {/* Content */}
        <div className="p-3.5 space-y-3">
          {/* Search Input */}
          <div
            className="px-3 py-2 flex items-center gap-2"
            style={{
              backgroundColor: scheme.surfaceContainerHigh,
              color: scheme.onSurfaceVariant,
              borderRadius: shapes.extraLarge,
            }}
          >
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span
              className="truncate"
              style={{
                fontFamily: bodyFontStack,
                fontSize: `${Math.round(12 * scale)}px`,
              }}
            >
              {pack.searchPlaceholder}
            </span>
          </div>

          {/* Filter Chips */}
          <div className="flex flex-wrap gap-1.5">
            {pack.chipLabels.map((chip, idx) => (
              <span
                key={chip}
                className="px-2.5 py-1 font-medium border"
                style={{
                  fontFamily: labelFontStack,
                  fontSize: `${Math.round(11 * scale)}px`,
                  borderRadius: shapes.small,
                  backgroundColor: idx === 0 ? scheme.secondaryContainer : 'transparent',
                  color: idx === 0 ? scheme.onSecondaryContainer : scheme.onSurfaceVariant,
                  borderColor: idx === 0 ? 'transparent' : scheme.outlineVariant,
                }}
              >
                {chip}
              </span>
            ))}
          </div>

          {/* M3 Content Card */}
          <div
            className="p-3.5 space-y-2.5"
            style={{
              backgroundColor: scheme.surfaceContainerLow,
              borderRadius: shapes.large,
            }}
          >
            <div
              className="font-semibold leading-snug"
              style={{
                fontFamily: displayFontStack,
                fontSize: `${Math.round(15 * scale)}px`,
              }}
            >
              {pack.cardHeadline}
            </div>
            <p
              className="leading-relaxed"
              style={{
                color: scheme.onSurfaceVariant,
                fontFamily: bodyFontStack,
                fontSize: `${Math.round(12 * scale)}px`,
              }}
            >
              {pack.cardBody}
            </p>
            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <span
                className="px-3 py-1.5 font-medium border"
                style={{
                  fontFamily: labelFontStack,
                  fontSize: `${Math.round(11 * scale)}px`,
                  borderRadius: '9999px',
                  borderColor: scheme.outline,
                  color: scheme.primary,
                }}
              >
                {pack.secondaryAction}
              </span>
              <span
                className="px-3 py-1.5 font-semibold"
                style={{
                  fontFamily: labelFontStack,
                  fontSize: `${Math.round(11 * scale)}px`,
                  borderRadius: '9999px',
                  backgroundColor: scheme.primary,
                  color: scheme.onPrimary,
                }}
              >
                {pack.primaryAction}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Bar */}
        <div
          className="px-2 py-2 grid grid-cols-4 gap-1 text-center"
          style={{ backgroundColor: scheme.surfaceContainer }}
        >
          {[
            { icon: Home, text: pack.navHome, active: true },
            { icon: Compass, text: pack.navExplore, active: false },
            { icon: Bell, text: pack.navAlerts, active: false },
            { icon: Settings, text: pack.navSettings, active: false },
          ].map((nav) => {
            const Icon = nav.icon;
            return (
              <div key={nav.text} className="flex flex-col items-center gap-0.5 min-w-0">
                <span
                  className="w-10 h-6 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor: nav.active ? scheme.primaryContainer : 'transparent',
                    color: nav.active ? scheme.onPrimaryContainer : scheme.onSurfaceVariant,
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <span
                  className="truncate max-w-full px-0.5"
                  style={{
                    fontFamily: labelFontStack,
                    fontSize: `${Math.round(10 * scale)}px`,
                  }}
                >
                  {nav.text}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-neutral-900 dark:text-neutral-100">
            Locale, RTL &amp; Accessibility Font-Scale Split Preview
          </h2>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Stress-test your typography, Arabic/Hebrew RTL mirroring, long German labels, and 1.3x+ accessibility font scaling side by side.
          </p>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <div>
          <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Stress Locale
          </label>
          <select
            aria-label="Stress test locale"
            value={selectedLocale}
            onChange={(e) => setSelectedLocale(e.target.value as PreviewLocaleId)}
            className="w-full h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
          >
            {LOCALE_PREVIEW_PACKS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-neutral-700 dark:text-neutral-300">
              Accessibility Font Scale
            </span>
            <span className="font-mono tabular-nums font-semibold">
              {stressFontScale.toFixed(2)}x
            </span>
          </div>
          <input
            type="range"
            aria-label="Accessibility font scale"
            min={0.85}
            max={1.55}
            step={0.05}
            value={stressFontScale}
            onChange={(e) => setStressFontScale(Number(e.target.value))}
            className="w-full cursor-pointer"
          />
        </div>

        <div>
          <span className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Layout Direction Override
          </span>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950">
            {(['auto', 'ltr', 'rtl'] as const).map((dirOpt) => (
              <button
                key={dirOpt}
                type="button"
                onClick={() => setForceRtlToggle(dirOpt)}
                className={`h-7 text-xs font-mono uppercase rounded-md cursor-pointer ${
                  forceRtlToggle === dirOpt
                    ? 'bg-white dark:bg-neutral-800 shadow-xs font-semibold'
                    : 'text-neutral-500'
                }`}
              >
                {dirOpt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Side-by-Side Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {renderPreviewPhone(baselinePack, 'ltr', 1.0, 'Baseline Reference (en-US)')}
        {renderPreviewPhone(
          stressPack,
          effectiveDirection,
          stressFontScale,
          `Stress Target (${stressPack.id})`,
        )}
      </div>

      {/* Audit & Multi-Preview Snippet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
              Layout &amp; A11y Diagnostics
            </span>
            <span
              className="px-2 py-0.5 rounded-md text-[11px] font-mono uppercase font-semibold"
              style={{
                backgroundColor:
                  audit.riskLevel === 'high'
                    ? scheme.errorContainer
                    : audit.riskLevel === 'caution'
                      ? scheme.tertiaryContainer
                      : scheme.primaryContainer,
                color:
                  audit.riskLevel === 'high'
                    ? scheme.onErrorContainer
                    : audit.riskLevel === 'caution'
                      ? scheme.onTertiaryContainer
                      : scheme.onPrimaryContainer,
              }}
            >
              {audit.riskLevel} risk
            </span>
          </div>

          <ul className="space-y-2">
            {audit.notes.map((note) => (
              <li key={note} className="flex items-start gap-2 text-xs text-neutral-600 dark:text-neutral-400">
                {audit.riskLevel === 'safe' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: scheme.primary }} />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                )}
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-semibold text-neutral-800 dark:text-neutral-200">
              LocalePreviews.kt (@PreviewFontScale + RTL)
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 h-7 text-xs font-medium rounded-lg cursor-pointer"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto">
            <code>{previewKt}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
