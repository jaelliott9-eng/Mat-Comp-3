import { useMemo, useState } from 'react';
import { Lock, Palette, Unlock } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  HARMONY_MODE_OPTIONS,
  HarmonyMode,
  computeHarmonySeeds,
} from '../utils/studioProBundle';

interface ColorHarmonyWheelSectionProps {
  scheme: M3ColorScheme;
  seedHex: string;
  onSelectSeed: (hex: string) => void;
  onTriggerSnackbar: (msg: string) => void;
}

export function ColorHarmonyWheelSection({
  scheme,
  seedHex,
  onSelectSeed,
  onTriggerSnackbar,
}: ColorHarmonyWheelSectionProps) {
  const [mode, setMode] = useState<HarmonyMode>('triadic');
  const [hueShift, setHueShift] = useState<number>(0);
  const [lockedRoles, setLockedRoles] = useState<Record<string, string>>({});

  const rawSlots = useMemo(
    () => computeHarmonySeeds(seedHex, mode, hueShift),
    [seedHex, mode, hueShift],
  );

  const slots = rawSlots.map((slot) =>
    lockedRoles[slot.role]
      ? { ...slot, hex: lockedRoles[slot.role], locked: true }
      : { ...slot, locked: false },
  );

  const toggleLock = (role: string, currentHex: string) => {
    setLockedRoles((prev) => {
      if (prev[role]) {
        const next = { ...prev };
        delete next[role];
        return next;
      }
      return { ...prev, [role]: currentHex };
    });
  };

  return (
    <section
      aria-labelledby="harmony-wheel-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
          >
            <Palette className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="harmony-wheel-heading"
              className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Interactive Color Harmony Wheel
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
              Spin your seed across classic color harmonies, lock favorite slots, and apply any generated accent in one click.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onSelectSeed(slots[0].hex);
            onTriggerSnackbar(`Applied ${mode} harmony primary ${slots[0].hex}`);
          }}
          className="inline-flex items-center px-3 h-8 text-xs font-medium rounded-lg cursor-pointer self-start sm:self-center shrink-0"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          Apply Primary Seed
        </button>
      </div>

      {/* Mode picker */}
      <div className="flex flex-wrap gap-1.5">
        {HARMONY_MODE_OPTIONS.map((opt) => {
          const active = opt.id === mode;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMode(opt.id)}
              className={`px-3 h-8 text-xs font-medium rounded-lg border cursor-pointer ${
                active
                  ? 'border-transparent'
                  : 'border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950/40 text-neutral-700 dark:text-neutral-300'
              }`}
              style={
                active ? { backgroundColor: scheme.primary, color: scheme.onPrimary } : undefined
              }
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Visual CSS conic color wheel + markers */}
        <div className="md:col-span-4 flex flex-col items-center gap-3">
          <div className="relative w-44 h-44 rounded-full p-2 border border-neutral-200 dark:border-neutral-700">
            <div
              className="w-full h-full rounded-full relative"
              style={{
                background:
                  'conic-gradient(from 90deg, #ff3b30, #ff9500, #ffcc00, #34c759, #00c7be, #007aff, #5856d6, #af52de, #ff2d55, #ff3b30)',
              }}
            >
              <div className="absolute inset-8 rounded-full bg-white dark:bg-neutral-900 border border-black/10 flex flex-col items-center justify-center">
                <span className="text-[10px] font-mono text-neutral-500">SHIFT</span>
                <span className="text-sm font-bold font-mono text-neutral-900 dark:text-neutral-100">
                  {hueShift >= 0 ? `+${hueShift}°` : `${hueShift}°`}
                </span>
              </div>
              {slots.map((slot) => {
                const rad = (slot.hue * Math.PI) / 180;
                const rPct = 40;
                const cx = 50 + rPct * Math.cos(rad);
                const cy = 50 + rPct * Math.sin(rad);
                return (
                  <span
                    key={slot.role}
                    title={`${slot.role}: ${slot.hex}`}
                    className="absolute w-5 h-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md"
                    style={{
                      left: `${cx}%`,
                      top: `${cy}%`,
                      backgroundColor: slot.hex,
                    }}
                  />
                );
              })}
            </div>
          </div>

          <label className="w-full max-w-[200px] text-[11px] text-neutral-600 dark:text-neutral-400">
            <span className="flex justify-between mb-1">
              <span>Rotate Harmony</span>
              <span className="font-mono">{hueShift}°</span>
            </span>
            <input
              type="range"
              aria-label="Rotate harmony hue"
              min={-180}
              max={180}
              value={hueShift}
              onChange={(e) => setHueShift(Number(e.target.value))}
              className="w-full accent-neutral-900 dark:accent-neutral-100"
            />
          </label>
        </div>

        {/* 4 Harmony slots */}
        <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {slots.map((slot) => (
            <div
              key={slot.role}
              className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-950/40 p-3 flex items-center gap-3"
            >
              <button
                type="button"
                aria-label={`Apply ${slot.role} ${slot.hex}`}
                onClick={() => {
                  onSelectSeed(slot.hex);
                  onTriggerSnackbar(`Applied ${slot.role} seed ${slot.hex}`);
                }}
                className="w-12 h-12 rounded-xl border border-black/10 shrink-0 cursor-pointer hover:scale-105 transition-transform"
                style={{ backgroundColor: slot.hex }}
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                  {slot.role}
                </div>
                <div className="text-[11px] font-mono text-neutral-500">
                  {slot.hex.toUpperCase()} · {slot.hue}°
                </div>
              </div>
              <button
                type="button"
                aria-label={slot.locked ? `Unlock ${slot.role}` : `Lock ${slot.role}`}
                onClick={() => toggleLock(slot.role, slot.hex)}
                className="w-8 h-8 rounded-lg border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer shrink-0"
              >
                {slot.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
