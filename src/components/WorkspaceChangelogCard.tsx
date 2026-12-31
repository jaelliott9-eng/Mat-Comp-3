import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileDiff } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { StudioWorkspace } from '../utils/studioWorkspaces';
import { diffWorkspaces, generatePrChangelogMarkdown } from '../utils/studioExpansion';

interface WorkspaceChangelogCardProps {
  scheme: M3ColorScheme;
  workspaces: StudioWorkspace[];
  onTriggerSnackbar: (msg: string) => void;
}

export function WorkspaceChangelogCard({
  scheme,
  workspaces,
  onTriggerSnackbar,
}: WorkspaceChangelogCardProps) {
  const [leftId, setLeftId] = useState(workspaces[0]?.id ?? '');
  const [rightId, setRightId] = useState(workspaces[1]?.id ?? workspaces[0]?.id ?? '');
  const [copied, setCopied] = useState(false);

  const leftWs = workspaces.find((w) => w.id === leftId) ?? workspaces[0];
  const rightWs = workspaces.find((w) => w.id === rightId) ?? workspaces[workspaces.length - 1] ?? workspaces[0];

  const diffs = useMemo(() => {
    if (!leftWs || !rightWs) return [];
    return diffWorkspaces(leftWs, rightWs);
  }, [leftWs, rightWs]);

  const markdown = useMemo(() => {
    if (!leftWs || !rightWs) return '';
    return generatePrChangelogMarkdown(leftWs, rightWs);
  }, [leftWs, rightWs]);

  if (!leftWs || !rightWs) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar('Copied PR Markdown changelog');
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'THEME_CHANGELOG.md';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onTriggerSnackbar('Downloaded THEME_CHANGELOG.md');
  };

  return (
    <section
      aria-label="Workspace Token Diff and PR Changelog Exporter"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 space-y-3"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <FileDiff className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Workspace Token Diff &amp; PR Changelog
            </h2>
            <p className="text-xs text-neutral-500">
              Compare any two saved workspaces and export a GitHub PR-ready Markdown table.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 px-2.5 text-xs font-medium cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> .md
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy PR Markdown'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <label className="space-y-1 text-[11px] font-medium text-neutral-500">
          <span>Base Workspace</span>
          <select
            value={leftWs.id}
            onChange={(e) => setLeftId(e.target.value)}
            className="h-9 w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-2.5 text-xs text-neutral-900 dark:text-neutral-100"
          >
            {workspaces.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.seedHex})
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-[11px] font-medium text-neutral-500">
          <span>Target Workspace</span>
          <select
            value={rightWs.id}
            onChange={(e) => setRightId(e.target.value)}
            className="h-9 w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-2.5 text-xs text-neutral-900 dark:text-neutral-100"
          >
            {workspaces.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({w.seedHex})
              </option>
            ))}
          </select>
        </label>
      </div>

      {diffs.length === 0 ? (
        <div className="rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-3 text-xs text-neutral-500">
          {workspaces.length < 2
            ? 'Create a second workspace in App Workspaces to diff tokens between apps.'
            : 'No token differences between the selected workspaces.'}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-neutral-200 dark:border-neutral-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 dark:bg-neutral-950 text-[11px] text-neutral-500">
              <tr>
                <th className="px-3 py-2 font-semibold">Token</th>
                <th className="px-3 py-2 font-semibold">Before</th>
                <th className="px-3 py-2 font-semibold">After</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800 font-mono text-[11px]">
              {diffs.map((d) => (
                <tr key={d.field}>
                  <td className="px-3 py-2 font-sans font-medium text-neutral-800 dark:text-neutral-200">
                    {d.field}
                  </td>
                  <td className="px-3 py-2 text-red-600 dark:text-red-400">{d.before}</td>
                  <td className="px-3 py-2 text-emerald-600 dark:text-emerald-400">{d.after}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
