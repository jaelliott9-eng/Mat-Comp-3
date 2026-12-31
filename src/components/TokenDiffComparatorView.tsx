import { useMemo, useState } from 'react';
import { Check, Copy, GitCompareArrows, Sparkles } from 'lucide-react';
import {
  ContrastLevel,
  M3ColorScheme,
  SEED_PRESETS,
  ShapeStyle,
  ShapeTokens,
} from '../utils/m3Color';
import {
  computeThemeTokenDiff,
  generateTokenDiffMarkdown,
} from '../utils/androidProTools';
import { StudioSavedPreset } from '../utils/studioPresets';

interface TokenDiffComparatorViewProps {
  scheme: M3ColorScheme;
  shapes: ShapeTokens;
  seedHex: string;
  isDark: boolean;
  contrastLevel: ContrastLevel;
  amoledBlack: boolean;
  shapeStyle: ShapeStyle;
  savedPresets: StudioSavedPreset[];
  onTriggerSnackbar: (msg: string) => void;
  onSendKotlinToAi?: (title: string, code: string) => void;
}

interface ComparisonBaseline {
  id: string;
  label: string;
  seedHex: string;
  isDark: boolean;
  contrastLevel: ContrastLevel;
  amoledBlack: boolean;
  shapeStyle: ShapeStyle;
}

