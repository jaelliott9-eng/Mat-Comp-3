import { useMemo, useState } from 'react';
import { Check, Copy, FolderOpen } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  BadgeDisplayStyle,
  FolderBackdropStyle,
  buildFolderBadgeComposeKt,
} from '../utils/studioRemixPack';

interface FolderBadgeStylerSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

const SAMPLE_FOLDER_APPS = [
  { label: 'Phone', glyph: 'Ph', badge: 2 },
  { label: 'Mail', glyph: 'Ml', badge: 9 },
  { label: 'Chat', glyph: 'Ch', badge: 4 },
  { label: 'Notes', glyph: 'Nt', badge: 0 },
  { label: 'Tasks', glyph: 'Tk', badge: 3 },
  { label: 'Drive', glyph: 'Dr', badge: 0 },
  { label: 'Clock', glyph: 'Ck', badge: 0 },
  { label: 'Files', glyph: 'Fl', badge: 1 },
];

export function FolderBadgeStylerSection({
  scheme,
  onTriggerSnackbar,
}: FolderBadgeStylerSectionProps) {
  const [folderTitle, setFolderTitle] = useState('Essentials');
  const [backdrop, setBackdrop] = useState<FolderBackdropStyle>('frosted');
  const [cornerRadiusDp, setCornerRadiusDp] = useState(28);
  const [columns, setColumns] = useState<3 | 4>(4);
  const [badgeStyle, setBadgeStyle] = useState<BadgeDisplayStyle>('counter');
  const [unreadCount, setUnreadCount] = useState(9);
  const [titleCenter, setTitleCenter] = useState(false);
  const [copied, setCopied] = useState(false);

  const kotlinCode = useMemo(
    () =>
      buildFolderBadgeComposeKt({
        folderTitle,
        backdrop,
        cornerRadiusDp,
        columns,
        badgeStyle,
        unreadCount,
        containerHex: scheme.surfaceContainerHigh,
        badgeHex: scheme.error,
      }),
    [folderTitle, backdrop, cornerRadiusDp, columns, badgeStyle, unreadCount, scheme.surfaceContainerHigh, scheme.error],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(kotlinCode);
      setCopied(true);
      onTriggerSnackbar('Copied Folder & Badge Compose Kotlin');
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      onTriggerSnackbar('Clipboard blocked');
    }
  };

  const folderBg =
    backdrop === 'frosted'
      ? `${scheme.surfaceContainerHigh}b8`
      : backdrop === 'tonal'
        ? scheme.primaryContainer
        : backdrop === 'outlined'
          ? `${scheme.surface}cc`
          : scheme.surfaceContainerHighest;

  const visibleApps = columns === 3 ? SAMPLE_FOLDER_APPS.slice(0, 6) : SAMPLE_FOLDER_APPS;

  return (
    <section
      aria-labelledby="folder-badge-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <FolderOpen className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2
              id="folder-badge-heading"
              className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Folder &amp; Notification Badge Styler
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Style expanded app folders (frosted, tonal, outlined, or solid), icon grid density, and unread dot/counter/pill badges.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Live Folder Stage */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-2xl p-6 border border-neutral-200 dark:border-neutral-800 min-h-[290px]"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 25%, ${scheme.primary}55, transparent 60%), radial-gradient(circle at 80% 80%, ${scheme.tertiary}55, transparent 58%), linear-gradient(155deg, ${scheme.surfaceContainerLow}, ${scheme.surfaceContainerHigh})`,
          }}
        >
          <div
            className={`w-full max-w-[300px] p-4 space-y-4 shadow-lg transition-all ${
              backdrop === 'frosted' ? 'backdrop-blur-md border border-white/25' : ''
            } ${backdrop === 'outlined' ? 'border-2' : ''}`}
            style={{
              backgroundColor: folderBg,
              borderRadius: `${cornerRadiusDp}px`,
              borderColor: backdrop === 'outlined' ? scheme.outline : undefined,
              color: backdrop === 'tonal' ? scheme.onPrimaryContainer : scheme.onSurface,
            }}
          >
            <div className={`flex items-center gap-2 ${titleCenter ? 'justify-center' : 'justify-between'}`}>
              <span className="font-display text-sm font-bold truncate">
                {folderTitle || 'Essentials'}
              </span>
              {!titleCenter && (
                <span
                  className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                  style={{ backgroundColor: scheme.error, color: scheme.onError }}
                >
                  {badgeStyle === 'dot' ? '•' : badgeStyle === 'pill' ? `${unreadCount} new` : unreadCount}
                </span>
              )}
            </div>

            <div className={`grid gap-3 ${columns === 3 ? 'grid-cols-3' : 'grid-cols-4'}`}>
              {visibleApps.map((app, idx) => {
                const showBadge = idx === 1 ? unreadCount > 0 : app.badge > 0;
                const count = idx === 1 ? unreadCount : app.badge;
                return (
                  <div key={app.label} className="flex flex-col items-center gap-1">
                    <div
                      className="relative w-11 h-11 rounded-2xl flex items-center justify-center text-xs font-bold shadow-xs"
                      style={{
                        backgroundColor: backdrop === 'tonal' ? scheme.surface : scheme.primaryContainer,
                        color: backdrop === 'tonal' ? scheme.onSurface : scheme.onPrimaryContainer,
                      }}
                    >
                      {app.glyph}
                      {showBadge && (
                        <span
                          className={`absolute -top-1 -right-1 flex items-center justify-center font-bold shadow-xs ${
                            badgeStyle === 'dot'
                              ? 'w-3 h-3 rounded-full'
                              : badgeStyle === 'pill'
                                ? 'px-1.5 h-4 rounded-full text-[9px]'
                                : 'min-w-[16px] h-4 px-1 rounded-full text-[9px]'
                          }`}
                          style={{ backgroundColor: scheme.error, color: scheme.onError }}
                        >
                          {badgeStyle === 'dot' ? '' : badgeStyle === 'pill' ? `${count}!` : count}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] font-medium truncate max-w-full">
                      {app.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Controls & Kotlin Output */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-neutral-500 font-medium">Folder Title</span>
              <input
                type="text"
                value={folderTitle}
                onChange={(e) => setFolderTitle(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
              />
            </label>
            <div className="space-y-1">
              <span className="block text-neutral-500 font-medium">Backdrop Style</span>
              <div className="flex flex-wrap gap-1.5">
                {(['frosted', 'tonal', 'outlined', 'solid'] as FolderBackdropStyle[]).map((b) => (
                  <button
                    key={b}
                    type="button"
                    aria-pressed={backdrop === b}
                    onClick={() => setBackdrop(b)}
                    className={`px-2.5 h-8 rounded-md border capitalize cursor-pointer ${
                      backdrop === b ? 'border-transparent font-semibold' : 'border-neutral-200 dark:border-neutral-700'
                    }`}
                    style={
                      backdrop === b ? { backgroundColor: scheme.primary, color: scheme.onPrimary } : undefined
                    }
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="text-neutral-500">Corner Radius</span>
                <span className="font-mono font-semibold">{cornerRadiusDp}dp</span>
              </div>
              <input
                type="range"
                min={12}
                max={38}
                value={cornerRadiusDp}
                onChange={(e) => setCornerRadiusDp(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="text-neutral-500">Unread Count</span>
                <span className="font-mono font-semibold">{unreadCount}</span>
              </div>
              <input
                type="range"
                min={1}
                max={99}
                value={unreadCount}
                onChange={(e) => setUnreadCount(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </label>
            <div className="space-y-1">
              <span className="block text-neutral-500">Badge Style</span>
              <div className="flex gap-1.5">
                {(['dot', 'counter', 'pill'] as BadgeDisplayStyle[]).map((bs) => (
                  <button
                    key={bs}
                    type="button"
                    aria-pressed={badgeStyle === bs}
                    onClick={() => setBadgeStyle(bs)}
                    className={`flex-1 h-7 rounded-md border capitalize text-[11px] cursor-pointer ${
                      badgeStyle === bs ? 'border-transparent font-semibold' : 'border-neutral-200 dark:border-neutral-700'
                    }`}
                    style={
                      badgeStyle === bs
                        ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }
                        : undefined
                    }
                  >
                    {bs}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={columns === 3}
                onChange={(e) => setColumns(e.target.checked ? 3 : 4)}
                className="w-4 h-4 rounded"
              />
              Compact 3-column grid
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={titleCenter}
                onChange={(e) => setTitleCenter(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              Center folder title
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-neutral-600 dark:text-neutral-300">
                StudioAppFolder.kt
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy Kotlin'}
              </button>
            </div>
            <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-56">
              <code>{kotlinCode}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
