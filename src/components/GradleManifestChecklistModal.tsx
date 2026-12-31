import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCheck2,
  Sparkles,
  X,
} from 'lucide-react';
import {
  AndroidClockAndSystemConfig,
  generateAndroidClockComposeCode,
} from '../utils/androidCustomizer';
import { GradleSetupConfig } from '../utils/androidDevTools';
import {
  ProductionBuildConfig,
  evaluateProductionChecklist,
  generateAndroidManifestXml,
  generateApkBuildReadmeMd,
  generateBackupRulesXml,
  generateDataExtractionRulesXml,
  generateGitHubActionsApkWorkflowYml,
  generateGradleProperties,
  generateLauncherForegroundVectorXml,
  generateMainActivityKt,
  generateProductionAppGradleKts,
  generateProductionVersionCatalogToml,
  generateProguardRulesPro,
  generateRootBuildGradleKts,
  generateSettingsGradleKts,
  generateShortcutsXml,
  generateStringsXml,
} from '../utils/androidBuildTemplate';
import {
  AdaptiveIconSplashConfig,
  createDefaultAdaptiveIconSplashConfig,
  generateAdaptiveIconXml,
  generateIconBackgroundXml,
  generateSplashThemeXml,
} from '../utils/adaptiveIconSplash';
import {
  M3ColorScheme,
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
import { createZipArchive } from '../utils/zipExporter';
import { generateStudioDemoAppKt } from '../utils/apkDemoExporter';
import {
  MaterialYouWidgetConfig,
  createDefaultMaterialYouWidgets,
} from '../utils/materialYouGrid';
import { GithubPushHelperSection } from './GithubPushHelperSection';

interface GradleManifestChecklistModalProps {
  isOpen: boolean;
  onClose: () => void;
  scheme: M3ColorScheme;
  bundle: M3ThemeBundle;
  shapeStyle: ShapeStyle;
  gradleConfig: GradleSetupConfig;
  onChangeGradleConfig: (next: GradleSetupConfig) => void;
  prodConfig: ProductionBuildConfig;
  onChangeProdConfig: (next: ProductionBuildConfig) => void;
  androidConfig: AndroidClockAndSystemConfig;
  typographyConfig: TypographyMotionConfig;
  adaptiveIconConfig?: AdaptiveIconSplashConfig;
  navFlowConfig?: NavFlowConfig;
  gridWidgets?: MaterialYouWidgetConfig[];
  onSendToAiAudit: (title: string, payload: string) => void;
  onTriggerSnackbar: (msg: string) => void;
}

type TemplateTabKey =
  | 'AndroidManifest.xml'
  | 'app/build.gradle.kts'
  | 'libs.versions.toml'
  | 'settings.gradle.kts'
  | 'proguard-rules.pro'
  | 'MainActivity.kt'
  | 'StudioDemoApp.kt'
  | 'build-apk.yml'
  | 'shortcuts.xml';

export function GradleManifestChecklistModal({
  isOpen,
  onClose,
  scheme,
  bundle,
  shapeStyle,
  gradleConfig,
  onChangeGradleConfig,
  prodConfig,
  onChangeProdConfig,
  androidConfig,
  typographyConfig,
  adaptiveIconConfig,
  navFlowConfig,
  gridWidgets,
  onSendToAiAudit,
  onTriggerSnackbar,
}: GradleManifestChecklistModalProps) {
  const [activeTab, setActiveTab] = useState<TemplateTabKey>('AndroidManifest.xml');
  const [copied, setCopied] = useState(false);

  const evaluation = useMemo(
    () => evaluateProductionChecklist(gradleConfig, prodConfig),
    [gradleConfig, prodConfig],
  );

  const templateFiles = useMemo(() => {
    const safePkg = gradleConfig.packageName.trim() || 'com.studio.m3.app';
    const pkgPath = safePkg.replace(/\./g, '/');

    const map: Record<TemplateTabKey, { zipPath: string; content: string; hidden?: boolean }> = {
      'AndroidManifest.xml': {
        zipPath: 'app/src/main/AndroidManifest.xml',
        content: generateAndroidManifestXml(gradleConfig, prodConfig),
      },
      'app/build.gradle.kts': {
        zipPath: 'app/build.gradle.kts',
        content: generateProductionAppGradleKts(gradleConfig, prodConfig),
      },
      'libs.versions.toml': {
        zipPath: 'gradle/libs.versions.toml',
        content: generateProductionVersionCatalogToml(gradleConfig, prodConfig),
      },
      'settings.gradle.kts': {
        zipPath: 'settings.gradle.kts',
        content: generateSettingsGradleKts(gradleConfig, prodConfig),
      },
      'proguard-rules.pro': {
        zipPath: 'app/proguard-rules.pro',
        content: generateProguardRulesPro(gradleConfig),
      },
      'MainActivity.kt': {
        zipPath: `app/src/main/java/${pkgPath}/MainActivity.kt`,
        content: generateMainActivityKt(gradleConfig, prodConfig),
      },
      'StudioDemoApp.kt': {
        zipPath: `app/src/main/java/${pkgPath}/StudioDemoApp.kt`,
        content: generateStudioDemoAppKt({
          bundle,
          shapeStyle,
          gradleConfig,
          prodConfig,
          androidConfig,
          typographyConfig,
          gridWidgets: gridWidgets ?? createDefaultMaterialYouWidgets(),
        }),
        hidden: prodConfig.includeDemoApp === false,
      },
      'build-apk.yml': {
        zipPath: '.github/workflows/build-apk.yml',
        content: generateGitHubActionsApkWorkflowYml(prodConfig),
      },
      'shortcuts.xml': {
        zipPath: 'app/src/main/res/xml/shortcuts.xml',
        content: generateShortcutsXml(gradleConfig),
        hidden: !prodConfig.enableAppShortcuts,
      },
    };
    return map;
  }, [gradleConfig, prodConfig, bundle, shapeStyle, androidConfig, typographyConfig, gridWidgets]);

  if (!isOpen) return null;

  const visibleTabs = (Object.keys(templateFiles) as TemplateTabKey[]).filter(
    (key) => !templateFiles[key].hidden,
  );
  const currentKey = visibleTabs.includes(activeTab) ? activeTab : 'AndroidManifest.xml';
  const currentFile = templateFiles[currentKey];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentFile.content);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar(`Copied ${currentKey}`);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadProductionZip = () => {
    const safePkg = gradleConfig.packageName.trim() || 'com.studio.m3.app';
    const pkgPath = safePkg.replace(/\./g, '/');
    const resolvedIconCfg = adaptiveIconConfig ?? createDefaultAdaptiveIconSplashConfig();
    const resolvedNavCfg = navFlowConfig ?? createDefaultNavFlowConfig();

    const resolvedIconXml = generateAdaptiveIconXml(resolvedIconCfg);
    const entries = [
      ...visibleTabs.map((key) => ({
        path: templateFiles[key].zipPath,
        content: templateFiles[key].content,
      })),
      {
        path: 'build.gradle.kts',
        content: generateRootBuildGradleKts(gradleConfig),
      },
      {
        path: 'gradle.properties',
        content: generateGradleProperties(),
      },
      {
        path: 'BUILD_APK_GITHUB.md',
        content: generateApkBuildReadmeMd(gradleConfig, prodConfig),
      },
      {
        path: `app/src/main/java/${pkgPath}/ui/theme/Color.kt`,
        content: generateColorKt(bundle, `${safePkg}.ui.theme`),
      },
      {
        path: `app/src/main/java/${pkgPath}/ui/theme/Theme.kt`,
        content: generateThemeKt(bundle, shapeStyle, `${safePkg}.ui.theme`),
      },
      {
        path: `app/src/main/java/${pkgPath}/ui/theme/Type.kt`,
        content: generateDynamicTypeKt(typographyConfig, `${safePkg}.ui.theme`),
      },
      {
        path: `app/src/main/java/${pkgPath}/ui/theme/MotionTokens.kt`,
        content: generateMotionTokensKt(typographyConfig, `${safePkg}.ui.theme`),
      },
      {
        path: 'docs/compose-snippets/ClockFaceConfig.kt',
        content: generateAndroidClockComposeCode(androidConfig, bundle.seedHex, safePkg),
      },
      {
        path: 'docs/compose-snippets/AppNavGraph.kt',
        content: generateComposeNavGraphKt(resolvedNavCfg, safePkg),
      },
      {
        path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
        content: resolvedIconXml,
      },
      {
        path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
        content: resolvedIconXml,
      },
      {
        path: 'app/src/main/res/drawable/ic_launcher_background.xml',
        content: generateIconBackgroundXml(resolvedIconCfg, bundle.light),
      },
      {
        path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
        content: generateLauncherForegroundVectorXml(bundle.light.onPrimary),
      },
      {
        path: 'app/src/main/res/drawable/ic_launcher_monochrome.xml',
        content: generateLauncherForegroundVectorXml('#FF000000'),
      },
      {
        path: 'app/src/main/res/values/strings.xml',
        content: generateStringsXml(prodConfig),
      },
      {
        path: 'app/src/main/res/values/themes_splash.xml',
        content: generateSplashThemeXml(resolvedIconCfg, bundle.light),
      },
      {
        path: 'app/src/main/res/xml/backup_rules.xml',
        content: generateBackupRulesXml(),
      },
      {
        path: 'app/src/main/res/xml/data_extraction_rules.xml',
        content: generateDataExtractionRulesXml(),
      },
    ];

    const bytes = createZipArchive(entries);
    const buffer = bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength,
    ) as ArrayBuffer;
    const blob = new Blob([buffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'compose-m3-production-template.zip';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    onTriggerSnackbar(`Downloaded production template ZIP (${entries.length} files)`);
  };

  const handleToggleManualCheck = (id: string) => {
    onChangeProdConfig({
      ...prodConfig,
      manualChecks: {
        ...prodConfig.manualChecks,
        [id]: !prodConfig.manualChecks[id],
      },
    });
  };

  const handleSendAudit = () => {
    const combined = `// AndroidManifest.xml\n${templateFiles['AndroidManifest.xml'].content}\n\n// app/build.gradle.kts\n${templateFiles['app/build.gradle.kts'].content}`;
    onClose();
    onSendToAiAudit('Production Build & Manifest Audit', combined);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Gradle and AndroidManifest production export checklist"
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-5xl rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 sm:p-6 space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
              style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
            >
              <FileCheck2 className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-display text-base sm:text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                Production Gradle &amp; AndroidManifest Checklist
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Verify Play Store readiness, permissions, R8 shrinker rules, and export a complete Android build template.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
            <div className="text-left sm:text-right">
              <div className="text-xs font-mono font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                {evaluation.scorePercent}% Ready ({evaluation.passedCount}/{evaluation.totalCount})
              </div>
              <div className="w-32 h-1.5 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden mt-1">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${evaluation.scorePercent}%`,
                    backgroundColor: scheme.primary,
                  }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Gradle and Manifest checklist modal"
              className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Config & Checklist */}
          <div className="lg:col-span-5 space-y-4">
            {/* App & Build Metadata */}
            <section className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-4 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                App &amp; Manifest Configuration
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-neutral-500 mb-1">App Label</label>
                  <input
                    type="text"
                    aria-label="Android app label"
                    value={prodConfig.appName}
                    onChange={(e) =>
                      onChangeProdConfig({ ...prodConfig, appName: e.target.value })
                    }
                    className="w-full h-8 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-neutral-500 mb-1">Application ID</label>
                  <input
                    type="text"
                    aria-label="Application ID package"
                    value={gradleConfig.packageName}
                    onChange={(e) =>
                      onChangeGradleConfig({ ...gradleConfig, packageName: e.target.value })
                    }
                    className="w-full h-8 px-2.5 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-[11px] text-neutral-500 mb-1">Ver Code</label>
                  <input
                    type="number"
                    min={1}
                    aria-label="Version code"
                    value={prodConfig.versionCode}
                    onChange={(e) =>
                      onChangeProdConfig({
                        ...prodConfig,
                        versionCode: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="w-full h-8 px-2 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-neutral-500 mb-1">Ver Name</label>
                  <input
                    type="text"
                    aria-label="Version name"
                    value={prodConfig.versionName}
                    onChange={(e) =>
                      onChangeProdConfig({ ...prodConfig, versionName: e.target.value })
                    }
                    className="w-full h-8 px-2 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-neutral-500 mb-1">minSdk</label>
                  <input
                    type="number"
                    min={21}
                    max={35}
                    aria-label="Minimum SDK"
                    value={gradleConfig.minSdk}
                    onChange={(e) =>
                      onChangeGradleConfig({
                        ...gradleConfig,
                        minSdk: Number(e.target.value) || 26,
                      })
                    }
                    className="w-full h-8 px-2 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-neutral-500 mb-1">targetSdk</label>
                  <input
                    type="number"
                    min={28}
                    max={36}
                    aria-label="Target SDK"
                    value={gradleConfig.targetSdk}
                    onChange={(e) =>
                      onChangeGradleConfig({
                        ...gradleConfig,
                        targetSdk: Number(e.target.value) || 35,
                      })
                    }
                    className="w-full h-8 px-2 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900"
                  />
                </div>
              </div>

              {/* Release Feature Flags */}
              <div className="pt-1 space-y-1.5">
                <div className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-300">
                  Release Flags
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                  {[
                    { key: 'enableR8Shrinker' as const, label: 'R8 Minify & Shrink' },
                    { key: 'enableEdgeToEdge' as const, label: 'Edge-to-Edge Activity' },
                    { key: 'enablePredictiveBack' as const, label: 'Predictive Back' },
                    { key: 'enableBaselineProfiles' as const, label: 'Baseline Profiles' },
                    { key: 'enableAppShortcuts' as const, label: 'App Shortcuts XML' },
                    { key: 'includeDemoApp' as const, label: 'Interactive Demo App' },
                    { key: 'enableSignedRelease' as const, label: 'Signed Release (.aab)' },
                  ].map((flag) => (
                    <label key={flag.key} className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={
                          flag.key === 'includeDemoApp'
                            ? prodConfig.includeDemoApp !== false
                            : Boolean(prodConfig[flag.key])
                        }
                        onChange={(e) =>
                          onChangeProdConfig({ ...prodConfig, [flag.key]: e.target.checked })
                        }
                        className="w-3.5 h-3.5 rounded shrink-0"
                      />
                      <span>{flag.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Permissions */}
              <div className="pt-1 space-y-1.5">
                <div className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-300">
                  Manifest Permissions
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs font-mono">
                  {(
                    [
                      { key: 'internet', label: 'INTERNET' },
                      { key: 'notifications', label: 'POST_NOTIFICATIONS' },
                      { key: 'camera', label: 'CAMERA' },
                      { key: 'readMediaImages', label: 'READ_MEDIA_IMAGES' },
                    ] as const
                  ).map((perm) => (
                    <label key={perm.key} className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={prodConfig.permissions[perm.key]}
                        onChange={(e) =>
                          onChangeProdConfig({
                            ...prodConfig,
                            permissions: {
                              ...prodConfig.permissions,
                              [perm.key]: e.target.checked,
                            },
                          })
                        }
                        className="w-3.5 h-3.5 rounded shrink-0"
                      />
                      <span className="text-[11px]">{perm.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </section>

            {/* Production Checklist Items */}
            <section className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-4 space-y-2.5 max-h-[300px] overflow-y-auto">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Readiness Checklist
              </h3>

              <div className="space-y-2">
                {evaluation.items.map((item) => {
                  const isWarn = item.status === 'warn';
                  return (
                    <div
                      key={item.id}
                      className={`p-2.5 rounded-lg border text-xs ${
                        isWarn
                          ? 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/25'
                          : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {item.autoEvaluated ? (
                          isWarn ? (
                            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                          ) : (
                            <CheckCircle2
                              className="w-4 h-4 shrink-0 mt-0.5"
                              style={{ color: scheme.primary }}
                            />
                          )
                        ) : (
                          <input
                            type="checkbox"
                            aria-label={item.title}
                            checked={item.checked}
                            onChange={() => handleToggleManualCheck(item.id)}
                            className="w-4 h-4 rounded mt-0.5 shrink-0 cursor-pointer"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                              {item.title}
                            </span>
                            <span className="text-[10px] font-mono text-neutral-500 shrink-0">
                              {item.category}
                            </span>
                          </div>
                          <p className="text-[11px] text-neutral-600 dark:text-neutral-400 mt-0.5 leading-snug">
                            {item.detail}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right: Generated Production Build Files */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap p-1 rounded-xl bg-neutral-100 dark:bg-neutral-950 gap-1">
              {visibleTabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-2.5 py-1.5 text-[11px] font-mono font-medium rounded-lg cursor-pointer ${
                    currentKey === tab
                      ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                      : 'text-neutral-500'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-neutral-500 px-1">
              <span className="truncate">Template Path: {currentFile.zipPath}</span>
              <span className="shrink-0">
                {visibleTabs.length + 18} files in ZIP (GitHub APK ready)
              </span>
            </div>

            <pre className="p-4 rounded-xl bg-neutral-950 text-neutral-100 text-xs font-mono leading-relaxed overflow-x-auto h-[420px]">
              <code>{currentFile.content}</code>
            </pre>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadProductionZip}
                  className="inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-semibold rounded-lg cursor-pointer"
                  style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Production ZIP
                </button>

                <button
                  type="button"
                  onClick={handleSendAudit}
                  className="inline-flex items-center gap-1.5 px-3 h-9 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  AI Release Audit
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 h-9 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy File'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 h-9 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            <GithubPushHelperSection
              appName={prodConfig.appName}
              packageName={gradleConfig.packageName}
              onTriggerSnackbar={onTriggerSnackbar}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
