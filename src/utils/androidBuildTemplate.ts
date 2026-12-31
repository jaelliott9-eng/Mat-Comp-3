import {
  GradleSetupConfig,
  generateVersionCatalogToml,
} from './androidDevTools';

export interface ManifestPermissionsConfig {
  internet: boolean;
  notifications: boolean;
  camera: boolean;
  readMediaImages: boolean;
}

export interface ProductionBuildConfig {
  appName: string;
  versionCode: number;
  versionName: string;
  enableEdgeToEdge: boolean;
  enablePredictiveBack: boolean;
  enableR8Shrinker: boolean;
  enableBaselineProfiles: boolean;
  enableAppShortcuts: boolean;
  includeDemoApp?: boolean;
  enableSignedRelease?: boolean;
  permissions: ManifestPermissionsConfig;
  manualChecks: Record<string, boolean>;
}

export type ChecklistStatus = 'pass' | 'warn' | 'manual';

export interface ChecklistItem {
  id: string;
  category: 'Manifest' | 'Gradle' | 'Release' | 'Store';
  title: string;
  detail: string;
  status: ChecklistStatus;
  autoEvaluated: boolean;
  checked: boolean;
}

export interface ChecklistEvaluation {
  passedCount: number;
  totalCount: number;
  scorePercent: number;
  items: ChecklistItem[];
}

export function createDefaultProductionBuildConfig(): ProductionBuildConfig {
  return {
    appName: 'Compose M3 App',
    versionCode: 1,
    versionName: '1.0.0',
    enableEdgeToEdge: true,
    enablePredictiveBack: true,
    enableR8Shrinker: true,
    enableBaselineProfiles: true,
    enableAppShortcuts: false,
    includeDemoApp: true,
    enableSignedRelease: false,
    permissions: {
      internet: true,
      notifications: true,
      camera: false,
      readMediaImages: false,
    },
    manualChecks: {
      'signing-env': false,
      'a11y-talkback': false,
      'play-data-safety': false,
    },
  };
}

export function sanitizeProductionBuildConfig(
  raw: Partial<ProductionBuildConfig> | null | undefined,
): ProductionBuildConfig {
  const d = createDefaultProductionBuildConfig();
  if (!raw) return d;

  const parsedVersionCode = Number.isFinite(raw.versionCode)
    ? Math.max(1, Math.min(9999999, Math.round(raw.versionCode!)))
    : d.versionCode;

  return {
    appName: typeof raw.appName === 'string' && raw.appName.trim() ? raw.appName.slice(0, 48) : d.appName,
    versionCode: parsedVersionCode,
    versionName:
      typeof raw.versionName === 'string' && raw.versionName.trim()
        ? raw.versionName.trim().slice(0, 24)
        : d.versionName,
    enableEdgeToEdge: typeof raw.enableEdgeToEdge === 'boolean' ? raw.enableEdgeToEdge : d.enableEdgeToEdge,
    enablePredictiveBack:
      typeof raw.enablePredictiveBack === 'boolean' ? raw.enablePredictiveBack : d.enablePredictiveBack,
    enableR8Shrinker: typeof raw.enableR8Shrinker === 'boolean' ? raw.enableR8Shrinker : d.enableR8Shrinker,
    enableBaselineProfiles:
      typeof raw.enableBaselineProfiles === 'boolean'
        ? raw.enableBaselineProfiles
        : d.enableBaselineProfiles,
    enableAppShortcuts:
      typeof raw.enableAppShortcuts === 'boolean' ? raw.enableAppShortcuts : d.enableAppShortcuts,
    includeDemoApp:
      typeof raw.includeDemoApp === 'boolean' ? raw.includeDemoApp : true,
    enableSignedRelease:
      typeof raw.enableSignedRelease === 'boolean' ? raw.enableSignedRelease : false,
    permissions: {
      internet:
        typeof raw.permissions?.internet === 'boolean'
          ? raw.permissions.internet
          : d.permissions.internet,
      notifications:
        typeof raw.permissions?.notifications === 'boolean'
          ? raw.permissions.notifications
          : d.permissions.notifications,
      camera:
        typeof raw.permissions?.camera === 'boolean' ? raw.permissions.camera : d.permissions.camera,
      readMediaImages:
        typeof raw.permissions?.readMediaImages === 'boolean'
          ? raw.permissions.readMediaImages
          : d.permissions.readMediaImages,
    },
    manualChecks: {
      ...d.manualChecks,
      ...(raw.manualChecks ?? {}),
    },
  };
}

export function isValidAndroidPackageName(pkg: string): boolean {
  return /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(pkg.trim());
}

