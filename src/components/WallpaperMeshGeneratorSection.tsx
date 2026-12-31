import { useEffect, useRef, useState } from 'react';
import { Download, Smartphone, Sparkles } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  WALLPAPER_MESH_STYLES,
  WALLPAPER_RESOLUTIONS,
  WallpaperMeshStyle,
  renderWallpaperMeshToCanvas,
} from '../utils/studioExpansion';

interface WallpaperMeshGeneratorSectionProps {
  scheme: M3ColorScheme;
  seedHex: string;
  onSyncWallpaperToPhone?: (wallpaperId: string, customImageUrl: string | null) => void;
  onTriggerSnackbar: (msg: string) => void;
}

export function WallpaperMeshGeneratorSection({
  scheme,
  seedHex,
  onSyncWallpaperToPhone,
  onTriggerSnackbar,
}: WallpaperMeshGeneratorSectionProps) {
  const [style, setStyle] = useState<WallpaperMeshStyle>('aurora');
  const [shift, setShift] = useState(25);
  const [grain, setGrain] = useState(28);
  const [resolutionId, setResolutionId] = useState(WALLPAPER_RESOLUTIONS[0].id);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectedRes =
    WALLPAPER_RESOLUTIONS.find((r) => r.id === resolutionId) ?? WALLPAPER_RESOLUTIONS[0];

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderWallpaperMeshToCanvas(ctx, canvas.width, canvas.height, scheme, { style, shift, grain });
  }, [scheme, style, shift, grain]);

  const renderOffscreenDataUrl = (w: number, h: number): string | null => {
    const offscreen = document.createElement('canvas');
    offscreen.width = w;
    offscreen.height = h;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return null;
    renderWallpaperMeshToCanvas(ctx, w, h, scheme, { style, shift, grain });
    return offscreen.toDataURL('image/png');
  };

  const handleDownload = () => {
    const url = renderOffscreenDataUrl(selectedRes.width, selectedRes.height);
    if (!url) return;
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `m3-wallpaper-${style}-${selectedRes.width}x${selectedRes.height}.png`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    onTriggerSnackbar(`Downloaded ${selectedRes.width}×${selectedRes.height} ${style} wallpaper PNG`);
  };

  const handleSyncPhone = () => {
    if (!onSyncWallpaperToPhone) return;
    const url = renderOffscreenDataUrl(540, 1170);
    if (!url) return;
    onSyncWallpaperToPhone('custom', url);
  };

  return (
    <section
      aria-label="Material You Wallpaper and Mesh Generator"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <Sparkles className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Material You Wallpaper &amp; Mesh Generator
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Generate crisp phone wallpapers tuned directly to your active {seedHex} palette for homescreens or Theme Park sampling.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {onSyncWallpaperToPhone && (
            <button
              type="button"
              onClick={handleSyncPhone}
              className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5" />
              Use on Phone Preview
            </button>
          )}
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3.5 h-8 text-xs font-semibold rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            <Download className="w-3.5 h-3.5" />
            Download PNG
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-4 flex justify-center">
          <canvas
            ref={previewCanvasRef}
            width={360}
            height={780}
            className="w-full max-w-[180px] aspect-[9/19.5] rounded-[24px] border border-black/15 shadow-sm"
          />
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">Style</div>
            <div className="flex flex-wrap gap-2">
              {WALLPAPER_MESH_STYLES.map((opt) => {
                const active = style === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStyle(opt.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                      active ? 'border-transparent font-semibold' : 'border-neutral-200 dark:border-neutral-700'
                    }`}
                    style={
                      active
                        ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }
                        : undefined
                    }
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-mono text-neutral-500">
                <span>Composition Shift</span>
                <span className="font-semibold text-neutral-900 dark:text-neutral-100">{shift}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={shift}
                onChange={(e) => setShift(Number(e.target.value))}
                className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
              />
            </label>

            <label className="space-y-1 text-xs">
              <div className="flex justify-between font-mono text-neutral-500">
                <span>Soft Grain Texture</span>
                <span className="font-semibold text-neutral-900 dark:text-neutral-100">{grain}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={grain}
                onChange={(e) => setGrain(Number(e.target.value))}
                className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
              />
            </label>
          </div>

          <label className="block space-y-1.5 text-xs">
            <span className="block font-semibold text-neutral-700 dark:text-neutral-300">Export Resolution</span>
            <select
              value={resolutionId}
              onChange={(e) => setResolutionId(e.target.value)}
              className="h-9 w-full sm:w-auto sm:min-w-[240px] px-3 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-xs"
            >
              {WALLPAPER_RESOLUTIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </section>
  );
}
