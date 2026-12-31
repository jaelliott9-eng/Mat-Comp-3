import { useMemo, useState } from 'react';
import { Check, Copy, Download, Image as ImageIcon, Store } from 'lucide-react';
import { M3ThemeBundle, ShapeStyle } from '../utils/m3Color';
import {
  generateFeatureGraphicSvg,
  generatePlayStoreListing,
} from '../utils/playStoreKit';

interface PlayStoreKitSectionProps {
  bundle: M3ThemeBundle;
  shapeStyle: ShapeStyle;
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

export function PlayStoreKitSection({
  bundle,
  shapeStyle,
  appName,
  packageName,
  onTriggerSnackbar,
}: PlayStoreKitSectionProps) {
  const [tagline, setTagline] = useState(
    'Adaptive Material 3 design built for modern Android.',
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [exportingPng, setExportingPng] = useState(false);

  const input = useMemo(
    () => ({ appName, packageName, tagline, bundle, shapeStyle }),
    [appName, packageName, tagline, bundle, shapeStyle],
  );
  const listing = useMemo(() => generatePlayStoreListing(input), [input]);
  const svgMarkup = useMemo(() => generateFeatureGraphicSvg(input), [input]);
  const svgDataUrl = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`,
    [svgMarkup],
  );

  const copyField = async (id: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard failures
    }
    setCopiedId(id);
    onTriggerSnackbar(`Copied ${label}`);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  const handleDownloadSvg = () => {
    downloadBlob(
      new Blob([svgMarkup], { type: 'image/svg+xml' }),
      'play-store-feature-graphic-1024x500.svg',
    );
    onTriggerSnackbar('Downloaded feature graphic SVG (1024×500)');
  };

  const handleDownloadPng = async () => {
    setExportingPng(true);
    try {
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('SVG render failed'));
        img.src = svgDataUrl;
      });
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 500;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      ctx.drawImage(img, 0, 0, 1024, 500);
      await new Promise<void>((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('PNG encode failed'));
            return;
          }
          downloadBlob(blob, 'play-store-feature-graphic-1024x500.png');
          resolve();
        }, 'image/png');
      });
      onTriggerSnackbar('Downloaded Play Store PNG (1024×500)');
    } catch {
      onTriggerSnackbar('PNG export failed — use SVG download instead');
    } finally {
      setExportingPng(false);
    }
  };

  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <Store className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Play Store Listing &amp; Feature Graphic Kit
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Synced to {appName || 'Compose M3 App'} ({packageName}) — export the 1024×500 banner and store metadata.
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
            SVG (1024×500)
          </button>
          <button
            type="button"
            disabled={exportingPng}
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-semibold rounded-lg disabled:opacity-50 cursor-pointer"
            style={{ backgroundColor: bundle.light.primary, color: bundle.light.onPrimary }}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            {exportingPng ? 'Rendering...' : 'PNG (1024×500)'}
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
          Short Description / Tagline (max 80 chars)
        </label>
        <input
          type="text"
          maxLength={80}
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          className="w-full h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
        />
      </div>

      <div className="rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-950">
        <img
          src={svgDataUrl}
          alt="Play Store feature graphic preview"
          className="w-full h-auto block"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[
          { id: 'full', label: 'Full Description', value: listing.fullDescription },
          { id: 'notes', label: 'Release Notes (v1.0.0)', value: listing.releaseNotes },
          { id: 'privacy', label: 'Starter Privacy Policy', value: listing.privacyPolicy },
        ].map((field) => (
          <div
            key={field.id}
            className={`p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 space-y-2 ${
              field.id === 'privacy' ? 'md:col-span-2' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-300">
                {field.label}
              </span>
              <button
                type="button"
                onClick={() => copyField(field.id, field.value, field.label)}
                className="inline-flex items-center gap-1 px-2 h-6 text-[11px] font-medium rounded-md border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
              >
                {copiedId === field.id ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                {copiedId === field.id ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="text-[11px] font-mono text-neutral-600 dark:text-neutral-400 whitespace-pre-wrap leading-relaxed max-h-32 overflow-y-auto">
              {field.value}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}
