import { useMemo, useState } from 'react';
import { Download, FileClock, RotateCcw } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  buildReleaseNotesMarkdown,
  diffThemePalettes,
} from '../utils/studioProBundle';

interface ThemeChangelogBuilderSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

function snapshotPalette(s: M3ColorScheme): Record<string, string> {
  return {
    Primary: s.primary,
    Secondary: s.secondary,
    Tertiary: s.tertiary,
    Surface: s.surface,
    Container: s.primaryContainer,
    Error: s.error,
  };
}

export function ThemeChangelogBuilderSection({
  scheme,
  onTriggerSnackbar,
}: ThemeChangelogBuilderSectionProps) {
  const [packName, setPackName] = useState('Studio Material Theme');
  const [previousVersion, setPreviousVersion] = useState('v1.0');
  const [version, setVersion] = useState('v1.1');
  const [highlightsText, setHighlightsText] = useState(
    'Added Adaptive Icon & Splash Android Studio ZIP package\nIntroduced new Lock & Home Screen widget layout templates\nRefined dark-mode OLED elevation contrast',
  );
  const [baseline, setBaseline] = useState<Record<string, string>>(() => ({
    ...snapshotPalette(scheme),
    Primary: '#6750A4',
  }));

  const current = useMemo(() => snapshotPalette(scheme), [scheme]);
  const diffs = useMemo(() => diffThemePalettes(baseline, current), [baseline, current]);

  const markdown = useMemo(
    () =>
      buildReleaseNotesMarkdown({
        packName,
        version,
        previousVersion,
        highlights: highlightsText.split('\n'),
        diffs,
      }),
    [packName, version, previousVersion, highlightsText, diffs],
  );

  const downloadBlob = (name: string, content: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onTriggerSnackbar(`Downloaded ${name}`);
  };

  return (
    <section
      aria-labelledby="changelog-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: scheme.tertiaryContainer, color: scheme.onTertiaryContainer }}
          >
            <FileClock className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="changelog-heading"
              className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Theme Release Notes &amp; Changelog Builder
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
              Track version bumps, automatically detect changed palette roles, and export Markdown or JSON release notes.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setBaseline(snapshotPalette(scheme));
              onTriggerSnackbar('Captured current palette as baseline');
            }}
            className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Set Baseline</span>
          </button>
          <button
            type="button"
            onClick={() => downloadBlob(`CHANGELOG-${version}.md`, markdown, 'text/markdown')}
            className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export .md</span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadBlob(
                `release-${version}.json`,
                JSON.stringify({ packName, previousVersion, version, diffs, highlights: highlightsText.split('\n').filter(Boolean) }, null, 2),
                'application/json',
              )
            }
            className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 cursor-pointer"
          >
            <span>.json</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <label className="block space-y-1 sm:col-span-1">
              <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">Pack Name</span>
              <input
                type="text"
                value={packName}
                onChange={(e) => setPackName(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-xs"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">Previous</span>
              <input
                type="text"
                value={previousVersion}
                onChange={(e) => setPreviousVersion(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-xs font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">New Version</span>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-xs font-mono"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
              Release Highlights (one per line)
            </span>
            <textarea
              rows={3}
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-xs"
            />
          </label>

          <div className="flex flex-wrap gap-1.5">
            {diffs.length === 0 ? (
              <span className="text-[11px] text-neutral-500">
                No color changes since baseline — pick a new seed to see automatic diffs.
              </span>
            ) : (
              diffs.map((d) => (
                <span
                  key={d.role}
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-[10px] font-mono"
                >
                  <strong className="font-sans">{d.role}</strong>
                  <span className="w-2.5 h-2.5 rounded-sm border border-black/15" style={{ backgroundColor: d.before }} />
                  <span>→</span>
                  <span className="w-2.5 h-2.5 rounded-sm border border-black/15" style={{ backgroundColor: d.after }} />
                </span>
              ))
            )}
          </div>
        </div>

        <pre className="lg:col-span-6 rounded-xl bg-neutral-950 text-neutral-100 p-3.5 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-56">
          <code>{markdown}</code>
        </pre>
      </div>
    </section>
  );
}
