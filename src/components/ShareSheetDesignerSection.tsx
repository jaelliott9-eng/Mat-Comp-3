import { useMemo, useState } from 'react';
import { Check, Copy, Link2, Mail, MessageSquare, Share2, Download } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { SheetDetent, buildShareSheetComposeKt } from '../utils/studioMotionAndSuite';

interface ShareSheetDesignerSectionProps {
  scheme: M3ColorScheme;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

const CONTACTS = [
  { initials: 'EV', name: 'Elena' },
  { initials: 'MK', name: 'Marcus' },
  { initials: 'AR', name: 'Aria' },
  { initials: 'JN', name: 'Jordan' },
];

export function ShareSheetDesignerSection({
  scheme,
  packageName,
  onTriggerSnackbar,
}: ShareSheetDesignerSectionProps) {
  const [title, setTitle] = useState('Share Studio Theme');
  const [detent, setDetent] = useState<SheetDetent>('half');
  const [cornerRadiusDp, setCornerRadiusDp] = useState(28);
  const [scrimAlpha, setScrimAlpha] = useState(0.42);
  const [copied, setCopied] = useState(false);

  const composeCode = useMemo(
    () => buildShareSheetComposeKt(title, cornerRadiusDp, scrimAlpha, detent, packageName),
    [title, cornerRadiusDp, scrimAlpha, detent, packageName],
  );

  const sheetHeightClass =
    detent === 'peek' ? 'h-36' : detent === 'half' ? 'h-60' : 'h-80';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeCode);
    } catch {
      // Clipboard may be restricted
    }
    setCopied(true);
    onTriggerSnackbar('Copied ModalBottomSheet Kotlin code');
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Share2 className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Android Share Sheet &amp; Bottom Sheet Designer
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Test drag handles, detent heights, scrim opacity, and pinned share actions with <span className="font-mono">ModalBottomSheet</span> export.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="m3-spring-fast m3-spring-press inline-flex items-center gap-1.5 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy Compose'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Interactive Modal Scrim & Sheet Preview */}
        <div
          className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 min-h-[340px] flex flex-col justify-end"
          style={{ backgroundColor: scheme.surface }}
        >
          <div
            className="absolute inset-0 m3-effects pointer-events-none"
            style={{ backgroundColor: `rgba(0, 0, 0, ${scrimAlpha})` }}
          />
          <div className="relative z-10 p-4 text-[11px] font-medium text-white/80 mb-auto">
            Underlying app canvas (scrim {(scrimAlpha * 100).toFixed(0)}%)
          </div>

          <div
            className={`relative z-10 w-full p-4 pt-3 flex flex-col gap-3 shadow-2xl overflow-hidden m3-spring ${sheetHeightClass}`}
            style={{
              backgroundColor: scheme.surfaceContainerLow,
              color: scheme.onSurface,
              borderTopLeftRadius: `${cornerRadiusDp}px`,
              borderTopRightRadius: `${cornerRadiusDp}px`,
            }}
          >
            <div
              className="w-10 h-1 rounded-full mx-auto opacity-45 shrink-0"
              style={{ backgroundColor: scheme.onSurfaceVariant }}
            />
            <div className="flex items-center justify-between gap-2 shrink-0">
              <span className="text-sm font-semibold truncate">{title}</span>
              <span className="text-[10px] font-mono uppercase opacity-65">{detent}</span>
            </div>

            {/* Direct Share Contacts */}
            <div className="grid grid-cols-4 gap-2 shrink-0">
              {CONTACTS.map((c) => (
                <button
                  key={c.initials}
                  type="button"
                  onClick={() => onTriggerSnackbar(`Shared theme link with ${c.name}`)}
                  className="m3-spring-fast m3-spring-press flex flex-col items-center gap-1 p-1.5 rounded-xl hover:bg-black/5 cursor-pointer"
                >
                  <span
                    className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{
                      backgroundColor: scheme.primaryContainer,
                      color: scheme.onPrimaryContainer,
                    }}
                  >
                    {c.initials}
                  </span>
                  <span className="text-[10px] font-medium truncate">{c.name}</span>
                </button>
              ))}
            </div>

            {/* Action Grid */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              {[
                { label: 'Copy Link', icon: Link2 },
                { label: 'Send Email', icon: Mail },
                { label: 'Message', icon: MessageSquare },
                { label: 'Export ZIP', icon: Download },
              ].map((act) => {
                const Icon = act.icon;
                return (
                  <button
                    key={act.label}
                    type="button"
                    onClick={() => onTriggerSnackbar(`Sheet action: ${act.label}`)}
                    className="m3-spring-fast m3-spring-press flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium cursor-pointer"
                    style={{ backgroundColor: scheme.surfaceContainerHigh }}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" style={{ color: scheme.primary }} />
                    <span className="truncate">{act.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Controls + Code */}
        <div className="lg:col-span-6 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1 sm:col-span-2">
              <span className="font-medium text-neutral-600 dark:text-neutral-400">Sheet Header</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
              />
            </label>

            <div className="space-y-1 sm:col-span-2">
              <span className="font-medium text-neutral-600 dark:text-neutral-400">Detent Height</span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['peek', 'half', 'expanded'] as SheetDetent[]).map((d) => {
                  const active = detent === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setDetent(d)}
                      className={`m3-spring-fast m3-spring-press h-8 text-xs font-medium rounded-lg border capitalize cursor-pointer ${
                        active
                          ? 'border-transparent'
                          : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                      }`}
                      style={active ? { backgroundColor: scheme.primary, color: scheme.onPrimary } : undefined}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="font-medium text-neutral-600 dark:text-neutral-400">Top Radius</span>
                <span className="font-mono tabular-nums">{cornerRadiusDp}dp</span>
              </div>
              <input
                type="range"
                min={12}
                max={40}
                step={2}
                value={cornerRadiusDp}
                onChange={(e) => setCornerRadiusDp(Number(e.target.value))}
                className="w-full cursor-pointer"
                style={{ accentColor: scheme.primary }}
              />
            </label>

            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="font-medium text-neutral-600 dark:text-neutral-400">Scrim Alpha</span>
                <span className="font-mono tabular-nums">{Math.round(scrimAlpha * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.8}
                step={0.04}
                value={scrimAlpha}
                onChange={(e) => setScrimAlpha(Number(e.target.value))}
                className="w-full cursor-pointer"
                style={{ accentColor: scheme.primary }}
              />
            </label>
          </div>

          <pre className="p-3 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono overflow-x-auto max-h-48">
            <code>{composeCode}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