export function evaluateProductionChecklist(
  gradle: GradleSetupConfig,
  prod: ProductionBuildConfig,
): ChecklistEvaluation {
  const pkgValid = isValidAndroidPackageName(gradle.packageName);
  const sdkCompliant = gradle.targetSdk >= 35 && gradle.minSdk >= 26;

  const items: ChecklistItem[] = [
    {
      id: 'pkg-format',
      category: 'Gradle',
      title: 'Valid reverse-DNS package namespace',
      detail: pkgValid
        ? `Using "${gradle.packageName.trim()}" across Manifest and build.gradle.kts.`
        : 'Package must use lowercase reverse-DNS segments (e.g. com.company.app).',
      status: pkgValid ? 'pass' : 'warn',
      autoEvaluated: true,
      checked: pkgValid,
    },
    {
      id: 'sdk-targets',
      category: 'Gradle',
      title: 'Android 15 targetSdk (35+) & minSdk 26+',
      detail: sdkCompliant
        ? `compileSdk/targetSdk ${gradle.targetSdk}, minSdk ${gradle.minSdk} ready for Google Play.`
        : `Current minSdk ${gradle.minSdk} / targetSdk ${gradle.targetSdk}. Play Console requires targetSdk 35+.`,
      status: sdkCompliant ? 'pass' : 'warn',
      autoEvaluated: true,
      checked: sdkCompliant,
    },
    {
      id: 'r8-shrinker',
      category: 'Release',
      title: 'R8 code & resource shrinking enabled',
      detail: prod.enableR8Shrinker
        ? 'Release buildType enables isMinifyEnabled, isShrinkResources, and Compose ProGuard rules.'
        : 'Enable R8 minification & resource shrinking before shipping release AABs.',
      status: prod.enableR8Shrinker ? 'pass' : 'warn',
      autoEvaluated: true,
      checked: prod.enableR8Shrinker,
    },
    {
      id: 'edge-back',
      category: 'Manifest',
      title: 'Edge-to-Edge & Predictive Back Gesture',
      detail:
        prod.enableEdgeToEdge && prod.enablePredictiveBack
          ? 'MainActivity invokes enableEdgeToEdge() and Manifest declares enableOnBackInvokedCallback="true".'
          : 'Enable both Edge-to-Edge and Predictive Back for Android 15 system navigation polish.',
      status: prod.enableEdgeToEdge && prod.enablePredictiveBack ? 'pass' : 'warn',
      autoEvaluated: true,
      checked: prod.enableEdgeToEdge && prod.enablePredictiveBack,
    },
    {
      id: 'baseline-profile',
      category: 'Release',
      title: 'Baseline Profile installer bundled',
      detail: prod.enableBaselineProfiles
        ? 'Includes androidx.profileinstaller for faster cold startup & Compose AOT compilation.'
        : 'Optional: enable ProfileInstaller to improve cold start times on Android devices.',
      status: prod.enableBaselineProfiles ? 'pass' : 'warn',
      autoEvaluated: true,
      checked: prod.enableBaselineProfiles,
    },
    {
      id: 'signing-env',
      category: 'Release',
      title: 'Release keystore stored in CI / env vars',
      detail: 'Confirm signingConfigs.release reads storePassword/keyPassword from local.properties or CI secrets.',
      status: 'manual',
      autoEvaluated: false,
      checked: Boolean(prod.manualChecks['signing-env']),
    },
    {
      id: 'a11y-talkback',
      category: 'Store',
      title: 'TalkBack labels & 48dp touch targets audited',
      detail: 'Verify contentDescription values, fontScale 1.3x wrapping, and contrast ratios.',
      status: 'manual',
      autoEvaluated: false,
      checked: Boolean(prod.manualChecks['a11y-talkback']),
    },
    {
      id: 'play-data-safety',
      category: 'Store',
      title: 'Manifest permissions match Play Data Safety',
      detail: `Declared permissions: ${
        [
          prod.permissions.internet && 'INTERNET',
          prod.permissions.notifications && 'POST_NOTIFICATIONS',
          prod.permissions.camera && 'CAMERA',
          prod.permissions.readMediaImages && 'READ_MEDIA_IMAGES',
        ]
          .filter(Boolean)
          .join(', ') || 'None'
      }.`,
      status: 'manual',
      autoEvaluated: false,
      checked: Boolean(prod.manualChecks['play-data-safety']),
    },
  ];

  const passedCount = items.filter((item) => item.checked).length;
  const totalCount = items.length;
  const scorePercent = Math.round((passedCount / totalCount) * 100);

  return { passedCount, totalCount, scorePercent, items };
}

