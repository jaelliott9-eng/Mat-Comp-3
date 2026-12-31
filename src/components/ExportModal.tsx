import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, FileCheck2, Upload, X } from 'lucide-react';
import {
  AndroidClockAndSystemConfig,
  generateAndroidClockComposeCode,
} from '../utils/androidCustomizer';
import {
  GradleSetupConfig,
  generateAppGradleKts,
  generateVersionCatalogToml,
} from '../utils/androidDevTools';
import {
  AdaptiveIconSplashConfig,
  createDefaultAdaptiveIconSplashConfig,
  generateAdaptiveIconXml,
  generateIconBackgroundXml,
  generateSplashThemeXml,
} from '../utils/adaptiveIconSplash';
import {
  M3ThemeBundle,
  ShapeStyle,
  generateColorKt,
  generateThemeKt,
} from '../utils/m3Color';
import {
  NavFlowConfig,
  createDefaultNavFlowConfig,
  generateComposeNavGraphKt,
} from '../utils/navFlowBuilder';
import {
  TypographyMotionConfig,
  generateDynamicTypeKt,
  generateMotionTokensKt,
} from '../utils/studioPresets';
import {
  createDefaultProductionBuildConfig,
  generateGitHubActionsApkWorkflowYml,
} from '../utils/androidBuildTemplate';
import { createZipArchive } from '../utils/zipExporter';
import { StudioBackupState } from '../utils/studioBackup';
import { RollbackRecord } from '../utils/studioHistory';
import {
  ImportedDesignTokensPatch,
  exportW3CDesignTokensJson,
  parseW3CDesignTokensJson,
} from '../utils/designTokens';
import { generateThemeCss } from '../utils/cssThemeExport';
import {
  generateAndroidColorsXml,
  generateFlutterThemeDart,
  generateSwiftUiTheme,
} from '../utils/crossPlatformExports';
import { StudioBackupSection } from './StudioBackupSection';

export type ExportFileKey =
  | 'Color.kt'
  | 'Theme.kt'
  | 'Type.kt'
  | 'ClockFaceConfig.kt'
  | 'AppNavGraph.kt'
  | 'MotionTokens.kt'
  | 'ic_launcher.xml'
  | 'themes_splash.xml'
  | 'colors.xml'
  | 'Theme.swift'
  | 'theme.dart'
  | 'libs.versions.toml'
  | 'build.gradle.kts'
  | 'build-apk.yml'
  | 'tokens.json'
  | 'theme.css';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  bundle: M3ThemeBundle;
  shapeStyle: ShapeStyle;
  androidConfig: AndroidClockAndSystemConfig;
  typographyConfig: TypographyMotionConfig;
  gradleConfig: GradleSetupConfig;
  adaptiveIconConfig?: AdaptiveIconSplashConfig;
  navFlowConfig?: NavFlowConfig;
  onOpenBuildChecklist?: () => void;
  backupState?: StudioBackupState;
  onRestoreStudioBackup?: (patch: Partial<StudioBackupState>, sectionCount: number) => void;
  workspaces?: unknown[];
  activeWorkspaceId?: string;
  onRestoreWorkspaces?: (workspaces: unknown[], activeWorkspaceId?: string) => void;
  initialFile?: ExportFileKey;
  rollbackRecord?: RollbackRecord | null;
  onApplyRollback?: () => void;
  onImportDesignTokens?: (patch: ImportedDesignTokensPatch) => void;
  onTriggerSnackbar: (msg: string) => void;
}

