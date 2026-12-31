import { StudioBackupState } from './studioBackup';

export const WORKSPACES_STORAGE_KEY = 'm3studio.workspaces';
export const ACTIVE_WORKSPACE_STORAGE_KEY = 'm3studio.activeWorkspaceId';

export interface StudioWorkspace {
  id: string;
  name: string;
  packageName: string;
  seedHex: string;
  updatedAt: string;
  tag?: string;
  note?: string;
  state: StudioBackupState;
}

export function createWorkspaceFromState(
  name: string,
  state: StudioBackupState,
  id = `ws-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
): StudioWorkspace {
  const cleanName = name.trim().slice(0, 40) || 'Untitled App';
  return {
    id,
    name: cleanName,
    packageName: state.gradleConfig.packageName || 'com.studio.m3.app',
    seedHex: state.seedHex,
    updatedAt: new Date().toISOString(),
    state: JSON.parse(JSON.stringify(state)) as StudioBackupState,
  };
}

export function sanitizeWorkspaces(raw: unknown): StudioWorkspace[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is StudioWorkspace => {
      if (!item || typeof item !== 'object') return false;
      const ws = item as Partial<StudioWorkspace>;
      return (
        typeof ws.id === 'string' &&
        ws.id.length > 0 &&
        typeof ws.name === 'string' &&
        Boolean(ws.state && typeof ws.state === 'object')
      );
    })
    .map((ws) => ({
      ...ws,
      name: ws.name.trim().slice(0, 40) || 'Untitled App',
      packageName: ws.state.gradleConfig?.packageName || ws.packageName || 'com.studio.m3.app',
      seedHex: ws.state.seedHex || ws.seedHex || '#6750A4',
      updatedAt: typeof ws.updatedAt === 'string' ? ws.updatedAt : new Date().toISOString(),
      ...(typeof ws.tag === 'string' && ws.tag.trim()
        ? { tag: ws.tag.trim().slice(0, 24) }
        : {}),
      ...(typeof ws.note === 'string' && ws.note.trim()
        ? { note: ws.note.trim().slice(0, 160) }
        : {}),
    }))
    .slice(0, 20);
}

export function upsertWorkspaceState(
  workspaces: StudioWorkspace[],
  activeId: string,
  state: StudioBackupState,
): StudioWorkspace[] {
  const now = new Date().toISOString();
  return workspaces.map((ws) =>
    ws.id === activeId
      ? {
          ...ws,
          packageName: state.gradleConfig.packageName || ws.packageName,
          seedHex: state.seedHex,
          updatedAt: now,
          state: JSON.parse(JSON.stringify(state)) as StudioBackupState,
        }
      : ws,
  );
}

export function renameWorkspace(
  workspaces: StudioWorkspace[],
  id: string,
  nextName: string,
): StudioWorkspace[] {
  const cleanName = nextName.trim().slice(0, 40);
  if (!cleanName) return workspaces;
  const now = new Date().toISOString();
  return workspaces.map((ws) =>
    ws.id === id ? { ...ws, name: cleanName, updatedAt: now } : ws,
  );
}

export function updateWorkspaceMeta(
  workspaces: StudioWorkspace[],
  id: string,
  meta: { tag?: string; note?: string },
): StudioWorkspace[] {
  const now = new Date().toISOString();
  return workspaces.map((ws) => {
    if (ws.id !== id) return ws;
    const cleanTag = meta.tag !== undefined ? meta.tag.trim().slice(0, 24) : ws.tag;
    const cleanNote = meta.note !== undefined ? meta.note.trim().slice(0, 160) : ws.note;
    return {
      ...ws,
      updatedAt: now,
      ...(cleanTag ? { tag: cleanTag } : { tag: undefined }),
      ...(cleanNote ? { note: cleanNote } : { note: undefined }),
    };
  });
}

