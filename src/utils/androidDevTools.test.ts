import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANDROID_DEV_COMMANDS,
  convertDpSpToPixels,
  evaluateWindowSizeClass,
  generateAppGradleKts,
  generateVersionCatalogToml,
  isTouchTargetCompliant,
} from './androidDevTools';

test('convertDpSpToPixels computes accurate px values across density buckets', () => {
  const rows = convertDpSpToPixels(48, 16, 1.25);
  const xxhdpi = rows.find((r) => r.bucket.name === 'xxhdpi');
  assert.ok(xxhdpi);
  assert.equal(xxhdpi.pxFromDp, 144);
  assert.equal(xxhdpi.pxFromSp, 60);
});

test('isTouchTargetCompliant enforces 48dp Material 3 minimum', () => {
  assert.equal(isTouchTargetCompliant(48), true);
  assert.equal(isTouchTargetCompliant(44), false);
});

test('evaluateWindowSizeClass selects correct width classes and adaptive chrome', () => {
  assert.equal(evaluateWindowSizeClass(390, 844).widthClass, 'Compact');
  assert.equal(evaluateWindowSizeClass(700, 840).recommendedNavigation, 'NavigationRail');
  assert.equal(evaluateWindowSizeClass(1024, 768).widthClass, 'Expanded');
});

test('Gradle generators include selected optional dependencies and package name', () => {
  const cfg = {
    packageName: 'dev.example.m3',
    minSdk: 26,
    targetSdk: 35,
    composeBom: '2025.05.00',
    kotlinVersion: '2.1.20',
    agpVersion: '8.9.1',
    includeIconsExtended: true,
    includeNavigation: true,
    includeAdaptive: false,
    includeHilt: true,
  };
  const toml = generateVersionCatalogToml(cfg);
  const kts = generateAppGradleKts(cfg);
  assert.match(toml, /hilt-android/);
  assert.match(kts, /applicationId = "dev\.example\.m3"/);
});

test('ADB command palette substitutes package name dynamically', () => {
  const clearCmd = ANDROID_DEV_COMMANDS.find((c) => c.id === 'adb-clear-data');
  assert.ok(clearCmd);
  assert.match(clearCmd.command('org.test.app'), /org\.test\.app/);
});
