import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultProductionBuildConfig,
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
  generateStringsXml,
  isValidAndroidPackageName,
  sanitizeProductionBuildConfig,
} from './androidBuildTemplate';
import { GradleSetupConfig } from './androidDevTools';
import { generateColorKt, generateM3Theme, generateThemeKt } from './m3Color';

const SAMPLE_GRADLE: GradleSetupConfig = {
  packageName: 'com.acme.materialapp',
  minSdk: 26,
  targetSdk: 35,
  composeBom: '2025.05.00',
  kotlinVersion: '2.1.20',
  agpVersion: '8.9.1',
  includeIconsExtended: true,
  includeNavigation: true,
  includeAdaptive: true,
  includeHilt: false,
};

test('isValidAndroidPackageName enforces reverse-DNS package format', () => {
  assert.equal(isValidAndroidPackageName('com.acme.materialapp'), true);
  assert.equal(isValidAndroidPackageName('org.sample_app.v2'), true);
  assert.equal(isValidAndroidPackageName('SingleWord'), false);
  assert.equal(isValidAndroidPackageName('com.Acme.Bad'), false);
});

test('sanitizeProductionBuildConfig clamps versionCode and preserves defaults', () => {
  const sanitized = sanitizeProductionBuildConfig({
    versionCode: -5,
    appName: '   ',
    enableR8Shrinker: false,
  });
  assert.equal(sanitized.versionCode, 1);
  assert.equal(sanitized.appName, 'Compose M3 App');
  assert.equal(sanitized.enableR8Shrinker, false);
});

test('evaluateProductionChecklist calculates automatic pass/warn and manual progress', () => {
  const prod = createDefaultProductionBuildConfig();
  const evalDefault = evaluateProductionChecklist(SAMPLE_GRADLE, prod);
  assert.equal(evalDefault.totalCount, 8);
  assert.equal(evalDefault.passedCount, 5);

  const evalInvalid = evaluateProductionChecklist(
    { ...SAMPLE_GRADLE, packageName: 'BadPkg', targetSdk: 33 },
    {
      ...prod,
      enableR8Shrinker: false,
      manualChecks: { 'signing-env': true, 'a11y-talkback': true, 'play-data-safety': true },
    },
  );
  const pkgItem = evalInvalid.items.find((i) => i.id === 'pkg-format');
  const sdkItem = evalInvalid.items.find((i) => i.id === 'sdk-targets');
  assert.equal(pkgItem?.status, 'warn');
  assert.equal(sdkItem?.status, 'warn');
  assert.equal(evalInvalid.passedCount, 5); // 2 auto pass + 3 manual
});

test('generateAndroidManifestXml injects permissions, predictive back, and shortcuts meta-data', () => {
  const prod = {
    ...createDefaultProductionBuildConfig(),
    appName: 'Pixel Notes',
    enablePredictiveBack: true,
    enableAppShortcuts: true,
    permissions: {
      internet: true,
      notifications: false,
      camera: true,
      readMediaImages: true,
    },
  };
  const xml = generateAndroidManifestXml(SAMPLE_GRADLE, prod);
  assert.match(xml, /android\.permission\.INTERNET/);
  assert.match(xml, /android\.permission\.CAMERA/);
  assert.match(xml, /android\.permission\.READ_MEDIA_IMAGES/);
  assert.doesNotMatch(xml, /POST_NOTIFICATIONS/);
  assert.match(xml, /android:enableOnBackInvokedCallback="true"/);
  assert.match(xml, /android:label="Pixel Notes"/);
  assert.match(xml, /android:resource="@xml\/shortcuts"/);
});

test('production Gradle, settings, ProGuard, and MainActivity generators stay in sync', () => {
  const prod = createDefaultProductionBuildConfig();
  const kts = generateProductionAppGradleKts(SAMPLE_GRADLE, prod);
  const toml = generateProductionVersionCatalogToml(SAMPLE_GRADLE, prod);
  const settings = generateSettingsGradleKts(SAMPLE_GRADLE, prod);
  const proguard = generateProguardRulesPro({ ...SAMPLE_GRADLE, includeHilt: true });
  const mainAct = generateMainActivityKt(SAMPLE_GRADLE, prod);

  assert.match(kts, /applicationId = "com\.acme\.materialapp"/);
  assert.match(kts, /alias\(libs\.plugins\.kotlin\.android\)/);
  assert.match(kts, /isMinifyEnabled = true/);
  assert.match(kts, /versionCode = 1/);
  assert.match(kts, /androidx\.core\.splashscreen/);
  assert.match(toml, /kotlin-android = \{ id = "org\.jetbrains\.kotlin\.android"/);
  assert.match(toml, /androidx-profileinstaller/);
  assert.match(toml, /androidx-activity-compose/);
  assert.match(toml, /androidx-core-splashscreen/);
  assert.match(settings, /include\(":app"\)/);
  assert.match(proguard, /dagger\.hilt/);
  assert.match(mainAct, /enableEdgeToEdge\(\)/);
  assert.match(mainAct, /StudioMaterialTheme/);
});

test('GitHub Actions APK workflow and supporting root Gradle/resource files are valid', () => {
  const prod = { ...createDefaultProductionBuildConfig(), appName: 'Studio & Demo' };
  const yml = generateGitHubActionsApkWorkflowYml(prod);
  assert.match(yml, /actions\/setup-java@v5/);
  assert.match(yml, /gradle\/actions\/setup-gradle@v4/);
  assert.match(yml, /gradle assembleDebug --stacktrace/);
  assert.match(yml, /app\/build\/outputs\/apk\/debug\/app-debug\.apk/);
  assert.match(yml, /actions\/upload-artifact@v4/);

  assert.match(generateRootBuildGradleKts(SAMPLE_GRADLE), /alias\(libs\.plugins\.kotlin\.android\) apply false/);
  assert.match(generateRootBuildGradleKts(SAMPLE_GRADLE), /apply false/);
  assert.match(generateGradleProperties(), /android\.useAndroidX=true/);
  assert.match(generateStringsXml(prod), /Studio &amp; Demo/);
  assert.match(generateBackupRulesXml(), /full-backup-content/);
  assert.match(generateDataExtractionRulesXml(), /data-extraction-rules/);
  assert.match(generateLauncherForegroundVectorXml('#FFFFFF'), /<vector/);
  assert.match(generateApkBuildReadmeMd(SAMPLE_GRADLE, prod), /Build Android APK/);
});

test('generated Theme.kt defines LightColorScheme and DarkColorScheme using only Color.kt tokens', () => {
  const bundle = generateM3Theme('#6750A4', 'standard', true);
  const colorKt = generateColorKt(bundle, 'com.acme.materialapp.ui.theme');
  const themeKt = generateThemeKt(bundle, 'standard', 'com.acme.materialapp.ui.theme');

  assert.match(themeKt, /import androidx\.compose\.ui\.graphics\.Color/);
  assert.match(themeKt, /private val LightColorScheme = lightColorScheme\(/);
  assert.match(themeKt, /private val DarkColorScheme = darkColorScheme\(/);

  const referencedTokens = [...new Set(themeKt.match(/md_theme_(?:light|dark)_[A-Za-z]+/g) ?? [])];
  assert.ok(referencedTokens.length >= 20);
  for (const token of referencedTokens) {
    assert.match(colorKt, new RegExp(`val ${token} =`), `Missing token ${token} in Color.kt`);
  }
});
