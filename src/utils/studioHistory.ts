import { StudioBackupState } from './studioBackup';

export const MAX_HISTORY_STEPS = 25;
export const ROLLBACK_STORAGE_KEY = 'm3studio.rollbackSnapshot';

export interface StudioHistoryState {
  past: StudioBackupState[];
  future: StudioBackupState[];
}

export interface RollbackRecord {
  reason: string;
  savedAt: string;
  state: StudioBackupState;
}

export function createEmptyHistoryState(): StudioHistoryState {
  return { past: [], future: [] };
}

export function historySnapshotFingerprint(state: StudioBackupState): string {
  return JSON.stringify(state);
}

export function pushHistorySnapshot(
  history: StudioHistoryState,
  previous: StudioBackupState,
  next: StudioBackupState,
  maxSteps = MAX_HISTORY_STEPS,
): StudioHistoryState {
  if (historySnapshotFingerprint(previous) === historySnapshotFingerprint(next)) {
    return history;
  }
  const past = [...history.past, previous];
  const trimmedPast = past.length > maxSteps ? past.slice(past.length - maxSteps) : past;
  return { past: trimmedPast, future: [] };
}

export function undoHistoryState(
  history: StudioHistoryState,
  current: StudioBackupState,
): { history: StudioHistoryState; target: StudioBackupState | null } {
  if (history.past.length === 0) {
    return { history, target: null };
  }
  const target = history.past[history.past.length - 1];
  return {
    target,
    history: {
      past: history.past.slice(0, -1),
      future: [current, ...history.future].slice(0, MAX_HISTORY_STEPS),
    },
  };
}

export function redoHistoryState(
  history: StudioHistoryState,
  current: StudioBackupState,
): { history: StudioHistoryState; target: StudioBackupState | null } {
  if (history.future.length === 0) {
    return { history, target: null };
  }
  const [target, ...restFuture] = history.future;
  return {
    target,
    history: {
      past: [...history.past, current].slice(-MAX_HISTORY_STEPS),
      future: restFuture,
    },
  };
}

export function createRollbackRecord(
  state: StudioBackupState,
  reason: string,
  savedAt = new Date().toISOString(),
): RollbackRecord {
  return { reason, savedAt, state };
}
