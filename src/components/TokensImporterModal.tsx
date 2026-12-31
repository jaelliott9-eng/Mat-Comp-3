import { useMemo, useState } from 'react';
import { Check, FileJson, Upload, X } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  SAMPLE_DESIGN_TOKENS_PRESETS,
  UniversalTokensPatch,
  parseUniversalDesignTokensJson,
} from '../utils/glanceAndTokens';

interface TokensImporterModalProps {
  isOpen: boolean;
  onClose: () => void;
  scheme: M3ColorScheme;
  onApplyPatch: (patch: UniversalTokensPatch) => void;
  onTriggerSnackbar: (msg: string) => void;
}

export function TokensImporterModal({
  isOpen,
  onClose,
  scheme,
  onApplyPatch,
  onTriggerSnackbar,
}: TokensImporterModalProps) {
  const [rawJson, setRawJson] = useState(SAMPLE_DESIGN_TOKENS_PRESETS[0].json);

  const result = useMemo(() => parseUniversalDesignTokensJson(rawJson), [rawJson]);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawJson(reader.result);
        onTriggerSnackbar(`Loaded ${file.name}`);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Import Figma or W3C Design Tokens"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <FileJson className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
            <div>
              <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
                Figma / W3C Design Tokens Importer
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Upload or paste Figma Variables, Tokens Studio, or W3C DTCG JSON to update seed, shape, and typography roles.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tokens importer"
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sample Formats + Upload */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_DESIGN_TOKENS_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setRawJson(preset.json)}
                className="px-2.5 py-1 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload .json</span>
            <input type="file" accept=".json,application/json" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        <textarea
          rows={9}
          value={rawJson}
          onChange={(e) => setRawJson(e.target.value)}
          aria-label="Design tokens JSON payload"
          placeholder="Paste Figma Variables, Tokens Studio, or W3C DTCG JSON here..."
          className="w-full p-3 text-xs font-mono rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
        />

        {/* Parsed Preview */}
        {result.ok ? (
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                Detected: {result.patch.summary.join(' · ')}
              </span>
              <span
                className="px-2 py-0.5 text-[10px] font-mono rounded-md font-semibold"
                style={{
                  backgroundColor: scheme.primaryContainer,
                  color: scheme.onPrimaryContainer,
                }}
              >
                {result.patch.detectedFormat}
              </span>
            </div>

            {result.patch.swatches.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {result.patch.swatches.map((sw) => (
                  <span
                    key={sw.name + sw.hex}
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-[11px] font-mono"
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/15"
                      style={{ backgroundColor: sw.hex }}
                    />
                    <span className="truncate max-w-[220px]">{sw.name}</span>: {sw.hex}
                  </span>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="p-3 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300">
            {result.error}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 h-9 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!result.ok}
            onClick={() => {
              if (!result.ok) return;
              onApplyPatch(result.patch);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-4 h-9 text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-45"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            <Check className="w-3.5 h-3.5" />
            Apply Tokens to Workspace
          </button>
        </div>
      </div>
    </div>
  );
}