export function generateAndroidManifestXml(
  gradle: GradleSetupConfig,
  prod: ProductionBuildConfig,
): string {
  const perms: string[] = [];
  if (prod.permissions.internet) {
    perms.push('    <uses-permission android:name="android.permission.INTERNET" />');
  }
  if (prod.permissions.notifications) {
    perms.push('    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />');
  }
  if (prod.permissions.camera) {
    perms.push('    <uses-permission android:name="android.permission.CAMERA" />');
  }
  if (prod.permissions.readMediaImages) {
    perms.push('    <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />');
  }

  const permBlock = perms.length > 0 ? `${perms.join('\n')}\n\n` : '';
  const shortcutsMeta = prod.enableAppShortcuts
    ? `\n            <meta-data\n                android:name="android.app.shortcuts"\n                android:resource="@xml/shortcuts" />`
    : '';
  const escapedLabel = prod.appName.replace(/"/g, '&quot;');

  return `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

${permBlock}    <application
        android:allowBackup="true"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:enableOnBackInvokedCallback="${prod.enablePredictiveBack ? 'true' : 'false'}"
        android:fullBackupContent="@xml/backup_rules"
        android:icon="@mipmap/ic_launcher"
        android:label="${escapedLabel}"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.Material.Light.NoActionBar"
        tools:targetApi="${gradle.targetSdk}">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>${shortcutsMeta}
        </activity>
    </application>
</manifest>`;
}

export function generateProductionVersionCatalogToml(
  gradle: GradleSetupConfig,
  prod: ProductionBuildConfig,
): string {
  const base = generateVersionCatalogToml(gradle);
  const extraVersions = [
    'activityCompose = "1.10.1"',
    'coreSplashScreen = "1.0.1"',
    ...(prod.enableBaselineProfiles ? ['profileInstaller = "1.4.1"'] : []),
  ].join('\n');
  const extraLibs = [
    'androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }',
    'androidx-core-splashscreen = { group = "androidx.core", name = "core-splashscreen", version.ref = "coreSplashScreen" }',
    ...(prod.enableBaselineProfiles
      ? ['androidx-profileinstaller = { group = "androidx.profileinstaller", name = "profileinstaller", version.ref = "profileInstaller" }']
      : []),
  ].join('\n');

  return base
    .replace('composeBom = "', `${extraVersions}\ncomposeBom = "`)
    .replace('[libraries]', `[libraries]\n${extraLibs}`);
}

export function generateProductionAppGradleKts(
  gradle: GradleSetupConfig,
  prod: ProductionBuildConfig,
): string {
  const pkg = gradle.packageName.trim() || 'com.studio.m3.app';
  const plugins = [
    '    alias(libs.plugins.android.application)',
    '    alias(libs.plugins.kotlin.android)',
    '    alias(libs.plugins.kotlin.compose)',
  ];
  if (gradle.includeHilt) {
    plugins.push('    alias(libs.plugins.ksp)');
    plugins.push('    alias(libs.plugins.hilt.android)');
  }

  const deps = [
    '    implementation(platform(libs.androidx.compose.bom))',
    '    implementation(libs.androidx.material3)',
    '    implementation(libs.androidx.ui.tooling.preview)',
    '    implementation(libs.androidx.activity.compose)',
    '    implementation(libs.androidx.core.splashscreen)',
  ];
  if (prod.enableBaselineProfiles) {
    deps.push('    implementation(libs.androidx.profileinstaller)');
  }
  if (gradle.includeIconsExtended) deps.push('    implementation(libs.androidx.material.icons.extended)');
  if (gradle.includeNavigation) deps.push('    implementation(libs.androidx.navigation.compose)');
  if (gradle.includeAdaptive) deps.push('    implementation(libs.androidx.material3.adaptive)');
  if (gradle.includeHilt) {
    deps.push('    implementation(libs.hilt.android)');
    deps.push('    ksp(libs.hilt.compiler)');
  }

  return `plugins {
${plugins.join('\n')}
}

android {
    namespace = "${pkg}"
    compileSdk = ${gradle.targetSdk}

    defaultConfig {
        applicationId = "${pkg}"
        minSdk = ${gradle.minSdk}
        targetSdk = ${gradle.targetSdk}
        versionCode = ${prod.versionCode}
        versionName = "${prod.versionName}"

        vectorDrawables {
            useSupportLibrary = true
        }
    }

    ${prod.enableSignedRelease ? `signingConfigs {
        create("release") {
            val keystorePath = System.getenv("RELEASE_STORE_FILE")
            if (!keystorePath.isNullOrBlank()) {
                storeFile = file(keystorePath)
                storePassword = System.getenv("RELEASE_STORE_PASSWORD")
                keyAlias = System.getenv("RELEASE_KEY_ALIAS")
                keyPassword = System.getenv("RELEASE_KEY_PASSWORD")
            }
        }
    }

    ` : ''}buildTypes {
        release {
            isMinifyEnabled = ${prod.enableR8Shrinker ? 'true' : 'false'}
            isShrinkResources = ${prod.enableR8Shrinker ? 'true' : 'false'}${prod.enableSignedRelease ? `
            val keystorePath = System.getenv("RELEASE_STORE_FILE")
            if (!keystorePath.isNullOrBlank()) {
                signingConfig = signingConfigs.getByName("release")
            }` : ''}
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
${deps.join('\n')}
}`;
}

export function generateSettingsGradleKts(
  gradle: GradleSetupConfig,
  prod: ProductionBuildConfig,
): string {
  const cleanName = prod.appName.replace(/[^a-zA-Z0-9_-]/g, '') || 'ComposeM3App';
  return `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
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

// Package: ${gradle.packageName.trim() || 'com.studio.m3.app'}
rootProject.name = "${cleanName}"
include(":app")`;
}

export function generateProguardRulesPro(gradle: GradleSetupConfig): string {
  const pkg = gradle.packageName.trim() || 'com.studio.m3.app';
  return `# Production R8 rules for ${pkg}
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# Preserve Compose runtime stability metadata & Preview entry points
-keepclassmembers class * {
    @androidx.compose.runtime.Composable *;
}

# Keep Kotlin coroutines & serialization metadata when used
-keepclassmembers class kotlinx.coroutines.internal.MainDispatcherFactory { *; }
-dontwarn kotlinx.coroutines.debug.**
${gradle.includeHilt ? '\n# Hilt generated entry points\n-keep class dagger.hilt.** { *; }\n-keep class * extends dagger.hilt.android.internal.managers.ViewComponentManager$FragmentContextWrapper { *; }\n' : ''}`;
}

export function generateMainActivityKt(
  gradle: GradleSetupConfig,
  prod: ProductionBuildConfig,
): string {
  const pkg = gradle.packageName.trim() || 'com.studio.m3.app';
  const useDemo = prod.includeDemoApp !== false;
  if (useDemo) {
    return `package ${pkg}

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
${prod.enableEdgeToEdge ? 'import androidx.activity.enableEdgeToEdge\n' : ''}import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import ${pkg}.ui.theme.StudioMaterialTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        ${prod.enableEdgeToEdge ? 'enableEdgeToEdge()\n        ' : ''}setContent {
            val systemDark = isSystemInDarkTheme()
            var darkTheme by rememberSaveable { mutableStateOf(systemDark) }
            var amoledBlack by rememberSaveable { mutableStateOf(false) }

            StudioMaterialTheme(darkTheme = darkTheme, amoledBlack = amoledBlack) {
                StudioDemoApp(
                    darkTheme = darkTheme,
                    amoledBlack = amoledBlack,
                    onToggleDark = { darkTheme = it },
                    onToggleAmoled = {
                        amoledBlack = it
                        if (it) darkTheme = true
                    },
                )
            }
        }
    }
}`;
  }

  return `package ${pkg}

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
${prod.enableEdgeToEdge ? 'import androidx.activity.enableEdgeToEdge\n' : ''}import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.ui.Modifier
import ${pkg}.ui.theme.StudioMaterialTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        ${prod.enableEdgeToEdge ? 'enableEdgeToEdge()\n        ' : ''}setContent {
            StudioMaterialTheme {
                Scaffold(modifier = Modifier.fillMaxSize()) { innerPadding ->
                    Text(
                        text = "${prod.appName.replace(/"/g, '\\"')}",
                        modifier = Modifier.padding(innerPadding)
                    )
                }
            }
        }
    }
}`;
}

export function generateShortcutsXml(gradle: GradleSetupConfig): string {
  const pkg = gradle.packageName.trim() || 'com.studio.m3.app';
  return `<?xml version="1.0" encoding="utf-8"?>
<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">
    <shortcut
        android:shortcutId="quick_theme"
        android:enabled="true"
        android:icon="@mipmap/ic_launcher"
        android:shortcutShortLabel="@string/app_name">
        <intent
            android:action="android.intent.action.VIEW"
            android:targetPackage="${pkg}"
            android:targetClass="${pkg}.MainActivity" />
    </shortcut>
</shortcuts>`;
}

export function generateRootBuildGradleKts(gradle: GradleSetupConfig): string {
  const extra = gradle.includeHilt
    ? '\n    alias(libs.plugins.ksp) apply false\n    alias(libs.plugins.hilt.android) apply false'
    : '';
  return `plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false${extra}
}`;
}

export function generateGradleProperties(): string {
  return `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.nonTransitiveRClass=true
kotlin.code.style=official`;
}

export function generateStringsXml(prod: ProductionBuildConfig): string {
  const escaped = prod.appName
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${escaped}</string>
</resources>`;
}

export function generateBackupRulesXml(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
    <exclude domain="sharedpref" path="device.xml" />
</full-backup-content>`;
}

export function generateDataExtractionRulesXml(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup>
        <exclude domain="sharedpref" path="device.xml" />
    </cloud-backup>
</data-extraction-rules>`;
}

export function generateLauncherForegroundVectorXml(tintHex = '#FFFFFF'): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="${tintHex}"
        android:pathData="M54,28 L61.5,46.5 L81,48 L66,61 L70.5,80 L54,70 L37.5,80 L42,61 L27,48 L46.5,46.5 Z" />
</vector>`;
}

export function generateGitHubActionsApkWorkflowYml(prod: ProductionBuildConfig): string {
  const safeName = prod.appName.replace(/[^a-zA-Z0-9_-]/g, '-').toLowerCase() || 'compose-m3-app';
  const releaseJob = prod.enableSignedRelease
    ? `

  build-release:
    if: github.event_name == 'workflow_dispatch'
    runs-on: ubuntu-latest
    env:
      KEYSTORE_BASE64: \${{ secrets.KEYSTORE_BASE64 }}
      RELEASE_STORE_PASSWORD: \${{ secrets.KEYSTORE_PASSWORD }}
      RELEASE_KEY_ALIAS: \${{ secrets.KEY_ALIAS }}
      RELEASE_KEY_PASSWORD: \${{ secrets.KEY_PASSWORD }}
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v5
        with:
          distribution: temurin
          java-version: "17"

      - name: Set up Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: "8.11.1"

      - name: Decode signing keystore (when configured)
        run: |
          if [ -n "$KEYSTORE_BASE64" ]; then
            echo "$KEYSTORE_BASE64" | base64 --decode > app/release.keystore
            echo "RELEASE_STORE_FILE=release.keystore" >> "$GITHUB_ENV"
          fi

      - name: Build Signed Release APK & Play Store AAB
        run: gradle assembleRelease bundleRelease --stacktrace

      - name: Upload Release APK & AAB artifacts
        uses: actions/upload-artifact@v4
        with:
          name: ${safeName}-release-bundle
          path: |
            app/build/outputs/apk/release/*.apk
            app/build/outputs/bundle/release/*.aab
          retention-days: 30`
    : '';

  return `name: Build Android APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v5
        with:
          distribution: temurin
          java-version: "17"

      - name: Set up Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: "8.11.1"

      - name: Build Debug APK
        run: gradle assembleDebug --stacktrace

      - name: Upload APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: ${safeName}-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk
          retention-days: 30${releaseJob}`;
}

export function generateApkBuildReadmeMd(
  gradle: GradleSetupConfig,
  prod: ProductionBuildConfig,
): string {
  const pkg = gradle.packageName.trim() || 'com.studio.m3.app';
  const signedSection = prod.enableSignedRelease
    ? `

## Optional: Signed Release APK & Play Store AAB

Add these 4 repository secrets under **Settings → Secrets and variables → Actions**:
- \`KEYSTORE_BASE64\` — Base64 output of your \`.jks\` / \`.keystore\` file
- \`KEYSTORE_PASSWORD\` — Keystore password
- \`KEY_ALIAS\` — Signing key alias
- \`KEY_PASSWORD\` — Signing key password

Then trigger **Actions → Build Android APK → Run workflow** to produce both the release APK and \`.aab\` bundle.
`
    : '';

  return `# ${prod.appName} — Cloud APK Build Instructions

Package: \`${pkg}\` (v${prod.versionName}, code ${prod.versionCode})

## Build a downloadable APK using GitHub Actions (no PC required)

1. Create a new repository on GitHub (public or private).
2. Upload all files from this ZIP (make sure \`.github/workflows/build-apk.yml\` is included).
3. Open the **Actions** tab on GitHub and wait for **Build Android APK** to finish (~2–4 minutes).
4. Open the completed run, scroll to **Artifacts**, download the \`*-debug-apk\` zip, extract \`app-debug.apk\`, and tap it on your Android phone to install.

> Tip: If GitHub doesn't show the workflow on first upload, go to **Actions → Build Android APK → Run workflow**.${signedSection}
`;
}
