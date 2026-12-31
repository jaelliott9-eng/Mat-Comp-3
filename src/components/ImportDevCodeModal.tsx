import { useMemo, useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  IMPORT_SAMPLE_SNIPPETS,
  ImportedDevCodeResult,
  parseImportedDevCode,
} from '../utils/devCodeImporter';

interface ImportDevCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  scheme: M3ColorScheme;
  onApplyParsedResult: (parsed: ImportedDevCodeResult) => void;
  onSendToAi: (rawCode: string, parsed: ImportedDevCodeResult) => void;
}

export function ImportDevCodeModal({
  isOpen,
  onClose,
  scheme,
  onApplyParsedResult,
  onSendToAi,
}: ImportDevCodeModalProps) {
  const [rawInput, setRawInput] = useState(IMPORT_SAMPLE_SNIPPETS[0].code);

  const parsed = useMemo(() => parseImportedDevCode(rawInput), [rawInput]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Import Android developer code"
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Import Android Dev Code
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Paste Compose Color.kt, Theme Builder JSON, colors.xml, libs.versions.toml, or @Composable code.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close import modal"
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sample Snippets */}
        <div className="flex flex-wrap gap-1.5">
          {IMPORT_SAMPLE_SNIPPETS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => setRawInput(sample.code)}
              className="px-2.5 py-1 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              {sample.label}
            </button>
          ))}
        </div>

        <textarea
          rows={8}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder="Paste Kotlin, JSON, XML, or Gradle snippet here..."
          className="w-full p-3 text-xs font-mono rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
        />

        {/* Parsed Summary Card */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
              {parsed.summary}
            </span>
            <span
              className="px-2 py-0.5 text-[10px] font-mono rounded-md"
              style={{
                backgroundColor: scheme.primaryContainer,
                color: scheme.onPrimaryContainer,
              }}
            >
              {parsed.detectedFormat}
            </span>
          </div>

          {parsed.extractedColors.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {parsed.extractedColors.map((c) => (
                <span
                  key={c.name + c.hex}
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-[11px] font-mono"
                >
                  <span
                    className="w-3 h-3 rounded-full border border-black/15"
                    style={{ backgroundColor: c.hex }}
                  />
                  {c.name}: {c.hex}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              onSendToAi(rawInput, parsed);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Analyze in AI Helper
          </button>

          <button
            type="button"
            onClick={() => {
              onApplyParsedResult(parsed);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-4 h-9 text-xs font-semibold rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            <Check className="w-3.5 h-3.5" />
            Apply to Studio
          </button>
        </div>
      </div>
    </div>
  );
}