export function ExportModal({
  isOpen,
  onClose,
  bundle,
  shapeStyle,
  androidConfig,
  typographyConfig,
  gradleConfig,
  adaptiveIconConfig,
  navFlowConfig,
  onOpenBuildChecklist,
  backupState,
  onRestoreStudioBackup,
  workspaces,
  activeWorkspaceId,
  onRestoreWorkspaces,
  initialFile,
  rollbackRecord,
  onApplyRollback,
  onImportDesignTokens,
  onTriggerSnackbar,
}: ExportModalProps) {
  const [activeFile, setActiveFile] = useState<ExportFileKey>(initialFile ?? 'Color.kt');
  const [packageName, setPackageName] = useState(gradleConfig.packageName || 'com.studio.m3.theme');
  const [copied, setCopied] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const tokenInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen && initialFile) setActiveFile(initialFile);
  }, [isOpen, initialFile]);

  useEffect(() => {
    setPackageName(gradleConfig.packageName || 'com.studio.m3.theme');
  }, [gradleConfig.packageName]);

  const files = useMemo(() => {
    const safePkg = packageName.trim() || 'com.studio.m3.theme';
    const pkgPath = safePkg.replace(/\./g, '/');
    const resolvedGradle: GradleSetupConfig = { ...gradleConfig, packageName: safePkg };
    const resolvedIconCfg = adaptiveIconConfig ?? createDefaultAdaptiveIconSplashConfig();
    const resolvedNavCfg = navFlowConfig ?? createDefaultNavFlowConfig();
    return {
      'Color.kt': {
        zipPath: `app/src/main/java/${pkgPath}/ui/theme/Color.kt`,
        content: generateColorKt(bundle, `${safePkg}.ui.theme`),
      },
      'Theme.kt': {
        zipPath: `app/src/main/java/${pkgPath}/ui/theme/Theme.kt`,
        content: generateThemeKt(bundle, shapeStyle, `${safePkg}.ui.theme`),
      },
      'Type.kt': {
        zipPath: `app/src/main/java/${pkgPath}/ui/theme/Type.kt`,
        content: generateDynamicTypeKt(typographyConfig, `${safePkg}.ui.theme`),
      },
      'ClockFaceConfig.kt': {
        zipPath: `app/src/main/java/${pkgPath}/systemui/ClockFaceConfig.kt`,
        content: generateAndroidClockComposeCode(androidConfig, bundle.seedHex, safePkg),
      },
      'AppNavGraph.kt': {
        zipPath: `app/src/main/java/${pkgPath}/navigation/AppNavGraph.kt`,
        content: generateComposeNavGraphKt(resolvedNavCfg, safePkg),
      },
      'MotionTokens.kt': {
        zipPath: `app/src/main/java/${pkgPath}/ui/theme/MotionTokens.kt`,
        content: generateMotionTokensKt(typographyConfig, `${safePkg}.ui.theme`),
      },
      'ic_launcher.xml': {
        zipPath: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
        content: `${generateAdaptiveIconXml(resolvedIconCfg)}\n\n<!-- res/values/ic_launcher_background.xml -->\n${generateIconBackgroundXml(resolvedIconCfg, bundle.light)}`,
      },
      'themes_splash.xml': {
        zipPath: 'app/src/main/res/values/themes_splash.xml',
        content: generateSplashThemeXml(resolvedIconCfg, bundle.light),
      },
      'colors.xml': {
        zipPath: 'app/src/main/res/values/colors.xml',
        content: generateAndroidColorsXml(bundle),
      },
      'Theme.swift': {
        zipPath: 'ios/Theme.swift',
        content: generateSwiftUiTheme(bundle, shapeStyle),
      },
      'theme.dart': {
        zipPath: 'flutter/lib/theme.dart',
        content: generateFlutterThemeDart(bundle, shapeStyle),
      },
      'libs.versions.toml': {
        zipPath: 'gradle/libs.versions.toml',
        content: generateVersionCatalogToml(resolvedGradle),
      },
      'build.gradle.kts': {
        zipPath: 'app/build.gradle.kts',
        content: generateAppGradleKts(resolvedGradle),
      },
      'build-apk.yml': {
        zipPath: '.github/workflows/build-apk.yml',
        content: generateGitHubActionsApkWorkflowYml(createDefaultProductionBuildConfig()),
      },
      'tokens.json': {
        zipPath: 'design/tokens.json',
        content: exportW3CDesignTokensJson({
          bundle,
          shapeStyle,
          typographyConfig,
          packageName: safePkg,
        }),
      },
      'theme.css': {
        zipPath: 'design/theme.css',
        content: generateThemeCss({
          bundle,
          shapeStyle,
          typographyConfig,
        }),
      },
    } satisfies Record<ExportFileKey, { zipPath: string; content: string }>;
  }, [bundle, shapeStyle, androidConfig, typographyConfig, gradleConfig, adaptiveIconConfig, navFlowConfig, packageName]);

  if (!isOpen) return null;

  const activeContent = files[activeFile].content;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar(`Copied ${activeFile}`);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadZip = () => {
    const entries = Object.values(files).map((f) => ({
      path: f.zipPath,
      content: f.content,
    }));
    const bytes = createZipArchive(entries);
    const buffer = bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength,
    ) as ArrayBuffer;
    const blob = new Blob([buffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'compose-m3-android-starter.zip';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    onTriggerSnackbar(`Downloaded compose-m3-android-starter.zip (${entries.length} files)`);
  };

  const handleImportTokensFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onImportDesignTokens) return;
    try {
      const text = await file.text();
      const parsed = parseW3CDesignTokensJson(text);
      if (!parsed.ok) {
        setTokenError(parsed.error);
        return;
      }
      setTokenError(null);
      onImportDesignTokens(parsed.patch);
      onTriggerSnackbar(`Imported tokens.json: ${parsed.patch.summary.join(', ')}`);
    } catch {
      setTokenError('Unable to read tokens.json file.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Export Jetpack Compose Android starter project"
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-3xl rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Export Android Studio Starter Project
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Download Material 3 Kotlin, Navigation, Adaptive Icon/Splash XML, Gradle, and a GitHub Actions APK builder workflow.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap p-1 rounded-xl bg-neutral-100 dark:bg-neutral-950 gap-1">
            {(Object.keys(files) as ExportFileKey[]).map((file) => (
              <button
                key={file}
                type="button"
                onClick={() => setActiveFile(file)}
                className={`px-2.5 py-1.5 text-xs font-mono font-medium rounded-lg cursor-pointer ${
                  activeFile === file
                    ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                    : 'text-neutral-500'
                }`}
              >
                {file}
              </button>
            ))}
          </div>

          <input
            type="text"
            aria-label="Kotlin package name"
            value={packageName}
            onChange={(e) => setPackageName(e.target.value)}
            className="h-8 px-3 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
          />
        </div>

        <div className="text-[11px] font-mono text-neutral-500 px-1">
          ZIP Path: {files[activeFile].zipPath}
        </div>

        <pre className="p-4 rounded-xl bg-neutral-950 text-neutral-100 text-xs font-mono leading-relaxed overflow-x-auto max-h-56">
          <code>{activeContent}</code>
        </pre>

        <div className="flex flex-wrap justify-between items-center gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadZip}
              className="inline-flex items-center gap-1.5 px-4 h-9 text-xs font-semibold rounded-lg cursor-pointer"
              style={{ backgroundColor: bundle.light.primary, color: bundle.light.onPrimary }}
            >
              <Download className="w-3.5 h-3.5" />
              Download Android Starter ZIP
            </button>
            {onOpenBuildChecklist && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenBuildChecklist();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
              >
                <FileCheck2 className="w-3.5 h-3.5" />
                Gradle &amp; Manifest Checklist
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onImportDesignTokens && (
              <>
                <input
                  ref={tokenInputRef}
                  type="file"
                  accept="application/json,.json"
                  aria-label="Import W3C design tokens JSON"
                  onChange={handleImportTokensFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => tokenInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 h-9 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Import tokens.json
                </button>
              </>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : `Copy ${activeFile}`}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 h-9 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
        {tokenError && (
          <p className="text-xs text-red-600 dark:text-red-400">{tokenError}</p>
        )}

        {backupState && onRestoreStudioBackup && (
          <StudioBackupSection
            scheme={bundle.light}
            backupState={backupState}
            onRestoreBackup={onRestoreStudioBackup}
            workspaces={workspaces}
            activeWorkspaceId={activeWorkspaceId}
            onRestoreWorkspaces={onRestoreWorkspaces}
            rollbackRecord={rollbackRecord}
            onApplyRollback={onApplyRollback}
            onTriggerSnackbar={onTriggerSnackbar}
          />
        )}
      </div>
    </div>
  );
}
