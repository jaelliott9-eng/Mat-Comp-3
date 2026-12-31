import { useMemo, useState } from 'react';
import { Check, Copy, Grid2X2, Moon, Sparkles } from 'lucide-react';
import {
  M3ColorScheme,
  ShapeTokens,
  generateM3Theme,
  getContrastRatio,
} from '../utils/m3Color';
import { generatePreviewMatrixAndBaselineProfileKt } from '../utils/liveWeatherAndDevices';
import { TypographyMotionConfig, resolveFontStack } from '../utils/studioPresets';

interface PreviewMatrixViewProps {
  seedHex: string;
  shapes: ShapeTokens;
  amoledBlack: boolean;
  onToggleAmoledBlack: (next: boolean) => void;
  typographyConfig: TypographyMotionConfig;
  packageName: string;
  onTriggerSnackbar: (msg: string) => void;
  onSendKotlinToAi?: (title: string, kotlinCode: string) => void;
}

interface MatrixTile {
  id: string;
  title: string;
  subtitle: string;
  scheme: M3ColorScheme;
  deviceTag: string;
}

export function PreviewMatrixView({
  seedHex,
  shapes,
  amoledBlack,
  onToggleAmoledBlack,
  typographyConfig,
  packageName,
  onTriggerSnackbar,
  onSendKotlinToAi,
}: PreviewMatrixViewProps) {
  const [copied, setCopied] = useState(false);

  const tiles = useMemo<MatrixTile[]>(() => {
    const std = generateM3Theme(seedHex, 'standard', false);
    const high = generateM3Theme(seedHex, 'high', false);
    const amoled = generateM3Theme(seedHex, 'standard', true);
    return [
      {
        id: 'light',
        title: 'Light Standard',
        subtitle: 'Phone 412×915dp',
        scheme: std.light,
        deviceTag: 'Default Light',
      },
      {
        id: 'dark',
        title: 'Dark Standard',
        subtitle: 'Tonal M3 Dark',
        scheme: std.dark,
        deviceTag: 'Tonal Dark',
      },
      {
        id: 'high-contrast',
        title: 'High Contrast Light',
        subtitle: 'Accessible WCAG AAA',
        scheme: high.light,
        deviceTag: 'High Contrast',
      },
      {
        id: 'amoled',
        title: 'AMOLED Pure Black',
        subtitle: '#000000 OLED Surface',
        scheme: amoled.dark,
        deviceTag: 'OLED Battery',
      },
    ];
  }, [seedHex]);

  const displayFont = resolveFontStack(typographyConfig.displayFont, typographyConfig.customFontName);
  const bodyFont = resolveFontStack(typographyConfig.bodyFont, typographyConfig.customFontName);

  const previewCode = useMemo(
    () => generatePreviewMatrixAndBaselineProfileKt(packageName, amoledBlack),
    [packageName, amoledBlack],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(previewCode);
    } catch {
      // Ignore clipboard permission failure
    }
    setCopied(true);
    onTriggerSnackbar('Copied @PreviewScreenSizes & BaselineProfile snippet');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4">
        <div className="flex items-center gap-2">
          <Grid2X2 className="w-4 h-4 text-neutral-600 dark:text-neutral-300" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Multi-Device @Preview Matrix
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Inspect Light, Dark, High Contrast, and Pure-Black OLED variants simultaneously.
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-pressed={amoledBlack}
          onClick={() => onToggleAmoledBlack(!amoledBlack)}
          className={`inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
            amoledBlack
              ? 'border-transparent bg-neutral-950 text-white ring-2 ring-neutral-400'
              : 'border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200'
          }`}
        >
          <Moon className="w-3.5 h-3.5" />
          {amoledBlack ? 'AMOLED Pure-Black: ON' : 'Enable AMOLED Pure-Black'}
        </button>
      </div>

      {/* 2x2 Matrix Grid */}
      <div
        data-testid="multi-preview-matrix-grid"
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        {tiles.map((tile) => {
          const s = tile.scheme;
          const ratio = getContrastRatio(s.surface, s.onSurface).toFixed(1);
          return (
            <div
              key={tile.id}
              data-testid={`matrix-card-${tile.id}`}
              className="p-4 border border-neutral-200 dark:border-neutral-800 space-y-3"
              style={{
                backgroundColor: s.surface,
                color: s.onSurface,
                borderRadius: shapes.large,
                fontFamily: bodyFont,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold" style={{ fontFamily: displayFont }}>
                    {tile.title}
                  </div>
                  <div className="text-[11px] opacity-75">{tile.subtitle}</div>
                </div>
                <span
                  className="px-2 py-0.5 text-[10px] font-mono font-semibold"
                  style={{
                    borderRadius: shapes.small,
                    backgroundColor: s.primaryContainer,
                    color: s.onPrimaryContainer,
                  }}
                >
                  {ratio}:1 · {tile.deviceTag}
                </span>
              </div>

              <div
                className="p-3 space-y-2"
                style={{
                  backgroundColor: s.surfaceContainerLow,
                  borderRadius: shapes.medium,
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Compose Surface Card</span>
                  <span className="text-[10px] font-mono opacity-75">{s.surface}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className="px-3 py-1 text-[11px] font-medium"
                    style={{
                      borderRadius: shapes.small,
                      backgroundColor: s.primary,
                      color: s.onPrimary,
                    }}
                  >
                    Primary CTA
                  </span>
                  <span
                    className="px-3 py-1 text-[11px] font-medium"
                    style={{
                      borderRadius: shapes.small,
                      backgroundColor: s.secondaryContainer,
                      color: s.onSecondaryContainer,
                    }}
                  >
                    Tonal Action
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Kotlin Preview & BaselineProfile Code */}
      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              @PreviewScreenSizes &amp; BaselineProfile.kt
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Multi-device preview annotations and Android Baseline Profile entrypoint.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {onSendKotlinToAi && (
              <button
                type="button"
                onClick={() => onSendKotlinToAi('Multi-Device Preview & BaselineProfile', previewCode)}
                className="inline-flex items-center gap-1.5 px-2.5 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Ask AI
              </button>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Code'}
            </button>
          </div>
        </div>

        <pre className="p-4 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto">
          <code>{previewCode}</code>
        </pre>
      </section>
    </div>
  );
}
