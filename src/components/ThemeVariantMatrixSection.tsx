import { useMemo } from 'react';
import { Download, Layers } from 'lucide-react';
import { ContrastLevel, M3ColorScheme } from '../utils/m3Color';
import {
  ThemeVariantCardData,
  buildThemeVariantMatrix,
  exportVariantMatrixJson,
} from '../utils/studioExpansion';

interface ThemeVariantMatrixSectionProps {
  seedHex: string;
  scheme: M3ColorScheme;
  onApplyVariant?: (variant: {
    isDark: boolean;
    amoledBlack: boolean;
    contrastLevel: ContrastLevel;
  }) => void;
  onTriggerSnackbar: (msg: string) => void;
}

export function ThemeVariantMatrixSection({
  seedHex,
  scheme,
  onApplyVariant,
  onTriggerSnackbar,
}: ThemeVariantMatrixSectionProps) {
  const variants = useMemo(() => buildThemeVariantMatrix(seedHex), [seedHex]);

  const handleExportJson = () => {
    const json = exportVariantMatrixJson(seedHex);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `m3-variants-${seedHex.replace('#', '').toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onTriggerSnackbar('Exported Light / Dark / AMOLED / High-Contrast JSON');
  };

  const apply = (v: ThemeVariantCardData) => {
    onApplyVariant?.({
      isDark: v.isDark,
      amoledBlack: v.amoledBlack,
      contrastLevel: v.contrastLevel,
    });
    onTriggerSnackbar(`Applied ${v.label} theme variant`);
  };

  return (
    <section
      aria-label="Theme Variant Matrix"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <Layers className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Light / Dark / AMOLED / High-Contrast Matrix
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Inspect all four harmonized theme variants for {seedHex} side-by-side with live WCAG scores.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportJson}
          className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-semibold rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Export All 4 JSON
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 items-stretch">
        {variants.map((v) => (
          <div
            key={v.id}
            className="flex flex-col rounded-xl border border-black/15 overflow-hidden"
            style={{ backgroundColor: v.scheme.surface, color: v.scheme.onSurface }}
          >
            <div className="p-3.5 space-y-2.5 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold">{v.label}</span>
                <span
                  className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold"
                  style={{ backgroundColor: v.scheme.primaryContainer, color: v.scheme.onPrimaryContainer }}
                >
                  {v.badge}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <div
                  className="h-8 rounded-lg flex items-center justify-center text-[9px] font-mono font-semibold"
                  style={{ backgroundColor: v.scheme.primary, color: v.scheme.onPrimary }}
                >
                  {v.primaryContrast}:1
                </div>
                <div
                  className="h-8 rounded-lg flex items-center justify-center text-[9px] font-mono font-semibold"
                  style={{ backgroundColor: v.scheme.primaryContainer, color: v.scheme.onPrimaryContainer }}
                >
                  {v.containerContrast}:1
                </div>
                <div
                  className={`h-8 rounded-lg flex items-center justify-center text-[9px] font-mono font-semibold border ${
                    v.isDark ? 'border-white/20' : 'border-black/15'
                  }`}
                  style={{ backgroundColor: v.scheme.surface, color: v.scheme.onSurface }}
                >
                  {v.surfaceContrast}:1
                </div>
              </div>

              <div className="text-[10px] font-mono opacity-80 space-y-0.5">
                <div>surface: {v.scheme.surface}</div>
                <div>primary: {v.scheme.primary}</div>
              </div>
            </div>

            {onApplyVariant && (
              <div className="p-2.5 pt-0">
                <button
                  type="button"
                  onClick={() => apply(v)}
                  className="w-full h-8 rounded-lg text-[11px] font-semibold cursor-pointer"
                  style={{ backgroundColor: v.scheme.primary, color: v.scheme.onPrimary }}
                >
                  Apply {v.label}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
