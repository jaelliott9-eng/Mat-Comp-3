import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  Link2,
  QrCode,
  Sparkles,
} from 'lucide-react';
import { AndroidClockAndSystemConfig } from '../utils/androidCustomizer';
import {
  ContrastLevel,
  M3ColorScheme,
  ShapeStyle,
  ShapeTokens,
  generateM3Theme,
} from '../utils/m3Color';
import { TypographyMotionConfig, resolveFontOption } from '../utils/studioPresets';
import {
  SharedThemePayload,
  buildThemeShareUrl,
  decodeThemeShareToken,
  generateBrandSpecSheetHtml,
  generateBrandSpecSheetSvg,
  generateBrandTokensJson,
} from '../utils/studioSuiteExtras';

import { DeviceMockupExportCard } from './DeviceMockupExportCard';
import { PlayStoreKitSection } from './PlayStoreKitModal';

interface ShareAndSpecSheetViewProps {
  scheme: M3ColorScheme;
  shapes: ShapeTokens;
  seedHex: string;
  isDark: boolean;
  amoledBlack: boolean;
  shapeStyle: ShapeStyle;
  contrastLevel: ContrastLevel;
  typographyConfig: TypographyMotionConfig;
  androidConfig: AndroidClockAndSystemConfig;
  packageName: string;
  appName?: string;
  onApplySharedPayload: (payload: SharedThemePayload) => void;
  onTriggerSnackbar: (msg: string) => void;
}

function downloadFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function ShareAndSpecSheetView({
  scheme,
  shapes,
  seedHex,
  isDark,
  amoledBlack,
  shapeStyle,
  contrastLevel,
  typographyConfig,
  androidConfig,
  packageName,
  appName,
  onApplySharedPayload,
  onTriggerSnackbar,
}: ShareAndSpecSheetViewProps) {
  const [brandName, setBrandName] = useState('Compose M3 Brand System');
  const [importLinkInput, setImportLinkInput] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [specPreviewMode, setSpecPreviewMode] = useState<'both' | 'light' | 'dark'>('both');

  const payload = useMemo<SharedThemePayload>(
    () => ({
      v: 1,
      s: seedHex,
      d: isDark ? 1 : 0,
      a: amoledBlack ? 1 : 0,
      sh: shapeStyle,
      c: contrastLevel,
      df: typographyConfig.displayFont,
      bf: typographyConfig.bodyFont,
      cf: typographyConfig.clockFont,
      mp: typographyConfig.motionPreset,
      cs: androidConfig.clockStyle,
      cc: androidConfig.clockColorToken,
      ls: androidConfig.lockScreenSeason,
      pkg: packageName,
    }),
    [
      seedHex,
      isDark,
      amoledBlack,
      shapeStyle,
      contrastLevel,
      typographyConfig.displayFont,
      typographyConfig.bodyFont,
      typographyConfig.clockFont,
      typographyConfig.motionPreset,
      androidConfig.clockStyle,
      androidConfig.clockColorToken,
      androidConfig.lockScreenSeason,
      packageName,
    ],
  );

  const shareUrl = useMemo(() => {
    const origin =
      typeof window !== 'undefined' && window.location?.origin
        ? `${window.location.origin}/`
        : 'https://compose-studio.local/';
    return buildThemeShareUrl(origin, payload);
  }, [payload]);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(shareUrl, {
      width: 240,
      margin: 2,
      color: {
        dark: '#111827',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [shareUrl]);

  const themeBundle = useMemo(
    () => generateM3Theme(seedHex, contrastLevel, amoledBlack),
    [seedHex, contrastLevel, amoledBlack],
  );

  const specInput = useMemo(
    () => ({
      brandName,
      seedHex,
      isDark,
      amoledBlack,
      shapeStyle,
      contrastLevel,
      typographyConfig,
      clockStyle: androidConfig.clockStyle,
      packageName,
    }),
    [
      brandName,
      seedHex,
      isDark,
      amoledBlack,
      shapeStyle,
      contrastLevel,
      typographyConfig,
      androidConfig.clockStyle,
      packageName,
    ],
  );

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Ignore clipboard restriction
    }
    setCopiedUrl(true);
    onTriggerSnackbar('Copied shareable theme handoff link');
    window.setTimeout(() => setCopiedUrl(false), 1800);
  };

  const handleImportFromLink = () => {
    const decoded = decodeThemeShareToken(importLinkInput);
    if (!decoded) {
      setImportError('Paste a valid ?theme= share link or token.');
      return;
    }
    setImportError(null);
    onApplySharedPayload(decoded);
    setImportLinkInput('');
  };

  const swatchItems: { key: keyof M3ColorScheme; label: string }[] = [
    { key: 'primary', label: 'Primary' },
    { key: 'primaryContainer', label: 'Primary Cont.' },
    { key: 'secondary', label: 'Secondary' },
    { key: 'tertiary', label: 'Tertiary' },
    { key: 'surface', label: 'Surface' },
    { key: 'surfaceContainerHigh', label: 'Surface High' },
  ];

  const displayLabel = resolveFontOption(typographyConfig.displayFont).label;
  const bodyLabel = resolveFontOption(typographyConfig.bodyFont).label;

  return (
    <div className="space-y-6">
      {/* SECTION 1: QR CODE & SHAREABLE THEME LINK HANDOFF */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <QrCode className="w-4 h-4" style={{ color: scheme.primary }} />
              <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                QR Code &amp; Mobile Handoff
              </h2>
            </div>
            <span className="text-[11px] font-mono text-neutral-500">Live Sync</span>
          </div>

          <div
            className="flex flex-col items-center justify-center p-5 border border-neutral-200 dark:border-neutral-800 gap-3"
            style={{
              backgroundColor: scheme.surfaceContainerLow,
              borderRadius: shapes.large,
            }}
          >
            <div className="p-3 bg-white rounded-2xl shadow-sm border border-neutral-200">
              {qrDataUrl ? (
                <img
                  data-testid="theme-share-qr"
                  src={qrDataUrl}
                  alt="Scannable QR code for active Material 3 theme"
                  className="w-44 h-44 block"
                />
              ) : (
                <div className="w-44 h-44 flex items-center justify-center text-xs text-neutral-500">
                  Generating QR...
                </div>
              )}
            </div>
            <p className="text-[11px] text-center max-w-[260px]" style={{ color: scheme.onSurfaceVariant }}>
              Scan from your phone to open seed <span className="font-mono font-semibold">{seedHex}</span>, shapes, fonts, and lock clock settings instantly.
            </p>
            {qrDataUrl && (
              <a
                href={qrDataUrl}
                download={`m3-theme-qr-${seedHex.slice(1).toLowerCase()}.png`}
                className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-50 dark:hover:bg-neutral-800"
              >
                <Download className="w-3.5 h-3.5" />
                Download QR PNG
              </a>
            )}
          </div>
        </section>

        <section className="xl:col-span-7 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4" style={{ color: scheme.primary }} />
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Shareable Theme URL
            </h2>
          </div>

          <div className="space-y-2">
            <label htmlFor="share-theme-url" className="block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Encoded Link (auto-updates as you design)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="share-theme-url"
                data-testid="share-theme-url-input"
                type="text"
                readOnly
                value={shareUrl}
                className="flex-1 h-9 px-3 text-[11px] font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-neutral-200"
              />
              <button
                type="button"
                onClick={handleCopyShareUrl}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 text-xs font-medium rounded-lg shrink-0 cursor-pointer"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedUrl ? 'Copied Link' : 'Copy Link'}
              </button>
            </div>
          </div>

          <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
            <label htmlFor="import-share-url" className="block text-xs font-medium text-neutral-700 dark:text-neutral-300">
              Load Theme From Shared Link or Token
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="import-share-url"
                type="text"
                placeholder="Paste ?theme=... URL or encoded token"
                value={importLinkInput}
                onChange={(e) => {
                  setImportLinkInput(e.target.value);
                  if (importError) setImportError(null);
                }}
                className="flex-1 h-9 px-3 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
              />
              <button
                type="button"
                onClick={handleImportFromLink}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 text-xs font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Apply From Link
              </button>
            </div>
            {importError && (
              <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                {importError}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            {[
              { label: 'Seed', value: seedHex },
              { label: 'Mode', value: amoledBlack ? 'AMOLED' : isDark ? 'Dark' : 'Light' },
              { label: 'Shapes', value: shapeStyle },
              { label: 'Clock', value: androidConfig.clockStyle },
            ].map((meta) => (
              <div
                key={meta.label}
                className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800"
              >
                <div className="text-[10px] uppercase tracking-wider text-neutral-500">
                  {meta.label}
                </div>
                <div className="text-xs font-mono font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                  {meta.value}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* SECTION 2: DESIGN SPEC SHEET EXPORT */}
      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileCode2 className="w-4 h-4" style={{ color: scheme.primary }} />
            <div>
              <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Design Spec Sheet Export
              </h2>
              <p className="text-[11px] text-neutral-500">
                Presentation-ready brand board with light/dark ramps, type scale, radii, and lock screen preview.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                downloadFile(
                  'm3-brand-spec.svg',
                  generateBrandSpecSheetSvg(specInput),
                  'image/svg+xml;charset=utf-8',
                );
                onTriggerSnackbar('Downloaded m3-brand-spec.svg');
              }}
              className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              SVG Board
            </button>
            <button
              type="button"
              onClick={() => {
                downloadFile(
                  'm3-brand-tokens.json',
                  generateBrandTokensJson(specInput),
                  'application/json;charset=utf-8',
                );
                onTriggerSnackbar('Downloaded m3-brand-tokens.json');
              }}
              className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Tokens JSON
            </button>
            <button
              type="button"
              onClick={() => {
                downloadFile(
                  'm3-brand-spec.html',
                  generateBrandSpecSheetHtml(specInput),
                  'text/html;charset=utf-8',
                );
                onTriggerSnackbar('Downloaded printable HTML spec sheet');
              }}
              className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg cursor-pointer"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              <Download className="w-3.5 h-3.5" />
              Printable HTML Spec
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-[220px]">
            <label htmlFor="brand-spec-title" className="text-xs font-medium text-neutral-600 dark:text-neutral-400 shrink-0">
              Board Title
            </label>
            <input
              id="brand-spec-title"
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="flex-1 max-w-sm h-8 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
            />
          </div>

          <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950 gap-1">
            {(['both', 'light', 'dark'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setSpecPreviewMode(mode)}
                className={`px-2.5 py-1 text-[11px] font-medium capitalize rounded-md cursor-pointer ${
                  specPreviewMode === mode
                    ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                    : 'text-neutral-500'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Live Brand Spec Board Preview */}
        <div
          data-testid="brand-spec-sheet-preview"
          className="rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800"
        >
          <div
            className="px-5 py-4 flex flex-wrap items-center justify-between gap-3"
            style={{
              backgroundColor: themeBundle.light.primaryContainer,
              color: themeBundle.light.onPrimaryContainer,
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-full shrink-0"
                style={{ backgroundColor: themeBundle.light.primary }}
              />
              <div>
                <div className="font-display text-base font-bold">{brandName || 'Brand Spec'}</div>
                <div className="text-[11px] font-mono opacity-80">
                  {seedHex} &middot; {contrastLevel} contrast &middot; {shapeStyle} shapes &middot; {packageName}
                </div>
              </div>
            </div>
            <div className="text-[11px] font-mono font-semibold opacity-90">
              {displayLabel} / {bodyLabel} ({typographyConfig.typeScale.toFixed(2)}x)
            </div>
          </div>

          <div className="p-5 bg-neutral-50 dark:bg-neutral-950 space-y-4">
            {(specPreviewMode === 'both' || specPreviewMode === 'light') && (
              <div className="p-4 rounded-xl bg-white border border-neutral-200 space-y-2.5">
                <div className="text-[11px] font-bold tracking-wider text-neutral-700">LIGHT SCHEME</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {swatchItems.map((sw) => (
                    <div key={`l-${sw.key}`} className="space-y-1">
                      <div
                        className="h-12 border border-black/10"
                        style={{
                          backgroundColor: themeBundle.light[sw.key],
                          borderRadius: shapes.medium,
                        }}
                      />
                      <div className="text-[11px] font-semibold text-neutral-900">{sw.label}</div>
                      <div className="text-[10px] font-mono text-neutral-500">{themeBundle.light[sw.key]}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(specPreviewMode === 'both' || specPreviewMode === 'dark') && (
              <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-2.5">
                <div className="text-[11px] font-bold tracking-wider text-neutral-200">
                  {amoledBlack ? 'DARK SCHEME (AMOLED #000000)' : 'DARK SCHEME'}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {swatchItems.map((sw) => (
                    <div key={`d-${sw.key}`} className="space-y-1">
                      <div
                        className="h-12 border border-white/15"
                        style={{
                          backgroundColor: themeBundle.dark[sw.key],
                          borderRadius: shapes.medium,
                        }}
                      />
                      <div className="text-[11px] font-semibold text-neutral-100">{sw.label}</div>
                      <div className="text-[10px] font-mono text-neutral-400">{themeBundle.dark[sw.key]}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Shape & Clock Summary Strip */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8 p-4 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 grid grid-cols-4 gap-2.5">
                {[
                  { label: 'Small', value: shapes.small },
                  { label: 'Medium', value: shapes.medium },
                  { label: 'Large', value: shapes.large },
                  { label: 'XL', value: shapes.extraLarge },
                ].map((r) => (
                  <div
                    key={r.label}
                    className="h-16 flex flex-col items-center justify-center border border-black/10"
                    style={{
                      backgroundColor: scheme.secondaryContainer,
                      color: scheme.onSecondaryContainer,
                      borderRadius: r.value,
                    }}
                  >
                    <span className="text-[11px] font-semibold">{r.label}</span>
                    <span className="text-[10px] font-mono opacity-80">{r.value}</span>
                  </div>
                ))}
              </div>
              <div
                className="lg:col-span-4 p-4 rounded-xl flex items-center justify-between border border-black/10"
                style={{
                  backgroundColor: scheme.surface,
                  color: scheme.onSurface,
                }}
              >
                <div>
                  <div className="text-[10px] font-mono uppercase opacity-70">
                    Clock · {androidConfig.clockStyle}
                  </div>
                  <div className="text-3xl font-bold leading-none mt-1" style={{ color: scheme.primary }}>
                    09:41
                  </div>
                </div>
                <span
                  className="px-2.5 py-1 text-[10px] font-semibold"
                  style={{
                    backgroundColor: scheme.primaryContainer,
                    color: scheme.onPrimaryContainer,
                    borderRadius: shapes.small,
                  }}
                >
                  Spec Ready
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <DeviceMockupExportCard
        bundle={themeBundle}
        isDark={isDark}
        shapeStyle={shapeStyle}
        contrastLevel={contrastLevel}
        typographyConfig={typographyConfig}
        appName={appName ?? brandName}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      <PlayStoreKitSection
        bundle={themeBundle}
        shapeStyle={shapeStyle}
        appName={appName ?? brandName}
        packageName={packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />
    </div>
  );
}
