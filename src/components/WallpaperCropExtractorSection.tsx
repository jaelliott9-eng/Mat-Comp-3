import { useEffect, useState } from 'react';
import { Crop, Smartphone, Upload } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  ExtractedSeedCandidate,
  WALLPAPER_PRESETS,
  extractSeedCandidatesFromRgba,
} from '../utils/wallpaperExtractor';
import {
  CROP_REGION_PRESETS,
  CropRegionId,
  computeCropPixelRect,
} from '../utils/studioVisionPack';

interface WallpaperCropExtractorSectionProps {
  scheme: M3ColorScheme;
  seedHex: string;
  onSelectSeed: (hex: string) => void;
  onSyncWallpaperToPhone?: (wallpaperId: string, customImageUrl: string | null) => void;
  onTriggerSnackbar: (msg: string) => void;
}

export function WallpaperCropExtractorSection({
  scheme,
  seedHex,
  onSelectSeed,
  onSyncWallpaperToPhone,
  onTriggerSnackbar,
}: WallpaperCropExtractorSectionProps) {
  const [presetId, setPresetId] = useState<string>(WALLPAPER_PRESETS[0].id);
  const [customUrl, setCustomUrl] = useState<string | null>(null);
  const [regionId, setRegionId] = useState<CropRegionId>('upper');
  const [zoom, setZoom] = useState<number>(1.2);
  const [parallaxOffset, setParallaxOffset] = useState<number>(50);
  const [seeds, setSeeds] = useState<ExtractedSeedCandidate[]>(
    WALLPAPER_PRESETS[0].fallbackSeeds,
  );

  const activePreset =
    WALLPAPER_PRESETS.find((p) => p.id === presetId) ?? WALLPAPER_PRESETS[0];
  const imageSrc = customUrl ?? activePreset.imageUrl;
  const activeRegion =
    CROP_REGION_PRESETS.find((r) => r.id === regionId) ?? CROP_REGION_PRESETS[0];

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const rect = computeCropPixelRect(
          regionId,
          img.naturalWidth || 256,
          img.naturalHeight || 256,
          zoom,
        );
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, 64, 64);
        const data = ctx.getImageData(0, 0, 64, 64).data;
        const extracted = extractSeedCandidatesFromRgba(data, 4);
        setSeeds(extracted.length > 0 ? extracted : activePreset.fallbackSeeds);
      } catch {
        setSeeds(activePreset.fallbackSeeds);
      }
    };
    img.onerror = () => setSeeds(activePreset.fallbackSeeds);
    img.src = imageSrc;
  }, [imageSrc, regionId, zoom, activePreset.fallbackSeeds]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomUrl(reader.result);
        onTriggerSnackbar(`Loaded ${file.name} into crop tester`);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <section
      aria-labelledby="crop-extractor-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: scheme.tertiaryContainer, color: scheme.onTertiaryContainer }}
          >
            <Crop className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="crop-extractor-heading"
              className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Photo Wallpaper Extractor &amp; Crop Tester
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
              Compare how extracted Material You seed colors shift across focal crop zones and preview home/lock parallax framing.
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-700 cursor-pointer self-start sm:self-center">
          <Upload className="w-3.5 h-3.5" />
          <span>Upload Photo</span>
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleFileChange}
          />
        </label>
      </div>

      {/* Wallpaper selector strip */}
      <div className="flex flex-wrap gap-2">
        {WALLPAPER_PRESETS.map((wp) => {
          const active = !customUrl && wp.id === presetId;
          return (
            <button
              key={wp.id}
              type="button"
              onClick={() => {
                setCustomUrl(null);
                setPresetId(wp.id);
              }}
              className={`px-3 h-8 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                active
                  ? 'border-transparent'
                  : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/40 text-neutral-700 dark:text-neutral-300'
              }`}
              style={
                active ? { backgroundColor: scheme.primary, color: scheme.onPrimary } : undefined
              }
            >
              {wp.title}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Source image with live crop overlay */}
        <div className="lg:col-span-5 space-y-3">
          <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-900">
            <img
              src={imageSrc}
              alt={customUrl ? 'Uploaded custom wallpaper' : activePreset.title}
              className="w-full h-full object-cover"
            />
            {/* Highlight box for active crop region */}
            <div
              className="absolute border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.42)] rounded-md transition-all duration-200 pointer-events-none"
              style={{
                left: `${activeRegion.xRatio * 100}%`,
                top: `${activeRegion.yRatio * 100}%`,
                width: `${activeRegion.wRatio * 100}%`,
                height: `${activeRegion.hRatio * 100}%`,
              }}
            >
              <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/65 text-white text-[10px] font-mono">
                {activeRegion.label}
              </span>
            </div>
          </div>

          {/* Crop region pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {CROP_REGION_PRESETS.map((r) => {
              const selected = r.id === regionId;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRegionId(r.id)}
                  className={`px-2 py-1.5 text-[11px] font-medium rounded-lg border cursor-pointer ${
                    selected
                      ? 'border-transparent'
                      : 'border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 bg-white dark:bg-neutral-900'
                  }`}
                  style={
                    selected
                      ? { backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer }
                      : undefined
                  }
                >
                  {r.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Framing previews & sliders */}
        <div className="lg:col-span-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {/* Lock screen crop preview */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                Lock Framing
              </div>
              <div className="relative aspect-[9/16] max-h-48 mx-auto rounded-2xl overflow-hidden border-2 border-neutral-800 bg-black">
                <img
                  src={imageSrc}
                  alt="Lock screen crop preview"
                  className="w-full h-full object-cover transition-transform duration-150"
                  style={{
                    transform: `scale(${zoom})`,
                    objectPosition: `${parallaxOffset}% ${regionId === 'upper' ? '15%' : regionId === 'lower' ? '85%' : '50%'}`,
                  }}
                />
                <div className="absolute inset-x-0 top-4 text-center text-white drop-shadow">
                  <div className="text-xl font-bold leading-none">09:41</div>
                  <div className="text-[9px] opacity-85 mt-0.5">Tue · Dec 22</div>
                </div>
              </div>
            </div>

            {/* Home screen parallax crop preview */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                Home Parallax
              </div>
              <div className="relative aspect-[9/16] max-h-48 mx-auto rounded-2xl overflow-hidden border-2 border-neutral-800 bg-black">
                <img
                  src={imageSrc}
                  alt="Home screen parallax preview"
                  className="w-full h-full object-cover transition-transform duration-150"
                  style={{
                    transform: `scale(${Math.min(2, zoom + 0.1)})`,
                    objectPosition: `${Math.min(100, parallaxOffset + 12)}% 50%`,
                  }}
                />
                <div
                  className="absolute top-5 inset-x-2.5 h-8 rounded-lg opacity-90"
                  style={{ backgroundColor: scheme.primaryContainer }}
                />
                <div className="absolute bottom-3 inset-x-3 flex justify-between">
                  {[0, 1, 2, 3].map((i) => (
                    <span
                      key={i}
                      className="w-4 h-4 rounded-full opacity-95"
                      style={{ backgroundColor: scheme.secondaryContainer }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <label className="block text-[11px] text-neutral-600 dark:text-neutral-400">
              <span className="flex justify-between mb-1">
                <span>Crop Zoom</span>
                <span className="font-mono">{zoom.toFixed(2)}×</span>
              </span>
              <input
                type="range"
                min={1}
                max={2}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-neutral-900 dark:accent-neutral-100"
              />
            </label>
            <label className="block text-[11px] text-neutral-600 dark:text-neutral-400">
              <span className="flex justify-between mb-1">
                <span>Parallax Pan</span>
                <span className="font-mono">{parallaxOffset}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={2}
                value={parallaxOffset}
                onChange={(e) => setParallaxOffset(Number(e.target.value))}
                className="w-full accent-neutral-900 dark:accent-neutral-100"
              />
            </label>
          </div>
        </div>

        {/* Extracted crop seeds */}
        <div className="lg:col-span-3 flex flex-col gap-2.5">
          <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
            Seeds from {activeRegion.label}
          </div>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 -mt-1">
            {activeRegion.hint}
          </p>
          <div className="space-y-2">
            {seeds.map((cand) => {
              const isCurrent = cand.hex.toUpperCase() === seedHex.toUpperCase();
              return (
                <button
                  key={`${cand.hex}-${cand.roleLabel}`}
                  type="button"
                  onClick={() => {
                    onSelectSeed(cand.hex);
                    onTriggerSnackbar(`Applied ${cand.hex} from ${activeRegion.label}`);
                  }}
                  className={`w-full flex items-center gap-2.5 p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-100 dark:bg-neutral-800'
                      : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/30 hover:bg-neutral-100 dark:hover:bg-neutral-800/60'
                  }`}
                >
                  <span
                    className="w-8 h-8 rounded-lg border border-black/10 shrink-0"
                    style={{ backgroundColor: cand.hex }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                      {cand.roleLabel}
                    </div>
                    <div className="text-[10px] font-mono text-neutral-500">
                      {cand.hex.toUpperCase()} · {cand.score}%
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          {onSyncWallpaperToPhone && (
            <button
              type="button"
              onClick={() => {
                onSyncWallpaperToPhone(customUrl ? 'custom' : presetId, customUrl);
                onTriggerSnackbar(`Synced ${customUrl ? 'custom photo' : activePreset.title} to phone preview`);
              }}
              className="mt-auto inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium cursor-pointer"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Set as Active Backdrop</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
