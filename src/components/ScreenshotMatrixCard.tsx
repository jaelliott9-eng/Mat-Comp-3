import { useMemo, useState } from 'react';
import { Camera, Check, Copy, FilePlus2 } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  ScreenshotFramework,
  generateScreenshotRegressionTestKt,
} from '../utils/studioNextGen';

interface ScreenshotMatrixCardProps {
  scheme: M3ColorScheme;
  packageName?: string;
  onAddTestFileToWorkspace?: (path: string, content: string) => void;
  onTriggerSnackbar: (msg: string) => void;
}

export function ScreenshotMatrixCard({
  scheme,
  packageName = 'com.example.materialstudio',
  onAddTestFileToWorkspace,
  onTriggerSnackbar,
}: ScreenshotMatrixCardProps) {
  const [framework, setFramework] = useState<ScreenshotFramework>('paparazzi');
  const [includeLight, setIncludeLight] = useState(true);
  const [includeDark, setIncludeDark] = useState(true);
  const [includeAmoled, setIncludeAmoled] = useState(true);
  const [includeRtl, setIncludeRtl] = useState(true);
  const [includeTablet, setIncludeTablet] = useState(true);
  const [copied, setCopied] = useState(false);

  const code = useMemo(
    () =>
      generateScreenshotRegressionTestKt({
        framework,
        packageName,
        includeLight,
        includeDark,
        includeAmoled,
        includeRtl,
        includeTablet,
      }),
    [framework, packageName, includeLight, includeDark, includeAmoled, includeRtl, includeTablet],
  );

  const targetPath = `app/src/test/java/${(packageName || 'com.example.materialstudio').replace(/\./g, '/')}/screenshots/ThemeScreenshotMatrixTest.kt`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar(`Copied ${framework} screenshot test matrix`);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      aria-label="Compose Screenshot Regression Matrix Generator"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 space-y-3"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <Camera className="w-4 h-4 shrink-0 mt-0.5" style={{ color: scheme.primary }} />
          <div>
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Screenshot Regression Matrix ({framework === 'paparazzi' ? 'Paparazzi' : 'Roborazzi'})
            </h2>
            <p className="text-xs text-neutral-500">
              Generate Compose visual snapshot tests across Light, Dark, AMOLED, RTL, and Tablet breakpoints.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950">
            {(['paparazzi', 'roborazzi'] as const).map((fw) => (
              <button
                key={fw}
                type="button"
                onClick={() => setFramework(fw)}
                className={`px-2.5 py-1 text-xs font-medium capitalize rounded-md cursor-pointer ${
                  framework === fw ? 'bg-white dark:bg-neutral-800 shadow-xs text-neutral-900 dark:text-neutral-100' : 'text-neutral-500'
                }`}
              >
                {fw}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            Copy
          </button>

          {onAddTestFileToWorkspace && (
            <button
              type="button"
              onClick={() => onAddTestFileToWorkspace(targetPath, code)}
              className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              Add to Workspace
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
        {[
          { label: 'Light', value: includeLight, set: setIncludeLight },
          { label: 'Dark', value: includeDark, set: setIncludeDark },
          { label: 'AMOLED', value: includeAmoled, set: setIncludeAmoled },
          { label: 'RTL Mirror', value: includeRtl, set: setIncludeRtl },
          { label: 'Tablet Expanded', value: includeTablet, set: setIncludeTablet },
        ].map((item) => (
          <label key={item.label} className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={item.value}
              onChange={(e) => item.set(e.target.checked)}
              className="w-3.5 h-3.5 rounded"
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>

      <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-56">
        <code>{code}</code>
      </pre>
    </section>
  );
}
