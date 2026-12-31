import { useMemo, useState } from 'react';
import { Check, Copy, Play, Sparkles, Type } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  MOTION_PRESETS,
  MotionPresetId,
  STUDIO_FONT_OPTIONS,
  StudioFontFamilyId,
  TypographyMotionConfig,
  createDefaultTypographyMotionConfig,
  generateDynamicTypeKt,
  generateMotionTokensKt,
  resolveFontStack,
  sanitizeTypographyMotionConfig,
} from '../utils/studioPresets';
import { FontComparisonPlayground } from './FontComparisonPlayground';
import { MotionCurveEditor } from './MotionCurveEditor';
import { HapticsGestureStudio } from './HapticsGestureStudio';
import { UiSoundDesignerSection } from './UiSoundDesignerSection';
import { FontFileImporterCard, ImportedFontEntry } from './FontFileImporterCard';
import { SplashTransitionDesignerSection } from './SplashTransitionDesignerSection';
import { ScrollbarSelectionStylerSection } from './ScrollbarSelectionStylerSection';
import { SystemOverlayStylerSection } from './SystemOverlayStylerSection';
import { SpringPhysicsSandboxSection } from './SpringPhysicsSandboxSection';
import { FrostedGlassLabSection } from './FrostedGlassLabSection';
import { ReadabilityGlareLabSection } from './ReadabilityGlareLabSection';
import { ExpandableCardMorphSection } from './ExpandableCardMorphSection';
import { StringTruncationCheckerSection } from './StringTruncationCheckerSection';

interface TypographyViewProps {
  scheme: M3ColorScheme;
  config: TypographyMotionConfig;
  onChangeConfig: (next: TypographyMotionConfig) => void;
  onTriggerSnackbar: (msg: string) => void;
  packageName?: string;
  importedFont?: ImportedFontEntry | null;
  onFontImported?: (entry: ImportedFontEntry | null) => void;
}

type FontRoleKey =
  | 'displayFont'
  | 'bodyFont'
  | 'labelFont'
  | 'clockFont'
  | 'widgetFont'
  | 'monoFont';

const FONT_ROLE_SLOTS: { key: FontRoleKey; label: string; hint: string }[] = [
  { key: 'displayFont', label: 'Display & Headlines', hint: 'Top bars, hero titles, card headers' },
  { key: 'bodyFont', label: 'Body & Prose', hint: 'Descriptions, text fields, list rows' },
  { key: 'labelFont', label: 'Buttons & Labels', hint: 'Buttons, chips, nav tabs, app labels' },
  { key: 'clockFont', label: 'Lock Clock Numerals', hint: 'Android lock screen & AOD digits' },
  { key: 'widgetFont', label: 'Home & Grid Widgets', hint: 'Material You widgets & glance cards' },
  { key: 'monoFont', label: 'Code & Telemetry Mono', hint: 'Kotlin snippets, hex & DP readouts' },
];

const TYPE_TOKENS: {
  role: string;
  baseSp: number;
  lineSp: number;
  weight: number;
  fontSlot: FontRoleKey;
  sample: string;
}[] = [
  { role: 'displayLarge', baseSp: 57, lineSp: 64, weight: 600, fontSlot: 'displayFont', sample: 'Expressive Display' },
  { role: 'headlineLarge', baseSp: 32, lineSp: 40, weight: 600, fontSlot: 'displayFont', sample: 'Material Headline' },
  { role: 'clockNumeral', baseSp: 48, lineSp: 52, weight: 700, fontSlot: 'clockFont', sample: '09:41 AM' },
  { role: 'widgetTitle', baseSp: 22, lineSp: 28, weight: 600, fontSlot: 'widgetFont', sample: '68° · San Francisco' },
  { role: 'bodyLarge', baseSp: 16, lineSp: 24, weight: 400, fontSlot: 'bodyFont', sample: 'Readable primary prose tuned for mobile and tablet layouts.' },
  { role: 'labelLarge', baseSp: 14, lineSp: 20, weight: 600, fontSlot: 'labelFont', sample: 'Continue · Apply Dynamic Theme' },
  { role: 'codeMono', baseSp: 13, lineSp: 18, weight: 500, fontSlot: 'monoFont', sample: 'MaterialTheme.colorScheme.primary // #6750A4' },
];

