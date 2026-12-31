import { useMemo, useState } from 'react';
import { Check, Palette, Sparkles } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { buildHarmonicSeeds, buildTonalRamps } from '../utils/tonalRampExplorer';

interface TonalRampExplorerSectionProps {
  seedHex: string;
  onSelectSeed: (hex: string) => void;
  onTriggerSnackbar: (msg: string) => void;
  scheme: M3ColorScheme;
  filterId?: string;
}

export function TonalRampExplorerSection({
  seedHex,
  onSelectSeed,
  onTriggerSnackbar,
  scheme,
  filterId,
}: TonalRampExplorerSectionProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const ramps = useMemo(() => buildTonalRamps(seedHex), [seedHex]);
  const harmonics = useMemo(() => buildHarmonicSeeds(seedHex), [seedHex]);

  const handleCopyHex = async (hex: string, label: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      // Ignore clipboard failures
    }
    setCopiedHex(hex);
    onTriggerSnackbar(`Copied ${label} (${hex})`);
    window.setTimeout(() => setCopiedHex(null), 1400);
  };

  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Full Tonal Palette Ramp (0–100)
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Click any swatch to copy its hex value, or try a harmonic seed suggestion below.
            </p>
          </div>
        </div>
        <span
          className="text-[11px] font-mono font-semibold px-2 py-1 rounded-lg"
          style={{
            backgroundColor: scheme.primaryContainer,
            color: scheme.onPrimaryContainer,
          }}
        >
          Seed {seedHex}
        </span>
      </div>

      {/* Harmonic Seed Suggestions */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
          <Sparkles className="w-3.5 h-3.5" />
          Harmonic Seed Suggestions
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {harmonics.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => {
                onSelectSeed(h.hex);
                onTriggerSnackbar(`Applied ${h.label} seed (${h.hex})`);
              }}
              className="p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 hover:border-neutral-400 dark:hover:border-neutral-600 text-left flex items-center gap-2 cursor-pointer transition-colors"
            >
              <span
                className="w-7 h-7 rounded-lg shrink-0 border border-black/15"
                style={{ backgroundColor: h.hex }}
              />
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                  {h.relation}
                </div>
                <div className="text-[10px] font-mono text-neutral-500">{h.hex}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Tonal Swatch Ramps */}
      <div
        className="space-y-2.5"
        style={filterId ? { filter: `url(#${filterId})` } : undefined}
      >
        {ramps.map((ramp) => (
          <div key={ramp.id} className="space-y-1">
            <div className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-300">
              {ramp.label}
            </div>
            <div className="overflow-x-auto pb-0.5">
              <div className="grid grid-cols-13 min-w-[520px] rounded-xl overflow-hidden border border-black/10 dark:border-white/10">
                {ramp.stops.map((stop) => {
                  const isCopied = copiedHex === stop.hex;
                  return (
                    <button
                      key={stop.tone}
                      type="button"
                      title={`${ramp.label} ${stop.tone}: ${stop.hex} (click to copy)`}
                      aria-label={`Copy ${ramp.label} tone ${stop.tone} ${stop.hex}`}
                      onClick={() => handleCopyHex(stop.hex, `${ramp.label} ${stop.tone}`)}
                      className="h-11 flex flex-col items-center justify-center text-[10px] font-mono font-semibold cursor-pointer transition-transform hover:scale-105 hover:z-10"
                      style={{ backgroundColor: stop.hex, color: stop.inkHex }}
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5" /> : stop.tone}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
