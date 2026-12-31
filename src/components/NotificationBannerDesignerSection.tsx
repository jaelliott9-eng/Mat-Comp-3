import { useMemo, useState } from 'react';
import { Bell, Check, Copy, Music, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  NotificationTemplateId,
  generateNotificationCompatKt,
} from '../utils/studioCreativeSuite';

interface NotificationBannerDesignerSectionProps {
  scheme: M3ColorScheme;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

const TEMPLATES: { id: NotificationTemplateId; label: string }[] = [
  { id: 'message', label: 'Heads-Up Message' },
  { id: 'media', label: 'Media Playback' },
  { id: 'progress', label: 'Live Progress' },
];

export function NotificationBannerDesignerSection({
  scheme,
  packageName = 'com.studio.m3.app',
  onTriggerSnackbar,
}: NotificationBannerDesignerSectionProps) {
  const [template, setTemplate] = useState<NotificationTemplateId>('message');
  const [title, setTitle] = useState('Maya Lin');
  const [body, setBody] = useState('Shared the updated Material You icon sheet for review.');
  const [progress, setProgress] = useState(64);
  const [isPlaying, setIsPlaying] = useState(true);
  const [copied, setCopied] = useState(false);

  const handleSelectTemplate = (next: NotificationTemplateId) => {
    setTemplate(next);
    if (next === 'message') {
      setTitle('Maya Lin');
      setBody('Shared the updated Material You icon sheet for review.');
    } else if (next === 'media') {
      setTitle('Midnight Echoes');
      setBody('Analog Skyline · Album Preview');
    } else {
      setTitle('Downloading Theme Pack');
      setBody('64% · 12 MB remaining');
    }
  };

  const kotlinCode = useMemo(
    () =>
      generateNotificationCompatKt({
        template,
        title,
        body: template === 'progress' ? `${progress}% · Syncing assets` : body,
        progress,
        accentHex: scheme.primary,
        packageName,
      }),
    [template, title, body, progress, scheme.primary, packageName],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(kotlinCode);
      setCopied(true);
      onTriggerSnackbar('Copied NotificationCompat.Builder Kotlin');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onTriggerSnackbar('Clipboard blocked — select and copy code manually');
    }
  };

  return (
    <section
      aria-labelledby="notification-designer-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2
            id="notification-designer-heading"
            className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100"
          >
            Rich Notification &amp; Live Progress Designer
          </h2>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
            Preview heads-up messages, media cards, and ongoing progress notifications styled with your active color tokens.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TEMPLATES.map((t) => {
            const active = template === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectTemplate(t.id)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                  active
                    ? 'border-transparent'
                    : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                }`}
                style={
                  active
                    ? { backgroundColor: scheme.primary, color: scheme.onPrimary }
                    : undefined
                }
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Controls + Live Preview */}
        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-neutral-500">Title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-neutral-500">
                {template === 'progress' ? `Progress (${progress}%)` : 'Message / Subtitle'}
              </span>
              {template === 'progress' ? (
                <div className="h-9 flex items-center">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                    aria-label="Notification progress percentage"
                  />
                </div>
              ) : (
                <input
                  type="text"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
                />
              )}
            </label>
          </div>

          {/* Android Notification Card */}
          <div
            data-testid="notification-preview-card"
            className="rounded-3xl p-4 border border-black/10 shadow-sm space-y-3"
            style={{
              backgroundColor: scheme.surfaceContainerHigh,
              color: scheme.onSurface,
            }}
          >
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: scheme.primaryContainer,
                  color: scheme.onPrimaryContainer,
                }}
              >
                {template === 'media' ? (
                  <Music className="w-5 h-5" />
                ) : (
                  <Bell className="w-5 h-5" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 text-[10px] opacity-75">
                  <span className="font-mono uppercase tracking-wide">Studio App · now</span>
                  <span>{template === 'progress' ? 'Ongoing' : 'High'}</span>
                </div>
                <div className="text-sm font-semibold truncate mt-0.5">{title || 'Untitled'}</div>
                <div className="text-xs opacity-85 mt-0.5 leading-snug">
                  {template === 'progress' ? `${progress}% complete · Syncing theme assets` : body}
                </div>
              </div>
            </div>

            {template === 'message' && (
              <div className="flex items-center gap-2 pl-13">
                <span
                  className="px-3 py-1 rounded-full text-xs font-semibold"
                  style={{
                    backgroundColor: scheme.primary,
                    color: scheme.onPrimary,
                  }}
                >
                  Reply
                </span>
                <span
                  className="px-3 py-1 rounded-full text-xs font-medium"
                  style={{
                    backgroundColor: scheme.surfaceContainerHighest,
                    color: scheme.onSurface,
                  }}
                >
                  Mark read
                </span>
              </div>
            )}

            {template === 'media' && (
              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous track"
                    className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                    style={{ backgroundColor: scheme.surfaceContainerHighest }}
                  >
                    <SkipBack className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    onClick={() => setIsPlaying((v) => !v)}
                    className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
                    style={{
                      backgroundColor: scheme.primary,
                      color: scheme.onPrimary,
                    }}
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </button>
                  <button
                    type="button"
                    aria-label="Next track"
                    className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                    style={{ backgroundColor: scheme.surfaceContainerHighest }}
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div
                  className="flex-1 h-1.5 rounded-full overflow-hidden"
                  style={{ backgroundColor: scheme.surfaceContainerHighest }}
                >
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: isPlaying ? '62%' : '45%',
                      backgroundColor: scheme.primary,
                    }}
                  />
                </div>
              </div>
            )}

            {template === 'progress' && (
              <div
                className="w-full h-2 rounded-full overflow-hidden"
                style={{ backgroundColor: scheme.surfaceContainerHighest }}
              >
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${progress}%`,
                    backgroundColor: scheme.primary,
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Kotlin Code Output */}
        <div className="lg:col-span-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-semibold text-neutral-700 dark:text-neutral-300">
              NotificationCompat.Builder (Kotlin)
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Kotlin'}
            </button>
          </div>
          <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-72">
            <code>{kotlinCode}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
