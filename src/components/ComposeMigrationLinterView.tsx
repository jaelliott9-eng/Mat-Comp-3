import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Info,
  ShieldAlert,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { M3ColorScheme, ShapeTokens } from '../utils/m3Color';
import {
  SAMPLE_LEGACY_M2_SNIPPETS,
  analyzeAndMigrateComposeM2ToM3,
} from '../utils/studioSuiteExtras';

interface ComposeMigrationLinterViewProps {
  scheme: M3ColorScheme;
  shapes: ShapeTokens;
  onTriggerSnackbar: (msg: string) => void;
  onSendKotlinToAi?: (title: string, kotlinCode: string) => void;
}

export function ComposeMigrationLinterView({
  scheme,
  shapes,
  onTriggerSnackbar,
  onSendKotlinToAi,
}: ComposeMigrationLinterViewProps) {
  const [sourceCode, setSourceCode] = useState(SAMPLE_LEGACY_M2_SNIPPETS[0].code);
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () => analyzeAndMigrateComposeM2ToM3(sourceCode),
    [sourceCode],
  );

  const handleCopyMigrated = async () => {
    try {
      await navigator.clipboard.writeText(result.migratedCode);
    } catch {
      // Ignore clipboard restriction
    }
    setCopied(true);
    onTriggerSnackbar('Copied migrated Material 3 Kotlin code');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Input: Legacy Material 2 Snippet */}
        <section className="xl:col-span-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" style={{ color: scheme.primary }} />
              <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Legacy Compose Input (M2)
              </h2>
            </div>

            <div className="flex items-center gap-1.5">
              {SAMPLE_LEGACY_M2_SNIPPETS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => setSourceCode(sample.code)}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            aria-label="Legacy Material 2 Compose snippet"
            rows={16}
            value={sourceCode}
            onChange={(e) => setSourceCode(e.target.value)}
            className="w-full p-3.5 text-[11px] font-mono leading-relaxed rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              data-testid="linter-findings-summary"
              className="text-xs font-mono font-medium"
              style={{ color: result.findings.length > 0 ? scheme.error : scheme.primary }}
            >
              {result.findings.length} finding{result.findings.length === 1 ? '' : 's'} &middot;{' '}
              {result.changedLineCount} line{result.changedLineCount === 1 ? '' : 's'} migrated
            </span>
            <button
              type="button"
              onClick={() => {
                setSourceCode(result.migratedCode);
                onTriggerSnackbar('Applied M3 migration in editor');
              }}
              disabled={result.findings.length === 0}
              className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 disabled:opacity-40 cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" />
              Apply to Input
            </button>
          </div>
        </section>

        {/* Output: Modern Material 3 Kotlin */}
        <section className="xl:col-span-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Migrated Material 3 Output
            </h2>
            <div className="flex items-center gap-2">
              {onSendKotlinToAi && (
                <button
                  type="button"
                  onClick={() =>
                    onSendKotlinToAi('Finish Material 3 Migration', result.migratedCode)
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Ask AI
                </button>
              )}
              <button
                type="button"
                onClick={handleCopyMigrated}
                className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg cursor-pointer"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy M3 Code'}
              </button>
            </div>
          </div>

          <pre
            data-testid="linter-migrated-code"
            className="p-4 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-[360px]"
          >
            <code>{result.migratedCode}</code>
          </pre>
        </section>
      </div>

      {/* Findings Table */}
      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            Deprecation Diagnostics
          </h3>
          {result.findings.length === 0 && (
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium"
              style={{
                backgroundColor: scheme.primaryContainer,
                color: scheme.onPrimaryContainer,
                borderRadius: shapes.small,
              }}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Clean Material 3 Kotlin
            </span>
          )}
        </div>

        {result.findings.length === 0 ? (
          <p className="text-xs text-neutral-500">
            No deprecated Material 2 imports, color tokens, typography slots, or widget parameters detected.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-neutral-200 dark:border-neutral-800">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-neutral-50 dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800 text-[11px] text-neutral-500">
                  <th className="py-2 px-3 font-medium">Line</th>
                  <th className="py-2 px-3 font-medium">Severity</th>
                  <th className="py-2 px-3 font-medium">Issue</th>
                  <th className="py-2 px-3 font-medium">Recommended Fix</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
                {result.findings.map((f, idx) => (
                  <tr key={`${f.ruleId}-${f.line}-${idx}`}>
                    <td className="py-2 px-3 font-mono text-[11px] text-neutral-500">L{f.line}</td>
                    <td className="py-2 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-md capitalize ${
                          f.severity === 'error'
                            ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                            : f.severity === 'warning'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                              : 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                        }`}
                      >
                        {f.severity === 'info' ? (
                          <Info className="w-3 h-3" />
                        ) : (
                          <AlertCircle className="w-3 h-3" />
                        )}
                        {f.severity}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-neutral-800 dark:text-neutral-200">{f.message}</td>
                    <td className="py-2 px-3 font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
                      {f.replacementHint}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
