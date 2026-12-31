export const API_BASE_STORAGE_KEY = 'm3studio.apiBaseUrl';

export function normalizeApiBase(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw.trim().replace(/\/+$/, '');
}

export function isValidServerBaseUrl(raw: string): boolean {
  const cleaned = normalizeApiBase(raw);
  if (!cleaned) return true;
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'https:') return Boolean(parsed.hostname);
    if (parsed.protocol === 'http:') {
      return Boolean(parsed.hostname);
    }
    return false;
  } catch {
    return false;
  }
}

export function readStoredApiBaseUrl(): string {
  if (typeof window === 'undefined') return '';
  try {
    const raw = window.localStorage.getItem(API_BASE_STORAGE_KEY);
    if (!raw || !isValidServerBaseUrl(raw)) return '';
    return normalizeApiBase(raw);
  } catch {
    return '';
  }
}

export function saveStoredApiBaseUrl(raw: string): string {
  const cleaned = normalizeApiBase(raw);
  if (typeof window !== 'undefined') {
    try {
      if (!cleaned) {
        window.localStorage.removeItem(API_BASE_STORAGE_KEY);
      } else {
        window.localStorage.setItem(API_BASE_STORAGE_KEY, cleaned);
      }
    } catch {
      // ignore storage errors
    }
  }
  return cleaned;
}

export function resolveApiBaseUrl(): string {
  const stored = readStoredApiBaseUrl();
  if (stored) return stored;
  return normalizeApiBase(import.meta.env.VITE_API_BASE_URL);
}

export function buildApiUrl(path: string, rawBase?: string | null): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const base =
    rawBase !== undefined ? normalizeApiBase(rawBase) : resolveApiBaseUrl();
  return `${base}${cleanPath}`;
}

export function isNativeCapacitorWebView(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (
    window as { Capacitor?: { isNativePlatform?: () => boolean } }
  ).Capacitor;
  return Boolean(cap?.isNativePlatform?.());
}

export interface SafeJsonResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  rawText: string;
}

export async function readJsonSafely<T>(res: Response): Promise<SafeJsonResult<T>> {
  const rawText = await res.text();
  if (!rawText) {
    return { ok: res.ok, status: res.status, data: null, rawText: '' };
  }
  try {
    return {
      ok: res.ok,
      status: res.status,
      data: JSON.parse(rawText) as T,
      rawText,
    };
  } catch {
    return { ok: res.ok, status: res.status, data: null, rawText };
  }
}

export function formatApiHttpError(
  status: number,
  serverError?: string | null,
  fallback = 'AI build helper request failed.',
): string {
  if (serverError && serverError.trim()) return serverError.trim();
  if (status === 504 || status === 408) {
    return `AI server timed out (HTTP ${status}). Try a shorter prompt or retry in a moment.`;
  }
  if (status === 502 || status === 503) {
    return `AI helper server is temporarily unavailable (HTTP ${status}). Please try again shortly.`;
  }
  if (status === 404) {
    return 'AI helper endpoint was not found (HTTP 404). Make sure the server is running or VITE_API_BASE_URL is configured.';
  }
  return `${fallback} (HTTP ${status})`;
}

export function formatAiFetchError(
  err: unknown,
  isNative: boolean,
  apiBase: string,
): string {
  if (isNative && !apiBase) {
    return 'The mobile app needs your published server URL to run AI Helper. Paste it in Server URL below (no rebuild needed), or add VITE_API_BASE_URL in GitHub Actions secrets.';
  }
  if (err instanceof DOMException && (err.name === 'AbortError' || err.name === 'TimeoutError')) {
    return 'The AI helper request timed out. Please try a shorter prompt or retry.';
  }
  if (err instanceof Error && err.name === 'AbortError') {
    return 'The AI helper request timed out. Please try a shorter prompt or retry.';
  }
  return 'Unable to reach the AI helper server. Check your connection or try again in a moment.';
}
