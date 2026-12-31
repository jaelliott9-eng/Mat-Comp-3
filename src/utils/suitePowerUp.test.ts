import assert from 'node:assert/strict';
import test from 'node:test';
import { generateThemeCss } from './cssThemeExport';
import {
  COLOR_BLINDNESS_PRESETS,
  getColorBlindnessFilterId,
} from './colorBlindness';
import {
  buildGithubApkPushSteps,
  sanitizeRepoSlug,
} from './githubPushHelper';
import {
  createWorkspaceFromState,
  sanitizeWorkspaces,
  upsertWorkspaceState,
} from './studioWorkspaces';
import { ALL_WIDGET_KINDS, createDefaultMaterialYouWidgets } from './materialYouGrid';
import { generateM3Theme } from './m3Color';
import { createDefaultAndroidConfig } from './androidCustomizer';
import { sanitizeProductionBuildConfig } from './androidBuildTemplate';
import { createDefaultTypographyMotionConfig } from './studioPresets';
import { sanitizeAdaptiveIconSplashConfig } from './adaptiveIconSplash';
import { sanitizeNavFlowConfig } from './navFlowBuilder';
import { StudioBackupState } from './studioBackup';

function makeSampleBackupState(seedHex = '#6750A4', packageName = 'com.studio.m3.app'): StudioBackupState {
  return {
    seedHex,
    isDark: false,
    shapeStyle: 'standard',
    contrastLevel: 'standard',
    amoledBlack: false,
    androidConfig: createDefaultAndroidConfig(),
    gridWidgets: createDefaultMaterialYouWidgets(),
    gradleConfig: {
      packageName,
      minSdk: 26,
      targetSdk: 35,
      composeBom: '2025.05.00',
      kotlinVersion: '2.1.20',
      agpVersion: '8.9.1',
      includeIconsExtended: true,
      includeNavigation: true,
      includeAdaptive: true,
      includeHilt: false,
    },
    productionBuildConfig: sanitizeProductionBuildConfig(null),
    typographyConfig: createDefaultTypographyMotionConfig(),
    adaptiveIconConfig: sanitizeAdaptiveIconSplashConfig(null),
    navFlowConfig: sanitizeNavFlowConfig(null),
    savedPresets: [],
    aiBoxSeason: 'winter-snow',
  };
}

test('generateThemeCss emits Tailwind @theme, :root, .dark, and .dark.amoled blocks', () => {
  const bundle = generateM3Theme('#3B82F6', 'standard', true);
  const css = generateThemeCss({
    bundle,
    shapeStyle: 'standard',
    typographyConfig: createDefaultTypographyMotionConfig(),
  });
  assert.match(css, /@theme\s*\{/);
  assert.match(css, /:root\s*\{/);
  assert.match(css, /\.dark\s*\{/);
  assert.match(css, /\.dark\.amoled\s*\{/);
  assert.match(css, /--m3-primary:/);
  assert.match(css, /--radius-m3-lg:\s*\d+px;/);
  assert.match(css, /--radius-m3-xl:\s*\d+px;/);
});

test('colorBlindness presets expose 5 valid modes and filter IDs', () => {
  assert.equal(COLOR_BLINDNESS_PRESETS.length, 5);
  assert.equal(getColorBlindnessFilterId('normal'), undefined);
  for (const preset of COLOR_BLINDNESS_PRESETS) {
    if (preset.id === 'normal') {
      assert.equal(preset.matrix, null);
    } else {
      assert.ok(preset.matrix && preset.matrix.split(/\s+/).length === 20);
      assert.equal(getColorBlindnessFilterId(preset.id), `m3-cvd-${preset.id}`);
    }
  }
});

test('githubPushHelper sanitizes repo slugs and builds 5 copy-ready commands', () => {
  assert.equal(sanitizeRepoSlug(' My Awesome App! '), 'my-awesome-app');
  assert.equal(sanitizeRepoSlug(''), 'my-m3-app');
  const steps = buildGithubApkPushSteps({
    appName: 'Compose Demo',
    packageName: 'com.example.demo',
    repoName: 'my-m3-app',
  });
  assert.equal(steps.length, 5);
  assert.ok(steps.some((s) => s.command.includes('git commit')));
  assert.ok(steps.some((s) => s.command.includes('my-m3-app')));
  assert.ok(steps.some((s) => s.command.includes('gh run watch')));
});

test('studioWorkspaces creates, sanitizes, and upserts independent workspaces', () => {
  const s1 = makeSampleBackupState('#6750A4', 'com.example.one');
  const s2 = makeSampleBackupState('#0F766E', 'com.example.two');

  const ws1 = createWorkspaceFromState('Primary App', s1, 'ws-1');
  assert.equal(ws1.id, 'ws-1');
  assert.equal(ws1.name, 'Primary App');
  assert.equal(ws1.packageName, 'com.example.one');
  assert.equal(ws1.seedHex, '#6750A4');

  const sanitized = sanitizeWorkspaces([
    ws1,
    { id: '', name: 'Bad' },
    null,
  ]);
  assert.equal(sanitized.length, 1);
  assert.equal(sanitized[0].id, 'ws-1');

  const updated = upsertWorkspaceState(sanitized, 'ws-1', s2);
  assert.equal(updated[0].seedHex, '#0F766E');
  assert.equal(updated[0].packageName, 'com.example.two');
  // Original snapshot remains immutable
  assert.equal(ws1.seedHex, '#6750A4');
});

test('ALL_WIDGET_KINDS includes custom for Custom Widget Creator & backups', () => {
  assert.ok(ALL_WIDGET_KINDS.includes('custom'));
});
