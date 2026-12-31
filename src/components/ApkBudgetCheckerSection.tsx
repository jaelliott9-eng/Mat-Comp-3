import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Gauge } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  ApkAssetEntry,
  computeApkBudgetReport,
  formatByteSize,
} from '../utils/studioCraftPack';

interface ApkBudgetCheckerSectionProps {
  scheme: M3ColorScheme;
  importedFontBytes?: number;
  importedFontName?: string;
}

const CATEGORY_COLORS: Record<ApkAssetEntry['category'], string> = {
  fonts: '#6366f1',
  wallpapers: '#0ea5e9',
  audio: '#f59e0b',
  icons: '#10b981',
  other: '#8b5cf6',
};

export function ApkBudgetCheckerSection({
  scheme,
  importedFontBytes = 0,
  importedFontName,
}: ApkBudgetCheckerSectionProps) {
  const [budgetMb, setBudgetMb] = useState(2);
  const [wallpaperKb, setWallpaperKb] = useState(820);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [iconsEnabled, setIconsEnabled] = useState(true);
  const [fontsEnabled, setFontsEnabled] = useState(true);

  const assets = useMemo<ApkAssetEntry[]>(() => {
    const fontBytes = importedFontBytes > 0 ? importedFontBytes : 240 * 1024;
    return [
      {
        id: 'fonts',
        label: importedFontName
          ? `Imported Font (${importedFontName})`
          : 'Estimated Custom Font (.ttf)',
        category: 'fonts',
        bytes: fontBytes,
        enabled: fontsEnabled,
      },
      {
        id: 'wallpaper',
        label: 'Mesh / Seed Wallpaper PNG',
        category: 'wallpapers',
        bytes: wallpaperKb * 1024,
        enabled: wallpaperKb > 0,
      },
      {
        id: 'audio',
        label: 'UI Sound Pack (4 × 22kHz WAV)',
        category: 'audio',
        bytes: 185 * 1024,
        enabled: audioEnabled,
      },
      {
        id: 'icons',
        label: 'Themed Icon XML Pack (12 drawables)',
        category: 'icons',
        bytes: 28 * 1024,
        enabled: iconsEnabled,
      },
    ];
  }, [importedFontBytes, importedFontName, wallpaperKb, audioEnabled, iconsEnabled, fontsEnabled]);

  const report = useMemo(
    () => computeApkBudgetReport(assets, budgetMb * 1024 * 1024),
    [assets, budgetMb],
  );

  return (
    <section
      aria-labelledby="apk-budget-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Gauge className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2
              id="apk-budget-heading"
              className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Asset &amp; APK Size Budget Checker
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Estimate the download weight of your fonts, wallpapers, sound cues, and themed icons before packaging your APK.
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold shrink-0 ${
            report.status === 'over'
              ? 'bg-red-500/15 text-red-700 dark:text-red-300'
              : report.status === 'warn'
                ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
          }`}
        >
          {report.status === 'ok' ? (
            <CheckCircle2 className="w-3.5 h-3.5" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5" />
          )}
          {formatByteSize(report.totalBytes)} / {budgetMb} MB ({report.utilizationPct}%)
        </span>
      </div>

      {/* Stacked Breakdown Bar */}
      <div className="space-y-2">
        <div className="w-full h-3 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden flex">
          {assets
            .filter((a) => a.enabled && a.bytes > 0)
            .map((a) => {
              const pct = Math.min(100, (a.bytes / report.budgetBytes) * 100);
              return (
                <div
                  key={a.id}
                  style={{ width: `${pct}%`, backgroundColor: CATEGORY_COLORS[a.category] }}
                  title={`${a.label}: ${formatByteSize(a.bytes)}`}
                />
              );
            })}
        </div>
        <div className="flex flex-wrap gap-3 text-[11px] font-mono text-neutral-600 dark:text-neutral-400">
          {assets.map((a) => (
            <span key={a.id} className={`inline-flex items-center gap-1.5 ${!a.enabled ? 'opacity-40 line-through' : ''}`}>
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: CATEGORY_COLORS[a.category] }}
              />
              {a.category}: {formatByteSize(a.bytes)}
            </span>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-neutral-500 font-medium">Target Budget:</span>
            {[1, 2, 5].map((mb) => (
              <button
                key={mb}
                type="button"
                aria-pressed={budgetMb === mb}
                onClick={() => setBudgetMb(mb)}
                className={`px-2.5 h-7 rounded-md border font-mono cursor-pointer ${
                  budgetMb === mb ? 'border-transparent font-semibold' : 'border-neutral-200 dark:border-neutral-700'
                }`}
                style={
                  budgetMb === mb
                    ? { backgroundColor: scheme.primary, color: scheme.onPrimary }
                    : undefined
                }
              >
                {mb} MB
              </button>
            ))}
          </div>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-neutral-500">Wallpaper Asset Size</span>
              <span className="font-mono font-semibold">{wallpaperKb} KB</span>
            </div>
            <input
              type="range"
              min={0}
              max={2400}
              step={40}
              value={wallpaperKb}
              onChange={(e) => setWallpaperKb(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </label>

          <div className="flex flex-wrap gap-4 text-xs text-neutral-700 dark:text-neutral-300">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={fontsEnabled}
                onChange={(e) => setFontsEnabled(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              Fonts
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={audioEnabled}
                onChange={(e) => setAudioEnabled(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              Sound WAVs
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={iconsEnabled}
                onChange={(e) => setIconsEnabled(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              Icon XMLs
            </label>
          </div>
        </div>

        <div className="rounded-xl p-3.5 border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 space-y-2">
          <div className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
            Optimization Guidance
          </div>
          <ul className="space-y-1.5 text-xs text-neutral-600 dark:text-neutral-400 list-disc pl-4">
            {report.tips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