export function TypographyView({
  scheme,
  config,
  onChangeConfig,
  onTriggerSnackbar,
  packageName,
  importedFont = null,
  onFontImported,
}: TypographyViewProps) {
  const [motionActive, setMotionActive] = useState(false);
  const [codeTab, setCodeTab] = useState<'type' | 'motion'>('type');
  const [copied, setCopied] = useState(false);

  const patch = (next: Partial<TypographyMotionConfig>) => {
    onChangeConfig(sanitizeTypographyMotionConfig({ ...config, ...next }));
  };

  const applyFontToAllRoles = (fontId: StudioFontFamilyId) => {
    patch({
      displayFont: fontId,
      bodyFont: fontId,
      labelFont: fontId,
      clockFont: fontId,
      widgetFont: fontId,
      monoFont: fontId === 'jetbrains-mono' || fontId === 'fira-code' ? fontId : config.monoFont,
    });
    const label =
      fontId === 'custom'
        ? config.customFontName || 'Custom Font'
        : STUDIO_FONT_OPTIONS.find((f) => f.id === fontId)?.label ?? fontId;
    onTriggerSnackbar(`Applied ${label} across UI roles`);
  };

  const motionMeta =
    MOTION_PRESETS.find((m) => m.id === config.motionPreset) ?? MOTION_PRESETS[0];

  const codePreview = useMemo(
    () =>
      codeTab === 'type'
        ? generateDynamicTypeKt(config)
        : generateMotionTokensKt(config),
    [codeTab, config],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codePreview);
    } catch {
      // Ignore clipboard failure
    }
    setCopied(true);
    onTriggerSnackbar(`Copied ${codeTab === 'type' ? 'Type.kt' : 'MotionTokens.kt'}`);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Multi-Font Typography &amp; Motion Studio
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-0.5">
            Assign distinct fonts to headlines, body copy, buttons, lock clocks, widgets, and code—or enter any custom font family.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onChangeConfig(createDefaultTypographyMotionConfig());
            onTriggerSnackbar('Reset typography & motion defaults');
          }}
          className="px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
        >
          Reset Defaults
        </button>
      </div>

      {/* Real TTF / OTF Font File Importer */}
      <FontFileImporterCard
        scheme={scheme}
        packageName={packageName}
        importedFont={importedFont}
        onFontImported={(entry) => onFontImported?.(entry)}
        onApplyFamilyName={(familyName) => {
          patch({
            customFontName: familyName,
            displayFont: 'custom',
            bodyFont: 'custom',
            labelFont: 'custom',
            clockFont: 'custom',
            widgetFont: 'custom',
          });
        }}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Interactive Typography + Motion Controls */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
          {/* Custom Google / System Font Input + Quick Apply All */}
          <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 flex flex-wrap items-end justify-between gap-3">
            <div className="flex-1 min-w-[200px]">
              <label
                htmlFor="studio-custom-font"
                className="flex items-center gap-1.5 text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1"
              >
                <Type className="w-3.5 h-3.5" style={{ color: scheme.primary }} />
                Custom Font Family Name (Google Font or Local Font)
              </label>
              <input
                id="studio-custom-font"
                type="text"
                value={config.customFontName}
                onChange={(e) => patch({ customFontName: e.target.value })}
                placeholder="e.g. Lora, Montserrat, Space Mono, Georgia"
                className="w-full h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
              />
            </div>

            <button
              type="button"
              onClick={() => applyFontToAllRoles('custom')}
              className="h-9 px-3.5 text-xs font-semibold rounded-lg cursor-pointer shrink-0"
              style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
            >
              Use Custom Font Everywhere
            </button>
          </div>

          {/* 6 Independent Role Font Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {FONT_ROLE_SLOTS.map((slot) => (
              <div
                key={slot.key}
                className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/70 space-y-1.5"
              >
                <label
                  htmlFor={`studio-font-${slot.key}`}
                  className="block text-xs font-semibold text-neutral-900 dark:text-neutral-100"
                >
                  {slot.label}
                </label>
                <select
                  id={`studio-font-${slot.key}`}
                  value={config[slot.key]}
                  onChange={(e) => patch({ [slot.key]: e.target.value as StudioFontFamilyId })}
                  className="w-full h-8 px-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
                >
                  {STUDIO_FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.id === 'custom'
                        ? `Custom (${config.customFontName || 'Inter'})`
                        : f.label}
                    </option>
                  ))}
                </select>
                <div className="text-[10px] text-neutral-500 truncate">{slot.hint}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label
                  htmlFor="studio-type-scale"
                  className="font-medium text-neutral-700 dark:text-neutral-300"
                >
                  Global Type Scale
                </label>
                <span className="font-mono tabular-nums font-semibold">
                  {config.typeScale.toFixed(2)}x
                </span>
              </div>
              <input
                id="studio-type-scale"
                type="range"
                min={0.85}
                max={1.25}
                step={0.05}
                value={config.typeScale}
                onChange={(e) => patch({ typeScale: Number(e.target.value) })}
                className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label
                  htmlFor="studio-letter-spacing"
                  className="font-medium text-neutral-700 dark:text-neutral-300"
                >
                  Letter Tracking
                </label>
                <span className="font-mono tabular-nums font-semibold">
                  {config.letterSpacingSp.toFixed(2)}sp
                </span>
              </div>
              <input
                id="studio-letter-spacing"
                type="range"
                min={-0.5}
                max={1.5}
                step={0.1}
                value={config.letterSpacingSp}
                onChange={(e) => patch({ letterSpacingSp: Number(e.target.value) })}
                className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
              />
            </div>
          </div>

          {/* Live Type Specimen */}
          <div className="space-y-2.5 pt-2 border-t border-neutral-200 dark:border-neutral-800">
            {TYPE_TOKENS.map((token) => {
              const scaledSp = Math.round(token.baseSp * config.typeScale);
              const scaledLineSp = Math.round(token.lineSp * config.typeScale);
              const previewPx = Math.min(42, Math.max(12, Math.round(scaledSp * 0.72)));
              const assignedFontId = config[token.fontSlot];
              const fontStack = resolveFontStack(assignedFontId, config.customFontName);
              const fontLabel =
                assignedFontId === 'custom'
                  ? config.customFontName || 'Custom'
                  : STUDIO_FONT_OPTIONS.find((f) => f.id === assignedFontId)?.label ?? assignedFontId;

              return (
                <div
                  key={token.role}
                  className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="px-2 py-0.5 text-[11px] font-mono font-semibold rounded-md"
                        style={{
                          backgroundColor: scheme.primaryContainer,
                          color: scheme.onPrimaryContainer,
                        }}
                      >
                        {token.role}
                      </span>
                      <span className="text-[11px] font-mono text-neutral-500">
                        {fontLabel}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                      {scaledSp}sp / {scaledLineSp}sp · Weight {token.weight}
                    </span>
                  </div>
                  <div
                    className="text-neutral-900 dark:text-neutral-100 leading-tight"
                    style={{
                      fontFamily: fontStack,
                      fontSize: `${previewPx}px`,
                      fontWeight: token.weight,
                      letterSpacing: `${config.letterSpacingSp * 0.4}px`,
                    }}
                  >
                    {token.sample}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Motion Spring Tester & Kotlin Output */}
        <div className="xl:col-span-5 space-y-5">
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" style={{ color: scheme.primary }} />
                <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  M3 Spring Motion Curve
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMotionActive((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Trigger Spring
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {MOTION_PRESETS.map((preset) => {
                const active = config.motionPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => patch({ motionPreset: preset.id as MotionPresetId })}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                      active
                        ? 'border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-950'
                        : 'border-neutral-200 dark:border-neutral-800'
                    }`}
                  >
                    <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                      {preset.label.split(' ')[0]}
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-neutral-500">
                      {preset.durationMs}ms
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              {motionMeta.description}
            </p>

            {/* Interactive Motion Stage */}
            <div
              data-testid="motion-preview-stage"
              className="rounded-xl p-4 border border-neutral-200 dark:border-neutral-800 overflow-hidden space-y-3"
              style={{ backgroundColor: scheme.surfaceContainerLow }}
            >
              <div className="text-[11px] font-mono text-neutral-500 flex justify-between">
                <span>State: {motionActive ? 'Expanded' : 'Resting'}</span>
                <span>{motionMeta.durationMs}ms</span>
              </div>
              <div className="h-14 flex items-center">
                <div
                  className="h-11 px-4 flex items-center gap-2 shadow-sm"
                  style={{
                    backgroundColor: scheme.primaryContainer,
                    color: scheme.onPrimaryContainer,
                    borderRadius: motionActive ? '24px' : '12px',
                    transform: motionActive ? 'translateX(96px) scale(1.06)' : 'translateX(0px) scale(1)',
                    transitionProperty: 'transform, border-radius',
                    transitionDuration: `${motionMeta.durationMs}ms`,
                    transitionTimingFunction: motionMeta.cubicBezierCss,
                  }}
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span
                    className="text-xs font-semibold whitespace-nowrap"
                    style={{
                      fontFamily: resolveFontStack(config.labelFont, config.customFontName),
                    }}
                  >
                    {motionActive ? 'Spring Active' : 'Compose Card'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Generated Type.kt / MotionTokens.kt */}
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950">
                <button
                  type="button"
                  onClick={() => setCodeTab('type')}
                  className={`px-2.5 py-1 text-xs font-mono rounded-md cursor-pointer ${
                    codeTab === 'type' ? 'bg-white dark:bg-neutral-800 shadow-xs' : 'text-neutral-500'
                  }`}
                >
                  Type.kt
                </button>
                <button
                  type="button"
                  onClick={() => setCodeTab('motion')}
                  className={`px-2.5 py-1 text-xs font-mono rounded-md cursor-pointer ${
                    codeTab === 'motion' ? 'bg-white dark:bg-neutral-800 shadow-xs' : 'text-neutral-500'
                  }`}
                >
                  MotionTokens.kt
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg cursor-pointer"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-72">
              <code>{codePreview}</code>
            </pre>
          </div>
        </div>
      </div>

      {/* Interactive Side-by-Side Font Comparison Playground */}
      <FontComparisonPlayground
        scheme={scheme}
        config={config}
        onApplyConfig={onChangeConfig}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Interactive Motion Curve & Spring Graph Editor */}
      <MotionCurveEditor scheme={scheme} onTriggerSnackbar={onTriggerSnackbar} />

      {/* Interactive Spring Physics Tuning Sandbox for Jetpack Compose */}
      <SpringPhysicsSandboxSection
        scheme={scheme}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Android Gesture & Haptic Pattern Studio */}
      <HapticsGestureStudio scheme={scheme} onTriggerSnackbar={onTriggerSnackbar} />

      {/* UI Sound & Chime Designer */}
      <UiSoundDesignerSection scheme={scheme} onTriggerSnackbar={onTriggerSnackbar} />

      {/* Splash-to-Home Transition Designer */}
      <SplashTransitionDesignerSection
        scheme={scheme}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Scrollbar, Selection & Overscroll Styler */}
      <ScrollbarSelectionStylerSection
        scheme={scheme}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* System Overlay Styler (Volume, Charging & Media Pill) */}
      <SystemOverlayStylerSection
        scheme={scheme}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Frosted Glass & Blur Surface Lab */}
      <FrostedGlassLabSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Outdoor Glare, Dim-Screen & Readability Lab */}
      <ReadabilityGlareLabSection scheme={scheme} />

      {/* Expandable Card Morph Playground */}
      <ExpandableCardMorphSection
        scheme={scheme}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Localization String Truncation Checker */}
      <StringTruncationCheckerSection scheme={scheme} />
    </div>
  );
}
