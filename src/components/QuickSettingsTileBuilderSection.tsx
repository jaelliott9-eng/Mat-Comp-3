import { useMemo, useState } from 'react';
import {
  Camera,
  Check,
  Copy,
  Flashlight,
  Moon,
  Palette,
  Shield,
  Timer,
  Wifi,
  Zap,
} from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  QS_TILE_PRESETS,
  QsTilePreset,
  generateTileServiceKt,
} from '../utils/studioCreativeSuite';

interface QuickSettingsTileBuilderSectionProps {
  scheme: M3ColorScheme;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

function renderTileIcon(key: QsTilePreset['iconKey']) {
  const cls = 'w-4 h-4 shrink-0';
  switch (key) {
    case 'moon':
      return <Moon className={cls} />;
    case 'bolt':
      return <Zap className={cls} />;
    case 'wifi':
      return <Wifi className={cls} />;
    case 'shield':
      return <Shield className={cls} />;
    case 'palette':
      return <Palette className={cls} />;
    case 'timer':
      return <Timer className={cls} />;
  }
}

export function QuickSettingsTileBuilderSection({
  scheme,
  packageName = 'com.studio.m3.app',
  onTriggerSnackbar,
}: QuickSettingsTileBuilderSectionProps) {
  const [tiles, setTiles] = useState<QsTilePreset[]>(QS_TILE_PRESETS);
  const [selectedId, setSelectedId] = useState<string>(QS_TILE_PRESETS[0].id);
  const [copied, setCopied] = useState(false);

  const selectedTile = tiles.find((t) => t.id === selectedId) ?? tiles[0];

  const handleToggleTile = (id: string) => {
    setSelectedId(id);
    setTiles((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, active: !t.active, subtitle: !t.active ? 'On' : 'Off' }
          : t,
      ),
    );
  };

  const handleRenameSelected = (label: string) => {
    setTiles((prev) =>
      prev.map((t) => (t.id === selectedTile.id ? { ...t, label } : t)),
    );
  };

  const kotlinCode = useMemo(
    () => generateTileServiceKt(selectedTile, packageName),
    [selectedTile, packageName],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(kotlinCode);
      setCopied(true);
      onTriggerSnackbar(`Copied ${selectedTile.label} TileService.kt`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onTriggerSnackbar('Clipboard blocked — select and copy code manually');
    }
  };

  return (
    <section
      aria-labelledby="qs-tile-builder-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2
            id="qs-tile-builder-heading"
            className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100"
          >
            Quick Settings Tile &amp; Lock-Screen Shortcut Builder
          </h2>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
            Toggle Android Quick Settings pills, customize the active tile label, preview lock-screen corner shortcuts, and export TileService Kotlin.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Interactive QS Grid & Lock-Screen Corners */}
        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            {tiles.map((tile) => {
              const isSelected = tile.id === selectedTile.id;
              return (
                <button
                  key={tile.id}
                  type="button"
                  aria-pressed={tile.active}
                  onClick={() => handleToggleTile(tile.id)}
                  className={`h-16 px-3.5 rounded-2xl flex items-center gap-3 text-left transition-colors cursor-pointer border border-black/5 ${
                    isSelected
                      ? 'outline-2 outline-offset-2 outline-neutral-900/40 dark:outline-white/50'
                      : ''
                  }`}
                  style={{
                    backgroundColor: tile.active
                      ? scheme.primary
                      : scheme.surfaceContainerHighest,
                    color: tile.active
                      ? scheme.onPrimary
                      : scheme.onSurface,
                  }}
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: tile.active
                        ? `${scheme.onPrimary}22`
                        : scheme.surfaceContainerLow,
                    }}
                  >
                    {renderTileIcon(tile.iconKey)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{tile.label}</div>
                    <div className="text-[10px] opacity-80 truncate">{tile.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-neutral-500">
                Selected Tile Label
              </span>
              <input
                type="text"
                value={selectedTile.label}
                onChange={(e) => handleRenameSelected(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
              />
            </label>

            {/* Lock-Screen Corner Shortcuts Preview */}
            <div
              className="rounded-xl px-4 py-2.5 flex items-center justify-between border border-black/10"
              style={{
                backgroundColor: scheme.surfaceContainerLow,
                color: scheme.onSurface,
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor: scheme.secondaryContainer,
                    color: scheme.onSecondaryContainer,
                  }}
                >
                  <Flashlight className="w-4 h-4" />
                </span>
                <span className="text-[10px] font-medium opacity-75">Left</span>
              </div>
              <span className="text-[10px] font-mono opacity-60">Lock Screen</span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-medium opacity-75">Right</span>
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor: scheme.primaryContainer,
                    color: scheme.onPrimaryContainer,
                  }}
                >
                  <Camera className="w-4 h-4" />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* TileService.kt Code */}
        <div className="lg:col-span-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-semibold text-neutral-700 dark:text-neutral-300">
              TileService.kt ({selectedTile.label})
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
