import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Mic, Pause, Play, Square } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface AudioWaveformRecorderSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

type RecorderState = 'idle' | 'recording' | 'paused';

const BASE_BARS = [
  18, 34, 52, 28, 68, 84, 46, 60, 92, 42, 30, 74, 88, 56, 36, 64, 96, 48, 26,
  58, 80, 44, 22, 40,
];

export function AudioWaveformRecorderSection({
  scheme,
  onTriggerSnackbar,
}: AudioWaveformRecorderSectionProps) {
  const [state, setState] = useState<RecorderState>('idle');
  const [tick, setTick] = useState(0);
  const [seconds, setSeconds] = useState(42);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (state !== 'recording') return;
    const waveTimer = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 180);
    const secTimer = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => {
      window.clearInterval(waveTimer);
      window.clearInterval(secTimer);
    };
  }, [state]);

  const bars = useMemo(() => {
    if (state === 'idle') return BASE_BARS;
    if (state === 'paused') return BASE_BARS.map((b, i) => Math.max(16, Math.round(b * 0.72 + ((i * 7 + tick) % 14))));
    return BASE_BARS.map((b, i) => {
      const wave = Math.sin((i + tick) * 0.65) * 24;
      return Math.max(14, Math.min(98, Math.round(b * 0.78 + wave + 12)));
    });
  }, [state, tick]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const composeCode = useMemo(() => {
    return `@Composable
fun AudioWaveformVisualizer(
    amplitudes: List<Float>,
    activeColor: Color = MaterialTheme.colorScheme.primary,
    trackColor: Color = MaterialTheme.colorScheme.surfaceContainerHighest,
) {
    Canvas(modifier = Modifier.fillMaxWidth().height(72.dp)) {
        val barWidth = 4.dp.toPx()
        val gap = (size.width - barWidth * amplitudes.size) / (amplitudes.size - 1).coerceAtLeast(1)
        amplitudes.forEachIndexed { index, raw ->
            val amp = raw.coerceIn(0.15f, 1f)
            val barHeight = size.height * amp
            val x = index * (barWidth + gap)
            drawRoundRect(
                color = if (index < amplitudes.size * 0.65f) activeColor else trackColor,
                topLeft = Offset(x, (size.height - barHeight) / 2f),
                size = Size(barWidth, barHeight),
                cornerRadius = CornerRadius(barWidth / 2f, barWidth / 2f),
            )
        }
    }
}`;
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeCode);
    } catch {
      // ignore
    }
    setCopied(true);
    onTriggerSnackbar('Copied Compose Canvas waveform snippet');
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Mic className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Audio Waveform &amp; Voice Recorder
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Dynamic M3 bar waveform, record/pause/stop morphing controls, and exportable Compose <span className="font-mono">Canvas</span> code.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="m3-spring-fast m3-spring-press inline-flex items-center gap-1 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          Copy
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div
          className="lg:col-span-6 p-5 rounded-2xl border border-black/10 dark:border-white/10 space-y-5"
          style={{ backgroundColor: scheme.surfaceContainerLow, color: scheme.onSurface }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${state === 'recording' ? 'animate-pulse' : ''}`}
                style={{
                  backgroundColor:
                    state === 'recording'
                      ? scheme.error
                      : state === 'paused'
                        ? scheme.tertiary
                        : scheme.outline,
                }}
              />
              <span className="text-xs font-semibold capitalize">
                {state === 'idle' ? 'Voice Memo Ready' : state}
              </span>
            </div>
            <span className="text-lg font-mono font-bold tabular-nums">
              {formatTime(seconds)}
            </span>
          </div>

          <div
            className="h-24 px-3 rounded-2xl flex items-center justify-between gap-1"
            style={{ backgroundColor: scheme.surfaceContainerLowest }}
          >
            {bars.map((height, i) => (
              <span
                key={i}
                className="flex-1 rounded-full m3-spring-fast"
                style={{
                  height: `${height}%`,
                  backgroundColor:
                    i < 16 ? scheme.primary : scheme.surfaceContainerHighest,
                }}
              />
            ))}
          </div>

          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              aria-label="Stop recording"
              onClick={() => {
                setState('idle');
                setSeconds(0);
                onTriggerSnackbar('Recording saved to drafts');
              }}
              className="m3-spring-fast m3-spring-press w-11 h-11 rounded-full flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: scheme.secondaryContainer,
                color: scheme.onSecondaryContainer,
              }}
            >
              <Square className="w-4 h-4 fill-current" />
            </button>

            <button
              type="button"
              aria-label={state === 'recording' ? 'Pause recording' : 'Start recording'}
              onClick={() => setState((prev) => (prev === 'recording' ? 'paused' : 'recording'))}
              className="m3-spring m3-spring-press h-14 px-6 flex items-center justify-center gap-2 font-semibold text-xs cursor-pointer shadow-sm"
              style={{
                borderRadius: state === 'recording' ? '18px' : '9999px',
                backgroundColor: state === 'recording' ? scheme.errorContainer : scheme.primary,
                color: state === 'recording' ? scheme.onErrorContainer : scheme.onPrimary,
              }}
            >
              {state === 'recording' ? (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  Pause
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  {state === 'paused' ? 'Resume' : 'Record'}
                </>
              )}
            </button>

            <button
              type="button"
              aria-label="Preview playback"
              onClick={() => {
                setState('paused');
                onTriggerSnackbar('Playing waveform preview');
              }}
              className="m3-spring-fast m3-spring-press w-11 h-11 rounded-full flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: scheme.tertiaryContainer,
                color: scheme.onTertiaryContainer,
              }}
            >
              <Play className="w-4 h-4 fill-current" />
            </button>
          </div>
        </div>

        <pre className="lg:col-span-6 p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono overflow-x-auto max-h-72">
          <code>{composeCode}</code>
        </pre>
      </div>
    </section>
  );
}
