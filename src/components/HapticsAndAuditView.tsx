import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ShieldAlert,
  Sparkles,
  Vibrate,
} from 'lucide-react';
import { AndroidClockAndSystemConfig } from '../utils/androidCustomizer';
import {
  HAPTIC_PRESETS,
  HapticActionId,
  generateHapticComposeKt,
  runThemeAccessibilityAudit,
} from '../utils/edgeToEdgeAndHaptics';
import { M3ColorScheme } from '../utils/m3Color';
import { MaterialYouWidgetConfig } from '../utils/materialYouGrid';
import { TypographyMotionConfig } from '../utils/studioPresets';

interface HapticsAndAuditViewProps {
  scheme: M3ColorScheme;
  androidConfig: AndroidClockAndSystemConfig;
  typographyConfig: TypographyMotionConfig;
  widgets: MaterialYouWidgetConfig[];
  packageName: string;
  onTriggerSnackbar: (msg: string) => void;
  onSendKotlinToAi?: (title: string, code: string) => void;
}

export function HapticsAndAuditView({
  scheme,
  androidConfig,
  typographyConfig,
  widgets,
  packageName,
  onTriggerSnackbar,
  onSendKotlinToAi,
}: HapticsAndAuditViewProps) {
  const [selectedHaptic, setSelectedHaptic] = useState<HapticActionId>('confirm');
  const [pulseKey, setPulseKey] = useState(0);
  const [audioClickEnabled, setAudioClickEnabled] = useState(false);
  const [copied, setCopied] = useState(false);

  const activePreset =
    HAPTIC_PRESETS.find((p) => p.id === selectedHaptic) ?? HAPTIC_PRESETS[0];

  const auditReport = useMemo(
    () =>
      runThemeAccessibilityAudit(
        scheme,
        androidConfig,
        typographyConfig,
        widgets,
      ),
    [scheme, androidConfig, typographyConfig, widgets],
  );

  const hapticKt = useMemo(
    () => generateHapticComposeKt(activePreset, packageName),
    [activePreset, packageName],
  );

  const playTactileTone = (patternMs: number[]) => {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(patternMs);
      }
      if (audioClickEnabled && typeof window !== 'undefined') {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(160, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.045);
          gain.gain.setValueAtTime(0.12, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.055);
        }
      }
    } catch {
      // Ignore hardware vibration / audio sandbox limits cleanly
    }
  };

  const handleTestHaptic = (id: HapticActionId) => {
    const preset = HAPTIC_PRESETS.find((p) => p.id === id) ?? HAPTIC_PRESETS[0];
    setSelectedHaptic(id);
    setPulseKey((k) => k + 1);
    playTactileTone(preset.patternMs);
    onTriggerSnackbar(`Simulated ${preset.composeConstant}`);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(hapticKt);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar('Copied Compose HapticFeedback helper');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left: Haptic Micro-Feedback Studio & Kotlin Helper */}
      <div className="xl:col-span-5 space-y-5">
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Vibrate className="w-4 h-4" style={{ color: scheme.primary }} />
              <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Android Haptic Feedback Studio
              </h2>
            </div>
            <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-neutral-600 dark:text-neutral-400 cursor-pointer">
              <input
                type="checkbox"
                checked={audioClickEnabled}
                onChange={(e) => setAudioClickEnabled(e.target.checked)}
                className="w-3.5 h-3.5 rounded accent-neutral-900"
              />
              Audio Click
            </label>
          </div>

          <div className="space-y-2">
            {HAPTIC_PRESETS.map((preset) => {
              const active = preset.id === selectedHaptic;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleTestHaptic(preset.id)}
                  className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-950'
                      : 'border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                      {preset.label}
                    </span>
                    <span
                      className="px-2 py-0.5 text-[10px] font-mono rounded-md"
                      style={
                        active
                          ? {
                              backgroundColor: scheme.primaryContainer,
                              color: scheme.onPrimaryContainer,
                            }
                          : undefined
                      }
                    >
                      {preset.patternMs.join('-')}ms
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 mt-0.5">
                    {preset.composeConstant}
                  </div>
                  <div className="text-[11px] text-neutral-600 dark:text-neutral-400 mt-1">
                    {preset.useCase}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Live Tactile Waveform Visualizer */}
          <div
            data-testid="haptic-waveform-card"
            data-pulse={pulseKey}
            className="p-3.5 rounded-xl bg-neutral-950 text-white flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Activity
                key={pulseKey}
                className="w-4 h-4 shrink-0"
                style={{ color: scheme.primaryContainer }}
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold truncate">
                  {activePreset.androidVibrationConst}
                </div>
                <div className="text-[10px] font-mono text-neutral-400">
                  Pulse #{pulseKey} · Tap any preset to fire
                </div>
              </div>
            </div>
            <div className="flex items-end gap-1 h-7 shrink-0">
              {activePreset.patternMs.map((ms, idx) => (
                <span
                  key={`${pulseKey}-${idx}`}
                  className="w-2 rounded-full transition-all"
                  style={{
                    height: `${Math.max(25, Math.min(100, ms * 2.2))}%`,
                    backgroundColor: scheme.primaryContainer,
                  }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Compose Helper
            </span>
            <div className="flex items-center gap-2">
              {onSendKotlinToAi && (
                <button
                  type="button"
                  onClick={() => onSendKotlinToAi('Compose Haptic Button', hapticKt)}
                  className="inline-flex items-center gap-1 px-2.5 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Ask AI
                </button>
              )}
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2.5 h-8 text-xs font-medium rounded-lg cursor-pointer"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-56">
            <code>{hapticKt}</code>
          </pre>
        </div>
      </div>

      {/* Right: Full-Theme WCAG & Touch Accessibility Auditor */}
      <div className="xl:col-span-7 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Full-Theme WCAG &amp; Compose Accessibility Audit
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Live contrast, font-scaling headroom, widget radius clipping, and haptic checks across your active theme.
            </p>
          </div>

          <div
            data-testid="a11y-audit-score"
            className="px-3.5 py-2 rounded-xl text-right"
            style={{
              backgroundColor: scheme.primaryContainer,
              color: scheme.onPrimaryContainer,
            }}
          >
            <div className="text-xl font-display font-bold tabular-nums leading-none">
              {auditReport.score}%
            </div>
            <div className="text-[10px] font-medium mt-0.5">
              {auditReport.passCount} Pass · {auditReport.warnCount} Warn ·{' '}
              {auditReport.failCount} Fail
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          {auditReport.items.map((item) => {
            const Icon =
              item.status === 'pass'
                ? CheckCircle2
                : item.status === 'warn'
                  ? AlertTriangle
                  : ShieldAlert;
            const statusColor =
              item.status === 'pass'
                ? 'text-emerald-600 dark:text-emerald-400'
                : item.status === 'warn'
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-red-600 dark:text-red-400';

            return (
              <div
                key={item.id}
                className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/70 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${statusColor}`} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                        {item.title}
                      </span>
                      <span className="text-[10px] font-mono text-neutral-500">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-600 dark:text-neutral-400 mt-0.5">
                      {item.detail}
                    </p>
                  </div>
                </div>

                <span className="text-xs font-mono font-semibold tabular-nums shrink-0 text-neutral-800 dark:text-neutral-200">
                  {item.measuredValue}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
