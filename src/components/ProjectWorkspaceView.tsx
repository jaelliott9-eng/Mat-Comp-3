import { useMemo, useState } from 'react';
import {
  Download,
  FilePlus2,
  FolderOpen,
  GitCompareArrows,
  Package,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  WandSparkles,
} from 'lucide-react';
import { AdaptiveIconSplashConfig } from '../utils/adaptiveIconSplash';
import { M3ColorScheme, M3ThemeBundle, ShapeStyle } from '../utils/m3Color';
import { MaterialYouWidgetConfig } from '../utils/materialYouGrid';
import { TypographyMotionConfig } from '../utils/studioPresets';
import {
  buildCapacitorAndroidResFiles,
  buildSyncedStudioThemeFiles,
  computeSimpleLineDiff,
} from '../utils/studioNextGen';
import { createZipArchive } from '../utils/zipExporter';
import {
  buildApiUrl,
  formatAiFetchError,
  formatApiHttpError,
  isNativeCapacitorWebView,
  readJsonSafely,
  resolveApiBaseUrl,
} from '../utils/apiBase';
import { ScreenshotMatrixCard } from './ScreenshotMatrixCard';
import { WorkspaceChangelogCard } from './WorkspaceChangelogCard';
import { StudioWorkspace } from '../utils/studioWorkspaces';

type ProjectFile = { path: string; content: string };

const STORAGE_KEY = 'm3studio.projectWorkspace.v1';
const SNAPSHOT_STORAGE_KEY = 'm3studio.projectWorkspace.snapshot.v1';

const starterFiles: ProjectFile[] = [
  {
    path: 'settings.gradle.kts',
    content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "MaterialStudioProject"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    content: `plugins {
    id("com.android.application") version "8.9.1" apply false
    id("org.jetbrains.kotlin.android") version "2.1.20" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.1.20" apply false
}
`,
  },
  {
    path: 'app/build.gradle.kts',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.example.materialstudio"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.example.materialstudio"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"
    }

    buildFeatures { compose = true }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2025.05.00"))
    implementation("androidx.activity:activity-compose:1.10.1")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-tooling-preview")
    debugImplementation("androidx.compose.ui:ui-tooling")
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    content: `<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application
        android:allowBackup="true"
        android:label="My Material App"
        android:theme="@android:style/Theme.Material.Light.NoActionBar">
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/java/com/example/materialstudio/MainActivity.kt',
    content: `package com.example.materialstudio

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { MaterialTheme { StarterScreen() } }
    }
}

