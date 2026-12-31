export interface DensityBucket {
  name: string;
  qualifier: string;
  dpi: number;
  scale: number;
}

export const ANDROID_DENSITY_BUCKETS: DensityBucket[] = [
  { name: 'mdpi', qualifier: '1x', dpi: 160, scale: 1 },
  { name: 'hdpi', qualifier: '1.5x', dpi: 240, scale: 1.5 },
  { name: 'xhdpi', qualifier: '2x', dpi: 320, scale: 2 },
  { name: 'xxhdpi', qualifier: '3x', dpi: 480, scale: 3 },
  { name: 'xxxhdpi', qualifier: '4x', dpi: 640, scale: 4 },
];

export interface DensityConversionRow {
  bucket: DensityBucket;
  pxFromDp: number;
  pxFromSp: number;
}

export function convertDpSpToPixels(
  dpValue: number,
  spValue: number,
  fontScale = 1,
): DensityConversionRow[] {
  const safeDp = Number.isFinite(dpValue) ? Math.max(0, dpValue) : 0;
  const safeSp = Number.isFinite(spValue) ? Math.max(0, spValue) : 0;
  const safeScale = Number.isFinite(fontScale) ? Math.max(0.5, Math.min(2, fontScale)) : 1;

  return ANDROID_DENSITY_BUCKETS.map((bucket) => ({
    bucket,
    pxFromDp: Math.round(safeDp * bucket.scale * 10) / 10,
    pxFromSp: Math.round(safeSp * bucket.scale * safeScale * 10) / 10,
  }));
}

export function isTouchTargetCompliant(dpValue: number): boolean {
  return Number.isFinite(dpValue) && dpValue >= 48;
}

export type WidthSizeClass = 'Compact' | 'Medium' | 'Expanded';
export type HeightSizeClass = 'Compact' | 'Medium' | 'Expanded';

export interface WindowSizeEvaluation {
  widthDp: number;
  heightDp: number;
  widthClass: WidthSizeClass;
  heightClass: HeightSizeClass;
  recommendedNavigation: 'NavigationBar' | 'NavigationRail' | 'PermanentNavigationDrawer';
  recommendedColumns: number;
  composeCheckSnippet: string;
}

export function evaluateWindowSizeClass(widthDp: number, heightDp: number): WindowSizeEvaluation {
  const w = Math.max(200, Math.round(Number.isFinite(widthDp) ? widthDp : 390));
  const h = Math.max(200, Math.round(Number.isFinite(heightDp) ? heightDp : 844));

  const widthClass: WidthSizeClass = w < 600 ? 'Compact' : w < 840 ? 'Medium' : 'Expanded';
  const heightClass: HeightSizeClass = h < 480 ? 'Compact' : h < 900 ? 'Medium' : 'Expanded';

  const recommendedNavigation =
    widthClass === 'Compact'
      ? 'NavigationBar'
      : widthClass === 'Medium'
        ? 'NavigationRail'
        : 'PermanentNavigationDrawer';

  const recommendedColumns = widthClass === 'Compact' ? 1 : widthClass === 'Medium' ? 2 : 3;

  const composeCheckSnippet = `val windowSizeClass = currentWindowAdaptiveInfo().windowSizeClass
val widthClass = windowSizeClass.windowWidthSizeClass // ${widthClass} (${w}.dp)
when (widthClass) {
    WindowWidthSizeClass.COMPACT -> NavigationBar { /* bottom bar */ }
    WindowWidthSizeClass.MEDIUM -> NavigationRail { /* side rail */ }
    else -> PermanentNavigationDrawer(drawerContent = { /* expanded nav */ }) { /* content */ }
}`;

  return {
    widthDp: w,
    heightDp: h,
    widthClass,
    heightClass,
    recommendedNavigation,
    recommendedColumns,
    composeCheckSnippet,
  };
}

export interface GradleSetupConfig {
  packageName: string;
  minSdk: number;
  targetSdk: number;
  composeBom: string;
  kotlinVersion: string;
  agpVersion: string;
  includeIconsExtended: boolean;
  includeNavigation: boolean;
  includeAdaptive: boolean;
  includeHilt: boolean;
}

