import { useMemo, useRef, useState } from 'react';
import { Download, FileText, Printer } from 'lucide-react';
import { M3ColorScheme, getContrastRatio } from '../utils/m3Color';
import { THEMED_ICON_GLYPHS } from '../utils/studioCraftPack';
import { generatePrintableSpecDeckHtml } from '../utils/studioVisionPack';

interface PrintableSpecDeckSectionProps {
  scheme: M3ColorScheme;
  seedHex: string;
  isDark: boolean;
  shapeStyle: string;
  fontDisplay: string;
  fontBody: string;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

export function PrintableSpecDeckSection({
  scheme,
  seedHex,
  isDark,
  shapeStyle,
  fontDisplay,
  fontBody,
  packageName = 'com.example.studio',
  onTriggerSnackbar,
}: PrintableSpecDeckSectionProps) {
  const [deckTitle, setDeckTitle] = useState('Material You Theme Spec');
  const [deckSubtitle, setDeckSubtitle] = useState('Color roles, typography scale, widgets & 16-icon system');
  const printFrameRef = useRef<HTMLIFrameElement | null>(null);

  const iconLabels = useMemo(() => THEMED_ICON_GLYPHS.map((g) => g.label), []);

  const specHtml = useMemo(
    () =>
      generatePrintableSpecDeckHtml({
        title: deckTitle,
        subtitle: deckSubtitle,
        seedHex,
        isDark,
        fontDisplay,
        fontBody,
        shapeStyle,
        packageName,
        scheme,
        iconLabels,
      }),
    [deckTitle, deckSubtitle, seedHex, isDark, fontDisplay, fontBody, shapeStyle, packageName, scheme, iconLabels],
  );

  const handleDownloadHtml = () => {
    const slug = deckTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'theme-spec';
    const blob = new Blob([specHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}-deck.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onTriggerSnackbar(`Downloaded ${slug}-deck.html`);
  };

  const handlePrintPdf = () => {
    const iframe = printFrameRef.current;
    if (!iframe?.contentWindow) {
      handleDownloadHtml();
      return;
    }
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      onTriggerSnackbar('Opened print dialog — choose "Save as PDF"');
    } catch {
      handleDownloadHtml();
    }
  };

  const previewRoles = [
    { name: 'Primary', bg: scheme.primary, fg: scheme.onPrimary },
    { name: 'Primary Ctr', bg: scheme.primaryContainer, fg: scheme.onPrimaryContainer },
    { name: 'Secondary', bg: scheme.secondary, fg: scheme.onSecondary },
    { name: 'Tertiary', bg: scheme.tertiary, fg: scheme.onTertiary },
    { name: 'Surface', bg: scheme.surface, fg: scheme.onSurface },
    { name: 'Error', bg: scheme.error, fg: scheme.onError },
  ];

  return (
    <section
      aria-labelledby="spec-deck-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
          >
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="spec-deck-heading"
              className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Printable Theme Spec Sheet (HTML / PDF Deck)
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
              Package your palette roles, contrast scores, typography scale, widgets, and 16 icons into a shareable brand sheet.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-700 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download HTML Deck</span>
          </button>
        </div>
      </div>

      {/* Header fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block space-y-1">
          <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
            Deck Title
          </span>
          <input
            type="text"
            value={deckTitle}
            onChange={(e) => setDeckTitle(e.target.value)}
            className="w-full h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-xs text-neutral-900 dark:text-neutral-100"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
            Subtitle / Notes
          </span>
          <input
            type="text"
            value={deckSubtitle}
            onChange={(e) => setDeckSubtitle(e.target.value)}
            className="w-full h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-xs text-neutral-900 dark:text-neutral-100"
          />
        </label>
      </div>

      {/* Live miniature sheet preview */}
      <div className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white text-neutral-900 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-200 pb-3">
          <div>
            <h3 className="font-display text-lg font-bold tracking-tight text-neutral-900">
              {deckTitle || 'Material You Theme Spec'}
            </h3>
            <p className="text-xs text-neutral-600 mt-0.5">
              {deckSubtitle}
            </p>
          </div>
          <div className="text-[11px] font-mono text-neutral-600 sm:text-right">
            <div>{seedHex.toUpperCase()} · {isDark ? 'Dark' : 'Light'} · {shapeStyle}</div>
            <div>{fontDisplay} / {fontBody}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {previewRoles.map((r) => (
            <div
              key={r.name}
              className="rounded-lg p-2.5 border border-black/10"
              style={{ backgroundColor: r.bg, color: r.fg }}
            >
              <div className="text-[11px] font-semibold truncate">{r.name}</div>
              <div className="text-[10px] font-mono opacity-85 mt-1">
                {getContrastRatio(r.bg, r.fg).toFixed(1)}:1
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div
            className="rounded-xl p-3"
            style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
          >
            <div className="text-[10px] font-semibold uppercase opacity-75">Weather Widget</div>
            <div className="text-xl font-bold mt-0.5">68° Sunny</div>
          </div>
          <div
            className="rounded-xl p-3"
            style={{ backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer }}
          >
            <div className="text-[10px] font-semibold uppercase opacity-75">Daily Walk</div>
            <div className="text-xl font-bold mt-0.5">7,420 steps</div>
          </div>
          <div
            className="rounded-xl p-3"
            style={{ backgroundColor: scheme.tertiaryContainer, color: scheme.onTertiaryContainer }}
          >
            <div className="text-[10px] font-semibold uppercase opacity-75">Hydration</div>
            <div className="text-xl font-bold mt-0.5">1.8 L today</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {iconLabels.map((label) => (
            <span
              key={label}
              className="px-2 py-1 rounded-md text-[10px] font-semibold"
              style={{
                backgroundColor: scheme.secondaryContainer,
                color: scheme.onSecondaryContainer,
              }}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Hidden sandboxed iframe used solely to print the standalone deck as PDF */}
      <iframe
        ref={printFrameRef}
        title="Printable Theme Spec Sheet Frame"
        srcDoc={specHtml}
        className="sr-only"
      />
    </section>
  );
}
