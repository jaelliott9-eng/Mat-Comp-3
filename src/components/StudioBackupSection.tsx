import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Archive, CheckCircle2, History, RotateCcw, Upload } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  BACKUP_SECTION_LABELS,
  PresetRestoreMode,
  STUDIO_BACKUP_ZIP_FILENAME,
  StudioBackupState,
  StudioBackupValidationResult,
  createStudioBackupZipBytes,
  filterBackupPatchBySelection,
  parseStudioBackupFileBytes,
} from '../utils/studioBackup';
import { RollbackRecord } from '../utils/studioHistory';

interface StudioBackupSectionProps {
  scheme: M3ColorScheme;
  backupState: StudioBackupState;
  onRestoreBackup: (patch: Partial<StudioBackupState>, sectionCount: number) => void;
  onTriggerSnackbar: (msg: string) => void;
  rollbackRecord?: RollbackRecord | null;
  onApplyRollback?: () => void;
  onRestored?: () => void;
  workspaces?: unknown[];
  activeWorkspaceId?: string;
  onRestoreWorkspaces?: (workspaces: unknown[], activeWorkspaceId?: string) => void;
  title?: string;
  description?: string;
}

type PendingRestore = Extract<StudioBackupValidationResult, { ok: true }>;

export function StudioBackupSection({
  scheme,
  backupState,
  onRestoreBackup,
  onTriggerSnackbar,
  rollbackRecord,
  onApplyRollback,
  onRestored,
  workspaces,
  activeWorkspaceId,
  onRestoreWorkspaces,
  title = 'Studio Backup & Restore ZIP',
  description = 'Saves your Studio theme, widgets, typography, icons, Gradle config, nav flow, and presets (separate from Android Starter ZIP).',
}: StudioBackupSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const confirmRef = useRef<HTMLDivElement | null>(null);
  const [pending, setPending] = useState<PendingRestore | null>(null);
  const [pendingFileName, setPendingFileName] = useState<string>('');
  const [selectedKeys, setSelectedKeys] = useState<Set<keyof StudioBackupState>>(new Set());
  const [presetMode, setPresetMode] = useState<PresetRestoreMode>('merge');
  const [includeWorkspaces, setIncludeWorkspaces] = useState(true);
  const [restoreWorkspaces, setRestoreWorkspaces] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isReading, setIsReading] = useState(false);

  useEffect(() => {
    if (pending && confirmRef.current) {
      confirmRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [pending]);

  const handleDownloadBackupZip = () => {
    setError(null);
    const shouldIncludeWs = includeWorkspaces && workspaces && workspaces.length > 0;
    const bytes = createStudioBackupZipBytes(
      backupState,
      new Date().toISOString(),
      shouldIncludeWs ? { workspaces, activeWorkspaceId } : undefined,
    );
    const buffer = bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength,
    ) as ArrayBuffer;
    const blob = new Blob([buffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = STUDIO_BACKUP_ZIP_FILENAME;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    onTriggerSnackbar(
      shouldIncludeWs
        ? `Downloaded ${STUDIO_BACKUP_ZIP_FILENAME} (${workspaces.length} workspaces, ${backupState.savedPresets.length} presets)`
        : `Downloaded ${STUDIO_BACKUP_ZIP_FILENAME} (${backupState.savedPresets.length} presets)`,
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsReading(true);
    setError(null);
    setPending(null);
    setPendingFileName(file.name);

    try {
      const ab = await file.arrayBuffer();
      const result = await parseStudioBackupFileBytes(file.name, new Uint8Array(ab));
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setPending(result);
      setSelectedKeys(new Set(result.summary.presentKeys));
      setPresetMode('merge');
      setRestoreWorkspaces(Boolean(result.envelope.workspaces?.length));
    } catch {
      setError('Could not read the selected backup file.');
    } finally {
      setIsReading(false);
    }
  };

  const handleToggleKey = (key: keyof StudioBackupState) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleConfirmRestore = () => {
    if (!pending) return;
    const filtered = filterBackupPatchBySelection(
      pending.envelope.data,
      selectedKeys,
      presetMode,
      backupState.savedPresets,
    );
    const count = Object.keys(filtered).length;
    const willRestoreWs =
      restoreWorkspaces &&
      Boolean(pending.envelope.workspaces?.length) &&
      Boolean(onRestoreWorkspaces);
    if (count === 0 && !willRestoreWs) return;
    if (count > 0) onRestoreBackup(filtered, count);
    if (willRestoreWs && pending.envelope.workspaces && onRestoreWorkspaces) {
      onRestoreWorkspaces(pending.envelope.workspaces, pending.envelope.activeWorkspaceId);
    }
    setPending(null);
    setPendingFileName('');
    setSelectedKeys(new Set());
    setError(null);
    onRestored?.();
  };

  const handleCancelRestore = () => {
    setPending(null);
    setPendingFileName('');
    setSelectedKeys(new Set());
    setError(null);
  };

  const formatTimestamp = (iso: string) => {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return iso;
    return dt.toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  return (
    <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-2.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
            {title}
          </div>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
            {description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadBackupZip}
            className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <Archive className="w-3.5 h-3.5" />
            Download Studio Backup ZIP
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".zip,.json,application/zip,application/json"
            aria-label="Choose Studio backup ZIP or JSON file"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={isReading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            {isReading ? 'Validating...' : 'Restore Backup ZIP'}
          </button>
        </div>
      </div>

      {workspaces && workspaces.length > 0 && !pending && (
        <label className="inline-flex items-center gap-2 text-[11px] text-neutral-600 dark:text-neutral-400 cursor-pointer">
          <input
            type="checkbox"
            checked={includeWorkspaces}
            onChange={(e) => setIncludeWorkspaces(e.target.checked)}
            className="w-3.5 h-3.5 rounded shrink-0"
          />
          <span>
            Include all saved app workspaces ({workspaces.length}) in backup ZIP
          </span>
        </label>
      )}

      {rollbackRecord && onApplyRollback && !pending && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 text-[11px] text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-2 min-w-0">
            <History className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              Recovery snapshot saved before {rollbackRecord.reason} (
              {formatTimestamp(rollbackRecord.savedAt)})
            </span>
          </div>
          <button
            type="button"
            onClick={onApplyRollback}
            className="px-2.5 h-6 text-[11px] font-semibold rounded-md border border-amber-300 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/50 cursor-pointer shrink-0"
          >
            Revert Snapshot
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 p-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {pending && (
        <div
          ref={confirmRef}
          role="region"
          aria-label="Confirm Studio backup restore"
          className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                  Valid backup: {pendingFileName}
                </div>
                <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {pending.summary.presentKeys.length} sections found · Exported{' '}
                  {formatTimestamp(pending.summary.exportedAt)}
                </div>
              </div>
            </div>
            {pending.summary.seedHex && (
              <span
                className="inline-flex items-center gap-1.5 text-[11px] font-mono text-neutral-700 dark:text-neutral-300 shrink-0"
                title="Backup theme seed color"
              >
                <span
                  className="w-3.5 h-3.5 rounded-sm border border-black/15"
                  style={{ backgroundColor: pending.summary.seedHex }}
                />
                {pending.summary.seedHex}
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-medium text-neutral-700 dark:text-neutral-300">
                Select sections to restore ({selectedKeys.size}/{pending.summary.presentKeys.length})
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedKeys(new Set(pending.summary.presentKeys))}
                  className="text-neutral-600 dark:text-neutral-400 hover:underline cursor-pointer"
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedKeys(new Set())}
                  className="text-neutral-600 dark:text-neutral-400 hover:underline cursor-pointer"
                >
                  None
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {pending.summary.presentKeys.map((key) => {
                const label = BACKUP_SECTION_LABELS[key] ?? key;
                const extra =
                  key === 'savedPresets' && pending.summary.presetCount !== undefined
                    ? ` (${pending.summary.presetCount})`
                    : key === 'gridWidgets' && pending.summary.widgetCount !== undefined
                      ? ` (${pending.summary.widgetCount})`
                      : '';
                return (
                  <label
                    key={key}
                    className="inline-flex items-center gap-1.5 text-[11px] text-neutral-700 dark:text-neutral-300 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedKeys.has(key)}
                      onChange={() => handleToggleKey(key)}
                      className="w-3.5 h-3.5 rounded shrink-0"
                    />
                    <span className="truncate">
                      {label}
                      {extra}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {pending.summary.presentKeys.includes('savedPresets') &&
            selectedKeys.has('savedPresets') && (
              <div className="flex flex-wrap items-center gap-3 text-[11px] pt-1 border-t border-neutral-200 dark:border-neutral-800">
                <span className="font-medium text-neutral-600 dark:text-neutral-400">
                  Saved Presets:
                </span>
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="preset-restore-mode"
                    checked={presetMode === 'merge'}
                    onChange={() => setPresetMode('merge')}
                  />
                  <span>Merge (keep existing)</span>
                </label>
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="preset-restore-mode"
                    checked={presetMode === 'replace'}
                    onChange={() => setPresetMode('replace')}
                  />
                  <span>Replace all</span>
                </label>
              </div>
            )}

          {pending.summary.workspaceCount &&
            pending.summary.workspaceCount > 0 &&
            onRestoreWorkspaces && (
              <label className="flex items-center gap-2 text-[11px] text-neutral-700 dark:text-neutral-300 pt-1 border-t border-neutral-200 dark:border-neutral-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={restoreWorkspaces}
                  onChange={(e) => setRestoreWorkspaces(e.target.checked)}
                  className="w-3.5 h-3.5 rounded shrink-0"
                />
                <span>
                  Also restore all app workspaces ({pending.summary.workspaceCount} found in backup)
                </span>
              </label>
            )}

          {pending.summary.warnings.length > 0 && (
            <div className="text-[11px] text-amber-700 dark:text-amber-300">
              Skipped invalid fields: {pending.summary.warnings.join(' ')}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-neutral-500">
              An automatic rollback snapshot is saved before restoring.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancelRestore}
                className="px-3 h-7 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={selectedKeys.size === 0}
                onClick={handleConfirmRestore}
                className="inline-flex items-center gap-1.5 px-3 h-7 text-xs font-semibold rounded-lg disabled:opacity-40 cursor-pointer"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                <RotateCcw className="w-3 h-3" />
                Confirm Restore ({selectedKeys.size})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
