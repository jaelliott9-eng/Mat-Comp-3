import { useMemo, useState } from 'react';
import { Check, Copy, Info, MessageSquare, Sparkles } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { buildFeedbackOverlaysComposeKt } from '../utils/studioProBundle';

interface ToastTooltipCoachmarkSectionProps {
  scheme: M3ColorScheme;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

export function ToastTooltipCoachmarkSection({
  scheme,
  packageName,
  onTriggerSnackbar,
}: ToastTooltipCoachmarkSectionProps) {
  const [toastText, setToastText] = useState('Palette synced to workspace');
  const [tooltipText, setTooltipText] = useState('Long-press any swatch to copy');
  const [coachmarkTitle, setCoachmarkTitle] = useState('Try adaptive lock clocks');
  const [cornerDp, setCornerDp] = useState(16);
  const [showToast, setShowToast] = useState(true);
  const [showTooltip, setShowTooltip] = useState(true);
  const [showCoachmark, setShowCoachmark] = useState(true);
  const [copied, setCopied] = useState(false);

  const composeKt = useMemo(
    () =>
      buildFeedbackOverlaysComposeKt({
        toastText,
        tooltipText,
        coachmarkTitle,
        cornerDp,
        packageName,
      }),
    [toastText, tooltipText, coachmarkTitle, cornerDp, packageName],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeKt);
    } catch {
      // Ignore clipboard failure
    }
    setCopied(true);
    onTriggerSnackbar('Copied FeedbackTokens.kt');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      aria-labelledby="feedback-overlays-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer }}
          >
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="feedback-overlays-heading"
              className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Toast, Tooltip &amp; Spotlight Coachmark Designer
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
              Style floating toasts, pointer tooltips, and onboarding coachmarks with live show/hide preview triggers.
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
          <span>{copied ? 'Copied' : 'Copy Kotlin'}</span>
        </button>
      </div>

      {/* Live 3-card interactive feedback stage */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Toast preview */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-950 p-4 flex flex-col justify-between gap-4 min-h-[168px]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-300">Floating Toast</span>
            <button
              type="button"
              onClick={() => setShowToast((v) => !v)}
              className="text-[11px] font-medium px-2 py-0.5 rounded-md border border-neutral-300 dark:border-neutral-700 cursor-pointer"
            >
              {showToast ? 'Hide' : 'Trigger'}
            </button>
          </div>
          <div className="flex justify-center">
            {showToast ? (
              <div
                className="px-4 py-2 text-xs font-medium shadow-md transition-all"
                style={{
                  backgroundColor: scheme.inverseSurface,
                  color: scheme.inverseOnSurface,
                  borderRadius: cornerDp,
                }}
              >
                {toastText}
              </div>
            ) : (
              <span className="text-[11px] text-neutral-400">Toast dismissed</span>
            )}
          </div>
          <input
            type="text"
            aria-label="Toast message text"
            value={toastText}
            onChange={(e) => setToastText(e.target.value)}
            className="w-full h-8 px-2.5 text-[11px] rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900"
          />
        </div>

        {/* Tooltip preview */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-950 p-4 flex flex-col justify-between gap-4 min-h-[168px]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-300">Pointer Tooltip</span>
            <button
              type="button"
              onClick={() => setShowTooltip((v) => !v)}
              className="text-[11px] font-medium px-2 py-0.5 rounded-md border border-neutral-300 dark:border-neutral-700 cursor-pointer"
            >
              {showTooltip ? 'Hide' : 'Show'}
            </button>
          </div>
          <div className="flex flex-col items-center gap-1">
            {showTooltip && (
              <div className="flex flex-col items-center">
                <div
                  className="px-3 py-1.5 text-[11px] font-medium shadow-sm text-center"
                  style={{
                    backgroundColor: scheme.primaryContainer,
                    color: scheme.onPrimaryContainer,
                    borderRadius: Math.min(18, cornerDp),
                  }}
                >
                  {tooltipText}
                </div>
                <span
                  className="w-2.5 h-2.5 rotate-45 -mt-1.5"
                  style={{ backgroundColor: scheme.primaryContainer }}
                />
              </div>
            )}
            <span
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ backgroundColor: scheme.surface, color: scheme.primary }}
            >
              <Info className="w-4 h-4" />
            </span>
          </div>
          <input
            type="text"
            aria-label="Tooltip text"
            value={tooltipText}
            onChange={(e) => setTooltipText(e.target.value)}
            className="w-full h-8 px-2.5 text-[11px] rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900"
          />
        </div>

        {/* Spotlight Coachmark */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-950 p-4 flex flex-col justify-between gap-4 min-h-[168px]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-white/80">Spotlight Coachmark</span>
            <button
              type="button"
              onClick={() => setShowCoachmark((v) => !v)}
              className="text-[11px] font-medium px-2 py-0.5 rounded-md border border-white/20 text-white cursor-pointer"
            >
              {showCoachmark ? 'Dismiss' : 'Replay'}
            </button>
          </div>
          {showCoachmark ? (
            <div
              className="p-3 flex items-start gap-2.5 shadow-lg"
              style={{
                backgroundColor: scheme.tertiaryContainer,
                color: scheme.onTertiaryContainer,
                borderRadius: cornerDp,
              }}
            >
              <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-xs font-bold leading-tight">{coachmarkTitle}</div>
                <div className="text-[10px] opacity-80 mt-0.5">Tap to customize OLED shift &amp; rings</div>
              </div>
            </div>
          ) : (
            <div className="text-[11px] text-white/40 text-center">Coachmark dismissed</div>
          )}
          <input
            type="text"
            aria-label="Coachmark headline"
            value={coachmarkTitle}
            onChange={(e) => setCoachmarkTitle(e.target.value)}
            className="w-full h-8 px-2.5 text-[11px] rounded-lg border border-white/15 bg-white/10 text-white"
          />
        </div>
      </div>

      <label className="flex items-center gap-3 text-xs text-neutral-700 dark:text-neutral-300">
        <span>Corner Radius</span>
        <input
          type="range"
          min={6}
          max={28}
          value={cornerDp}
          onChange={(e) => setCornerDp(Number(e.target.value))}
          className="w-40 accent-neutral-900 dark:accent-neutral-100"
        />
        <span className="font-mono">{cornerDp}dp</span>
      </label>
    </section>
  );
}
