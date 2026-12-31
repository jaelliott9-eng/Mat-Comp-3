import { useMemo, useState } from 'react';
import { Check, Copy, Layers, Palette, Plus, Trash2, Upload, X } from 'lucide-react';
import { M3ColorScheme, generateM3Theme } from '../utils/m3Color';
import {
  PREBUILT_THEMES,
  PREBUILT_WIDGET_PACKS,
  PrebuiltThemeDefinition,
} from '../utils/prebuiltLibrary';
import {
  StudioSavedPreset,
  parseStudioPresetBundle,
  serializeStudioPresetBundle,
} from '../utils/studioPresets';
import { StudioBackupState } from '../utils/studioBackup';
import { RollbackRecord } from '../utils/studioHistory';
import { StudioBackupSection } from './StudioBackupSection';

interface StudioPresetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  scheme: M3ColorScheme;
  presets: StudioSavedPreset[];
  currentSnapshot: Omit<StudioSavedPreset, 'id' | 'name' | 'updatedAt'>;
  onSavePreset: (name: string) => void;
  onApplyPreset: (preset: StudioSavedPreset) => void;
  onApplyPrebuiltTheme?: (theme: PrebuiltThemeDefinition, includeWidgets: boolean) => void;
  onApplyWidgetPack?: (packId: string, packName: string) => void;
  onDeletePreset: (id: string) => void;
  onImportPreset: (preset: StudioSavedPreset) => void;
  backupState?: StudioBackupState;
  onRestoreStudioBackup?: (patch: Partial<StudioBackupState>, sectionCount: number) => void;
  rollbackRecord?: RollbackRecord | null;
  onApplyRollback?: () => void;
  onTriggerSnackbar: (msg: string) => void;
}

