import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  CloudUpload,
  Copy,
  FileUp,
  Loader2,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { ContrastLevel, M3ColorScheme, ShapeStyle } from '../utils/m3Color';
import {
  UploadedThemeRecord,
  parseUploadedThemeFileJson,
} from '../utils/studioExpansion';
import { buildApiUrl } from '../utils/apiBase';

const AUTO_UPLOAD_KEY = 'm3studio.autoUploadThemes.v1';

interface ThemeUploadHubSectionProps {
  scheme: M3ColorScheme;
  seedHex: string;
  isDark: boolean;
  amoledBlack: boolean;
  contrastLevel: ContrastLevel;
  shapeStyle: ShapeStyle;
  onApplyUploadedTheme?: (theme: {
    seedHex: string;
    isDark: boolean;
    amoledBlack: boolean;
    contrastLevel: ContrastLevel;
    shapeStyle: ShapeStyle;
    name: string;
  }) => void;
  onTriggerSnackbar: (msg: string) => void;
}

export function ThemeUploadHubSection({
  scheme,
  seedHex,
  isDark,
  amoledBlack,
  contrastLevel,
  shapeStyle,
  onApplyUploadedTheme,
  onTriggerSnackbar,
}: ThemeUploadHubSectionProps) {
  const [name, setName] = useState('My Custom Theme');
  const [tagsText, setTagsText] = useState('material3, galaxy');
  const [autoUpload, setAutoUpload] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(AUTO_UPLOAD_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [themes, setThemes] = useState<UploadedThemeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const lastAutoSigRef = useRef<string>('');
  const [adminKey, setAdminKey] = useState('');

  const fetchThemes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(buildApiUrl('/api/themes/library'));
      if (!res.ok) return;
      const data = (await res.json()) as { themes?: UploadedThemeRecord[] };
      if (Array.isArray(data.themes)) setThemes(data.themes);
    } catch {
      // Quietly ignore offline error on initial fetch
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchThemes();
  }, [fetchThemes]);

  const postTheme = useCallback(
    async (payload: {
      name: string;
      seedHex: string;
      isDark: boolean;
      amoledBlack: boolean;
      contrastLevel: ContrastLevel;
      shapeStyle: ShapeStyle;
      tags: string[];
      source: 'studio' | 'auto-sync' | 'file-upload';
    }, quiet = false) => {
      setUploading(true);
      setError(null);
      try {
        const res = await fetch(buildApiUrl('/api/themes/upload'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as {
          themes?: UploadedThemeRecord[];
          error?: string;
        };
        if (!res.ok) {
          setError(data.error || 'Theme upload failed.');
          return;
        }
        if (Array.isArray(data.themes)) setThemes(data.themes);
        if (!quiet) {
          onTriggerSnackbar(`Uploaded "${payload.name}" to your live Theme Feed`);
        }
      } catch {
        setError('Could not reach the theme upload endpoint.');
      } finally {
        setUploading(false);
      }
    },
    [onTriggerSnackbar],
  );

  // Automatic debounced upload whenever active theme changes and Auto-Upload is enabled
  useEffect(() => {
    if (!autoUpload) return;
    const signature = `${seedHex}|${isDark}|${amoledBlack}|${contrastLevel}|${shapeStyle}`;
    if (!lastAutoSigRef.current) {
      lastAutoSigRef.current = signature;
      return;
    }
    if (lastAutoSigRef.current === signature) return;
    const timer = window.setTimeout(() => {
      lastAutoSigRef.current = signature;
      const tags = tagsText.split(',').map((t) => t.trim()).filter(Boolean);
      void postTheme(
        {
          name: `${name.trim() || 'Studio Theme'} (Auto)`,
          seedHex,
          isDark,
          amoledBlack,
          contrastLevel,
          shapeStyle,
          tags,
          source: 'auto-sync',
        },
        true,
      );
      onTriggerSnackbar(`Auto-uploaded ${seedHex} (${isDark ? 'Dark' : 'Light'})`);
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [autoUpload, seedHex, isDark, amoledBlack, contrastLevel, shapeStyle, name, tagsText, postTheme, onTriggerSnackbar]);

  const toggleAutoUpload = () => {
    const next = !autoUpload;
    setAutoUpload(next);
    try {
      window.localStorage.setItem(AUTO_UPLOAD_KEY, String(next));
    } catch {
      // Ignore storage failures
    }
    lastAutoSigRef.current = `${seedHex}|${isDark}|${amoledBlack}|${contrastLevel}|${shapeStyle}`;
    onTriggerSnackbar(next ? 'Auto-upload enabled for theme changes' : 'Auto-upload paused');
  };

  const handleManualUpload = () => {
    const tags = tagsText.split(',').map((t) => t.trim()).filter(Boolean);
    void postTheme({
      name: name.trim() || 'Studio Theme',
      seedHex,
      isDark,
      amoledBlack,
      contrastLevel,
      shapeStyle,
      tags,
      source: 'studio',
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseUploadedThemeFileJson(text);
      if (!parsed.ok) {
        setError(parsed.error);
        return;
      }
      void postTheme(parsed.value);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(buildApiUrl(`/api/themes/${encodeURIComponent(id)}`), {
        method: 'DELETE',
        headers: { 'x-admin-key': adminKey.trim() },
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setError(body.error || 'Failed to remove theme.');
        return;
      }
      setError(null);
      const data = (await res.json()) as { themes?: UploadedThemeRecord[] };
      if (Array.isArray(data.themes)) setThemes(data.themes);
      onTriggerSnackbar('Removed theme from library');
    } catch {
      setError('Failed to remove theme.');
    }
  };

  const handleCopyLink = async (t: UploadedThemeRecord) => {
    const url = `${window.location.origin}/?seed=${encodeURIComponent(t.seedHex)}&dark=${t.isDark ? '1' : '0'}&shape=${t.shapeStyle}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Ignore clipboard failures
    }
    setCopiedId(t.id);
    onTriggerSnackbar(`Copied link for "${t.name}"`);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <section
      aria-label="Theme Upload and Auto-Publish Hub"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <CloudUpload className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Theme Upload &amp; Auto-Publish Hub
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Upload active themes or <span className="font-mono">.json</span> files directly to your app&apos;s live Theme Feed—or enable auto-upload to publish edits automatically.
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-pressed={autoUpload}
          onClick={toggleAutoUpload}
          className={`inline-flex items-center gap-1.5 px-3 h-8 text-xs font-semibold rounded-lg border cursor-pointer ${
            autoUpload ? 'border-transparent' : 'border-neutral-200 dark:border-neutral-700'
          }`}
          style={
            autoUpload
              ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }
              : undefined
          }
        >
          <RefreshCw className={`w-3.5 h-3.5 ${autoUpload ? 'animate-spin' : ''}`} style={autoUpload ? { animationDuration: '6s' } : undefined} />
          Auto-Upload: {autoUpload ? 'On' : 'Off'}
        </button>
      </div>

      {/* Upload Form */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-label="Theme upload name"
          placeholder="Theme name"
          className="md:col-span-4 h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
        />
        <input
          type="text"
          value={tagsText}
          onChange={(e) => setTagsText(e.target.value)}
          aria-label="Theme upload tags"
          placeholder="Tags (comma-separated)"
          className="md:col-span-4 h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
        />
        <div className="md:col-span-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={uploading}
            onClick={handleManualUpload}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 h-9 text-xs font-semibold rounded-lg disabled:opacity-50 cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CloudUpload className="w-3.5 h-3.5" />}
            Upload Theme
          </button>
          <label className="inline-flex items-center justify-center gap-1.5 px-3 h-9 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer">
            <FileUp className="w-3.5 h-3.5" />
            <span>JSON</span>
            <input type="file" accept="application/json,.json" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <input
        type="password"
        value={adminKey}
        onChange={(e) => setAdminKey(e.target.value)}
        aria-label="Theme admin key"
        placeholder="Admin key (only needed to delete)"
        autoComplete="off"
        className="w-full md:w-80 h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
      />

      {/* Feed */}
      <div className="space-y-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-neutral-700 dark:text-neutral-300">
            Uploaded Theme Feed ({themes.length})
          </span>
          {loading && <span className="text-neutral-400 text-[11px]">Refreshing…</span>}
        </div>

        {themes.length === 0 ? (
          <div className="rounded-xl border border-dashed border-neutral-200 dark:border-neutral-800 p-4 text-center text-xs text-neutral-500">
            No themes uploaded yet. Click <strong>Upload Theme</strong> or drop in a Studio/Theme Park JSON file.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {themes.map((t) => (
              <div
                key={t.id}
                className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/70 p-3 flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className="w-8 h-8 rounded-lg shrink-0 border border-black/15"
                    style={{ backgroundColor: t.seedHex }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold truncate text-neutral-900 dark:text-neutral-100">
                      {t.name}
                    </div>
                    <div className="text-[10px] font-mono text-neutral-500 truncate">
                      {t.seedHex} · {t.isDark ? (t.amoledBlack ? 'AMOLED' : 'Dark') : 'Light'} · {t.shapeStyle}
                    </div>
                  </div>
                </div>

                {t.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {t.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-1.5 py-0.5 rounded-md text-[10px] bg-neutral-200/70 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-neutral-200/70 dark:border-neutral-800">
                  <div className="flex items-center gap-1.5">
                    {onApplyUploadedTheme && (
                      <button
                        type="button"
                        onClick={() =>
                          onApplyUploadedTheme({
                            seedHex: t.seedHex,
                            isDark: t.isDark,
                            amoledBlack: t.amoledBlack,
                            contrastLevel: t.contrastLevel,
                            shapeStyle: t.shapeStyle,
                            name: t.name,
                          })
                        }
                        className="px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer"
                        style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
                      >
                        Apply
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleCopyLink(t)}
                      aria-label={`Copy share link for ${t.name}`}
                      className="p-1 rounded-md text-neutral-500 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"
                    >
                      {copiedId === t.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDelete(t.id)}
                    aria-label={`Delete uploaded theme ${t.name}`}
                    className="p-1 rounded-md text-neutral-400 hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
