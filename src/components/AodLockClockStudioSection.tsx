import { useMemo, useState } from 'react';
import { BatteryCharging, Camera, Check, Copy, Flashlight, MoonStar } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  AodClockStyle,
  buildAodClockComposeKt,
  estimateAodMetrics,
} from '../utils/studioVisionPack';

interface AodLockClockStudioSectionProps {
  scheme: M3ColorScheme;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

const AOD_STYLES: { id: AodClockStyle; label: string }[] = [
  { id: 'stacked', label: 'Stacked' },
  { id: 'radial', label: 'Radial' },
  { id: 'minimal', label: 'Minimal' },
];

export function AodLockClockStudioSection({
  scheme,
  packageName,
  onTriggerSnackbar,
}: AodLockClockStudioSectionProps) {
  const [style, setStyle] = useState<AodClockStyle>('stacked');
  const [accentRole, setAccentRole] = useState<'primary' | 'primaryContainer' | 'tertiary'>('primaryContainer');
  const [brightness, setBrightness] = useState<number>(62);
  const [showDatePill, setShowDatePill] = useState(true);
  const [showShortcuts, setShowShortcuts] = useState(true);
  const [showBatteryRing, setShowBatteryRing] = useState(true);
  const [copied, setCopied] = useState(false);

  const accentHex =
    accentRole === 'primary'
      ? scheme.primary
      : accentRole === 'primaryContainer'
        ? scheme.primaryContainer
        : scheme.tertiary;

  const metrics = useMemo(
    () =>
      estimateAodMetrics({
        style,
        brightnessPercent: brightness,
        showDatePill,
        showShortcuts,
        showBatteryRing,
      }),
    [style, brightness, showDatePill, showShortcuts, showBatteryRing],
  );

  const composeCode = useMemo(
    () =>
      buildAodClockComposeKt({
        style,
        accentHex,
        brightnessPercent: brightness,
        showDatePill,
        showShortcuts,
        packageName,
      }),
    [style, accentHex, brightness, showDatePill, showShortcuts, packageName],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeCode);
    } catch {
      // Ignore clipboard failure
    }
    setCopied(true);
    onTriggerSnackbar('Copied AodLockClock.kt snippet');
    window.setTimeout(() => setCopied(false), 1800);
  };

  const riskBadgeClass =
    metrics.burnInRisk === 'Low'
      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
      : metrics.burnInRisk === 'Moderate'
        ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
        : 'bg-red-500/15 text-red-700 dark:text-red-300';

  return (
    <section
      aria-labelledby="aod-studio-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
          >
            <MoonStar className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="aod-studio-heading"
              className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Always-On Display (AOD) &amp; Lock Screen Clock Studio
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
              Design OLED-friendly lock clocks with burn-in risk, power draw estimates, and exportable Compose code.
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
          <span>{copied ? 'Copied Kotlin' : 'Copy Compose'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Live OLED Phone Mockup */}
        <div className="lg:col-span-4 flex justify-center">
          <div className="w-full max-w-[230px] aspect-[9/17] rounded-[30px] bg-black border-[5px] border-neutral-800 p-4 flex flex-col justify-between items-center relative overflow-hidden">
            <div className="text-[10px] font-mono text-white/40 tracking-wider">
              OLED · {metrics.pixelShiftRecommendedDp}dp shift
            </div>

            <div
              className="flex flex-col items-center justify-center gap-2 transition-opacity"
              style={{ opacity: Math.max(0.28, brightness / 100) }}
            >
              {style === 'stacked' && (
                <div
                  className="text-center font-display font-bold leading-[0.88] tracking-tight"
                  style={{ color: accentHex, fontSize: 64 }}
                >
                  <div>09</div>
                  <div className="opacity-85">41</div>
                </div>
              )}

              {style === 'radial' && (
                <div className="relative w-32 h-32 rounded-full border-2 flex items-center justify-center" style={{ borderColor: `${accentHex}55` }}>
                  <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="46"
                      fill="none"
                      stroke={accentHex}
                      strokeWidth="3"
                      strokeDasharray="190 290"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span
                    className="font-display text-2xl font-bold tracking-tight"
                    style={{ color: accentHex }}
                  >
                    09:41
                  </span>
                </div>
              )}

              {style === 'minimal' && (
                <div
                  className="font-display text-4xl font-light tracking-widest"
                  style={{ color: accentHex }}
                >
                  09:41
                </div>
              )}

              {showDatePill && (
                <div className="px-2.5 py-1 rounded-full bg-white/10 text-white/80 text-[10px] font-medium">
                  Tue · Dec 22 · 68°
                </div>
              )}

              {showBatteryRing && (
                <div className="inline-flex items-center gap-1 text-[10px] font-mono" style={{ color: accentHex }}>
                  <BatteryCharging className="w-3.5 h-3.5" />
                  <span>84% · Fast Charge</span>
                </div>
              )}
            </div>

            {showShortcuts ? (
              <div className="w-full flex items-center justify-between px-1">
                <span className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-white/60">
                  <Flashlight className="w-3.5 h-3.5" />
                </span>
                <span className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-white/60">
                  <Camera className="w-3.5 h-3.5" />
                </span>
              </div>
            ) : (
              <div className="h-8" />
            )}
          </div>
        </div>

        {/* Controls + Readout + Snippet */}
        <div className="lg:col-span-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/40 p-3">
              <div className="text-[11px] text-neutral-500">Lit OLED Pixels</div>
              <div className="text-lg font-bold font-mono text-neutral-900 dark:text-neutral-100 mt-0.5">
                {metrics.litPixelPercent}%
              </div>
            </div>
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/40 p-3">
              <div className="text-[11px] text-neutral-500">Est. Battery Drain</div>
              <div className="text-lg font-bold font-mono text-neutral-900 dark:text-neutral-100 mt-0.5">
                {metrics.estimatedDrainPctPerHour}% / hr
              </div>
            </div>
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/40 p-3">
              <div className="text-[11px] text-neutral-500">Burn-In Risk</div>
              <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded mt-1 ${riskBadgeClass}`}>
                {metrics.burnInRisk}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                Clock Layout
              </div>
              <div className="flex gap-1.5">
                {AOD_STYLES.map((s) => {
                  const active = s.id === style;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setStyle(s.id)}
                      className={`flex-1 h-8 text-xs font-medium rounded-lg border cursor-pointer ${
                        active
                          ? 'border-transparent'
                          : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300'
                      }`}
                      style={
                        active
                          ? { backgroundColor: scheme.primary, color: scheme.onPrimary }
                          : undefined
                      }
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                Digit Accent Token
              </div>
              <div className="flex gap-1.5">
                {(
                  [
                    { id: 'primary', label: 'Primary' },
                    { id: 'primaryContainer', label: 'Tonal' },
                    { id: 'tertiary', label: 'Tertiary' },
                  ] as const
                ).map((item) => {
                  const active = item.id === accentRole;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setAccentRole(item.id)}
                      className={`flex-1 h-8 text-xs font-medium rounded-lg border cursor-pointer ${
                        active
                          ? 'border-transparent'
                          : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300'
                      }`}
                      style={
                        active
                          ? { backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer }
                          : undefined
                      }
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <label className="block space-y-1">
            <span className="flex justify-between text-xs text-neutral-700 dark:text-neutral-300">
              <span>AOD Digit Brightness</span>
              <span className="font-mono">{brightness}%</span>
            </span>
            <input
              type="range"
              min={20}
              max={100}
              value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
              className="w-full accent-neutral-900 dark:accent-neutral-100"
            />
          </label>

          <div className="flex flex-wrap gap-4 text-xs text-neutral-700 dark:text-neutral-300">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showDatePill}
                onChange={(e) => setShowDatePill(e.target.checked)}
              />
              <span>Date &amp; weather pill</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showBatteryRing}
                onChange={(e) => setShowBatteryRing(e.target.checked)}
              />
              <span>Charging status line</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showShortcuts}
                onChange={(e) => setShowShortcuts(e.target.checked)}
              />
              <span>Bottom lock shortcuts</span>
            </label>
          </div>

          <pre className="rounded-xl bg-neutral-950 text-neutral-100 p-3.5 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-44">
            <code>{composeCode}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