export function generateVersionCatalogToml(config: GradleSetupConfig): string {
  const lines: string[] = [
    '[versions]',
    `agp = "${config.agpVersion}"`,
    `kotlin = "${config.kotlinVersion}"`,
    `composeBom = "${config.composeBom}"`,
  ];
  if (config.includeNavigation) lines.push('navigationCompose = "2.9.0"');
  if (config.includeAdaptive) lines.push('material3Adaptive = "1.1.0"');
  if (config.includeHilt) {
    lines.push('hilt = "2.56.1"');
    lines.push('ksp = "2.1.20-1.0.32"');
  }

  lines.push('', '[libraries]');
  lines.push('androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }');
  lines.push('androidx-material3 = { group = "androidx.compose.material3", name = "material3" }');
  lines.push('androidx-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }');
  if (config.includeIconsExtended) {
    lines.push('androidx-material-icons-extended = { group = "androidx.compose.material", name = "material-icons-extended" }');
  }
  if (config.includeNavigation) {
    lines.push('androidx-navigation-compose = { group = "androidx.navigation", name = "navigation-compose", version.ref = "navigationCompose" }');
  }
  if (config.includeAdaptive) {
    lines.push('androidx-material3-adaptive = { group = "androidx.compose.material3.adaptive", name = "adaptive", version.ref = "material3Adaptive" }');
  }
  if (config.includeHilt) {
    lines.push('hilt-android = { group = "com.google.dagger", name = "hilt-android", version.ref = "hilt" }');
    lines.push('hilt-compiler = { group = "com.google.dagger", name = "hilt-compiler", version.ref = "hilt" }');
  }

  lines.push('', '[plugins]');
  lines.push('android-application = { id = "com.android.application", version.ref = "agp" }');
  lines.push('kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }');
  lines.push('kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }');
  if (config.includeHilt) {
    lines.push('ksp = { id = "com.google.devtools.ksp", version.ref = "ksp" }');
    lines.push('hilt-android = { id = "com.google.dagger.hilt.android", version.ref = "hilt" }');
  }

  return lines.join('\n');
}

export function generateAppGradleKts(config: GradleSetupConfig): string {
  const pkg = config.packageName.trim() || 'com.studio.m3.app';
  const plugins = [
    '    alias(libs.plugins.android.application)',
    '    alias(libs.plugins.kotlin.android)',
    '    alias(libs.plugins.kotlin.compose)',
  ];
  if (config.includeHilt) {
    plugins.push('    alias(libs.plugins.ksp)');
    plugins.push('    alias(libs.plugins.hilt.android)');
  }

  const deps = [
    '    implementation(platform(libs.androidx.compose.bom))',
    '    implementation(libs.androidx.material3)',
    '    implementation(libs.androidx.ui.tooling.preview)',
  ];
  if (config.includeIconsExtended) deps.push('    implementation(libs.androidx.material.icons.extended)');
  if (config.includeNavigation) deps.push('    implementation(libs.androidx.navigation.compose)');
  if (config.includeAdaptive) deps.push('    implementation(libs.androidx.material3.adaptive)');
  if (config.includeHilt) {
    deps.push('    implementation(libs.hilt.android)');
    deps.push('    ksp(libs.hilt.compiler)');
  }

  return `plugins {
${plugins.join('\n')}
}

android {
    namespace = "${pkg}"
    compileSdk = ${config.targetSdk}

    defaultConfig {
        applicationId = "${pkg}"
        minSdk = ${config.minSdk}
        targetSdk = ${config.targetSdk}
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
${deps.join('\n')}
}`;
}

export interface AndroidDevCommand {
  id: string;
  category: 'ADB' | 'Compose' | 'Gradle';
  title: string;
  description: string;
  command: (pkg: string) => string;
}

export const ANDROID_DEV_COMMANDS: AndroidDevCommand[] = [
  {
    id: 'adb-dark-mode',
    category: 'ADB',
    title: 'Toggle System Dark Mode',
    description: 'Switch device UI night mode immediately via adb.',
    command: () => 'adb shell cmd uimode night yes',
  },
  {
    id: 'adb-layout-bounds',
    category: 'ADB',
    title: 'Show Layout Bounds',
    description: 'Inspect 48dp hit targets and Compose padding boundaries on device.',
    command: () => 'adb shell setprop debug.layout true && adb shell service call activity 1599295570',
  },
  {
    id: 'adb-clear-data',
    category: 'ADB',
    title: 'Reset App Data & Launch',
    description: 'Clear app storage and restart launcher activity.',
    command: (pkg) => `adb shell pm clear ${pkg} && adb shell monkey -p ${pkg} 1`,
  },
  {
    id: 'compose-metrics',
    category: 'Compose',
    title: 'Dump Compose Compiler Metrics',
    description: 'Emit skippability & stability reports for Release builds.',
    command: () => './gradlew assembleRelease -PcomposeCompilerReports=true',
  },
  {
    id: 'gradle-dependencies',
    category: 'Gradle',
    title: 'Inspect Material 3 Dependency Tree',
    description: 'Trace transitive Compose Material 3 versions in app module.',
    command: () => './gradlew :app:dependencies --configuration releaseRuntimeClasspath',
  },
];
