import { useMemo, useState } from 'react';
import { Download, Grid2x2, LayoutGrid, Search, Clock } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  DEFAULT_HOMESCREEN_APPS,
  HomescreenAppItem,
  buildHomescreenSetupJson,
} from '../utils/studioCreativeSuite';

interface HomescreenSetupPlannerSectionProps {
  scheme: M3ColorScheme;
  seedHex?: string;
  onTriggerSnackbar: (msg: string) => void;
}

type WallpaperStyleId = 'tonal' | 'mesh' | 'obsidian';

export function HomescreenSetupPlannerSection({
  scheme,
  seedHex = '#6750A4',
  onTriggerSnackbar,
}: HomescreenSetupPlannerSectionProps) {
  const [gridColumns, setGridColumns] = useState<4 | 5>(4);
  const [showClockWidget, setShowClockWidget] = useState(true);
  const [showSearchBar, setShowSearchBar] = useState(true);
  const [wallpaperStyle, setWallpaperStyle] = useState<WallpaperStyleId>('mesh');
  const [apps, setApps] = useState<HomescreenAppItem[]>(DEFAULT_HOMESCREEN_APPS);
  const [editingId, setEditingId] = useState<string | null>(null);

  const setupJson = useMemo(
    () =>
      buildHomescreenSetupJson({
        gridColumns,
        showClockWidget,
        showSearchBar,
        wallpaperStyle,
        seedHex,
        apps,
      }),
    [gridColumns, showClockWidget, showSearchBar, wallpaperStyle, seedHex, apps],
  );

  const handleRename = (id: string, label: string) => {
    setApps((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, label, glyph: label.trim().slice(0, 2) || item.glyph }
          : item,
      ),
    );
  };

  const handleDownloadJson = () => {
    const blob = new Blob([setupJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `homescreen-setup-${gridColumns}col.json`;
    a.click();
    URL.revokeObjectURL(url);
    onTriggerSnackbar(`Downloaded homescreen-setup-${gridColumns}col.json`);
  };

  const wallpaperClass =
    wallpaperStyle === 'obsidian'
      ? 'bg-neutral-950'
      : wallpaperStyle === 'tonal'
        ? ''
        : '';

  const wallpaperStyleObj =
    wallpaperStyle === 'mesh'
      ? {
          backgroundImage: `radial-gradient(circle at 20% 20%, ${scheme.primary}55, transparent 58%), radial-gradient(circle at 82% 72%, ${scheme.tertiary}55, transparent 55%), linear-gradient(150deg, ${scheme.surfaceContainerHigh}, ${scheme.surfaceContainerLowest})`,
        }
      : wallpaperStyle === 'tonal'
        ? {
            backgroundImage: `linear-gradient(165deg, ${scheme.primaryContainer}, ${scheme.secondaryContainer})`,
          }
        : undefined;

  const visibleGridApps = gridColumns === 5 ? [...apps, { id: 'files', label: 'Files', glyph: 'Fi' }, { id: 'clock', label: 'Clock', glyph: 'Ck' }] : apps;

  return (
    <section
      aria-labelledby="homescreen-planner-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2
            id="homescreen-planner-heading"
            className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100"
          >
            Full Homescreen Setup Planner
          </h2>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
            Plan your grid layout, clock widget, search pill, and themed icon labels, then export a setup JSON.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadJson}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-lg text-xs font-semibold cursor-pointer shrink-0"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          <Download className="w-3.5 h-3.5" />
          Download Setup JSON
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <div className="lg:col-span-5 space-y-4">
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wide text-neutral-500 mb-2">
              Grid Columns
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={gridColumns === 4}
                onClick={() => setGridColumns(4)}
                className={`h-9 px-3 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  gridColumns === 4
                    ? 'border-transparent'
                    : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                }`}
                style={
                  gridColumns === 4
                    ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }
                    : undefined
                }
              >
                <Grid2x2 className="w-3.5 h-3.5" />
                4 × 5 Grid
              </button>
              <button
                type="button"
                aria-pressed={gridColumns === 5}
                onClick={() => setGridColumns(5)}
                className={`h-9 px-3 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  gridColumns === 5
                    ? 'border-transparent'
                    : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                }`}
                style={
                  gridColumns === 5
                    ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }
                    : undefined
                }
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                5 × 6 Grid
              </button>
            </div>
          </div>

          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wide text-neutral-500 mb-2">
              Wallpaper Canvas
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'mesh', label: 'Mesh Glow' },
                  { id: 'tonal', label: 'Tonal Wash' },
                  { id: 'obsidian', label: 'Obsidian' },
                ] as { id: WallpaperStyleId; label: string }[]
              ).map((bg) => {
                const active = wallpaperStyle === bg.id;
                return (
                  <button
                    key={bg.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setWallpaperStyle(bg.id)}
                    className={`h-8 rounded-lg border text-xs font-medium cursor-pointer ${
                      active
                        ? 'border-transparent'
                        : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                    }`}
                    style={
                      active
                        ? { backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer }
                        : undefined
                    }
                  >
                    {bg.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-1 text-xs text-neutral-700 dark:text-neutral-300">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showClockWidget}
                onChange={(e) => setShowClockWidget(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              Clock Widget
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showSearchBar}
                onChange={(e) => setShowSearchBar(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              Search Bar
            </label>
          </div>

          <div className="space-y-1.5">
            <span className="block text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
              Click an icon label on the preview to rename
            </span>
            <pre className="p-3 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono overflow-x-auto max-h-40">
              <code>{setupJson}</code>
            </pre>
          </div>
        </div>

        {/* Live Android Homescreen Canvas */}
        <div className="lg:col-span-7 flex justify-center">
          <div
            data-testid="homescreen-planner-canvas"
            className={`w-full max-w-[336px] rounded-[2rem] border-4 border-neutral-900 dark:border-neutral-700 p-4 flex flex-col justify-between min-h-[420px] shadow-md ${wallpaperClass}`}
            style={wallpaperStyleObj}
          >
            <div className="space-y-4">
              {/* Status Bar */}
              <div
                className="flex items-center justify-between text-[10px] font-mono px-1"
                style={{
                  color: wallpaperStyle === 'obsidian' ? '#e5e7eb' : scheme.onSurface,
                }}
              >
                <span>09:41</span>
                <span>5G · 92%</span>
              </div>

              {/* Clock Widget */}
              {showClockWidget && (
                <div
                  className="rounded-2xl px-4 py-3.5 flex items-center justify-between border border-black/10"
                  style={{
                    backgroundColor: `${scheme.surfaceContainerHigh}dd`,
                    color: scheme.onSurface,
                  }}
                >
                  <div>
                    <div className="font-display text-3xl font-bold leading-none tabular-nums">
                      09:41
                    </div>
                    <div className="text-[11px] opacity-80 mt-1">Tue, Oct 14 · 72°F</div>
                  </div>
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{
                      backgroundColor: scheme.primaryContainer,
                      color: scheme.onPrimaryContainer,
                    }}
                  >
                    <Clock className="w-5 h-5" />
                  </div>
                </div>
              )}

              {/* App Grid */}
              <div
                className={`grid gap-3 pt-1 ${gridColumns === 5 ? 'grid-cols-5' : 'grid-cols-4'}`}
              >
                {visibleGridApps.map((app) => {
                  const isEditable = apps.some((a) => a.id === app.id);
                  const isEditing = editingId === app.id;
                  return (
                    <div key={app.id} className="flex flex-col items-center gap-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => isEditable && setEditingId(app.id)}
                        className="w-11 h-11 rounded-2xl flex items-center justify-center text-xs font-bold shadow-xs cursor-pointer transition-transform hover:scale-105"
                        style={{
                          backgroundColor: scheme.primaryContainer,
                          color: scheme.onPrimaryContainer,
                        }}
                        title={isEditable ? `Rename ${app.label}` : app.label}
                      >
                        {app.glyph}
                      </button>
                      {isEditing ? (
                        <input
                          type="text"
                          autoFocus
                          value={app.label}
                          onChange={(e) => handleRename(app.id, e.target.value)}
                          onBlur={() => setEditingId(null)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === 'Escape') setEditingId(null);
                          }}
                          className="w-full px-1 py-0.5 text-[10px] text-center rounded bg-white text-neutral-900 border border-neutral-400"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => isEditable && setEditingId(app.id)}
                          className="text-[10px] font-medium truncate max-w-full cursor-pointer"
                          style={{
                            color: wallpaperStyle === 'obsidian' ? '#f3f4f6' : scheme.onSurface,
                          }}
                        >
                          {app.label}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Search Bar + Dock */}
            <div className="space-y-3 pt-4">
              {showSearchBar && (
                <div
                  className="h-10 rounded-full px-3.5 flex items-center gap-2 text-xs border border-black/10"
                  style={{
                    backgroundColor: `${scheme.surfaceContainerHighest}e6`,
                    color: scheme.onSurfaceVariant,
                  }}
                >
                  <Search className="w-3.5 h-3.5 shrink-0" />
                  <span>Search apps &amp; web</span>
                </div>
              )}

              <div className="flex items-center justify-center">
                <div
                  className="w-24 h-1 rounded-full"
                  style={{
                    backgroundColor: wallpaperStyle === 'obsidian' ? '#ffffff66' : `${scheme.onSurface}44`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
