import { Download, Smartphone } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { THEMED_ICON_GLYPHS, ThemedIconPackStyle } from '../utils/studioCraftPack';
import { createZipArchive } from '../utils/zipExporter';

interface SamsungThemeParkExportProps {
  scheme: M3ColorScheme;
  packStyle: ThemedIconPackStyle;
  strokeWidth: number;
  iconScale: number;
  shape: 'circle' | 'squircle' | 'rounded' | 'square';
  onTriggerSnackbar: (message: string) => void;
}

function canvasPng(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(async (blob) => {
      if (!blob) {
        reject(new Error('Could not render PNG image.'));
        return;
      }
      resolve(new Uint8Array(await blob.arrayBuffer()));
    }, 'image/png');
  });
}

function downloadZip(entries: { path: string; content: string | Uint8Array }[], filename: string) {
  const bytes = createZipArchive(entries);
  const blob = new Blob([bytes.slice().buffer as ArrayBuffer], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function drawWallpaper(scheme: M3ColorScheme): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1440;
  canvas.height = 3200;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas rendering is unavailable.');

  const gradient = ctx.createLinearGradient(0, 0, 1100, 3200);
  gradient.addColorStop(0, scheme.surface);
  gradient.addColorStop(0.48, scheme.primaryContainer);
  gradient.addColorStop(1, scheme.tertiaryContainer);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.globalAlpha = 0.28;
  const orb = ctx.createRadialGradient(1050, 720, 40, 1050, 720, 820);
  orb.addColorStop(0, scheme.primary);
  orb.addColorStop(1, 'transparent');
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.globalAlpha = 0.16;
  ctx.fillStyle = scheme.tertiary;
  ctx.beginPath();
  ctx.ellipse(240, 2450, 760, 980, -0.55, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.12;
  ctx.strokeStyle = scheme.onSurface;
  ctx.lineWidth = 3;
  for (let y = 0; y < 3200; y += 96) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1440, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return canvas;
}

async function drawIconPng(
  glyph: (typeof THEMED_ICON_GLYPHS)[number],
  scheme: M3ColorScheme,
  style: ThemedIconPackStyle,
  strokeWidth: number,
  iconScale: number,
  shape: SamsungThemeParkExportProps['shape'],
): Promise<Uint8Array> {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas rendering is unavailable.');

  const inset = 26;
  const radius = shape === 'circle' ? 230 : shape === 'squircle' ? 112 : shape === 'rounded' ? 78 : 24;
  const bg = style === 'badge' || style === 'glass' ? scheme.primary : scheme.primaryContainer;
  const fg = style === 'badge' ? scheme.onPrimary : scheme.onPrimaryContainer;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(inset, inset, 512 - inset * 2, 512 - inset * 2, radius);
  ctx.fill();
  if (style === 'glass') {
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.roundRect(inset, inset, 512 - inset * 2, 512 - inset * 2, radius);
    ctx.fill();
  }

  const scale = (512 * 0.72 * iconScale) / 24;
  ctx.save();
  ctx.translate(256 - (24 * scale) / 2, 256 - (24 * scale) / 2);
  ctx.scale(scale, scale);
  ctx.lineWidth = style === 'badge' ? strokeWidth + 0.35 : strokeWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  glyph.paths.forEach((pathData, index) => {
    const path = new Path2D(pathData);
    if (index === 0 && (style === 'duotone' || style === 'glass' || style === 'filled')) {
      ctx.globalAlpha = style === 'duotone' ? 0.24 : style === 'glass' ? 0.18 : 0.42;
      ctx.fillStyle = fg;
      ctx.fill(path);
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = fg;
    ctx.stroke(path);
  });
  ctx.restore();
  return canvasPng(canvas);
}

export function SamsungThemeParkExport({
  scheme,
  packStyle,
  strokeWidth,
  iconScale,
  shape,
  onTriggerSnackbar,
}: SamsungThemeParkExportProps) {
  const handleExport = async () => {
    try {
      onTriggerSnackbar('Preparing Samsung Theme Park assets…');
      const wallpaper = await canvasPng(drawWallpaper(scheme));
      const icons = await Promise.all(
        THEMED_ICON_GLYPHS.map(async (glyph) => ({
          path: `Theme-Park-Assets/Icons/${glyph.id}.png`,
          content: await drawIconPng(glyph, scheme, packStyle, strokeWidth, iconScale, shape),
        })),
      );
      const palette = {
        format: 'Material 3 Studio Samsung Theme Park asset pack',
        note: 'Image assets and palette reference only. This is not a Samsung Theme Park installable theme file.',
        colors: scheme,
        iconStyle: packStyle,
        iconShape: shape,
        iconCount: THEMED_ICON_GLYPHS.length,
      };
      const guide = [
        'SAMSUNG THEME PARK ASSET PACK',
        '',
        'This ZIP contains a wallpaper PNG, individual icon PNGs, and a color palette reference.',
        'It is not an installable Theme Park project. Samsung does not publish a supported third-party theme-project import format.',
        '',
        'WALLPAPER',
        '1. Extract Wallpaper/theme-park-wallpaper-1440x3200.png to your phone Gallery.',
        '2. Open Good Lock > Theme Park > Theme > Create new.',
        '3. Choose the exported wallpaper, then adjust the suggested colors to match palette.json.',
        '4. Save and apply the theme in Theme Park.',
        '',
        'ICONS',
        '1. Extract the Icons folder.',
        '2. In Theme Park, open Icons and create a new icon style.',
        '3. Select an app icon and choose its matching PNG from the extracted folder where supported by your Theme Park version.',
        '',
        'PALETTE',
        'palette.json contains the exact Material 3 color tokens used to render this pack.',
        '',
        'Samsung Theme Park UI and supported image workflows vary by One UI and Theme Park version.',
      ].join('\n');

      downloadZip([
        { path: 'Theme-Park-Assets/Wallpaper/theme-park-wallpaper-1440x3200.png', content: wallpaper },
        ...icons,
        { path: 'Theme-Park-Assets/palette.json', content: JSON.stringify(palette, null, 2) },
        { path: 'Theme-Park-Assets/IMPORT-GUIDE.txt', content: guide },
      ], 'Samsung-Theme-Park-Assets.zip');
      onTriggerSnackbar('Samsung Theme Park asset ZIP downloaded');
    } catch (error) {
      onTriggerSnackbar(error instanceof Error ? error.message : 'Theme Park export failed');
    }
  };

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3">
      <div className="flex items-start gap-2.5">
        <Smartphone className="w-4 h-4 mt-1 shrink-0" style={{ color: scheme.primary }} />
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">Samsung Theme Park Export</h3>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
            Create a phone-ready ZIP with a 1440 × 3200 wallpaper, {THEMED_ICON_GLYPHS.length} matching icon PNGs, and your exact color palette.
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={handleExport}
        className="inline-flex items-center justify-center gap-2 px-4 h-10 rounded-lg text-xs font-semibold cursor-pointer"
        style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
      >
        <Download className="w-4 h-4" />
        Export Theme Park ZIP
      </button>
      <p className="text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
        Samsung does not provide a supported third-party Theme Park project-import format. This export gives you ready-to-select image assets and step-by-step import guidance; you finish and apply the theme inside Theme Park.
      </p>
    </section>
  );
}
