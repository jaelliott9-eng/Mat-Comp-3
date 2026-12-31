import { useMemo, useState } from 'react';
import { Check, Copy, Heart, Play, Watch } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { generateWearOsThemeKt, generateWearOsTileKt } from '../utils/studioExpansion';

interface WearOsPreviewSectionProps {
  scheme: M3ColorScheme;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

export function WearOsPreviewSection({
  scheme,
  packageName = 'com.studio.m3.app',
  onTriggerSnackbar,
}: WearOsPreviewSectionProps) {
  const [mode, setMode] = useState<'face' | 'tile'>('face');
  const [codeTab, setCodeTab] = useState<'theme' | 'tile'>('theme');
  const [copied, setCopied] = useState(false);

  const code = useMemo(
    () =>
      codeTab === 'theme'
        ? generateWearOsThemeKt(scheme, packageName)
        : generateWearOsTileKt(scheme, packageName),
    [codeTab, scheme, packageName],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar(`Copied Wear OS ${codeTab === 'theme' ? 'Theme.kt' : 'Tile.kt'}`);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      aria-label="Wear OS Watch and Tile Preview"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <Watch className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Wear OS Watch &amp; Tile Preview
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Preview your dynamic Material 3 palette on a circular OLED smartwatch screen and export Wear Compose snippets.
            </p>
          </div>
        </div>

        <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950">
          {(['face', 'tile'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-2.5 py-1 text-xs font-medium capitalize rounded-md cursor-pointer ${
                mode === m
                  ? 'bg-white dark:bg-neutral-800 shadow-xs text-neutral-900 dark:text-neutral-100'
                  : 'text-neutral-500'
              }`}
            >
              {m === 'face' ? 'Watch Face' : 'Action Tile'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Circular Watch Mockup */}
        <div className="lg:col-span-5 flex justify-center py-2">
          <div className="relative w-52 h-52 rounded-full border-[8px] border-neutral-800 bg-black shadow-lg flex flex-col items-center justify-center p-5 text-white overflow-hidden">
            {/* Crown button */}
            <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-2.5 h-8 rounded-r-md bg-neutral-700" />
            {mode === 'face' ? (
              <div className="flex flex-col items-center gap-1.5 text-center">
                <span
                  className="px-2 py-0.5 rounded-full text-[9px] font-mono font-semibold"
                  style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
                >
                  TUE 21
                </span>
                <div
                  className="font-display text-5xl font-bold leading-none tracking-tight tabular-nums"
                  style={{ color: scheme.primary }}
                >
                  09
                </div>
                <div className="font-display text-5xl font-bold leading-none tracking-tight tabular-nums text-white">
                  41
                </div>
                <div className="flex items-center gap-1 text-[10px] font-mono text-neutral-300 mt-1">
                  <Heart className="w-3 h-3" style={{ color: scheme.tertiary }} />
                  <span>72 bpm</span>
                </div>
              </div>
            ) : (
              <div className="w-full flex flex-col items-center gap-2 text-center">
                <div className="text-[10px] uppercase tracking-wider text-neutral-400">Focus Tile</div>
                <div className="text-sm font-semibold text-white">25:00 Ready</div>
                <div
                  className="w-full py-2 px-3 rounded-full text-[11px] font-semibold flex items-center justify-center gap-1"
                  style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
                >
                  <Play className="w-3 h-3 fill-current" /> Start
                </div>
                <div
                  className="w-full py-1.5 px-3 rounded-full text-[10px] font-medium"
                  style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
                >
                  Sync Theme
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Wear Compose Output */}
        <div className="lg:col-span-7 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950">
              {(['theme', 'tile'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setCodeTab(tab)}
                  className={`px-2.5 py-1 text-xs font-mono rounded-md cursor-pointer ${
                    codeTab === tab
                      ? 'bg-white dark:bg-neutral-800 shadow-xs text-neutral-900 dark:text-neutral-100'
                      : 'text-neutral-500'
                  }`}
                >
                  {tab === 'theme' ? 'WearTheme.kt' : 'TileColors.kt'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-60">
            <code>{code}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
