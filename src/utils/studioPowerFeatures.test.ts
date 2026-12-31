import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultAdaptiveIconSplashConfig } from './adaptiveIconSplash';
import {
  createDefaultProductionBuildConfig,
  generateApkBuildReadmeMd,
  generateGitHubActionsApkWorkflowYml,
  generateMainActivityKt,
  generateProductionAppGradleKts,
} from './androidBuildTemplate';
import { createDefaultAndroidConfig } from './androidCustomizer';
import { generateStudioDemoAppKt } from './apkDemoExporter';
import {
  computeAccessibilityAutoFix,
  runAccessibilityAudit,
} from './accessibilityAudit';
import { generateM3Theme } from './m3Color';
import { createDefaultMaterialYouWidgets } from './materialYouGrid';
import { createDefaultNavFlowConfig } from './navFlowBuilder';
import {
  StudioBackupState,
  filterBackupPatchBySelection,
} from './studioBackup';
import {
  createEmptyHistoryState,
  createRollbackRecord,
  pushHistorySnapshot,
  redoHistoryState,
  undoHistoryState,
} from './studioHistory';
import { createDefaultTypographyMotionConfig } from './studioPresets';

const SAMPLE_GRADLE = {
  packageName: 'com.acme.powerapp',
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

function makeState(seedHex: string, presetName = 'Preset A'): StudioBackupState {
  const androidConfig = createDefaultAndroidConfig();
  const typographyConfig = createDefaultTypographyMotionConfig();
  return {
    seedHex,
    isDark: false,
    shapeStyle: 'standard',
    contrastLevel: 'standard',
    amoledBlack: false,
    androidConfig,
    gridWidgets: createDefaultMaterialYouWidgets(),
    gradleConfig: SAMPLE_GRADLE,
    productionBuildConfig: createDefaultProductionBuildConfig(),
    typographyConfig,
    adaptiveIconConfig: createDefaultAdaptiveIconSplashConfig(),
    navFlowConfig: createDefaultNavFlowConfig(),
    savedPresets: [
      {
        id: `id-${presetName}`,
        name: presetName,
        updatedAt: '2026-12-20T12:00:00.000Z',
        seedHex,
        isDark: false,
        shapeStyle: 'standard',
        contrastLevel: 'standard',
        androidConfig,
        typographyConfig,
      },
    ],
    aiBoxSeason: 'winter-snow',
  };
}

test('generateStudioDemoAppKt and MainActivity wire a runnable Material 3 demo app', () => {
  const prod = { ...createDefaultProductionBuildConfig(), appName: 'Pixel Demo', includeDemoApp: true };
  const bundle = generateM3Theme('#6750A4', 'standard', false);
  const demoKt = generateStudioDemoAppKt({
    bundle,
    shapeStyle: 'rounded',
    gradleConfig: SAMPLE_GRADLE,
    prodConfig: prod,
    androidConfig: createDefaultAndroidConfig(),
    typographyConfig: createDefaultTypographyMotionConfig(),
    gridWidgets: createDefaultMaterialYouWidgets(),
  });
  assert.match(demoKt, /package com\.acme\.powerapp/);
  assert.match(demoKt, /fun StudioDemoApp\(/);
  assert.match(demoKt, /NavigationBar/);
  assert.match(demoKt, /StudioFontRoles\.Clock/);
  assert.match(demoKt, /Pixel Demo/);

  const mainActDemo = generateMainActivityKt(SAMPLE_GRADLE, prod);
  assert.match(mainActDemo, /StudioDemoApp\(/);
  assert.match(mainActDemo, /onToggleDark/);

  const mainActSimple = generateMainActivityKt(SAMPLE_GRADLE, { ...prod, includeDemoApp: false });
  assert.doesNotMatch(mainActSimple, /StudioDemoApp\(/);
  assert.match(mainActSimple, /Scaffold\(/);
});

test('signed release flag adds signingConfigs.release, build-release job, and secret docs', () => {
  const prod = { ...createDefaultProductionBuildConfig(), enableSignedRelease: true };
  const gradleKts = generateProductionAppGradleKts(SAMPLE_GRADLE, prod);
  const yml = generateGitHubActionsApkWorkflowYml(prod);
  const readme = generateApkBuildReadmeMd(SAMPLE_GRADLE, prod);

  assert.match(gradleKts, /signingConfigs \{/);
  assert.match(gradleKts, /RELEASE_STORE_FILE/);
  assert.match(yml, /build-release:/);
  assert.match(yml, /gradle assembleRelease bundleRelease --stacktrace/);
  assert.match(yml, /KEYSTORE_BASE64/);
  assert.match(readme, /KEYSTORE_BASE64/);
});

test('filterBackupPatchBySelection supports selective keys and preset merge vs replace', () => {
  const existing = makeState('#111111', 'Existing').savedPresets;
  const incomingState = makeState('#222222', 'Incoming');
  const incoming = incomingState.savedPresets;

  const merged = filterBackupPatchBySelection(
    incomingState,
    new Set(['seedHex', 'savedPresets']),
    'merge',
    existing,
  );
  assert.equal(merged.seedHex, '#222222');
  assert.equal(merged.isDark, undefined);
  assert.equal(merged.savedPresets?.length, 2);
  assert.equal(merged.savedPresets?.[0].id, incoming[0].id);
  assert.equal(merged.savedPresets?.[1].id, existing[0].id);

  const replaced = filterBackupPatchBySelection(
    incomingState,
    new Set(['savedPresets']),
    'replace',
    existing,
  );
  assert.equal(replaced.savedPresets?.length, 1);
  assert.equal(replaced.savedPresets?.[0].id, incoming[0].id);
});

test('Undo/Redo history stack and rollback record behave cleanly', () => {
  const s1 = makeState('#111111');
  const s2 = makeState('#222222');
  const s3 = makeState('#333333');

  let h = createEmptyHistoryState();
  h = pushHistorySnapshot(h, s1, s2);
  h = pushHistorySnapshot(h, s2, s3);
  assert.equal(h.past.length, 2);
  assert.equal(h.future.length, 0);

  const u1 = undoHistoryState(h, s3);
  assert.equal(u1.target?.seedHex, '#222222');
  assert.equal(u1.history.future.length, 1);

  const r1 = redoHistoryState(u1.history, s2);
  assert.equal(r1.target?.seedHex, '#333333');

  const rb = createRollbackRecord(s1, 'backup restore', '2026-12-20T12:00:00.000Z');
  assert.equal(rb.reason, 'backup restore');
  assert.equal(rb.state.seedHex, '#111111');
});

test('accessibility audit detects compact type scale & clock readability and computes auto-fix', () => {
  const bundle = generateM3Theme('#6750A4', 'standard', false);
  const androidCfg = { ...createDefaultAndroidConfig(), clockColorToken: 'primaryContainer' as const };
  const typoCfg = { ...createDefaultTypographyMotionConfig(), typeScale: 0.78 };
  const report = runAccessibilityAudit(bundle.light, 'standard', androidCfg, typoCfg, false);

  assert.ok(report.findings.length >= 12);
  assert.equal(report.canAutoFix, true);

  const fix = computeAccessibilityAutoFix(report, 'standard', androidCfg, typoCfg);
  assert.equal(fix.nextClockColorToken, 'onSurface');
  assert.equal(fix.nextTypeScale, 1);
  assert.ok(fix.summary.length >= 2);
});
