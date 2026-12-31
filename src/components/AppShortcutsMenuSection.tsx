import { useMemo, useState } from 'react';
import { Download, Menu, Plus, Search, Sparkles } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { AppShortcutEntry, buildShortcutsXml } from '../utils/studioProBundle';

interface AppShortcutsMenuSectionProps {
  scheme: M3ColorScheme;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

const DEFAULT_SHORTCUTS: AppShortcutEntry[] = [
  { id: 'new_theme', shortLabel: 'New Theme', longLabel: 'Create New Theme', actionRoute: '/new', enabled: true },
  { id: 'scan_qr', shortLabel: 'Scan QR', longLabel: 'Import Theme QR', actionRoute: '/scan', enabled: true },
  { id: 'presets', shortLabel: 'Presets', longLabel: 'Browse Mood Packs', actionRoute: '/packs', enabled: true },
  { id: 'export', shortLabel: 'Export ZIP', longLabel: 'Export Theme Package', actionRoute: '/export', enabled: false },
];

export function AppShortcutsMenuSection({
  scheme,
  packageName = 'com.example.studio',
  onTriggerSnackbar,
}: AppShortcutsMenuSectionProps) {
  const [items, setItems] = useState<AppShortcutEntry[]>(DEFAULT_SHORTCUTS);

  const xml = useMemo(
    () => buildShortcutsXml(packageName, items),
    [packageName, items],
  );

  const toggleItem = (id: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, enabled: !it.enabled } : it)));
  };

  const handleDownload = () => {
    const blob = new Blob([xml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'shortcuts.xml';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onTriggerSnackbar('Downloaded res/xml/shortcuts.xml');
  };

  const activeItems = items.filter((i) => i.enabled);
  const icons = [Sparkles, Search, Plus, Menu];

  return (
    <section
      aria-labelledby="shortcuts-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: scheme.tertiaryContainer, color: scheme.onTertiaryContainer }}
          >
            <Menu className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="shortcuts-heading"
              className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100"
            >
              App Icon Long-Press Shortcut Menu (shortcuts.xml)
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
              Customize launcher popup actions matched to your active palette and export a valid Android shortcuts.xml file.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg cursor-pointer self-start sm:self-center shrink-0"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download shortcuts.xml</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Popup Launcher Preview */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-2xl bg-neutral-100 dark:bg-neutral-950 p-6 gap-3">
          <div
            className="w-full max-w-[230px] rounded-2xl overflow-hidden shadow-lg border border-black/10 divide-y divide-black/10"
            style={{ backgroundColor: scheme.surfaceContainerHigh, color: scheme.onSurface }}
          >
            {activeItems.length === 0 ? (
              <div className="p-4 text-xs text-center opacity-60">Enable at least one shortcut</div>
            ) : (
              activeItems.map((it, idx) => {
                const Icon = icons[idx % icons.length];
                return (
                  <div key={it.id} className="px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-medium">
                    <span
                      className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <span className="truncate">{it.longLabel}</span>
                  </div>
                );
              })
            )}
          </div>

          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-md font-display font-bold text-sm"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            M3
          </div>
        </div>

        {/* Toggle rows + XML preview */}
        <div className="lg:col-span-7 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {items.map((it) => (
              <label
                key={it.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-950/40 text-xs cursor-pointer"
              >
                <span className="font-medium truncate">{it.shortLabel}</span>
                <input
                  type="checkbox"
                  checked={it.enabled}
                  onChange={() => toggleItem(it.id)}
                />
              </label>
            ))}
          </div>

          <pre className="rounded-xl bg-neutral-950 text-neutral-100 p-3.5 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-48">
            <code>{xml}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
