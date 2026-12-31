import { useMemo, useState } from 'react';
import {
  Check,
  CloudSun,
  Copy,
  Footprints,
  Sparkles,
  Tablet,
  Watch,
} from 'lucide-react';
import { AndroidClockAndSystemConfig } from '../utils/androidCustomizer';
import { M3ColorScheme, ShapeTokens } from '../utils/m3Color';
import {
  generateAdaptiveSplitPaneKt,
  generateWearOsWatchAndTileKt,
} from '../utils/liveWeatherAndDevices';
import { TypographyMotionConfig, resolveFontStack } from '../utils/studioPresets';

interface WearFoldablePreviewViewProps {
  scheme: M3ColorScheme;
  shapes: ShapeTokens;
  androidConfig: AndroidClockAndSystemConfig;
  typographyConfig: TypographyMotionConfig;
  packageName: string;
  onTriggerSnackbar: (msg: string) => void;
  onSendKotlinToAi?: (title: string, kotlinCode: string) => void;
}

const FOLDABLE_ITEMS = [
  {
    id: 'tokens',
    title: 'Dynamic Theme Tokens',
    subtitle: 'Primary, container & tonal elevation scales',
    badge: 'ColorScheme',
    detailBody:
      'Pane 2 automatically expands on tablets and foldables using ListDetailPaneScaffold while preserving your active Material 3 roles and corner geometry.',
  },
  {
    id: 'weather',
    title: 'Atmospheric Weather Glass',
    subtitle: 'Frosted backdrop shaders & seasonal particles',
    badge: 'CanvasFX',
    detailBody:
      'Weather and seasonal text boxes scale cleanly across compact phones, dual-pane foldables, and circular Wear OS complication tiles.',
  },
  {
    id: 'fonts',
    title: 'Multi-Surface Typography',
    subtitle: 'Custom display, body, label & clock fonts',
    badge: 'FontFamily',
    detailBody:
      'Typography roles stay synchronized across Wear OS curved TimeText, list headlines, and detail view editorial summaries.',
  },
  {
    id: 'haptics',
    title: 'Tactile System Feedback',
    subtitle: 'Rotary detent ticks & gesture haptics',
    badge: 'HapticType',
    detailBody:
      'Foldable pane selections and Wear OS rotary scroll detents trigger HapticFeedbackType.SegmentTick cleanly on supported hardware.',
  },
];

