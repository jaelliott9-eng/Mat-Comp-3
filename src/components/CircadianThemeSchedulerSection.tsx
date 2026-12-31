import { useMemo, useState } from 'react';
import { Check, Copy, SunMoon } from 'lucide-react';
import { M3ColorScheme, generateM3Theme } from '../utils/m3Color';
import {
  CircadianSlot,
  DEFAULT_CIRCADIAN_SLOTS,
  formatMinutesClock,
  generateCircadianWorkManagerKt,
  resolveCircadianSlotForMinutes,
} from '../utils/studioCreativeSuite';

interface CircadianThemeSchedulerSectionProps {
  scheme: M3ColorScheme;
  packageName?: string;
  onApplySlot?: (slot: { seedHex: string; isDark: boolean; amoledBlack: boolean; label: string }) => void;
  onTriggerSnackbar: (msg: string) => void;
}

export function CircadianThemeSchedulerSection({
  scheme,
  packageName = 'com.studio.m3.app',
  onApplySlot,
  onTriggerSnackbar,
}: CircadianThemeSchedulerSectionProps) {
  const [slots, setSlots] = useState<CircadianSlot[]>(DEFAULT_CIRCADIAN_SLOTS);
  const [minutes, setMinutes] = useState(540); // 09:00
  const [copied, setCopied] = useState(false);

  const activeSlot = useMemo(() => resolveCircadianSlotForMinutes(minutes, slots), [minutes, slots]);
  const previewBundle = useMemo(
    () => generateM3Theme(activeSlot.seedHex, 'standard', activeSlot.amoledBlack),
    [activeSlot],
  );
  const previewScheme = activeSlot.isDark ? previewBundle.dark : previewBundle.light;
  const kotlinCode = useMemo(() => generateCircadianWorkManagerKt(slots, packageName), [slots, packageName]);

  const patchSlot = (id: CircadianSlot['id'], patch: Partial<CircadianSlot>) => {
    setSlots((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(kotlinCode);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar('Copied Circadian Theme Scheduler Kotlin code');
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      aria-label="Time-of-Day Circadian Theme Scheduler"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <SunMoon className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Time-of-Day (Circadian) Theme Scheduler
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Scrub through a 24-hour clock to preview automatic Morning, Afternoon, Evening, and Night theme shifts.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {onApplySlot && (
            <button
              type="button"
              onClick={() => onApplySlot(activeSlot)}
              className="px-3 h-8 text-xs font-semibold rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
            >
              Apply {activeSlot.label}
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Kotlin'}
          </button>
        </div>
      </div>

      {/* 24-Hour Scrubber & Live Preview Pill */}
      <div
        className="rounded-xl p-4 border border-black/15 flex flex-col sm:flex-row sm:items-center gap-4 transition-colors"
        style={{ backgroundColor: previewScheme.surface, color: previewScheme.onSurface }}
      >
        <div className="shrink-0">
          <div className="font-display text-3xl font-bold tabular-nums leading-none">
            {formatMinutesClock(minutes)}
          </div>
          <div className="text-[11px] font-mono opacity-80 mt-1">
            {activeSlot.label} · {activeSlot.isDark ? (activeSlot.amoledBlack ? 'AMOLED' : 'Dark') : 'Light'}
          </div>
        </div>
        <div className="flex-1 space-y-2">
          <input
            type="range"
            min={0}
            max={1439}
            step={15}
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            aria-label="Time of day scrubber"
            className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
          />
          <div className="flex justify-between text-[10px] font-mono opacity-65">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>23:45</span>
          </div>
        </div>
        <div
          className="px-3 py-2 rounded-lg text-xs font-semibold shrink-0"
          style={{ backgroundColor: previewScheme.primary, color: previewScheme.onPrimary }}
        >
          {activeSlot.seedHex}
        </div>
      </div>

      {/* Editable Slot Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {slots.map((s) => {
          const isCurrent = s.id === activeSlot.id;
          return (
            <div
              key={s.id}
              className={`rounded-xl border p-3 space-y-2 ${
                isCurrent ? 'border-neutral-900 dark:border-white' : 'border-neutral-200 dark:border-neutral-800'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>{s.label}</span>
                <span className="font-mono text-[11px] text-neutral-500">{formatMinutesClock(s.startMinutes)}</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={s.seedHex}
                  onChange={(e) => patchSlot(s.id, { seedHex: e.target.value.toUpperCase() })}
                  aria-label={`${s.label} seed color`}
                  className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                />
                <span className="font-mono text-[11px] text-neutral-600 dark:text-neutral-300">{s.seedHex}</span>
              </div>
              <label className="flex items-center gap-1.5 text-[11px] text-neutral-600 dark:text-neutral-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={s.isDark}
                  onChange={(e) => patchSlot(s.id, { isDark: e.target.checked })}
                />
                Dark Mode
              </label>
            </div>
          );
        })}
      </div>

      <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-48">
        <code>{kotlinCode}</code>
      </pre>
    </section>
  );
}
