import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  FolderKanban,
  Pencil,
  Plus,
  RotateCcw,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { StudioWorkspace } from '../utils/studioWorkspaces';

interface WorkspacesModalProps {
  isOpen: boolean;
  onClose: () => void;
  scheme: M3ColorScheme;
  workspaces: StudioWorkspace[];
  activeWorkspaceId: string;
  onSwitchWorkspace: (id: string) => void;
  onCreateWorkspace: (name: string) => void;
  onRenameWorkspace?: (id: string, nextName: string) => void;
  onUpdateWorkspaceMeta?: (id: string, meta: { tag?: string; note?: string }) => void;
  onDuplicateWorkspace: (id: string) => void;
  onDeleteWorkspace: (id: string) => void;
  onResetActiveWorkspace?: () => void;
  onResetAllStudioData?: () => void;
}

export function WorkspacesModal({
  isOpen,
  onClose,
  scheme,
  workspaces,
  activeWorkspaceId,
  onSwitchWorkspace,
  onCreateWorkspace,
  onRenameWorkspace,
  onUpdateWorkspaceMeta,
  onDuplicateWorkspace,
  onDeleteWorkspace,
  onResetActiveWorkspace,
  onResetAllStudioData,
}: WorkspacesModalProps) {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingMetaId, setEditingMetaId] = useState<string | null>(null);
  const [editingTag, setEditingTag] = useState('');
  const [editingNote, setEditingNote] = useState('');
  const [activeTagFilter, setActiveTagFilter] = useState<string>('ALL');
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  const uniqueTags = useMemo(() => {
    const set = new Set<string>();
    workspaces.forEach((ws) => {
      if (ws.tag) set.add(ws.tag);
    });
    return Array.from(set).sort();
  }, [workspaces]);

  const visibleWorkspaces = useMemo(() => {
    if (activeTagFilter === 'ALL') return workspaces;
    return workspaces.filter((ws) => ws.tag === activeTagFilter);
  }, [workspaces, activeTagFilter]);

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newName.trim() || `App Project ${workspaces.length + 1}`;
    onCreateWorkspace(clean);
    setNewName('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Multi-app workspace switcher"
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4 shadow-2xl max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FolderKanban className="w-4 h-4 text-neutral-500" />
            <div>
              <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
                App Workspaces ({workspaces.length})
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Keep independent themes, package names, tags, notes, and widgets per app.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close workspaces modal"
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New workspace (e.g. Fitness Tracker)"
            className="flex-1 h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-semibold rounded-lg cursor-pointer shrink-0"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            <Plus className="w-3.5 h-3.5" />
            Create
          </button>
        </form>

        {uniqueTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <Tag className="w-3 h-3 text-neutral-400" />
            {['ALL', ...uniqueTags].map((tag) => {
              const selected = activeTagFilter === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveTagFilter(tag)}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded-md border cursor-pointer ${
                    selected
                      ? 'border-transparent'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                  style={
                    selected
                      ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }
                      : undefined
                  }
                >
                  {tag === 'ALL' ? 'All Tags' : tag}
                </button>
              );
            })}
          </div>
        )}

        <div className="space-y-2">
          {visibleWorkspaces.map((ws) => {
            const active = ws.id === activeWorkspaceId;
            return (
              <div
                key={ws.id}
                className={`p-3 rounded-xl border space-y-2 ${
                  active
                    ? 'border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-950'
                    : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/70'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span
                      className="w-8 h-8 rounded-lg shrink-0 border border-black/15"
                      style={{ backgroundColor: ws.seedHex }}
                    />
                    <div className="min-w-0 flex-1">
                      {editingId === ws.id ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (editingName.trim() && onRenameWorkspace) {
                              onRenameWorkspace(ws.id, editingName.trim());
                            }
                            setEditingId(null);
                          }}
                          className="flex items-center gap-1.5"
                        >
                          <input
                            type="text"
                            autoFocus
                            aria-label={`Rename workspace ${ws.name}`}
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            className="h-7 px-2 text-xs rounded-md border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 w-full max-w-[180px]"
                          />
                          <button
                            type="submit"
                            aria-label="Save workspace name"
                            className="w-7 h-7 rounded-md flex items-center justify-center cursor-pointer shrink-0"
                            style={{
                              backgroundColor: scheme.primary,
                              color: scheme.onPrimary,
                            }}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                              {ws.name}
                            </span>
                            {active && (
                              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                                Active
                              </span>
                            )}
                            {ws.tag && (
                              <span
                                className="text-[10px] font-medium px-1.5 py-0.5 rounded"
                                style={{
                                  backgroundColor: scheme.secondaryContainer,
                                  color: scheme.onSecondaryContainer,
                                }}
                              >
                                {ws.tag}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono text-neutral-500 truncate">
                            {ws.packageName} · {ws.seedHex}
                          </div>
                          {ws.note && editingMetaId !== ws.id && (
                            <p className="text-[11px] text-neutral-600 dark:text-neutral-400 mt-0.5">
                              {ws.note}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {!active && editingId !== ws.id && (
                      <button
                        type="button"
                        onClick={() => {
                          onSwitchWorkspace(ws.id);
                          onClose();
                        }}
                        className="px-2.5 h-7 text-xs font-semibold rounded-lg cursor-pointer"
                        style={{
                          backgroundColor: scheme.primaryContainer,
                          color: scheme.onPrimaryContainer,
                        }}
                      >
                        Switch
                      </button>
                    )}
                    {onUpdateWorkspaceMeta && editingMetaId !== ws.id && (
                      <button
                        type="button"
                        aria-label={`Edit tag and note for ${ws.name}`}
                        title="Tag & Note"
                        onClick={() => {
                          setEditingMetaId(ws.id);
                          setEditingTag(ws.tag ?? '');
                          setEditingNote(ws.note ?? '');
                        }}
                        className="w-7 h-7 rounded-lg border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 cursor-pointer"
                      >
                        <Tag className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {onRenameWorkspace && editingId !== ws.id && (
                      <button
                        type="button"
                        aria-label={`Rename ${ws.name}`}
                        title="Rename"
                        onClick={() => {
                          setEditingId(ws.id);
                          setEditingName(ws.name);
                        }}
                        className="w-7 h-7 rounded-lg border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Duplicate workspace ${ws.name}`}
                      title="Duplicate"
                      onClick={() => onDuplicateWorkspace(ws.id)}
                      className="w-7 h-7 rounded-lg border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    {workspaces.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Delete workspace ${ws.name}`}
                        title="Delete"
                        onClick={() => onDeleteWorkspace(ws.id)}
                        className="w-7 h-7 rounded-lg border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-500 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {editingMetaId === ws.id && onUpdateWorkspaceMeta && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      onUpdateWorkspaceMeta(ws.id, { tag: editingTag, note: editingNote });
                      setEditingMetaId(null);
                    }}
                    className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-2"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        maxLength={24}
                        value={editingTag}
                        onChange={(e) => setEditingTag(e.target.value)}
                        placeholder="Tag (e.g. Client, v1.0)"
                        aria-label={`Tag for ${ws.name}`}
                        className="h-7 px-2 text-xs rounded-md border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
                      />
                      <input
                        type="text"
                        maxLength={160}
                        value={editingNote}
                        onChange={(e) => setEditingNote(e.target.value)}
                        placeholder="Short note (target launch, track...)"
                        aria-label={`Note for ${ws.name}`}
                        className="sm:col-span-2 h-7 px-2 text-xs rounded-md border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
                      />
                    </div>
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingMetaId(null)}
                        className="px-2.5 h-6 text-[11px] font-medium rounded-md border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-2.5 h-6 text-[11px] font-semibold rounded-md cursor-pointer"
                        style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
                      >
                        Save Meta
                      </button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>

        {(onResetActiveWorkspace || onResetAllStudioData) && (
          <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
              Scoped Reset Controls (auto-saves rollback snapshot)
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              {onResetActiveWorkspace && (
                <button
                  type="button"
                  onClick={() => {
                    onResetActiveWorkspace();
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Active Workspace
                </button>
              )}

              {onResetAllStudioData && !confirmResetAll && (
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(true)}
                  className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Reset All Studio Data
                </button>
              )}

              {onResetAllStudioData && confirmResetAll && (
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-red-600 dark:text-red-400 font-medium">
                    Wipe all workspaces?
                  </span>
                  <button
                    type="button"
                    onClick={() => setConfirmResetAll(false)}
                    className="px-2.5 h-7 text-[11px] font-medium rounded-md border border-neutral-200 dark:border-neutral-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmResetAll(false);
                      onResetAllStudioData();
                      onClose();
                    }}
                    className="px-2.5 h-7 text-[11px] font-semibold rounded-md bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                  >
                    Confirm Wipe
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