export function StudioPresetsModal({
  isOpen,
  onClose,
  scheme,
  presets,
  currentSnapshot,
  onSavePreset,
  onApplyPreset,
  onApplyPrebuiltTheme,
  onApplyWidgetPack,
  onDeletePreset,
  onImportPreset,
  backupState,
  onRestoreStudioBackup,
  rollbackRecord,
  onApplyRollback,
  onTriggerSnackbar,
}: StudioPresetsModalProps) {
  const [activeTab, setActiveTab] = useState<'prebuilt' | 'widgets' | 'saved'>('prebuilt');
  const [applyThemeWidgets, setApplyThemeWidgets] = useState(true);
  const [compareThemeId, setCompareThemeId] = useState<string>(PREBUILT_THEMES[0].id);
  const [presetName, setPresetName] = useState('');
  const [importJson, setImportJson] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [copiedCurrent, setCopiedCurrent] = useState(false);

  const activeBundle = useMemo(
    () => generateM3Theme(currentSnapshot.seedHex, currentSnapshot.contrastLevel),
    [currentSnapshot.seedHex, currentSnapshot.contrastLevel],
  );
  const candidateTheme =
    PREBUILT_THEMES.find((t) => t.id === compareThemeId) ?? PREBUILT_THEMES[0];
  const candidateBundle = useMemo(
    () => generateM3Theme(candidateTheme.seedHex, candidateTheme.contrastLevel),
    [candidateTheme.seedHex, candidateTheme.contrastLevel],
  );

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = presetName.trim() || `Pixel Setup ${presets.length + 1}`;
    onSavePreset(clean);
    setPresetName('');
  };

  const handleCopyCurrentBundle = async () => {
    const json = serializeStudioPresetBundle({
      id: 'active-studio',
      name: presetName.trim() || 'Active Studio Theme',
      updatedAt: new Date().toISOString(),
      ...currentSnapshot,
    });
    try {
      await navigator.clipboard.writeText(json);
    } catch {
      // Ignore clipboard failure
    }
    setCopiedCurrent(true);
    onTriggerSnackbar('Copied shareable Studio JSON bundle');
    window.setTimeout(() => setCopiedCurrent(false), 1800);
  };

  const handleImportJson = () => {
    const parsed = parseStudioPresetBundle(importJson);
    if (!parsed) {
      setImportError('Invalid Studio preset JSON. Make sure seedHex is valid.');
      return;
    }
    setImportError(null);
    onImportPreset(parsed);
    setImportJson('');
    onClose();
  };

  const activeSeedUpper = currentSnapshot.seedHex.toUpperCase();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Manage Studio presets and JSON bundles"
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Themes, Presets &amp; Backups
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Apply a curated Material 3 theme in one click or manage your saved slots.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close presets modal"
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Segmented Tab Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-xl bg-neutral-100 dark:bg-neutral-950">
            <button
              type="button"
              onClick={() => setActiveTab('prebuilt')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                activeTab === 'prebuilt'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-500 dark:text-neutral-400'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              Prebuilt Themes ({PREBUILT_THEMES.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('widgets')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                activeTab === 'widgets'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-500 dark:text-neutral-400'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Widget Packs ({PREBUILT_WIDGET_PACKS.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('saved')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                activeTab === 'saved'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-500 dark:text-neutral-400'
              }`}
            >
              Saved Slots ({presets.length})
            </button>
          </div>

          {activeTab === 'prebuilt' && onApplyPrebuiltTheme && (
            <label className="inline-flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={applyThemeWidgets}
                onChange={(e) => setApplyThemeWidgets(e.target.checked)}
                className="rounded cursor-pointer"
              />
              Include matching widget pack
            </label>
          )}
        </div>

        {activeTab === 'prebuilt' && (
          <div className="space-y-3">
            {/* Side-by-Side Comparison Strip: Active vs Candidate across Light / Dark / AMOLED */}
            <div className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-neutral-700 dark:text-neutral-200">
                  Side-by-Side Preview
                </span>
                <span className="font-mono text-neutral-500">
                  Active ({currentSnapshot.seedHex}) vs {candidateTheme.name} ({candidateTheme.seedHex})
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { label: 'Active Theme', bundle: activeBundle },
                  { label: candidateTheme.name, bundle: candidateBundle },
                ].map((side) => (
                  <div key={side.label} className="space-y-1">
                    <span className="text-[10px] font-medium text-neutral-500">{side.label}</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        {
                          mode: 'Light',
                          bg: side.bundle.light.surface,
                          fg: side.bundle.light.onSurface,
                          accent: side.bundle.light.primary,
                          onAccent: side.bundle.light.onPrimary,
                        },
                        {
                          mode: 'Dark',
                          bg: side.bundle.dark.surface,
                          fg: side.bundle.dark.onSurface,
                          accent: side.bundle.dark.primary,
                          onAccent: side.bundle.dark.onPrimary,
                        },
                        {
                          mode: 'AMOLED',
                          bg: '#000000',
                          fg: '#F5F5F5',
                          accent: side.bundle.dark.primary,
                          onAccent: side.bundle.dark.onPrimary,
                        },
                      ].map((card) => (
                        <div
                          key={card.mode}
                          className="p-2 rounded-lg border border-black/10 dark:border-white/10 space-y-1.5"
                          style={{ backgroundColor: card.bg, color: card.fg }}
                        >
                          <div className="text-[9px] font-mono opacity-80">{card.mode}</div>
                          <div
                            className="h-4 rounded flex items-center justify-center text-[9px] font-semibold"
                            style={{ backgroundColor: card.accent, color: card.onAccent }}
                          >
                            Aa
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PREBUILT_THEMES.map((theme) => {
              const pack = PREBUILT_WIDGET_PACKS.find((p) => p.id === theme.recommendedPackId);
              const isActive =
                activeSeedUpper === theme.seedHex.toUpperCase() &&
                currentSnapshot.isDark === theme.isDark;
              return (
                <div
                  key={theme.id}
                  onMouseEnter={() => setCompareThemeId(theme.id)}
                  onFocus={() => setCompareThemeId(theme.id)}
                  className={`p-3.5 rounded-xl border flex flex-col justify-between gap-3 transition-colors ${
                    isActive
                      ? 'border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-950'
                      : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/70'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                            {theme.name}
                          </h3>
                          {isActive && (
                            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-snug mt-0.5">
                          {theme.tagline}
                        </p>
                      </div>
                      <div className="flex items-center -space-x-1 shrink-0 pt-0.5">
                        {theme.accentPreviewHexes.map((hex) => (
                          <span
                            key={hex}
                            className="w-5 h-5 rounded-full border border-white dark:border-neutral-900 shadow-xs"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-mono text-neutral-500 dark:text-neutral-400">
                      <span>{theme.isDark ? (theme.amoledBlack ? 'AMOLED' : 'Dark') : 'Light'}</span>
                      <span>·</span>
                      <span className="capitalize">{theme.shapeStyle}</span>
                      <span>·</span>
                      <span>{theme.androidPatch.clockStyle} clock</span>
                      {pack && (
                        <>
                          <span>·</span>
                          <span>{pack.name}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (onApplyPrebuiltTheme) {
                        onApplyPrebuiltTheme(theme, applyThemeWidgets);
                      }
                      onClose();
                    }}
                    className="w-full h-8 text-xs font-semibold rounded-lg cursor-pointer transition-opacity hover:opacity-90"
                    style={{ backgroundColor: theme.seedHex, color: '#FFFFFF' }}
                  >
                    Apply {theme.name}
                  </button>
                </div>
              );
            })}
            </div>
          </div>
        )}

        {activeTab === 'widgets' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PREBUILT_WIDGET_PACKS.map((pack) => (
              <article
                key={pack.id}
                className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3.5 flex flex-col gap-3"
              >
                <div className="space-y-1">
                  <h3 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">{pack.name}</h3>
                  <p className="text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">{pack.description}</p>
                  <p className="text-[10px] font-mono text-neutral-500">{pack.widgetIds.length} widgets</p>
                </div>
                <button
                  type="button"
                  disabled={!onApplyWidgetPack}
                  onClick={() => {
                    onApplyWidgetPack?.(pack.id, pack.name);
                    onClose();
                  }}
                  className="w-full h-8 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50"
                  style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
                >
                  Apply widget pack
                </button>
              </article>
            ))}
          </div>
        )}

        {activeTab === 'saved' && (
          <div className="space-y-4">
            {/* Save Current Setup */}
            <form onSubmit={handleSave} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Preset name (e.g. Dusk Editorial)"
                className="flex-1 min-w-[180px] h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-semibold rounded-lg cursor-pointer"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                <Plus className="w-3.5 h-3.5" />
                Save Slot
              </button>
              <button
                type="button"
                onClick={handleCopyCurrentBundle}
                className="inline-flex items-center gap-1.5 px-3 h-9 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 cursor-pointer"
              >
                {copiedCurrent ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                Copy JSON
              </button>
            </form>

            {/* Saved Presets List */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Saved Presets ({presets.length})
              </span>
              {presets.length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500 text-center">
                  No saved presets yet. Save your active setup above to switch configurations quickly.
                </div>
              ) : (
                <div className="space-y-2 max-h-52 overflow-y-auto">
                  {presets.map((preset) => (
                    <div
                      key={preset.id}
                      className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-7 h-7 rounded-lg shrink-0 border border-black/15"
                          style={{ backgroundColor: preset.seedHex }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                            {preset.name}
                          </div>
                          <div className="text-[11px] font-mono text-neutral-500 truncate">
                            {preset.seedHex} · {preset.isDark ? 'Dark' : 'Light'} ·{' '}
                            {preset.androidConfig.clockStyle}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onApplyPreset(preset);
                            onClose();
                          }}
                          className="px-3 h-7 text-xs font-medium rounded-lg cursor-pointer"
                          style={{
                            backgroundColor: scheme.primaryContainer,
                            color: scheme.onPrimaryContainer,
                          }}
                        >
                          Apply
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete preset ${preset.name}`}
                          onClick={() => onDeletePreset(preset.id)}
                          className="w-7 h-7 rounded-lg border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-500 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Import JSON Preset Bundle */}
            <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
              <span className="block text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Import Shared JSON Bundle
              </span>
              <textarea
                rows={3}
                value={importJson}
                onChange={(e) => {
                  setImportJson(e.target.value);
                  setImportError(null);
                }}
                placeholder="Paste exported Studio JSON preset here..."
                className="w-full p-2.5 text-xs font-mono rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
              />
              {importError && <p className="text-xs text-red-600">{importError}</p>}
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!importJson.trim()}
                  onClick={handleImportJson}
                  className="inline-flex items-center gap-1.5 px-3.5 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 disabled:opacity-40 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Load JSON Preset
                </button>
              </div>
            </div>
          </div>
        )}

        {backupState && onRestoreStudioBackup && (
          <StudioBackupSection
            scheme={scheme}
            backupState={backupState}
            onRestoreBackup={onRestoreStudioBackup}
            rollbackRecord={rollbackRecord}
            onApplyRollback={onApplyRollback}
            onTriggerSnackbar={onTriggerSnackbar}
            onRestored={onClose}
          />
        )}
      </div>
    </div>
  );
}