export function TokenDiffComparatorView({
  scheme,
  shapes,
  seedHex,
  isDark,
  contrastLevel,
  amoledBlack,
  shapeStyle,
  savedPresets,
  onTriggerSnackbar,
  onSendKotlinToAi,
}: TokenDiffComparatorViewProps) {
  const baselines = useMemo<ComparisonBaseline[]>(() => {
    const builtIns: ComparisonBaseline[] = [
      ...SEED_PRESETS.map((preset) => ({
        id: `seed-${preset.id}`,
        label: `${preset.name} (${isDark ? 'Dark' : 'Light'})`,
        seedHex: preset.hex,
        isDark,
        contrastLevel: 'standard' as ContrastLevel,
        amoledBlack: false,
        shapeStyle: 'standard' as ShapeStyle,
      })),
      {
        id: 'amoled-high-contrast',
        label: 'AMOLED High-Contrast Dark',
        seedHex,
        isDark: true,
        contrastLevel: 'high',
        amoledBlack: true,
        shapeStyle: 'rounded',
      },
      {
        id: 'opposite-mode',
        label: isDark ? 'Active Light Mode Baseline' : 'Active Dark Mode Baseline',
        seedHex,
        isDark: !isDark,
        contrastLevel,
        amoledBlack: !isDark ? amoledBlack : false,
        shapeStyle,
      },
    ];

    const customPresets: ComparisonBaseline[] = savedPresets.map((p) => ({
      id: `saved-${p.id}`,
      label: `Saved: ${p.name}`,
      seedHex: p.seedHex,
      isDark: p.isDark,
      contrastLevel: p.contrastLevel,
      amoledBlack: false,
      shapeStyle: p.shapeStyle,
    }));

    return [...customPresets, ...builtIns];
  }, [savedPresets, isDark, seedHex, contrastLevel, amoledBlack, shapeStyle]);

  const [selectedBaselineId, setSelectedBaselineId] = useState<string>(() => {
    const firstDifferent = SEED_PRESETS.find(
      (p) => p.hex.toUpperCase() !== seedHex.toUpperCase(),
    );
    return firstDifferent ? `seed-${firstDifferent.id}` : 'amoled-high-contrast';
  });
  const [onlyChanged, setOnlyChanged] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);

  const selectedBaseline =
    baselines.find((b) => b.id === selectedBaselineId) ?? baselines[0];

  const report = useMemo(
    () =>
      computeThemeTokenDiff({
        leftLabel: `Active (${isDark ? (amoledBlack ? 'AMOLED' : 'Dark') : 'Light'})`,
        leftSeedHex: seedHex,
        leftDark: isDark,
        leftContrast: contrastLevel,
        leftAmoled: amoledBlack,
        leftShape: shapeStyle,
        rightLabel: selectedBaseline.label,
        rightSeedHex: selectedBaseline.seedHex,
        rightDark: selectedBaseline.isDark,
        rightContrast: selectedBaseline.contrastLevel,
        rightAmoled: selectedBaseline.amoledBlack,
        rightShape: selectedBaseline.shapeStyle,
      }),
    [seedHex, isDark, contrastLevel, amoledBlack, shapeStyle, selectedBaseline],
  );

  const markdown = useMemo(() => generateTokenDiffMarkdown(report), [report]);
  const visibleRows = onlyChanged
    ? report.rows.filter((r) => r.changed)
    : report.rows;

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
    } catch {
      // Ignore clipboard failure
    }
    setCopiedMd(true);
    onTriggerSnackbar('Copied Markdown token migration changelog');
    window.setTimeout(() => setCopiedMd(false), 1800);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left: Baseline Selector + Interactive Token Diff Table */}
      <section className="xl:col-span-7 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <GitCompareArrows className="w-4 h-4" style={{ color: scheme.primary }} />
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Theme Token Diff &amp; Migration Comparator
            </h2>
          </div>

          <span
            data-testid="token-diff-summary"
            className="px-2.5 py-1 text-[11px] font-mono font-semibold"
            style={{
              backgroundColor: scheme.primaryContainer,
              color: scheme.onPrimaryContainer,
              borderRadius: shapes.small,
            }}
          >
            Changed {report.changedCount} / {report.totalChecked} tokens
          </span>
        </div>

        {/* Comparison Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-8 space-y-1">
            <label
              htmlFor="diff-baseline-select"
              className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
            >
              Compare Active Theme Against
            </label>
            <select
              id="diff-baseline-select"
              value={selectedBaseline.id}
              onChange={(e) => setSelectedBaselineId(e.target.value)}
              className="w-full h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 cursor-pointer"
            >
              {baselines.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4">
            <button
              type="button"
              onClick={() => setOnlyChanged((v) => !v)}
              aria-pressed={onlyChanged}
              className="w-full h-9 px-3 text-xs font-medium rounded-lg border transition-colors cursor-pointer"
              style={{
                backgroundColor: onlyChanged ? scheme.secondaryContainer : 'transparent',
                color: onlyChanged ? scheme.onSecondaryContainer : undefined,
                borderColor: onlyChanged ? scheme.secondary : undefined,
              }}
            >
              {onlyChanged ? 'Showing Changed Only' : 'Show Changed Only'}
            </button>
          </div>
        </div>

        {/* Quick Preset Chips */}
        <div className="flex flex-wrap gap-1.5">
          {baselines.slice(0, 5).map((b) => {
            const active = b.id === selectedBaseline.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBaselineId(b.id)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 cursor-pointer transition-colors"
                style={
                  active
                    ? {
                        backgroundColor: scheme.primaryContainer,
                        color: scheme.onPrimaryContainer,
                        borderColor: scheme.primary,
                      }
                    : undefined
                }
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: b.seedHex }}
                />
                <span className="truncate max-w-[160px]">{b.label}</span>
              </button>
            );
          })}
        </div>

        {/* Token Diff Table */}
        <div
          data-testid="token-diff-table"
          className="overflow-x-auto rounded-xl border border-neutral-200 dark:border-neutral-800"
        >
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-neutral-50 dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800 text-[11px] text-neutral-500">
                <th className="py-2 px-3 font-medium">Token</th>
                <th className="py-2 px-3 font-medium">{report.leftLabel}</th>
                <th className="py-2 px-3 font-medium">{report.rightLabel}</th>
                <th className="py-2 px-3 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
              {visibleRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-6 px-3 text-center text-xs text-neutral-500"
                  >
                    No token differences detected against {selectedBaseline.label}.
                  </td>
                </tr>
              ) : (
                visibleRows.map((row) => (
                  <tr
                    key={row.tokenName}
                    className="hover:bg-neutral-50/70 dark:hover:bg-neutral-800/40"
                  >
                    <td className="py-2 px-3 font-mono text-[11px] font-medium text-neutral-800 dark:text-neutral-200">
                      {row.tokenName}
                    </td>
                    <td className="py-2 px-3 font-mono text-[11px]">
                      <span className="inline-flex items-center gap-1.5">
                        {row.isColor && (
                          <span
                            className="w-3.5 h-3.5 rounded border border-black/15 shrink-0"
                            style={{ backgroundColor: row.leftValue }}
                          />
                        )}
                        <span>{row.leftValue}</span>
                      </span>
                    </td>
                    <td className="py-2 px-3 font-mono text-[11px]">
                      <span className="inline-flex items-center gap-1.5">
                        {row.isColor && (
                          <span
                            className="w-3.5 h-3.5 rounded border border-black/15 shrink-0"
                            style={{ backgroundColor: row.rightValue }}
                          />
                        )}
                        <span>{row.rightValue}</span>
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right">
                      <span
                        className="inline-block px-2 py-0.5 text-[10px] font-semibold rounded-md"
                        style={
                          row.changed
                            ? {
                                backgroundColor: scheme.tertiaryContainer,
                                color: scheme.onTertiaryContainer,
                              }
                            : {
                                backgroundColor: scheme.surfaceContainerHigh,
                                color: scheme.onSurfaceVariant,
                              }
                        }
                      >
                        {row.changed ? 'Changed' : 'Same'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Right: Markdown Migration Report & AI Audit */}
      <section className="xl:col-span-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Migration Changelog (Markdown)
            </h3>
            <p className="text-[11px] text-neutral-500">
              Ready to paste into PR descriptions or Compose release notes.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {onSendKotlinToAi && (
              <button
                type="button"
                onClick={() =>
                  onSendKotlinToAi(
                    `Theme Migration (${report.leftLabel} vs ${report.rightLabel})`,
                    markdown,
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
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg cursor-pointer"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              {copiedMd ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedMd ? 'Copied' : 'Copy Markdown'}
            </button>
          </div>
        </div>

        <pre
          data-testid="token-diff-markdown"
          className="p-4 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-[440px]"
        >
          <code>{markdown}</code>
        </pre>
      </section>
    </div>
  );
}
