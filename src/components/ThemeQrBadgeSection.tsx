import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode } from 'lucide-react';
import { ContrastLevel, M3ColorScheme, ShapeStyle } from '../utils/m3Color';
import { buildThemeShareUrl } from '../utils/studioSuiteExtras';
import { StudioFontFamilyId, MotionPresetId } from '../utils/studioPresets';

interface ThemeQrBadgeSectionProps {
  scheme: M3ColorScheme;
  seedHex: string;
  isDark: boolean;
  amoledBlack: boolean;
  shapeStyle: ShapeStyle;
  contrastLevel: ContrastLevel;
  displayFont?: StudioFontFamilyId;
  bodyFont?: StudioFontFamilyId;
  clockFont?: StudioFontFamilyId;
  motionPreset?: MotionPresetId;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

export function ThemeQrBadgeSection({
  scheme,
  seedHex,
  isDark,
  amoledBlack,
  shapeStyle,
  contrastLevel,
  displayFont = 'plus-jakarta',
  bodyFont = 'dm-sans',
  clockFont = 'plus-jakarta',
  motionPreset = 'expressive',
  packageName,
  onTriggerSnackbar,
}: ThemeQrBadgeSectionProps) {
  const [badgeTitle, setBadgeTitle] = useState('Scan to Open Theme');
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [pngDataUrl, setPngDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const shareUrl = useMemo(() => {
    const base =
      typeof window !== 'undefined' ? window.location.origin : 'https://compose-studio.local';
    return buildThemeShareUrl(base, {
      v: 1,
      s: seedHex,
      d: isDark ? 1 : 0,
      a: amoledBlack ? 1 : 0,
      sh: shapeStyle,
      c: contrastLevel,
      df: displayFont,
      bf: bodyFont,
      cf: clockFont,
      mp: motionPreset,
      cs: 'stacked',
      cc: 'primaryContainer',
      pkg: packageName,
    });
  }, [seedHex, isDark, amoledBlack, shapeStyle, contrastLevel, displayFont, bodyFont, clockFont, motionPreset, packageName]);

  useEffect(() => {
    let active = true;
    const fg = '#111118';
    const bg = '#FFFFFF';
    void QRCode.toString(shareUrl, {
      type: 'svg',
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: fg, light: bg },
    }).then((svg) => {
      if (active) setSvgMarkup(svg);
    }).catch(() => {});

    void QRCode.toDataURL(shareUrl, {
      width: 512,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: fg, light: bg },
    }).then((url) => {
      if (active) setPngDataUrl(url);
    }).catch(() => {});

    return () => {
      active = false;
    };
  }, [shareUrl]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      onTriggerSnackbar('Copied scannable theme share URL');
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      onTriggerSnackbar('Clipboard blocked');
    }
  };

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `theme-qr-${seedHex.replace('#', '').toLowerCase()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    onTriggerSnackbar('Downloaded scannable QR SVG');
  };

  const handleDownloadPng = () => {
    if (!pngDataUrl) return;
    const a = document.createElement('a');
    a.href = pngDataUrl;
    a.download = `theme-qr-${seedHex.replace('#', '').toLowerCase()}.png`;
    a.click();
    onTriggerSnackbar('Downloaded scannable QR PNG');
  };

  return (
    <section
      aria-labelledby="theme-qr-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <QrCode className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2
              id="theme-qr-heading"
              className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Scannable Theme QR Code Badge
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Share your active palette, dark/AMOLED state, shape style, and contrast level as a genuine scannable QR code badge.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy URL'}
          </button>
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            SVG
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            <Download className="w-3.5 h-3.5" />
            Download QR PNG
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-7 space-y-3 text-xs">
          <label className="block space-y-1">
            <span className="text-neutral-500 font-medium">Badge Caption</span>
            <input
              type="text"
              value={badgeTitle}
              onChange={(e) => setBadgeTitle(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
            />
          </label>
          <div className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 space-y-1.5">
            <div className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-300">
              Encoded Theme Payload
            </div>
            <div className="text-[11px] font-mono break-all text-neutral-500">
              {shareUrl}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] font-mono">
            <span
              className="px-2 py-0.5 rounded-md"
              style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
            >
              {seedHex}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800">
              {amoledBlack ? 'AMOLED Black' : isDark ? 'Dark' : 'Light'}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 capitalize">
              {shapeStyle}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 capitalize">
              {contrastLevel} contrast
            </span>
          </div>
        </div>

        <div className="md:col-span-5 flex justify-center">
          <div
            className="rounded-3xl p-4 flex flex-col items-center gap-2.5 border border-black/10 shadow-md w-full max-w-[230px]"
            style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
          >
            <div className="w-full aspect-square rounded-2xl bg-white p-2.5 shadow-inner flex items-center justify-center overflow-hidden">
              {pngDataUrl ? (
                <img
                  src={pngDataUrl}
                  alt={`QR code for ${seedHex} theme`}
                  className="w-full h-full object-contain"
                />
              ) : (
                <span className="text-xs text-neutral-400">Generating...</span>
              )}
            </div>
            <div className="text-center">
              <div className="text-xs font-bold truncate max-w-[190px]">
                {badgeTitle || 'Scan to Open Theme'}
              </div>
              <div className="text-[10px] font-mono opacity-80">
                {seedHex.toUpperCase()} · {isDark ? 'Dark' : 'Light'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
