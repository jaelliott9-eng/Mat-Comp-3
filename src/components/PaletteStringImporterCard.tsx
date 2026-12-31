import { useMemo, useState } from 'react';
import { Check, ClipboardPaste, Palette } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { extractHexColorsFromAnyText } from '../utils/studioCreativeSuite';

interface PaletteStringImporterCardProps {
  scheme: M3ColorScheme;
  seedHex: string;
  onSelectSeed: (hex: string) => void;
  onTriggerSnackbar: (msg: string) => void;
}

const SAMPLE_SNIPPETS = [
  { label: 'Coolors URL', value: 'https://coolors.co/264653-2a9d8f-e9c46a-f4a261-e76f51' },
  { label: 'CSS Vars', value: '--brand: #0061A4; --sage: #386A20; --berry: #9C4146;' },
  { label: 'Hex List', value: '#6750A4, #0F766E, #B45309, #BE123C' },
];

export function PaletteStringImporterCard({
  scheme,
  seedHex,
  onSelectSeed,
  onTriggerSnackbar,
}: PaletteStringImporterCardProps) {
  const [rawText, setRawText] = useState(SAMPLE_SNIPPETS[0].value);
  const extracted = useMemo(() => extractHexColorsFromAnyText(rawText), [rawText]);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setRawText(text);
        onTriggerSnackbar('Pasted palette text from clipboard');
      }
    } catch {
      onTriggerSnackbar('Clipboard access blocked — paste directly in the box');
    }
  };

  return (
    <section
      aria-label="Clipboard CSS and Coolors Palette Importer"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3.5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <Palette className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Quick Palette Importer (Coolors / CSS / Hex)
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Paste a Coolors URL, CSS custom properties, Tailwind config, or raw hex codes to apply any swatch instantly.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void handlePaste()}
          className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
        >
          <ClipboardPaste className="w-3.5 h-3.5" />
          Paste Clipboard
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {SAMPLE_SNIPPETS.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setRawText(s.value)}
            className="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            Sample: {s.label}
          </button>
        ))}
      </div>

      <textarea
        rows={2}
        value={rawText}
        onChange={(e) => setRawText(e.target.value)}
        aria-label="Paste Coolors URL, CSS variables, or hex colors"
        placeholder="Paste https://coolors.co/... or --primary: #6750A4; ..."
        className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 p-3 font-mono text-xs text-neutral-900 dark:text-neutral-100"
      />

      {extracted.length === 0 ? (
        <p className="text-xs text-neutral-500">No hex colors detected yet. Try pasting a #RRGGBB code or Coolors URL.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {extracted.map((hex) => {
            const active = seedHex.toUpperCase() === hex.toUpperCase();
            return (
              <button
                key={hex}
                type="button"
                onClick={() => {
                  onSelectSeed(hex);
                  onTriggerSnackbar(`Applied imported seed ${hex}`);
                }}
                className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs font-mono cursor-pointer ${
                  active ? 'border-neutral-900 dark:border-white bg-neutral-100 dark:bg-neutral-800' : 'border-neutral-200 dark:border-neutral-700'
                }`}
              >
                <span
                  className="w-5 h-5 rounded-md border border-black/15 flex items-center justify-center"
                  style={{ backgroundColor: hex }}
                >
                  {active && <Check className="w-3 h-3 text-white drop-shadow" />}
                </span>
                <span>{hex}</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
