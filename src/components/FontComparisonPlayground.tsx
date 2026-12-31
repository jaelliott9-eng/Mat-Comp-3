import { useEffect, useState } from 'react';
import { ArrowLeftRight, Check, Columns2, Eye, Sparkles } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  CURATED_FONT_PAIRINGS,
  FontPairingCandidate,
  HIERARCHY_SLOTS,
  PLAYGROUND_COPY_PRESETS,
  applyCandidateToTypographyConfig,
  compareHierarchyReadability,
  computeSlotMetrics,
  createCandidateFromTypographyConfig,
} from '../utils/fontPlayground';
import {
  STUDIO_FONT_OPTIONS,
  StudioFontFamilyId,
  TypographyMotionConfig,
  resolveFontStack,
} from '../utils/studioPresets';

interface FontComparisonPlaygroundProps {
  scheme: M3ColorScheme;
  config: TypographyMotionConfig;
  onApplyConfig: (next: TypographyMotionConfig) => void;
  onTriggerSnackbar: (msg: string) => void;
}

type SurfacePreviewMode = 'surface' | 'primaryContainer' | 'inverseSurface';

function loadGoogleFontIfNeeded(rawName: string, linkId: string) {
  const clean = rawName.replace(/["';{}<>]/g, '').trim();
  const existing = document.getElementById(linkId) as HTMLLinkElement | null;
  const isPreloaded = STUDIO_FONT_OPTIONS.some(
    (f) => f.id !== 'custom' && f.label.toLowerCase() === clean.toLowerCase(),
  );
  if (!clean || isPreloaded) {
    if (existing) existing.remove();
    return;
  }
  const encoded = encodeURIComponent(clean).replace(/%20/g, '+');
  const href = `https://fonts.googleapis.com/css2?family=${encoded}:wght@400;500;600;700;800&display=swap`;
  if (existing) {
    if (existing.href !== href) existing.href = href;
  } else {
    const link = document.createElement('link');
    link.id = linkId;
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }
}

export function FontComparisonPlayground({
  scheme,
  config,
  onApplyConfig,
  onTriggerSnackbar,
}: FontComparisonPlaygroundProps) {
  const [candA, setCandA] = useState<FontPairingCandidate>(() =>
    createCandidateFromTypographyConfig('slot-a', 'Current Studio', config),
  );
  const [candB, setCandB] = useState<FontPairingCandidate>({
    ...CURATED_FONT_PAIRINGS[0],
    id: 'slot-b',
  });
  const [presetTarget, setPresetTarget] = useState<'A' | 'B'>('B');
  const [copyPresetId, setCopyPresetId] = useState<string>(PLAYGROUND_COPY_PRESETS[0].id);
  const [customHeadline, setCustomHeadline] = useState(PLAYGROUND_COPY_PRESETS[0].headline);
  const [customBody, setCustomBody] = useState(PLAYGROUND_COPY_PRESETS[0].body);
  const [surfaceMode, setSurfaceMode] = useState<SurfacePreviewMode>('surface');
  const [showTokenSpecs, setShowTokenSpecs] = useState(true);

  const activeCopy =
    PLAYGROUND_COPY_PRESETS.find((p) => p.id === copyPresetId) ?? PLAYGROUND_COPY_PRESETS[0];

  useEffect(() => {
    loadGoogleFontIfNeeded(candA.customFontName, 'studio-playground-font-a');
  }, [candA.customFontName]);

  useEffect(() => {
    loadGoogleFontIfNeeded(candB.customFontName, 'studio-playground-font-b');
  }, [candB.customFontName]);

  const surfaceTokens =
    surfaceMode === 'primaryContainer'
      ? {
          bg: scheme.primaryContainer,
          fg: scheme.onPrimaryContainer,
          muted: scheme.onPrimaryContainer,
          btnBg: scheme.primary,
          btnFg: scheme.onPrimary,
          chipBg: scheme.surface,
          chipFg: scheme.onSurface,
          border: scheme.outlineVariant,
        }
      : surfaceMode === 'inverseSurface'
        ? {
            bg: scheme.inverseSurface,
            fg: scheme.inverseOnSurface,
            muted: scheme.inverseOnSurface,
            btnBg: scheme.inversePrimary,
            btnFg: scheme.onPrimaryContainer,
            chipBg: scheme.secondaryContainer,
            chipFg: scheme.onSecondaryContainer,
            border: scheme.outline,
          }
        : {
            bg: scheme.surfaceContainerLow,
            fg: scheme.onSurface,
            muted: scheme.onSurfaceVariant,
            btnBg: scheme.primary,
            btnFg: scheme.onPrimary,
            chipBg: scheme.secondaryContainer,
            chipFg: scheme.onSecondaryContainer,
            border: scheme.outlineVariant,
          };

  const applyPairingToTarget = (pairing: FontPairingCandidate) => {
    if (presetTarget === 'A') {
      setCandA({ ...pairing, id: 'slot-a' });
    } else {
      setCandB({ ...pairing, id: 'slot-b' });
    }
    onTriggerSnackbar(`Loaded "${pairing.name}" into Column ${presetTarget}`);
  };

  const handleSwap = () => {
    setCandA({ ...candB, id: 'slot-a' });
    setCandB({ ...candA, id: 'slot-b' });
    onTriggerSnackbar('Swapped Column A and Column B');
  };

  const handlePromote = (candidate: FontPairingCandidate, slotLabel: string) => {
    const next = applyCandidateToTypographyConfig(config, candidate);
    onApplyConfig(next);
    onTriggerSnackbar(`Applied "${candidate.name}" (Column ${slotLabel}) to Studio Typography`);
  };

  const fontLabel = (id: StudioFontFamilyId, customName: string) =>
    id === 'custom'
      ? customName.trim() || 'Custom'
      : STUDIO_FONT_OPTIONS.find((f) => f.id === id)?.label ?? id;

  const renderColumn = (
    slotLabel: 'A' | 'B',
    candidate: FontPairingCandidate,
    onChange: (next: FontPairingCandidate) => void,
  ) => {
    const summary = compareHierarchyReadability(candidate);
    const headlineMetrics = computeSlotMetrics(HIERARCHY_SLOTS[0], candidate);
    const titleMetrics = computeSlotMetrics(HIERARCHY_SLOTS[1], candidate);
    const bodyMetrics = computeSlotMetrics(HIERARCHY_SLOTS[2], candidate);
    const labelMetrics = computeSlotMetrics(HIERARCHY_SLOTS[3], candidate);

    const patch = (partial: Partial<FontPairingCandidate>) =>
      onChange({ ...candidate, ...partial });

    return (
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/70 p-4 flex flex-col gap-3.5">
        {/* Column Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-6 h-6 rounded-md text-[11px] font-mono font-bold flex items-center justify-center shrink-0"
              style={{
                backgroundColor:
                  slotLabel === 'A' ? scheme.primaryContainer : scheme.tertiaryContainer,
                color:
                  slotLabel === 'A' ? scheme.onPrimaryContainer : scheme.onTertiaryContainer,
              }}
            >
              {slotLabel}
            </span>
            <input
              type="text"
              aria-label={`Column ${slotLabel} pairing name`}
              value={candidate.name}
              onChange={(e) => patch({ name: e.target.value })}
              className="h-7 px-2 text-xs font-semibold rounded-md border border-transparent hover:border-neutral-300 dark:hover:border-neutral-700 focus:border-neutral-400 dark:focus:border-neutral-600 bg-transparent text-neutral-900 dark:text-neutral-100 w-full max-w-[180px]"
            />
          </div>

          <button
            type="button"
            onClick={() => handlePromote(candidate, slotLabel)}
            className="inline-flex items-center gap-1.5 px-3 h-7 text-[11px] font-semibold rounded-lg cursor-pointer shrink-0"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            <Check className="w-3 h-3" />
            Apply {slotLabel} to Studio
          </button>
        </div>

        {/* Independent Font Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(
            [
              { key: 'displayFont', label: 'Display' },
              { key: 'bodyFont', label: 'Body' },
              { key: 'labelFont', label: 'Label' },
            ] as const
          ).map((role) => (
            <div key={role.key} className="space-y-1">
              <label
                htmlFor={`pg-${slotLabel}-${role.key}`}
                className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-500"
              >
                {role.label}
              </label>
              <select
                id={`pg-${slotLabel}-${role.key}`}
                value={candidate[role.key]}
                onChange={(e) => patch({ [role.key]: e.target.value as StudioFontFamilyId })}
                className="w-full h-8 px-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
              >
                {STUDIO_FONT_OPTIONS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.id === 'custom'
                      ? `Custom (${candidate.customFontName || 'Inter'})`
                      : f.label}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        {(candidate.displayFont === 'custom' ||
          candidate.bodyFont === 'custom' ||
          candidate.labelFont === 'custom') && (
          <input
            type="text"
            value={candidate.customFontName}
            onChange={(e) => patch({ customFontName: e.target.value })}
            placeholder="Google Font name (e.g. Lora, Syne, Sora)"
            aria-label={`Column ${slotLabel} custom Google Font name`}
            className="w-full h-8 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
          />
        )}

        {/* Scale, Tracking & Weight Controls */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 items-end">
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono text-neutral-500">
              <span>Scale</span>
              <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                {candidate.scaleMultiplier.toFixed(2)}x
              </span>
            </div>
            <input
              type="range"
              aria-label={`Column ${slotLabel} scale`}
              min={0.85}
              max={1.25}
              step={0.05}
              value={candidate.scaleMultiplier}
              onChange={(e) => patch({ scaleMultiplier: Number(e.target.value) })}
              className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono text-neutral-500">
              <span>Track</span>
              <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                {candidate.letterSpacingSp.toFixed(1)}sp
              </span>
            </div>
            <input
              type="range"
              aria-label={`Column ${slotLabel} letter tracking`}
              min={-0.5}
              max={1.5}
              step={0.1}
              value={candidate.letterSpacingSp}
              onChange={(e) => patch({ letterSpacingSp: Number(e.target.value) })}
              className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor={`pg-${slotLabel}-hw`}
              className="block text-[10px] font-mono text-neutral-500"
            >
              Head Wt
            </label>
            <select
              id={`pg-${slotLabel}-hw`}
              value={candidate.headlineWeight}
              onChange={(e) =>
                patch({
                  headlineWeight: Number(e.target.value) as FontPairingCandidate['headlineWeight'],
                })
              }
              className="w-full h-7 px-1.5 text-[11px] font-mono rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
            >
              {[500, 600, 700, 800].map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label
              htmlFor={`pg-${slotLabel}-bw`}
              className="block text-[10px] font-mono text-neutral-500"
            >
              Body Wt
            </label>
            <select
              id={`pg-${slotLabel}-bw`}
              value={candidate.bodyWeight}
              onChange={(e) =>
                patch({
                  bodyWeight: Number(e.target.value) as FontPairingCandidate['bodyWeight'],
                })
              }
              className="w-full h-7 px-1.5 text-[11px] font-mono rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
            >
              {[400, 500, 600].map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Readability Metrics Strip */}
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-neutral-500">
          <span className="px-2 py-0.5 rounded-md bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            H/B Ratio: <strong className="text-neutral-800 dark:text-neutral-200">{summary.ratio}×</strong>
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            Body {summary.bodySp}sp · {summary.bodyStatus}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            {summary.distinctPairing ? 'Paired Contrast' : 'Single Family'}
          </span>
        </div>

        {/* Live Material 3 Token Specimen Card */}
        <div
          className="flex-1 rounded-2xl p-5 border flex flex-col justify-between gap-4 transition-colors"
          style={{
            backgroundColor: surfaceTokens.bg,
            color: surfaceTokens.fg,
            borderColor: surfaceTokens.border,
          }}
        >
          <div className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-[10px] font-semibold uppercase tracking-widest opacity-80"
              style={{
                fontFamily: resolveFontStack(labelMetrics.fontId, candidate.customFontName),
                color: surfaceTokens.muted,
              }}
            >
              {activeCopy.eyebrow}
            </span>
            <span
              className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
              style={{
                backgroundColor: surfaceTokens.chipBg,
                color: surfaceTokens.chipFg,
                fontFamily: resolveFontStack(labelMetrics.fontId, candidate.customFontName),
              }}
            >
              {activeCopy.chip}
            </span>
          </div>

          <div className="space-y-1">
            {showTokenSpecs && (
              <div className="text-[10px] font-mono opacity-65">
                headlineMedium · {headlineMetrics.sizeSp}/{headlineMetrics.lineHeightSp}sp · w{headlineMetrics.weight} · {fontLabel(headlineMetrics.fontId, candidate.customFontName)}
              </div>
            )}
            <div
              className="leading-tight"
              style={{
                fontFamily: resolveFontStack(headlineMetrics.fontId, candidate.customFontName),
                fontSize: `${headlineMetrics.previewPx}px`,
                fontWeight: headlineMetrics.weight,
                letterSpacing: `${headlineMetrics.letterSpacingPx}px`,
              }}
            >
              {customHeadline.trim() || activeCopy.headline}
            </div>
          </div>

          <div className="space-y-1">
            {showTokenSpecs && (
              <div className="text-[10px] font-mono opacity-65">
                titleLarge · {titleMetrics.sizeSp}/{titleMetrics.lineHeightSp}sp · w{titleMetrics.weight}
              </div>
            )}
            <div
              className="leading-snug"
              style={{
                fontFamily: resolveFontStack(titleMetrics.fontId, candidate.customFontName),
                fontSize: `${titleMetrics.previewPx}px`,
                fontWeight: titleMetrics.weight,
                letterSpacing: `${titleMetrics.letterSpacingPx * 0.6}px`,
              }}
            >
              {activeCopy.title}
            </div>
          </div>

          <div className="space-y-1">
            {showTokenSpecs && (
              <div className="text-[10px] font-mono opacity-65">
                bodyLarge · {bodyMetrics.sizeSp}/{bodyMetrics.lineHeightSp}sp · w{bodyMetrics.weight} · {fontLabel(bodyMetrics.fontId, candidate.customFontName)}
              </div>
            )}
            <p
              className="leading-relaxed opacity-90"
              style={{
                fontFamily: resolveFontStack(bodyMetrics.fontId, candidate.customFontName),
                fontSize: `${bodyMetrics.previewPx}px`,
                fontWeight: bodyMetrics.weight,
                letterSpacing: `${bodyMetrics.letterSpacingPx * 0.4}px`,
              }}
            >
              {customBody.trim() || activeCopy.body}
            </p>
          </div>

          </div>

          <div
            className="pt-3 border-t flex flex-wrap items-center justify-between gap-2"
            style={{ borderColor: surfaceTokens.border }}
          >
            <button
              type="button"
              className="px-4 h-9 rounded-full text-xs font-semibold cursor-default"
              style={{
                backgroundColor: surfaceTokens.btnBg,
                color: surfaceTokens.btnFg,
                fontFamily: resolveFontStack(labelMetrics.fontId, candidate.customFontName),
                letterSpacing: `${labelMetrics.letterSpacingPx * 0.5}px`,
              }}
            >
              {activeCopy.cta}
            </button>
            <span
              className="text-[11px] font-mono opacity-70"
              style={{
                fontFamily: resolveFontStack(labelMetrics.fontId, candidate.customFontName),
              }}
            >
              labelLarge · {labelMetrics.sizeSp}sp
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      aria-label="Interactive font comparison playground"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <Columns2 className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Font Comparison Playground (Side-by-Side)
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Test two custom type hierarchies directly against your live Material 3 color tokens and promote the winner.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTokenSpecs((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border cursor-pointer ${
              showTokenSpecs
                ? 'border-neutral-900 dark:border-white text-neutral-900 dark:text-white bg-neutral-100 dark:bg-neutral-800'
                : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Token Specs
          </button>

          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            Swap A ⇄ B
          </button>
        </div>
      </div>

      {/* Shared Copy, Surface Token & Pairing Preset Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950">
        <div className="lg:col-span-4 space-y-1.5">
          <label
            htmlFor="pg-sample-headline"
            className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-500"
          >
            Shared Headline Text
          </label>
          <input
            id="pg-sample-headline"
            type="text"
            value={customHeadline}
            onChange={(e) => setCustomHeadline(e.target.value)}
            className="w-full h-8 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
          />
        </div>

        <div className="lg:col-span-5 space-y-1.5">
          <label
            htmlFor="pg-sample-body"
            className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-500"
          >
            Shared Body Copy
          </label>
          <input
            id="pg-sample-body"
            type="text"
            value={customBody}
            onChange={(e) => setCustomBody(e.target.value)}
            className="w-full h-8 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
          />
        </div>

        <div className="lg:col-span-3 space-y-1.5">
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
            M3 Surface Token
          </span>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { id: 'surface', label: 'Surface' },
                { id: 'primaryContainer', label: 'Primary' },
                { id: 'inverseSurface', label: 'Inverse' },
              ] as { id: SurfacePreviewMode; label: string }[]
            ).map((mode) => {
              const active = surfaceMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setSurfaceMode(mode.id)}
                  className={`h-8 text-[11px] font-medium rounded-lg border cursor-pointer ${
                    active
                      ? 'border-transparent'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 bg-white dark:bg-neutral-900'
                  }`}
                  style={
                    active
                      ? { backgroundColor: scheme.primary, color: scheme.onPrimary }
                      : undefined
                  }
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Copy Presets + Curated Pairing Loader */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-neutral-500 mr-1">
            Sample Copy:
          </span>
          {PLAYGROUND_COPY_PRESETS.map((cp) => (
            <button
              key={cp.id}
              type="button"
              onClick={() => {
                setCopyPresetId(cp.id);
                setCustomHeadline(cp.headline);
                setCustomBody(cp.body);
              }}
              className={`px-2.5 h-7 text-[11px] font-medium rounded-lg border cursor-pointer ${
                copyPresetId === cp.id
                  ? 'border-neutral-900 dark:border-white bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white'
                  : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {cp.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-neutral-400" />
          <span className="text-[11px] font-semibold text-neutral-500">Load into:</span>
          {(['A', 'B'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setPresetTarget(t)}
              className={`w-6 h-6 text-[11px] font-mono font-bold rounded-md border cursor-pointer ${
                presetTarget === t
                  ? 'border-transparent'
                  : 'border-neutral-200 dark:border-neutral-700 text-neutral-500'
              }`}
              style={
                presetTarget === t
                  ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }
                  : undefined
              }
            >
              {t}
            </button>
          ))}
          <button
            type="button"
            onClick={() =>
              applyPairingToTarget(
                createCandidateFromTypographyConfig(
                  `sync-${presetTarget}`,
                  'Current Studio',
                  config,
                ),
              )
            }
            className="px-2.5 h-7 text-[11px] font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            Sync Current
          </button>
          {CURATED_FONT_PAIRINGS.map((pairing) => (
            <button
              key={pairing.id}
              type="button"
              onClick={() => applyPairingToTarget(pairing)}
              className="px-2.5 h-7 text-[11px] font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              {pairing.name}
            </button>
          ))}
        </div>
      </div>

      {/* Side-by-Side Comparison Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {renderColumn('A', candA, setCandA)}
        {renderColumn('B', candB, setCandB)}
      </div>
    </section>
  );
}
