import { useMemo } from 'react';
import { FolderArchive, PackageCheck } from 'lucide-react';
import {
  AdaptiveIconSplashConfig,
  createDefaultAdaptiveIconSplashConfig,
} from '../utils/adaptiveIconSplash';
import { M3ColorScheme, generateM3Theme } from '../utils/m3Color';
import { buildAdaptiveIconSplashZipEntries } from '../utils/studioProBundle';
import { createZipArchive } from '../utils/zipExporter';

interface AdaptiveIconZipExportSectionProps {
  seedHex: string;
  scheme: M3ColorScheme;
  config?: AdaptiveIconSplashConfig;
  packageName?: string;
  appName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

export function AdaptiveIconZipExportSection({
  seedHex,
  scheme,
  config,
  packageName = 'com.example.studio',
  appName = 'Compose M3 App',
  onTriggerSnackbar,
}: AdaptiveIconZipExportSectionProps) {
  const effectiveConfig = config ?? createDefaultAdaptiveIconSplashConfig();
  const themeBundle = useMemo(() => generateM3Theme(seedHex, 'standard', false), [seedHex]);

  const entries = useMemo(
    () =>
      buildAdaptiveIconSplashZipEntries({
        seedHex,
        lightScheme: themeBundle.light,
        darkScheme: themeBundle.dark,
        config: effectiveConfig,
        packageName,
        appName,
      }),
    [seedHex, themeBundle, effectiveConfig, packageName, appName],
  );

  const handleDownloadZip = () => {
    const zipBytes = createZipArchive(entries);
    const blob = new Blob([zipBytes as unknown as BlobPart], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'adaptive-icon-splash-android-res.zip';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onTriggerSnackbar(`Downloaded Android Studio ZIP (${entries.length} files)`);
  };

  return (
    <section
      aria-labelledby="adaptive-zip-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
          >
            <FolderArchive className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="adaptive-zip-heading"
              className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Android Studio Adaptive Icon &amp; Splash ZIP Package
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
              Export theme colors, adaptive icon vectors (foreground, background, monochrome), and splash resources in a drop-in res/ archive.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadZip}
          className="inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-medium rounded-lg cursor-pointer self-start sm:self-center shrink-0"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          <PackageCheck className="w-4 h-4" />
          <span>Download ZIP ({entries.length} files)</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {entries.map((entry) => (
          <div
            key={entry.path}
            className="px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/40 text-[10px] font-mono text-neutral-700 dark:text-neutral-300 truncate"
            title={entry.path}
          >
            {entry.path}
          </div>
        ))}
      </div>
    </section>
  );
}