export function WearFoldablePreviewView({
  scheme,
  shapes,
  androidConfig,
  typographyConfig,
  packageName,
  onTriggerSnackbar,
  onSendKotlinToAi,
}: WearFoldablePreviewViewProps) {
  const [wearAmbient, setWearAmbient] = useState(false);
  const [selectedPaneId, setSelectedPaneId] = useState(FOLDABLE_ITEMS[0].id);
  const [codeTab, setCodeTab] = useState<'wear' | 'foldable'>('wear');
  const [copied, setCopied] = useState(false);

  const selectedItem =
    FOLDABLE_ITEMS.find((item) => item.id === selectedPaneId) ?? FOLDABLE_ITEMS[0];

  const clockFont = resolveFontStack(
    androidConfig.clockStudioFont && androidConfig.clockStudioFont !== 'inherit'
      ? androidConfig.clockStudioFont
      : typographyConfig.clockFont,
    typographyConfig.customFontName,
  );
  const displayFont = resolveFontStack(typographyConfig.displayFont, typographyConfig.customFontName);
  const bodyFont = resolveFontStack(typographyConfig.bodyFont, typographyConfig.customFontName);

  const activeCode = useMemo(
    () =>
      codeTab === 'wear'
        ? generateWearOsWatchAndTileKt(scheme, packageName, '09:41')
        : generateAdaptiveSplitPaneKt(packageName),
    [codeTab, scheme, packageName],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
    } catch {
      // Ignore clipboard failure
    }
    setCopied(true);
    onTriggerSnackbar(
      codeTab === 'wear' ? 'Copied StudioWearTileScreen.kt' : 'Copied FoldableListDetail.kt',
    );
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Wear OS 5 Circular Watch & Tile Preview */}
        <section className="xl:col-span-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Watch className="w-4 h-4" style={{ color: scheme.primary }} />
              <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Wear OS 5 Watch &amp; Tile
              </h2>
            </div>
            <button
              type="button"
              aria-pressed={wearAmbient}
              onClick={() => setWearAmbient((v) => !v)}
              className="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 cursor-pointer"
            >
              {wearAmbient ? 'Ambient AOD' : 'Interactive'}
            </button>
          </div>

          <div className="flex justify-center py-2">
            <div
              data-testid="wear-os-watch-preview"
              className="relative w-[240px] h-[240px] rounded-full border-[10px] border-neutral-900 dark:border-neutral-800 shadow-2xl flex flex-col items-center justify-center p-5 text-center transition-colors"
              style={{
                backgroundColor: wearAmbient ? '#000000' : scheme.surface,
                color: wearAmbient ? '#E2E8F0' : scheme.onSurface,
              }}
            >
              <div
                className="text-[10px] font-mono uppercase tracking-widest opacity-70"
                style={{ color: wearAmbient ? '#94A3B8' : scheme.primary }}
              >
                Thu · Dec 18
              </div>
              <div
                className="text-4xl font-bold tracking-tight my-1.5 tabular-nums"
                style={{
                  fontFamily: clockFont,
                  color: wearAmbient ? '#F8FAFC' : scheme.primary,
                }}
              >
                09:41
              </div>

              <button
                type="button"
                onClick={() => onTriggerSnackbar('Wear OS Tile complication tapped')}
                className="mt-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-transform active:scale-95"
                style={{
                  backgroundColor: wearAmbient ? '#18181B' : scheme.primaryContainer,
                  color: wearAmbient ? '#E2E8F0' : scheme.onPrimaryContainer,
                }}
              >
                <CloudSun className="w-3.5 h-3.5" />
                <span>68° · Clear</span>
              </button>

              <div className="mt-2.5 flex items-center gap-3 text-[10px] opacity-80 font-mono">
                <span className="inline-flex items-center gap-1">
                  <Footprints className="w-3 h-3" />
                  6,420
                </span>
                <span>88%</span>
              </div>
            </div>
          </div>
        </section>

        {/* Tablet & Foldable ListDetailPaneScaffold Interactive Preview */}
        <section className="xl:col-span-7 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Tablet className="w-4 h-4" style={{ color: scheme.primary }} />
              <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Foldable &amp; Tablet ListDetailPaneScaffold
              </h2>
            </div>
            <span className="text-[11px] font-mono text-neutral-500">Expanded (≥840dp)</span>
          </div>

          <div
            data-testid="foldable-split-pane"
            className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3 rounded-2xl border-[6px] border-neutral-900 dark:border-neutral-800"
            style={{
              backgroundColor: scheme.surface,
              color: scheme.onSurface,
              fontFamily: bodyFont,
            }}
          >
            {/* Left List Pane */}
            <div className="md:col-span-5 space-y-1.5">
              {FOLDABLE_ITEMS.map((item) => {
                const active = item.id === selectedItem.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedPaneId(item.id)}
                    className="w-full text-left p-2.5 transition-colors cursor-pointer"
                    style={{
                      borderRadius: shapes.medium,
                      backgroundColor: active
                        ? scheme.secondaryContainer
                        : scheme.surfaceContainerLow,
                      color: active ? scheme.onSecondaryContainer : scheme.onSurface,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold truncate">{item.title}</span>
                      <span className="text-[10px] font-mono opacity-75 shrink-0">
                        {item.badge}
                      </span>
                    </div>
                    <div className="text-[11px] opacity-75 truncate mt-0.5">{item.subtitle}</div>
                  </button>
                );
              })}
            </div>

            {/* Right Detail Pane */}
            <div
              data-testid="foldable-detail-pane"
              className="md:col-span-7 p-4 flex flex-col justify-between gap-4"
              style={{
                borderRadius: shapes.large,
                backgroundColor: scheme.surfaceContainerHigh,
              }}
            >
              <div className="space-y-2">
                <div
                  className="inline-block px-2 py-0.5 text-[10px] font-mono font-semibold"
                  style={{
                    borderRadius: shapes.small,
                    backgroundColor: scheme.primaryContainer,
                    color: scheme.onPrimaryContainer,
                  }}
                >
                  {selectedItem.badge}
                </div>
                <h3
                  className="text-base font-bold"
                  style={{ fontFamily: displayFont }}
                >
                  {selectedItem.title}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: scheme.onSurfaceVariant }}>
                  {selectedItem.detailBody}
                </p>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onTriggerSnackbar(`Inspected ${selectedItem.title}`)}
                  className="px-3.5 h-8 text-xs font-medium cursor-pointer"
                  style={{
                    borderRadius: shapes.small,
                    backgroundColor: scheme.primary,
                    color: scheme.onPrimary,
                  }}
                >
                  Apply to Pane
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Kotlin Code Inspector */}
      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950 gap-1">
            <button
              type="button"
              onClick={() => setCodeTab('wear')}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                codeTab === 'wear'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-500'
              }`}
            >
              Wear OS Tile (.kt)
            </button>
            <button
              type="button"
              onClick={() => setCodeTab('foldable')}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                codeTab === 'foldable'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-500'
              }`}
            >
              Foldable ListDetailPane (.kt)
            </button>
          </div>

          <div className="flex items-center gap-2">
            {onSendKotlinToAi && (
              <button
                type="button"
                onClick={() =>
                  onSendKotlinToAi(
                    codeTab === 'wear' ? 'Wear OS Tile Screen' : 'Foldable ListDetailPane',
                    activeCode,
                  )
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

        <pre className="p-4 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-64">
          <code>{activeCode}</code>
        </pre>
      </section>
    </div>
  );
}
