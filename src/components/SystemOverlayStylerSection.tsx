import { useMemo, useState } from 'react';
import {
  BatteryCharging,
  Check,
  Copy,
  Headphones,
  Pause,
  Play,
  SlidersHorizontal,
  Volume2,
} from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  VolumeOverlayOrientation,
  buildSystemOverlayComposeKt,
} from '../utils/studioVisionPack';

interface SystemOverlayStylerSectionProps {
  scheme: M3ColorScheme;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

export function SystemOverlayStylerSection({
  scheme,
  packageName,
  onTriggerSnackbar,
}: SystemOverlayStylerSectionProps) {
  const [orientation, setOrientation] = useState<VolumeOverlayOrientation>('vertical');
  const [volume, setVolume] = useState<number>(68);
  const [battery, setBattery] = useState<number>(76);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [copied, setCopied] = useState(false);

  const composeKt = useMemo(
    () =>
      buildSystemOverlayComposeKt({
        volumeOrientation: orientation,
        volumePercent: volume,
        batteryPercent: battery,
        primaryHex: scheme.primary,
        containerHex: scheme.primaryContainer,
        onContainerHex: scheme.onPrimaryContainer,
        packageName,
      }),
    [orientation, volume, battery, scheme, packageName],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeKt);
    } catch {
      // Ignore clipboard failure
    }
    setCopied(true);
    onTriggerSnackbar('Copied SystemOverlayTokens.kt');
    window.setTimeout(() => setCopied(false), 1800);
  };

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - battery / 100);

  return (
    <section
      aria-labelledby="system-overlay-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: scheme.tertiaryContainer, color: scheme.onTertiaryContainer }}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="system-overlay-heading"
              className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100"
            >
              System Overlay Styler (Volume, Charging &amp; Media Pill)
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
              Preview everyday Android overlays tinted by your active palette and export matching Compose tokens.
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
          <span>{copied ? 'Copied Tokens' : 'Copy Kotlin'}</span>
        </button>
      </div>

      {/* Live 3-overlay showcase */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Volume slider overlay */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-950 p-4 flex flex-col items-center justify-between gap-3 min-h-[210px]">
          <div className="w-full flex items-center justify-between text-[11px] text-white/70">
            <span className="font-semibold">Volume Slider</span>
            <div className="flex gap-1">
              {(['vertical', 'pill'] as VolumeOverlayOrientation[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setOrientation(mode)}
                  className={`px-2 py-0.5 rounded text-[10px] font-medium capitalize cursor-pointer ${
                    orientation === mode ? 'bg-white text-black' : 'bg-white/10 text-white/70'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {orientation === 'vertical' ? (
            <div
              className="w-12 h-28 rounded-full p-1 flex flex-col justify-end relative overflow-hidden"
              style={{ backgroundColor: scheme.surfaceContainerHighest }}
            >
              <div
                className="w-full rounded-full transition-all duration-150"
                style={{
                  height: `${Math.max(12, volume)}%`,
                  backgroundColor: scheme.primary,
                }}
              />
              <Volume2
                className="w-4 h-4 absolute left-1/2 -translate-x-1/2 bottom-2.5"
                style={{ color: scheme.onPrimary }}
              />
            </div>
          ) : (
            <div
              className="w-full h-12 rounded-full p-1 flex items-center relative overflow-hidden"
              style={{ backgroundColor: scheme.surfaceContainerHighest }}
            >
              <div
                className="h-full rounded-full transition-all duration-150 flex items-center pl-3"
                style={{
                  width: `${Math.max(18, volume)}%`,
                  backgroundColor: scheme.primary,
                  color: scheme.onPrimary,
                }}
              >
                <Volume2 className="w-4 h-4 shrink-0" />
              </div>
            </div>
          )}

          <label className="w-full text-[11px] text-white/75 flex items-center gap-2">
            <span className="font-mono w-9">{volume}%</span>
            <input
              type="range"
              aria-label="Volume overlay level"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="flex-1 accent-white"
            />
          </label>
        </div>

        {/* OLED Charging ring */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-black p-4 flex flex-col items-center justify-between gap-3 min-h-[210px]">
          <div className="w-full flex items-center justify-between text-[11px] text-white/70">
            <span className="font-semibold">Charging Ring</span>
            <span className="font-mono">27W Warp</span>
          </div>

          <div className="relative w-24 h-24 flex items-center justify-center">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                stroke={scheme.surfaceContainerHighest}
                strokeWidth="7"
              />
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                stroke={scheme.primary}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-200"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <BatteryCharging className="w-4 h-4" style={{ color: scheme.primary }} />
              <span className="text-sm font-bold font-mono text-white mt-0.5">{battery}%</span>
            </div>
          </div>

          <label className="w-full text-[11px] text-white/75 flex items-center gap-2">
            <span className="font-mono w-9">{battery}%</span>
            <input
              type="range"
              aria-label="Battery charging level"
              min={5}
              max={100}
              value={battery}
              onChange={(e) => setBattery(Number(e.target.value))}
              className="flex-1 accent-white"
            />
          </label>
        </div>

        {/* Media Output Pill */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-950 p-4 flex flex-col items-center justify-between gap-3 min-h-[210px]">
          <div className="w-full flex items-center justify-between text-[11px] text-white/70">
            <span className="font-semibold">Media Output Pill</span>
            <span className="font-mono">{isPlaying ? 'Playing' : 'Paused'}</span>
          </div>

          <div
            className="w-full rounded-3xl p-3 flex items-center gap-3 shadow-md"
            style={{
              backgroundColor: scheme.primaryContainer,
              color: scheme.onPrimaryContainer,
            }}
          >
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              <Headphones className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold truncate">Midnight Drive</div>
              <div className="text-[10px] opacity-80 truncate">Studio Buds Pro · Spatial</div>
            </div>
            <button
              type="button"
              aria-label={isPlaying ? 'Pause media preview' : 'Play media preview'}
              onClick={() => setIsPlaying((p) => !p)}
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
          </div>

          <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: isPlaying ? '62%' : '38%',
                backgroundColor: scheme.primary,
              }}
            />
          </div>
        </div>
      </div>

      <pre className="rounded-xl bg-neutral-950 text-neutral-100 p-3.5 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-40">
        <code>{composeKt}</code>
      </pre>
    </section>
  );
}
