import { useMemo, useState } from 'react';
import { Download, Image as ImageIcon, Monitor } from 'lucide-react';
import { ContrastLevel, M3ThemeBundle, ShapeStyle } from '../utils/m3Color';
import { generateDeviceMockupCardSvg } from '../utils/deviceMockupCard';
import { TypographyMotionConfig, resolveFontOption } from '../utils/studioPresets';

interface DeviceMockupExportCardProps {
  bundle: M3ThemeBundle;
  isDark: boolean;
  shapeStyle: ShapeStyle;
  contrastLevel: ContrastLevel;
  typographyConfig: TypographyMotionConfig;
  appName: string;
  packageName: string;
  onTriggerSnackbar: (msg: string) => void;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function DeviceMockupExportCard({
  bundle,
  isDark,
  shapeStyle,
  contrastLevel,
  typographyConfig,
  appName,
  packageName,
  onTriggerSnackbar,
}: DeviceMockupExportCardProps) {
  const [rendering, setRendering] = useState(false);

  const svgMarkup = useMemo(
    () =>
      generateDeviceMockupCardSvg({
        appName,
        packageName,
        bundle,
        isDark,
        shapeStyle,
        contrastLevel,
        displayFontLabel: resolveFontOption(typographyConfig.displayFont).label,
        bodyFontLabel: resolveFontOption(typographyConfig.bodyFont).label,
      }),
    [appName, packageName, bundle, isDark, shapeStyle, contrastLevel, typographyConfig.displayFont, typographyConfig.bodyFont],
  );

  const svgDataUrl = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`,
    [svgMarkup],
  );

  const handleDownloadSvg = () => {
    downloadBlob(
      new Blob([svgMarkup], { type: 'image/svg+xml' }),
      'compose-m3-mockup-card.svg',
    );
    onTriggerSnackbar('Downloaded device mockup card SVG');
  };

  const handleDownloadPng = async () => {
    setRendering(true);
    try {
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('SVG image failed to load'));
        img.src = svgDataUrl;
      });
      const canvas = document.createElement('canvas');
      canvas.width = 2400;
      canvas.height = 1440;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      ctx.drawImage(img, 0, 0, 2400, 1440);
      await new Promise<void>((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('PNG encode failed'));
            return;
          }
          downloadBlob(blob, 'compose-m3-mockup-card-2x.png');
          resolve();
        }, 'image/png');
      });
      onTriggerSnackbar('Downloaded high-res mockup card PNG (2400×1440)');
    } catch {
      onTriggerSnackbar('PNG render failed — use SVG export instead');
    } finally {
      setRendering(false);
    }
  };

  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Monitor className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Device Mockup Card Export (README / Social)
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              One-click 2× PNG (2400×1440) or SVG showcasing your phone preview, color roles, and fonts.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export SVG
          </button>
          <button
            type="button"
            disabled={rendering}
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-semibold rounded-lg disabled:opacity-50 cursor-pointer"
            style={{ backgroundColor: bundle.light.primary, color: bundle.light.onPrimary }}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            {rendering ? 'Exporting...' : 'Export PNG (2×)'}
          </button>
        </div>
      </div>

      <div className="rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-950">
        <img
          src={svgDataUrl}
          alt="High-resolution device mockup card preview"
          className="w-full h-auto block"
        />
      </div>
    </div>
  );
}
