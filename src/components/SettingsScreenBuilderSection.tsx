import { useMemo, useState } from 'react';
import { Bell, Check, Cloud, Copy, Moon, Settings2, Trash2, User } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { buildSettingsScreenComposeKt } from '../utils/studioProBundle';

interface SettingsScreenBuilderSectionProps {
  scheme: M3ColorScheme;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

export function SettingsScreenBuilderSection({
  scheme,
  packageName,
  onTriggerSnackbar,
}: SettingsScreenBuilderSectionProps) {
  const [profileName, setProfileName] = useState('Alex Morgan');
  const [notificationsOn, setNotificationsOn] = useState(true);
  const [darkFollowSystem, setDarkFollowSystem] = useState(true);
  const [textScalePct, setTextScalePct] = useState(100);
  const [syncMode, setSyncMode] = useState<'wifi' | 'always' | 'manual'>('wifi');
  const [copied, setCopied] = useState(false);

  const composeKt = useMemo(
    () =>
      buildSettingsScreenComposeKt({
        profileName,
        notificationsOn,
        darkFollowSystem,
        textScalePct,
        syncMode,
        primaryHex: scheme.primary,
        packageName,
      }),
    [profileName, notificationsOn, darkFollowSystem, textScalePct, syncMode, scheme.primary, packageName],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeKt);
    } catch {
      // Ignore clipboard failure
    }
    setCopied(true);
    onTriggerSnackbar('Copied StudioSettingsScreen.kt');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      aria-labelledby="settings-builder-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
          >
            <Settings2 className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="settings-builder-heading"
              className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Android Settings Screen &amp; Switch Matrix Builder
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
              Test profile cards, switches, sliders, radio options, and destructive actions styled with your active palette.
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
          <span>{copied ? 'Copied Kotlin' : 'Copy Kotlin'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Realistic Android Settings Phone Card */}
        <div
          className="lg:col-span-6 rounded-2xl p-4 space-y-3 border border-black/10"
          style={{ backgroundColor: scheme.surfaceContainerLow, color: scheme.onSurface }}
        >
          <div
            className="rounded-xl p-3 flex items-center gap-3"
            style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
          >
            <span
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              <User className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold truncate">{profileName || 'Alex Morgan'}</div>
              <div className="text-[11px] opacity-80 truncate">Theme Studio Cloud · Active</div>
            </div>
          </div>

          <div
            className="rounded-xl divide-y divide-black/10 overflow-hidden"
            style={{ backgroundColor: scheme.surface }}
          >
            <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <Bell className="w-4 h-4 shrink-0" style={{ color: scheme.primary }} />
                <div className="min-w-0">
                  <div className="text-xs font-semibold">Push Notifications</div>
                  <div className="text-[10px] opacity-70">Theme updates &amp; reminders</div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-label="Toggle push notifications"
                aria-checked={notificationsOn}
                onClick={() => setNotificationsOn((v) => !v)}
                className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 flex items-center"
                style={{
                  backgroundColor: notificationsOn ? scheme.primary : scheme.surfaceContainerHighest,
                  justifyContent: notificationsOn ? 'flex-end' : 'flex-start',
                }}
              >
                <span
                  className="w-5 h-5 rounded-full shadow-xs"
                  style={{ backgroundColor: notificationsOn ? scheme.onPrimary : scheme.outline }}
                />
              </button>
            </div>

            <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <Moon className="w-4 h-4 shrink-0" style={{ color: scheme.primary }} />
                <div className="min-w-0">
                  <div className="text-xs font-semibold">Follow System Dark Mode</div>
                  <div className="text-[10px] opacity-70">Switch palette automatically at dusk</div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-label="Toggle follow system dark mode"
                aria-checked={darkFollowSystem}
                onClick={() => setDarkFollowSystem((v) => !v)}
                className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 flex items-center"
                style={{
                  backgroundColor: darkFollowSystem ? scheme.primary : scheme.surfaceContainerHighest,
                  justifyContent: darkFollowSystem ? 'flex-end' : 'flex-start',
                }}
              >
                <span
                  className="w-5 h-5 rounded-full shadow-xs"
                  style={{ backgroundColor: darkFollowSystem ? scheme.onPrimary : scheme.outline }}
                />
              </button>
            </div>

            <div className="px-3.5 py-2.5 space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span>Text Display Scale</span>
                <span className="font-mono">{textScalePct}%</span>
              </div>
              <input
                type="range"
                aria-label="Settings text display scale"
                min={85}
                max={130}
                value={textScalePct}
                onChange={(e) => setTextScalePct(Number(e.target.value))}
                className="w-full"
                style={{ accentColor: scheme.primary }}
              />
            </div>

            <div className="px-3.5 py-2.5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Cloud className="w-4 h-4" style={{ color: scheme.primary }} />
                <span>Cloud Sync Policy</span>
              </div>
              <div className="flex gap-1.5">
                {(['wifi', 'always', 'manual'] as const).map((m) => {
                  const active = syncMode === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setSyncMode(m)}
                      className="flex-1 h-7 rounded-lg text-[11px] font-medium capitalize cursor-pointer border"
                      style={
                        active
                          ? { backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer, borderColor: 'transparent' }
                          : { backgroundColor: 'transparent', color: scheme.onSurfaceVariant, borderColor: scheme.outlineVariant }
                      }
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onTriggerSnackbar('Destructive action preview clicked')}
            className="w-full h-9 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: scheme.errorContainer, color: scheme.onErrorContainer }}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Reset Local Theme Cache</span>
          </button>
        </div>

        {/* Controls + Compose output */}
        <div className="lg:col-span-6 space-y-3">
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
              Profile Display Name
            </span>
            <input
              type="text"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-xs"
            />
          </label>

          <pre className="rounded-xl bg-neutral-950 text-neutral-100 p-3.5 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-64">
            <code>{composeKt}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
