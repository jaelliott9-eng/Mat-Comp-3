import { useMemo, useState } from 'react';
import { Check, Copy, Moon } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  buildDarkElevationComposeKt,
  computeDarkElevationRamp,
} from '../utils/studioProBundle';

interface DarkElevationTunerSectionProps {
  scheme: M3ColorScheme;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

const FLOOR_PRESETS = [
  { id: 'amoled', label: 'OLED #000000', hex: '#000000' },
  { id: 'obsidian', label: 'Obsidian #0B0B0F', hex: '#0B0B0F' },
  { id: 'slate', label: 'Charcoal #141418', hex: '#141418' },
  { id: 'velvet', label: 'Velvet #181620', hex: '#181620' },
];

export function DarkElevationTunerSection({
  scheme,
  packageName,
  onTriggerSnackbar,
}: DarkElevationTunerSectionProps) {
  const [floorHex, setFloorHex] = useState('#0B0B0F');
  const [tintStrength, setTintStrength] = useState(1.0);
  const [borderAlpha, setBorderAlpha] = useState(0.12);
  const [copied, setCopied] = useState(false);

  const ramp = useMemo(
    () => computeDarkElevationRamp(floorHex, scheme.primary, tintStrength),
    [floorHex, scheme.primary, tintStrength],
  );

  const composeKt = useMemo(
    () => buildDarkElevationComposeKt({ floorHex, ramp, borderAlpha, packageName }),
    [floorHex, ramp, borderAlpha, packageName],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeKt);
    } catch {
      // Ignore clipboard failure
    }
    setCopied(true);
    onTriggerSnackbar('Copied StudioDarkSurfaces.kt');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      aria-labelledby="dark-elevation-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer }}
          >
            <Moon className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="dark-elevation-heading"
              className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Dark-Mode Elevation &amp; Low-Light Tuner
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
              Dial in OLED dimming floors, primary tint intensity, and subtle hairline borders for night-reading comfort.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg cursor-pointer self-start sm:self-center shrink-0"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied Ramp' : 'Copy Kotlin'}</span>
        </button>
      </div>

      {/* Floor selector & sliders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 space-y-3">
          <div className="grid grid-cols-2 gap-1.5">
            {FLOOR_PRESETS.map((preset) => {
              const active = floorHex === preset.hex;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setFloorHex(preset.hex)}
                  className={`px-2.5 h-8 text-[11px] font-medium rounded-lg border flex items-center gap-2 cursor-pointer ${
                    active
                      ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-100 dark:bg-neutral-800'
                      : 'border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/25 shrink-0"
                    style={{ backgroundColor: preset.hex }}
                  />
                  <span className="truncate">{preset.label}</span>
                </button>
              );
            })}
          </div>

          <label className="block space-y-1 text-xs text-neutral-700 dark:text-neutral-300">
            <span className="flex justify-between">
              <span>Surface Tint Strength</span>
              <span className="font-mono">{Math.round(tintStrength * 100)}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={1.8}
              step={0.05}
              value={tintStrength}
              onChange={(e) => setTintStrength(Number(e.target.value))}
              className="w-full accent-neutral-900 dark:accent-neutral-100"
            />
          </label>

          <label className="block space-y-1 text-xs text-neutral-700 dark:text-neutral-300">
            <span className="flex justify-between">
              <span>Hairline Border Crispness</span>
              <span className="font-mono">{Math.round(borderAlpha * 100)}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={0.35}
              step={0.01}
              value={borderAlpha}
              onChange={(e) => setBorderAlpha(Number(e.target.value))}
              className="w-full accent-neutral-900 dark:accent-neutral-100"
            />
          </label>
        </div>

        {/* Live stacked night-reading preview */}
        <div
          className="lg:col-span-7 rounded-2xl p-4 space-y-3"
          style={{ backgroundColor: ramp[0].hex }}
        >
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {ramp.map((lvl) => (
              <div
                key={lvl.dp}
                className="rounded-lg p-2 text-center"
                style={{
                  backgroundColor: lvl.hex,
                  border: `1px solid rgba(255,255,255,${borderAlpha})`,
                }}
              >
                <div className="text-[10px] font-bold text-white/90">{lvl.dp}dp</div>
                <div className="text-[9px] font-mono text-white/60">{lvl.hex}</div>
              </div>
            ))}
          </div>

          <div
            className="rounded-xl p-3.5 flex items-center justify-between gap-3"
            style={{
              backgroundColor: ramp[2].hex,
              border: `1px solid rgba(255,255,255,${borderAlpha})`,
            }}
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white">Night Reading Card (3dp)</div>
              <p className="text-[11px] text-white/70 mt-0.5 truncate">
                Low-glare copy legibility tuned for dimly lit rooms and OLED panels.
              </p>
            </div>
            <span
              className="px-2.5 py-1 rounded-lg text-[10px] font-semibold shrink-0"
              style={{ backgroundColor: ramp[4].hex, color: '#FFFFFF', border: `1px solid rgba(255,255,255,${borderAlpha})` }}
            >
              8dp Pill
            </span>
          </div>
        </div>
      </div>

      <pre className="rounded-xl bg-neutral-950 text-neutral-100 p-3.5 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-40">
        <code>{composeKt}</code>
      </pre>
    </section>
  );
}
