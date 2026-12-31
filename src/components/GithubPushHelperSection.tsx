import { useMemo, useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import {
  buildGithubApkPushSteps,
  sanitizeRepoSlug,
} from '../utils/githubPushHelper';

interface GithubPushHelperSectionProps {
  appName: string;
  packageName: string;
  onTriggerSnackbar: (msg: string) => void;
}

export function GithubPushHelperSection({
  appName,
  packageName,
  onTriggerSnackbar,
}: GithubPushHelperSectionProps) {
  const [repoName, setRepoName] = useState(() => sanitizeRepoSlug(appName));
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const steps = useMemo(
    () =>
      buildGithubApkPushSteps({
        appName,
        packageName,
        repoName,
      }),
    [appName, packageName, repoName],
  );

  const handleCopy = async (id: string, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      // Ignore clipboard failures
    }
    setCopiedId(id);
    onTriggerSnackbar('Copied GitHub APK command');
    window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
  };

  return (
    <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-neutral-500" />
          <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
            GitHub Actions APK Push Helper
          </span>
        </div>
        <label className="inline-flex items-center gap-1.5 text-[11px] text-neutral-500">
          <span>Repo:</span>
          <input
            type="text"
            value={repoName}
            onChange={(e) => setRepoName(e.target.value)}
            aria-label="GitHub repository slug"
            className="h-7 px-2 w-36 text-[11px] font-mono rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
          />
        </label>
      </div>

      <div className="space-y-2">
        {steps.map((step) => (
          <div
            key={step.id}
            className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-2.5 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-neutral-800 dark:text-neutral-200">
                {step.title}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(step.id, step.command)}
                className="inline-flex items-center gap-1 px-2 h-6 rounded text-[10px] font-medium border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer shrink-0"
              >
                {copiedId === step.id ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                {copiedId === step.id ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="p-2 rounded bg-neutral-950 text-neutral-100 text-[10px] font-mono overflow-x-auto whitespace-pre-wrap break-all">
              <code>{step.command}</code>
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}
