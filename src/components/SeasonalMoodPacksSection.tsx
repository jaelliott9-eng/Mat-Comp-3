import { Check, Download, Sparkles } from 'lucide-react';
import {
  ContrastLevel,
  M3ColorScheme,
  ShapeStyle,
  generateM3Theme,
} from '../utils/m3Color';
import {
  MOOD_THEME_PACKS,
  MoodThemePack,
  serializeMoodThemePackJson,
} from '../utils/studioRemixPack';
import { createZipArchive } from '../utils/zipExporter';

interface SeasonalMoodPacksSectionProps {
  scheme: M3ColorScheme;
  activeSeedHex: string;
  activeIsDark: boolean;
  onApplyPack?: (pack: {
    seedHex: string;
    isDark: boolean;
    amoledBlack: boolean;
    shapeStyle: ShapeStyle;
    contrastLevel: ContrastLevel;
    name: string;
  }) => void;
  onTriggerSnackbar: (msg: string) => void;
}

export function SeasonalMoodPacksSection({
  scheme,
  activeSeedHex,
  activeIsDark,
  onApplyPack,
  onTriggerSnackbar,
}: SeasonalMoodPacksSectionProps) {
  const handleDownloadPackJson = (pack: MoodThemePack) => {
    const json = serializeMoodThemePackJson(pack);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pack.id}-theme-pack.json`;
    a.click();
    URL.revokeObjectURL(url);
    onTriggerSnackbar(`Downloaded ${pack.name} pack JSON`);
  };

  const handleDownloadAllZip = () => {
    const entries = MOOD_THEME_PACKS.map((p) => ({
      path: `${p.id}.json`,
      content: serializeMoodThemePackJson(p),
    }));
    entries.push({
      path: 'README.txt',
      content: `Compose M3 Studio — Remade Curated Theme Packs (${MOOD_THEME_PACKS.length} packs)\nImport any JSON file via the Studio Upload Hub or Tokens Importer.\n`,
    });
    const zipBytes = createZipArchive(entries);
    const copyBuf = new Uint8Array(zipBytes.byteLength);
    copyBuf.set(zipBytes);
    const blob = new Blob([copyBuf.buffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'studio-seasonal-theme-packs.zip';
    a.click();
    URL.revokeObjectURL(url);
    onTriggerSnackbar(`Exported all ${MOOD_THEME_PACKS.length} theme packs (.zip)`);
  };

  return (
    <section
      aria-labelledby="seasonal-packs-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2
              id="seasonal-packs-heading"
              className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Remade Seasonal &amp; Mood Theme Packs
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Six curated multi-slot theme packs pairing dynamic seed colors, light/dark/AMOLED polarity, shapes, and contrast presets.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadAllZip}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-lg text-xs font-semibold cursor-pointer shrink-0"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          <Download className="w-3.5 h-3.5" />
          Export All 6 Packs (.zip)
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {MOOD_THEME_PACKS.map((pack) => {
          const bundle = generateM3Theme(pack.seedHex, pack.contrastLevel, pack.amoledBlack);
          const pScheme = pack.isDark ? bundle.dark : bundle.light;
          const isCurrent =
            activeSeedHex.toUpperCase() === pack.seedHex.toUpperCase() &&
            activeIsDark === pack.isDark;

          return (
            <div
              key={pack.id}
              className="rounded-2xl border overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-sm"
              style={{
                backgroundColor: pScheme.surface,
                color: pScheme.onSurface,
                borderColor: isCurrent ? pScheme.primary : pack.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)',
              }}
            >
              {/* Top Color Strip */}
              <div className="h-14 grid grid-cols-4">
                <div style={{ backgroundColor: pScheme.primary }} />
                <div style={{ backgroundColor: pScheme.primaryContainer }} />
                <div style={{ backgroundColor: pScheme.secondary }} />
                <div style={{ backgroundColor: pScheme.tertiary }} />
              </div>

              <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold">{pack.name}</span>
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold"
                      style={{
                        backgroundColor: pScheme.primaryContainer,
                        color: pScheme.onPrimaryContainer,
                      }}
                    >
                      {pack.season}
                    </span>
                  </div>
                  <p className="text-[11px] opacity-80 leading-snug">{pack.tagline}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 text-[10px] font-mono opacity-75">
                  <span>{pack.seedHex} · {pack.amoledBlack ? 'AMOLED' : pack.isDark ? 'Dark' : 'Light'}</span>
                  <span className="capitalize">{pack.shapeStyle}</span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onApplyPack?.({
                        seedHex: pack.seedHex,
                        isDark: pack.isDark,
                        amoledBlack: pack.amoledBlack,
                        shapeStyle: pack.shapeStyle,
                        contrastLevel: pack.contrastLevel,
                        name: pack.name,
                      });
                    }}
                    className="flex-1 h-8 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                    style={{ backgroundColor: pScheme.primary, color: pScheme.onPrimary }}
                  >
                    {isCurrent && <Check className="w-3.5 h-3.5" />}
                    {isCurrent ? 'Active' : 'Apply Pack'}
                  </button>
                  <button
                    type="button"
                    aria-label={`Download ${pack.name} JSON`}
                    onClick={() => handleDownloadPackJson(pack)}
                    className="h-8 px-2.5 rounded-lg border cursor-pointer"
                    style={{ borderColor: pack.isDark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.18)' }}
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
