import { Eye } from 'lucide-react';
import {
  COLOR_BLINDNESS_PRESETS,
  ColorBlindnessMode,
} from '../utils/colorBlindness';
import { M3ColorScheme } from '../utils/m3Color';

interface ColorBlindnessBarProps {
  mode: ColorBlindnessMode;
  onChangeMode: (next: ColorBlindnessMode) => void;
  scheme: M3ColorScheme;
}

export function ColorBlindnessFilterDefs() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      className="fixed top-0 left-0 pointer-events-none"
    >
      <defs>
        {COLOR_BLINDNESS_PRESETS.filter((p) => p.matrix).map((preset) => (
          <filter key={preset.id} id={`m3-cvd-${preset.id}`}>
            <feColorMatrix type="matrix" values={preset.matrix!} />
          </filter>
        ))}
      </defs>
    </svg>
  );
}

export function ColorBlindnessBar({
  mode,
  onChangeMode,
  scheme,
}: ColorBlindnessBarProps) {
  const activePreset =
    COLOR_BLINDNESS_PRESETS.find((p) => p.id === mode) ?? COLOR_BLINDNESS_PRESETS[0];

  return (
    <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex items-center gap-2 text-xs">
        <Eye className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
        <span className="font-semibold text-neutral-800 dark:text-neutral-200">
          Vision Simulator
        </span>
        <span className="hidden md:inline text-neutral-500 dark:text-neutral-400">
          {activePreset.description}
        </span>
      </div>

      <div className="inline-flex flex-wrap p-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-950 gap-0.5">
        {COLOR_BLINDNESS_PRESETS.map((preset) => {
          const active = preset.id === mode;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChangeMode(preset.id)}
              title={preset.label}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md cursor-pointer transition-colors ${
                active
                  ? 'shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
              }`}
              style={
                active
                  ? { backgroundColor: scheme.primary, color: scheme.onPrimary }
                  : undefined
              }
            >
              {preset.shortLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
