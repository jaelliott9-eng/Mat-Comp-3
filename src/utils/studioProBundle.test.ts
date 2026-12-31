import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultAdaptiveIconSplashConfig } from './adaptiveIconSplash';
import { generateM3Theme } from './m3Color';
import {
  LOCK_HOME_LAYOUT_TEMPLATES,
  buildAdaptiveIconSplashZipEntries,
  buildDarkElevationComposeKt,
  buildFeedbackOverlaysComposeKt,
  buildReleaseNotesMarkdown,
  buildSettingsScreenComposeKt,
  buildShortcutsXml,
  computeDarkElevationRamp,
  computeHarmonySeeds,
  diffThemePalettes,
} from './studioProBundle';
import { createZipArchive } from './zipExporter';

test('computeHarmonySeeds returns 4 distinct palette slots across harmony modes', () => {
  const triadic = computeHarmonySeeds('#6750A4', 'triadic', 0);
  assert.equal(triadic.length, 4);
  assert.equal(triadic[0].role, 'Primary');
  assert.notEqual(triadic[0].hex, triadic[1].hex);
  const shifted = computeHarmonySeeds('#6750A4', 'triadic', 45);
  assert.notEqual(shifted[0].hex, triadic[0].hex);
});

test('computeDarkElevationRamp and Kotlin emitter produce 6 progressive OLED steps', () => {
  const ramp = computeDarkElevationRamp('#0A0A0E', '#D0BCFF', 1);
  assert.equal(ramp.length, 6);
  assert.equal(ramp[0].hex, '#0A0A0E');
  assert.notEqual(ramp[5].hex, '#0A0A0E');
  const kt = buildDarkElevationComposeKt({
    floorHex: '#0A0A0E',
    ramp,
    borderAlpha: 0.14,
  });
  assert.match(kt, /StudioDarkSurfaces/);
  assert.match(kt, /Surface12dp/);
});

test('settings, feedback overlays, and shortcuts.xml generators emit valid escaped output', () => {
  const settings = buildSettingsScreenComposeKt({
    profileName: 'Jordan Lee',
    notificationsOn: true,
    darkFollowSystem: true,
    textScalePct: 105,
    syncMode: 'wifi',
    primaryHex: '#6750A4',
  });
  assert.match(settings, /Jordan Lee/);
  assert.match(settings, /wifi/);

  const overlays = buildFeedbackOverlaysComposeKt({
    toastText: 'Saved theme',
    tooltipText: 'Tap to copy hex',
    coachmarkTitle: 'Start here',
    cornerDp: 16,
  });
  assert.match(overlays, /Saved theme/);

  const xml = buildShortcutsXml('com.demo.app', [
    { id: 'new_theme', shortLabel: 'New', longLabel: 'New Theme', actionRoute: '/new', enabled: true },
    { id: 'disabled_one', shortLabel: 'Off', longLabel: 'Off', actionRoute: '/off', enabled: false },
  ]);
  assert.match(xml, /shortcutId="new_theme"/);
  assert.doesNotMatch(xml, /disabled_one/);
});

test('changelog diff detects changed roles and builds markdown release notes', () => {
  const diffs = diffThemePalettes(
    { Primary: '#6750A4', Secondary: '#625B71' },
    { Primary: '#1E5A8A', Secondary: '#625B71' },
  );
  assert.equal(diffs.length, 1);
  assert.equal(diffs[0].role, 'Primary');
  const md = buildReleaseNotesMarkdown({
    packName: 'Cobalt Pack',
    version: 'v1.2',
    previousVersion: 'v1.1',
    highlights: ['Added Adaptive Icon ZIP bundle'],
    diffs,
  });
  assert.match(md, /Cobalt Pack — v1\.2/);
  assert.match(md, /#6750A4/);
  assert.match(md, /#1E5A8A/);
});

test('buildAdaptiveIconSplashZipEntries produces complete Android Studio ZIP package', () => {
  const bundle = generateM3Theme('#1E5A8A', 'standard', false);
  const config = createDefaultAdaptiveIconSplashConfig();
  const entries = buildAdaptiveIconSplashZipEntries({
    seedHex: '#1E5A8A',
    lightScheme: bundle.light,
    darkScheme: bundle.dark,
    config,
    packageName: 'com.example.cobalt',
    appName: 'Cobalt Studio',
  });
  const paths = entries.map((e) => e.path);
  assert.ok(paths.includes('app/src/main/res/values/colors.xml'));
  assert.ok(paths.includes('app/src/main/res/values-night/colors.xml'));
  assert.ok(paths.includes('app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml'));
  assert.ok(paths.includes('app/src/main/res/drawable/ic_launcher_foreground.xml'));
  assert.ok(paths.includes('app/src/main/res/drawable/ic_launcher_monochrome.xml'));
  assert.ok(paths.includes('app/src/main/res/drawable/ic_splash_logo.xml'));
  const zipBytes = createZipArchive(entries);
  assert.ok(zipBytes.byteLength > 1000);
  assert.equal(zipBytes[0], 0x50); // 'P'
  assert.equal(zipBytes[1], 0x4b); // 'K'
});

test('LOCK_HOME_LAYOUT_TEMPLATES exposes 10 populated Material You presets', () => {
  assert.equal(LOCK_HOME_LAYOUT_TEMPLATES.length, 10);
  for (const tpl of LOCK_HOME_LAYOUT_TEMPLATES) {
    assert.ok(tpl.widgets.length >= 3);
    assert.equal(tpl.dockLabels.length, 4);
  }
});