@Composable
private fun StarterScreen() {
    Surface(modifier = Modifier.fillMaxSize()) {
        Column(
            modifier = Modifier.padding(24.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            Text("My Material 3 App", style = MaterialTheme.typography.headlineMedium)
            Text("Start building your Android app here.")
            Button(onClick = { }) { Text("Get started") }
        }
    }
}
`,
  },
];

function loadWorkspace(): ProjectFile[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return starterFiles;
    const parsed = JSON.parse(saved) as ProjectFile[];
    return Array.isArray(parsed) && parsed.length ? parsed : starterFiles;
  } catch {
    return starterFiles;
  }
}

function loadSnapshot(): ProjectFile[] {
  try {
    const saved = localStorage.getItem(SNAPSHOT_STORAGE_KEY);
    if (!saved) return starterFiles;
    const parsed = JSON.parse(saved) as ProjectFile[];
    return Array.isArray(parsed) && parsed.length ? parsed : starterFiles;
  } catch {
    return starterFiles;
  }
}

function stripCodeFence(value: string): string {
  const trimmed = value.trim();
  const match = trimmed.match(/^```(?:kotlin|kts|xml|gradle|text)?\s*([\s\S]*?)\s*```$/i);
  return match ? match[1].trim() : trimmed;
}

function triggerZipDownload(entries: ProjectFile[], filename: string) {
  const bytes = createZipArchive(entries);
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  const blob = new Blob([buffer], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

interface ProjectWorkspaceViewProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (message: string) => void;
  bundle?: M3ThemeBundle;
  shapeStyle?: ShapeStyle;
  typographyConfig?: TypographyMotionConfig;
  adaptiveIconConfig?: AdaptiveIconSplashConfig;
  packageName?: string;
  appName?: string;
  glanceWidget?: MaterialYouWidgetConfig;
  workspaces?: StudioWorkspace[];
}

export function ProjectWorkspaceView({
  scheme,
  onTriggerSnackbar,
  bundle,
  shapeStyle = 'standard',
  typographyConfig,
  adaptiveIconConfig,
  packageName = 'com.example.materialstudio',
  appName = 'Compose M3 Studio',
  glanceWidget,
  workspaces = [],
}: ProjectWorkspaceViewProps) {
  const [files, setFiles] = useState<ProjectFile[]>(loadWorkspace);
  const [snapshotFiles, setSnapshotFiles] = useState<ProjectFile[]>(loadSnapshot);
  const [activePath, setActivePath] = useState(files[0]?.path ?? '');
  const [projectName, setProjectName] = useState(appName || 'My Material 3 App');
  const [newPath, setNewPath] = useState('');
  const [request, setRequest] = useState('');
  const [draft, setDraft] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDiff, setShowDiff] = useState(false);
  const [diffBase, setDiffBase] = useState<'snapshot' | 'starter'>('snapshot');

  const activeFile = files.find((file) => file.path === activePath) ?? files[0];
  const fileCountLabel = useMemo(() => `${files.length} project files`, [files.length]);

  const persistSnapshot = (nextSnapshot: ProjectFile[]) => {
    setSnapshotFiles(nextSnapshot);
    try {
      localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(nextSnapshot));
    } catch {
      // Ignore storage quota issues for snapshot
    }
  };

  const persistWorkspace = (nextFiles: ProjectFile[]) => {
    setFiles(nextFiles);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextFiles));
    } catch {
      // Ignore quota errors on automatic sync
    }
  };

  const updateActiveFile = (content: string) => {
    if (!activeFile) return;
    setFiles((current) =>
      current.map((file) => (file.path === activeFile.path ? { ...file, content } : file)),
    );
  };

  const saveProject = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
      persistSnapshot(files);
      onTriggerSnackbar('Project & rollback snapshot saved on this device');
    } catch {
      setError('Unable to save. The project may be too large for local device storage.');
    }
  };

  const upsertFiles = (incoming: ProjectFile[]) => {
    persistSnapshot(files);
    const next = [...files];
    for (const file of incoming) {
      const idx = next.findIndex((existing) => existing.path === file.path);
      if (idx >= 0) {
        next[idx] = file;
      } else {
        next.push(file);
      }
    }
    persistWorkspace(next);
    return next;
  };

  const syncStudioTheme = () => {
    if (!bundle || !typographyConfig) {
      onTriggerSnackbar('Theme bundle unavailable to sync');
      return;
    }
    const generated = buildSyncedStudioThemeFiles({
      bundle,
      shapeStyle,
      typographyConfig,
      packageName,
      glanceWidget,
    });
    upsertFiles(generated);
    const colorFile = generated.find((f) => f.path.endsWith('/Color.kt')) ?? generated[0];
    if (colorFile) setActivePath(colorFile.path);
    setDraft(null);
    setShowDiff(true);
    setDiffBase('snapshot');
    onTriggerSnackbar(`Synced ${generated.length} Material 3 files into Workspace`);
  };

  const exportAndroidResPack = () => {
    if (!bundle || !adaptiveIconConfig) {
      onTriggerSnackbar('Icon/theme settings unavailable');
      return;
    }
    const resFiles = buildCapacitorAndroidResFiles(bundle, adaptiveIconConfig, projectName || appName);
    triggerZipDownload(resFiles, 'android-res-sync.zip');
    onTriggerSnackbar(`Downloaded android-res-sync.zip (${resFiles.length} Capacitor res files)`);
  };

  const handleAddGeneratedFile = (path: string, content: string) => {
    upsertFiles([{ path, content }]);
    setActivePath(path);
    setDraft(null);
    setShowDiff(true);
    setDiffBase('snapshot');
    onTriggerSnackbar(`Added ${path.split('/').pop()} to Workspace`);
  };

  const addFile = () => {
    const path = newPath.trim().replace(/^\/+/, '');
    if (!path || path.split('/').some((part) => part === '..') || files.some((file) => file.path === path)) {
      setError('Enter a unique project-relative file path. Parent-directory paths are not allowed.');
      return;
    }
    setFiles((current) => [...current, { path, content: '' }]);
    setActivePath(path);
    setNewPath('');
    setDraft(null);
    setError(null);
  };

  const removeFile = () => {
    if (!activeFile || files.length <= 1) return;
    const remaining = files.filter((file) => file.path !== activeFile.path);
    setFiles(remaining);
    setActivePath(remaining[0].path);
    setDraft(null);
  };

  const generateEdit = async () => {
    if (!activeFile || !request.trim() || loading) return;
    const apiBase = resolveApiBaseUrl();
    const isNative = isNativeCapacitorWebView();
    if (isNative && !apiBase) {
      setError(formatAiFetchError(null, true, ''));
      return;
    }

    setLoading(true);
    setError(null);
    setDraft(null);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 90000);
    try {
      const response = await fetch(buildApiUrl('/api/ai/build-helper', apiBase), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          mode: 'compose-gen',
          prompt: [
            'You are editing a real native Android Kotlin/Jetpack Compose project.',
            'Return ONLY the complete replacement contents for the single file below. Do not use Markdown fences or explanations.',
            `File path: ${activeFile.path}`,
            'User requested change:',
            request.trim(),
            'Current file contents:',
            activeFile.content,
            'Keep the project package, imports, APIs, and existing behavior consistent unless the request requires changing them.',
          ].join('\n\n'),
          themeContext: { packageName },
        }),
      });
      const parsed = await readJsonSafely<{ text?: string; error?: string }>(response);
      if (!parsed.ok) {
        throw new Error(formatApiHttpError(parsed.status, parsed.data?.error, 'AI edit request failed.'));
      }
      if (!parsed.data) {
        throw new Error('AI server returned an unexpected non-JSON response. Please try again.');
      }
      const generated = stripCodeFence(parsed.data.text ?? '');
      if (!generated.trim()) throw new Error('AI returned an empty file.');
      setDraft(generated);
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError' && !/failed to fetch/i.test(err.message)) {
        setError(err.message);
      } else {
        setError(formatAiFetchError(err, isNative, apiBase));
      }
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const applyDraft = () => {
    if (draft === null || !activeFile) return;
    persistSnapshot(files);
    updateActiveFile(draft);
    setDraft(null);
    setShowDiff(true);
    setDiffBase('snapshot');
    onTriggerSnackbar(`Applied AI changes to ${activeFile.path}`);
  };

  const exportProject = () => {
    const filename = `${projectName.trim().replace(/[^a-z0-9-_]+/gi, '-') || 'android-project'}.zip`;
    triggerZipDownload(files, filename);
    onTriggerSnackbar(`Exported ${files.length} files as a ZIP`);
  };

  const comparisonBaseFile = useMemo(() => {
    if (!activeFile) return null;
    const pool = diffBase === 'snapshot' ? snapshotFiles : starterFiles;
    return pool.find((file) => file.path === activeFile.path) ?? null;
  }, [activeFile, diffBase, snapshotFiles]);

  const diffLines = useMemo(() => {
    if (!activeFile) return [];
    const oldText = comparisonBaseFile?.content ?? '';
    return computeSimpleLineDiff(oldText, activeFile.content);
  }, [activeFile, comparisonBaseFile]);

  const diffStats = useMemo(() => {
    let added = 0;
    let removed = 0;
    for (const line of diffLines) {
      if (line.type === 'added') added++;
      else if (line.type === 'removed') removed++;
    }
    return { added, removed };
  }, [diffLines]);

  const restoreActiveFile = () => {
    if (!activeFile || !comparisonBaseFile) return;
    updateActiveFile(comparisonBaseFile.content);
    onTriggerSnackbar(
      `Restored ${activeFile.path.split('/').pop()} from ${diffBase === 'snapshot' ? 'Pre-Sync Snapshot' : 'Starter Default'}`,
    );
  };

  const buttonStyle = { backgroundColor: scheme.primary, color: scheme.onPrimary };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold">Android Project Workspace</h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Sync live Material 3 Compose tokens, compare multi-file diffs, export Capacitor android/res overlays, and generate Compose screenshot tests.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {bundle && typographyConfig && (
            <button
              type="button"
              onClick={syncStudioTheme}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
            >
              <RefreshCw className="h-3.5 w-3.5" /> Sync Studio Theme
            </button>
          )}
          {bundle && adaptiveIconConfig && (
            <button
              type="button"
              onClick={exportAndroidResPack}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              <Package className="h-3.5 w-3.5" /> Export android/res ZIP
            </button>
          )}
          <button
            type="button"
            onClick={saveProject}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" /> Save
          </button>
          <button
            type="button"
            onClick={exportProject}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold cursor-pointer"
            style={buttonStyle}
          >
            <Download className="h-3.5 w-3.5" /> Export ZIP
          </button>
        </div>
      </div>

      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 space-y-3">
        <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-300">Project name</label>
        <input
          value={projectName}
          onChange={(event) => setProjectName(event.target.value)}
          className="h-10 w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3 text-sm"
        />
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <FolderOpen className="h-4 w-4" /> Project files{' '}
            <span className="text-neutral-500 font-normal">{fileCountLabel}</span>
          </div>
          <button
            type="button"
            onClick={removeFile}
            disabled={files.length <= 1}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-red-600 disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" /> Remove selected
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {files.map((file) => (
            <button
              key={file.path}
              type="button"
              onClick={() => {
                setActivePath(file.path);
                setDraft(null);
              }}
              className={`max-w-full truncate rounded-lg border px-2.5 py-2 text-left text-[11px] font-mono cursor-pointer ${
                activeFile?.path === file.path ? 'border-transparent' : 'border-neutral-200 dark:border-neutral-700'
              }`}
              style={
                activeFile?.path === file.path
                  ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }
                  : undefined
              }
            >
              {file.path}
            </button>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            value={newPath}
            onChange={(event) => setNewPath(event.target.value)}
            placeholder="Add file, e.g. app/src/main/java/.../SettingsScreen.kt"
            className="h-10 min-w-0 flex-1 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 px-3 text-xs font-mono"
          />
          <button
            type="button"
            onClick={addFile}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-neutral-200 dark:border-neutral-700 px-3 text-xs font-semibold cursor-pointer"
          >
            <FilePlus2 className="h-4 w-4" /> Add file
          </button>
        </div>
      </section>

      {activeFile && (
        <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold">Code editor</h2>
              <p className="truncate text-[11px] font-mono text-neutral-500">{activeFile.path}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={showDiff}
                onClick={() => setShowDiff((prev) => !prev)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 px-2.5 text-xs font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
              >
                <GitCompareArrows className="h-3.5 w-3.5" />
                {showDiff ? 'Hide Diff' : 'Diff & Rollback'}
              </button>
              <span className="rounded-md bg-neutral-100 dark:bg-neutral-800 px-2 py-1 text-[10px] text-neutral-500">
                Local project file
              </span>
            </div>
          </div>

          <textarea
            spellCheck={false}
            value={activeFile.content}
            onChange={(event) => updateActiveFile(event.target.value)}
            className="min-h-[300px] w-full resize-y rounded-xl bg-neutral-950 p-3 font-mono text-[11px] leading-relaxed text-neutral-100 outline-none"
          />

          {showDiff && (
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex p-0.5 rounded-lg bg-neutral-200/70 dark:bg-neutral-800">
                    <button
                      type="button"
                      onClick={() => setDiffBase('snapshot')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                        diffBase === 'snapshot'
                          ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                          : 'text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      Pre-Sync Snapshot
                    </button>
                    <button
                      type="button"
                      onClick={() => setDiffBase('starter')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                        diffBase === 'starter'
                          ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-xs'
                          : 'text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      Starter Default
                    </button>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                    +{diffStats.added}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-red-600 dark:text-red-400">
                    -{diffStats.removed}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={!comparisonBaseFile || (diffStats.added === 0 && diffStats.removed === 0)}
                  onClick={restoreActiveFile}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-2.5 text-[11px] font-semibold disabled:opacity-40 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Restore File
                </button>
              </div>

              {!comparisonBaseFile && (
                <p className="text-[11px] text-neutral-500">
                  New file — no baseline copy exists in {diffBase === 'snapshot' ? 'Pre-Sync Snapshot' : 'Starter Default'}. Showing all lines as added.
                </p>
              )}

              <div className="max-h-64 overflow-auto rounded-lg bg-neutral-950 font-mono text-[11px] leading-relaxed">
                {diffLines.map((line, index) => (
                  <div
                    key={`${index}-${line.type}`}
                    className={`flex gap-3 px-3 py-0.5 whitespace-pre ${
                      line.type === 'added'
                        ? 'bg-emerald-950/60 text-emerald-200'
                        : line.type === 'removed'
                          ? 'bg-red-950/60 text-red-200'
                          : 'text-neutral-300'
                    }`}
                  >
                    <span className="w-7 shrink-0 text-right opacity-45 tabular-nums select-none">
                      {line.lineNumberOld ?? ''}
                    </span>
                    <span className="w-7 shrink-0 text-right opacity-45 tabular-nums select-none">
                      {line.lineNumberNew ?? ''}
                    </span>
                    <span className="w-3 shrink-0 select-none">
                      {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
                    </span>
                    <span>{line.text || ' '}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <WandSparkles className="h-4 w-4" style={{ color: scheme.primary }} />
          <h2 className="text-sm font-semibold">AI file editor</h2>
        </div>
        <p className="text-xs text-neutral-500">
          Describe a change. AI drafts a complete replacement for the selected file. Review it before applying.
        </p>
        <textarea
          rows={3}
          value={request}
          onChange={(event) => setRequest(event.target.value)}
          placeholder="Example: Add a Material 3 settings screen with switches for notifications and dark mode."
          className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 p-3 text-sm"
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={loading || !request.trim()}
            onClick={generateEdit}
            className="inline-flex h-10 items-center gap-2 rounded-lg px-4 text-xs font-semibold disabled:opacity-50 cursor-pointer"
            style={buttonStyle}
          >
            <Sparkles className="h-4 w-4" /> {loading ? 'Generating…' : 'Generate file changes'}
          </button>
          {draft !== null && (
            <button
              type="button"
              onClick={applyDraft}
              className="inline-flex h-10 items-center rounded-lg border border-neutral-200 dark:border-neutral-700 px-4 text-xs font-semibold cursor-pointer"
            >
              Apply changes
            </button>
          )}
        </div>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-300">
            {error}
          </p>
        )}
        {draft !== null && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold">Review AI draft</h3>
              <button type="button" onClick={() => setDraft(null)} className="text-xs text-neutral-500 underline cursor-pointer">
                Discard
              </button>
            </div>
            <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap rounded-xl bg-neutral-950 p-3 font-mono text-[11px] leading-relaxed text-neutral-100">
              {draft}
            </pre>
            <p className="text-[11px] text-neutral-500">
              Applying replaces only the selected local file. It does not change the installed Material 3 Studio app or build an APK.
            </p>
          </div>
        )}
      </section>

      <ScreenshotMatrixCard
        scheme={scheme}
        packageName={packageName}
        onAddTestFileToWorkspace={handleAddGeneratedFile}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {workspaces.length > 0 && (
        <WorkspaceChangelogCard
          scheme={scheme}
          workspaces={workspaces}
          onTriggerSnackbar={onTriggerSnackbar}
        />
      )}
    </div>
  );
}

