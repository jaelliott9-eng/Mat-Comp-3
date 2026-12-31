import { useMemo, useState } from 'react';
import { Check, Copy, Download, Volume2 } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  SOUND_CUES,
  SOUND_MOODS,
  SoundCueId,
  SoundMoodId,
  encodeMonoWavBytes,
  generateSoundPoolKotlinCode,
  synthesizeUiCueSamples,
} from '../utils/studioCreativeSuite';

interface UiSoundDesignerSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

export function UiSoundDesignerSection({ scheme, onTriggerSnackbar }: UiSoundDesignerSectionProps) {
  const [mood, setMood] = useState<SoundMoodId>('minimal');
  const [lastCue, setLastCue] = useState<SoundCueId | null>(null);
  const [copied, setCopied] = useState(false);

  const kotlinCode = useMemo(() => generateSoundPoolKotlinCode(mood), [mood]);

  const playCue = (cue: SoundCueId) => {
    setLastCue(cue);
    try {
      const sampleRate = 22050;
      const samples = synthesizeUiCueSamples(cue, mood, sampleRate);
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const buffer = ctx.createBuffer(1, samples.length, sampleRate);
        buffer.getChannelData(0).set(samples);
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(ctx.destination);
        src.start();
        window.setTimeout(() => void ctx.close(), Math.ceil((samples.length / sampleRate) * 1000) + 120);
      }
    } catch {
      // Ignore audio playback failure in restricted/headless contexts
    }
    onTriggerSnackbar(`Played "${cue}" cue (${mood})`);
  };

  const downloadWav = (cue: SoundCueId) => {
    const sampleRate = 22050;
    const samples = synthesizeUiCueSamples(cue, mood, sampleRate);
    const wavBytes = encodeMonoWavBytes(samples, sampleRate);
    const buffer = wavBytes.buffer.slice(wavBytes.byteOffset, wavBytes.byteOffset + wavBytes.byteLength) as ArrayBuffer;
    const blob = new Blob([buffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ui_${cue}.wav`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onTriggerSnackbar(`Downloaded ui_${cue}.wav (22kHz PCM)`);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(kotlinCode);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar('Copied Android SoundPool Kotlin helper');
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      aria-label="UI Sound and Chime Designer"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <Volume2 className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
              UI Sound &amp; Chime Designer
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Synthesize matching tap, toggle, success, and notification cues, download <span className="font-mono">.wav</span> files for <span className="font-mono">res/raw/</span>, and copy Android <span className="font-mono">SoundPool</span> code.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy SoundPool'}
        </button>
      </div>

      {/* Mood Selector */}
      <div className="flex flex-wrap gap-2">
        {SOUND_MOODS.map((m) => {
          const active = mood === m.id;
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={active}
              onClick={() => setMood(m.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                active ? 'border-transparent font-semibold' : 'border-neutral-200 dark:border-neutral-700'
              }`}
              style={
                active ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer } : undefined
              }
            >
              {m.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-6 grid grid-cols-2 gap-2.5">
          {SOUND_CUES.map((c) => {
            const active = lastCue === c.id;
            return (
              <div
                key={c.id}
                className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/70 p-3 flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">{c.label}</div>
                  <div className="text-[10px] font-mono text-neutral-500">
                    {Math.round(c.durationSec * 1000)}ms · ui_{c.id}.wav
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => playCue(c.id)}
                    className="flex-1 h-8 rounded-lg text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                    style={
                      active
                        ? { backgroundColor: scheme.primary, color: scheme.onPrimary }
                        : { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }
                    }
                  >
                    <Volume2 className="w-3 h-3" /> Play
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadWav(c.id)}
                    aria-label={`Download ui_${c.id}.wav`}
                    className="h-8 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <pre className="lg:col-span-6 p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-72">
          <code>{kotlinCode}</code>
        </pre>
      </div>
    </section>
  );
}
