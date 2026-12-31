import { useMemo, useState } from 'react';
import { Check, Copy, Download, Grid3x3, Shapes } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  THEMED_ICON_GLYPHS,
  ThemedIconPackStyle,
  buildIconVectorXml,
  buildThemedIconZipEntries,
} from '../utils/studioCraftPack';
import { createZipArchive } from '../utils/zipExporter';
import { SamsungThemeParkExport } from './SamsungThemeParkExport';

interface ThemedIconPackMakerSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

type IconShapeId = 'circle' | 'squircle' | 'rounded' | 'square';

export function ThemedIconPackMakerSection({
  scheme,
  onTriggerSnackbar,
}: ThemedIconPackMakerSectionProps) {
  const [selectedId, setSelectedId] = useState(THEMED_ICON_GLYPHS[0].id);
  const [strokeWidth, setStrokeWidth] = useState(1.9);
  const [iconScale, setIconScale] = useState(0.62);
  const [shape, setShape] = useState<IconShapeId>('squircle');
  const [showSafeZone, setShowSafeZone] = useState(true);
  const [includeBgInXml, setIncludeBgInXml] = useState(false);
  const [packStyle, setPackStyle] = useState<ThemedIconPackStyle>('duotone');
  const [copied, setCopied] = useState(false);

  const selectedGlyph =
    THEMED_ICON_GLYPHS.find((g) => g.id === selectedId) ?? THEMED_ICON_GLYPHS[0];

  const vectorXml = useMemo(
    () =>
      buildIconVectorXml(selectedGlyph, {
        strokeWidth,
        iconScale,
        tintHex: packStyle === 'badge' ? scheme.onPrimary : scheme.onPrimaryContainer,
        bgHex: packStyle === 'badge' ? scheme.primary : scheme.primaryContainer,
        includeBackground: includeBgInXml || packStyle === 'badge',
        packStyle,
      }),
    [selectedGlyph, strokeWidth, iconScale, packStyle, scheme.onPrimary, scheme.primary, scheme.onPrimaryContainer, scheme.primaryContainer, includeBgInXml],
  );

  const shapeRadius =
    shape === 'circle' ? '9999px' : shape === 'squircle' ? '26%' : shape === 'rounded' ? '16%' : '6%';

  const handleCopyXml = async () => {
    try {
      await navigator.clipboard.writeText(vectorXml);
      setCopied(true);
      onTriggerSnackbar(`Copied ic_themed_${selectedGlyph.id}.xml`);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      onTriggerSnackbar('Clipboard blocked — copy XML manually');
    }
  };

  const handleDownloadSingle = () => {
    const blob = new Blob([vectorXml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ic_themed_${selectedGlyph.id}.xml`;
    a.click();
    URL.revokeObjectURL(url);
    onTriggerSnackbar(`Downloaded ic_themed_${selectedGlyph.id}.xml`);
  };

  const handleDownloadZip = () => {
    const entries = buildThemedIconZipEntries({
      strokeWidth,
      iconScale,
      tintHex: packStyle === 'badge' ? scheme.onPrimary : scheme.onPrimaryContainer,
      bgHex: packStyle === 'badge' ? scheme.primary : scheme.primaryContainer,
      includeBackground: includeBgInXml || packStyle === 'badge',
      packStyle,
    });
    const zipBytes = createZipArchive(entries);
    const copyBuf = new Uint8Array(zipBytes.byteLength);
    copyBuf.set(zipBytes);
    const blob = new Blob([copyBuf.buffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `themed-icons-${packStyle}-${THEMED_ICON_GLYPHS.length}.zip`;
    a.click();
    URL.revokeObjectURL(url);
    onTriggerSnackbar(`Downloaded ${THEMED_ICON_GLYPHS.length} ${packStyle} icon XMLs (.zip)`);
  };

  return (
    <section
      aria-labelledby="themed-icon-maker-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Shapes className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2
              id="themed-icon-maker-heading"
              className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Themed Icon Pack Maker ({THEMED_ICON_GLYPHS.length} Icons · 5 Styles)
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Switch between Minimal Line, Duotone Tonal, Bold Badge, Glass Tint, and Soft Filled icon packs, tune stroke weight and safe-zone scale, and export VectorDrawable XMLs.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadZip}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-lg text-xs font-semibold cursor-pointer shrink-0"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          <Download className="w-3.5 h-3.5" />
          Download All {THEMED_ICON_GLYPHS.length} XMLs
        </button>
      </div>

      {/* Ready-to-use icon pack presets */}
      <div className="space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">Quick icon pack presets</div>
        <div className="flex flex-wrap gap-2">
          {([
            { name: 'Material Minimal', style: 'line', shape: 'squircle', scale: 0.62, stroke: 1.8 },
            { name: 'Soft Pastel', style: 'filled', shape: 'rounded', scale: 0.68, stroke: 1.9 },
            { name: 'Neon Outline', style: 'line', shape: 'circle', scale: 0.72, stroke: 2.5 },
            { name: 'Bold Badge', style: 'badge', shape: 'circle', scale: 0.66, stroke: 2.1 },
            { name: 'Glass UI', style: 'glass', shape: 'squircle', scale: 0.64, stroke: 1.9 },
          ] as const).map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => {
                setPackStyle(preset.style);
                setShape(preset.shape);
                setIconScale(preset.scale);
                setStrokeWidth(preset.stroke);
                onTriggerSnackbar(`Loaded ${preset.name} icon pack preset`);
              }}
              className="px-3 h-8 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* Style Pack Switcher */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'line', label: 'Minimal Line' },
            { id: 'duotone', label: 'Duotone Tonal' },
            { id: 'badge', label: 'Bold Badge' },
            { id: 'glass', label: 'Glass Tint' },
            { id: 'filled', label: 'Soft Filled' },
          ] as { id: ThemedIconPackStyle; label: string }[]
        ).map((st) => {
          const active = packStyle === st.id;
          return (
            <button
              key={st.id}
              type="button"
              aria-pressed={active}
              onClick={() => setPackStyle(st.id)}
              className={`px-3 h-8 rounded-lg border text-xs font-medium cursor-pointer ${
                active ? 'border-transparent font-semibold' : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
              }`}
              style={
                active ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer } : undefined
              }
            >
              {st.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Controls + Big Safe-Zone Inspector */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center gap-4">
            <div
              className="relative w-28 h-28 shrink-0 flex items-center justify-center border border-black/10 shadow-sm"
              style={{
                backgroundColor: packStyle === 'badge' ? scheme.primary : scheme.primaryContainer,
                borderRadius: shapeRadius,
              }}
            >
              {showSafeZone && (
                <div
                  className="pointer-events-none absolute inset-[16.5%] rounded-full border border-dashed"
                  style={{ borderColor: `${packStyle === 'badge' ? scheme.onPrimary : scheme.onPrimaryContainer}66` }}
                  title="Adaptive icon 66dp safe zone"
                />
              )}
              <svg
                viewBox="0 0 24 24"
                className="w-20 h-20"
                style={{ transform: `scale(${iconScale / 0.62 * 0.72})` }}
              >
                {selectedGlyph.paths.map((d, i) => {
                  const fg = packStyle === 'badge' ? scheme.onPrimary : scheme.onPrimaryContainer;
                  return (
                    <path
                      key={i}
                      d={d}
                      fill={
                        (packStyle === 'duotone' || packStyle === 'glass' || packStyle === 'filled') && i === 0
                          ? fg
                          : 'none'
                      }
                      fillOpacity={
                        i === 0
                          ? packStyle === 'duotone'
                            ? 0.22
                            : packStyle === 'glass'
                              ? 0.16
                              : packStyle === 'filled'
                                ? 0.38
                                : undefined
                          : undefined
                      }
                      stroke={fg}
                      strokeWidth={packStyle === 'badge' ? strokeWidth + 0.35 : strokeWidth}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  );
                })}
              </svg>
            </div>

            <div className="space-y-2 flex-1 min-w-0">
              <div className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                ic_themed_{selectedGlyph.id}.xml
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['circle', 'squircle', 'rounded', 'square'] as IconShapeId[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={shape === s}
                    onClick={() => setShape(s)}
                    className={`px-2 py-1 text-[11px] font-medium capitalize rounded-md border cursor-pointer ${
                      shape === s
                        ? 'border-transparent'
                        : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300'
                    }`}
                    style={
                      shape === s
                        ? { backgroundColor: scheme.primary, color: scheme.onPrimary }
                        : undefined
                    }
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="text-neutral-500">Stroke Weight</span>
                <span className="font-mono font-semibold">{strokeWidth.toFixed(1)}dp</span>
              </div>
              <input
                type="range"
                min={1.2}
                max={3.0}
                step={0.1}
                value={strokeWidth}
                onChange={(e) => setStrokeWidth(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="text-neutral-500">Glyph Scale</span>
                <span className="font-mono font-semibold">{Math.round(iconScale * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.46}
                max={0.86}
                step={0.02}
                value={iconScale}
                onChange={(e) => setIconScale(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-neutral-700 dark:text-neutral-300">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showSafeZone}
                onChange={(e) => setShowSafeZone(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              <Grid3x3 className="w-3.5 h-3.5 text-neutral-500" />
              Safe-zone guide
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeBgInXml}
                onChange={(e) => setIncludeBgInXml(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              Bake background into XML
            </label>
          </div>

          {/* App Drawer Preview Grid */}
          <div
            className="rounded-2xl p-3.5 border border-black/10 grid grid-cols-4 gap-2.5"
            style={{ backgroundColor: scheme.surfaceContainerLow }}
          >
            {THEMED_ICON_GLYPHS.map((glyph) => {
              const active = glyph.id === selectedId;
              return (
                <button
                  key={glyph.id}
                  type="button"
                  onClick={() => setSelectedId(glyph.id)}
                  className="flex flex-col items-center gap-1 cursor-pointer group"
                >
                  <div
                    className={`w-11 h-11 flex items-center justify-center transition-transform group-hover:scale-105 ${
                      active ? 'outline-2 outline-offset-2 outline-neutral-900/40 dark:outline-white/50' : ''
                    }`}
                    style={{
                      backgroundColor: packStyle === 'badge' ? scheme.primary : scheme.primaryContainer,
                      borderRadius: shapeRadius,
                    }}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-7 h-7"
                      style={{ transform: `scale(${iconScale / 0.62})` }}
                    >
                      {glyph.paths.map((d, i) => {
                        const fg = packStyle === 'badge' ? scheme.onPrimary : scheme.onPrimaryContainer;
                        return (
                          <path
                            key={i}
                            d={d}
                            fill={packStyle === 'duotone' && i === 0 ? fg : 'none'}
                            fillOpacity={packStyle === 'duotone' && i === 0 ? 0.22 : undefined}
                            stroke={fg}
                            strokeWidth={packStyle === 'badge' ? strokeWidth + 0.35 : strokeWidth}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        );
                      })}
                    </svg>
                  </div>
                  <span
                    className="text-[10px] font-medium truncate max-w-full"
                    style={{ color: scheme.onSurface }}
                  >
                    {glyph.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* XML Preview */}
        <div className="lg:col-span-7 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono font-semibold text-neutral-700 dark:text-neutral-300">
              res/drawable/ic_themed_{selectedGlyph.id}.xml
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleDownloadSingle}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Save XML
              </button>
              <button
                type="button"
                onClick={handleCopyXml}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy XML'}
              </button>
            </div>
          </div>
          <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-80">
            <code>{vectorXml}</code>
          </pre>
        </div>
      </div>

      <SamsungThemeParkExport
        scheme={scheme}
        packStyle={packStyle}
        strokeWidth={strokeWidth}
        iconScale={iconScale}
        shape={shape}
        onTriggerSnackbar={onTriggerSnackbar}
      />
    </section>
  );
}
