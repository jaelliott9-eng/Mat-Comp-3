import assert from 'node:assert/strict';
import test from 'node:test';
import { generateM3Theme } from './m3Color';
import { createDefaultAndroidConfig } from './androidCustomizer';
import { sanitizeProductionBuildConfig } from './androidBuildTemplate';
import { createDefaultTypographyMotionConfig } from './studioPresets';
import { sanitizeAdaptiveIconSplashConfig } from './adaptiveIconSplash';
import { sanitizeNavFlowConfig } from './navFlowBuilder';
import { createDefaultMaterialYouWidgets } from './materialYouGrid';
import { StudioBackupState } from './studioBackup';
import { createWorkspaceFromState } from './studioWorkspaces';
import {
  HAPTIC_PRESETS,
  buildThemeVariantMatrix,
  diffWorkspaces,
  exportVariantMatrixJson,
  generateHapticKotlinCode,
  generatePrChangelogMarkdown,
  generateWearOsThemeKt,
  generateWearOsTileKt,
  parseUploadedThemeFileJson,
  sanitizeUploadedThemeInput,
} from './studioExpansion';

function makeSampleState(): StudioBackupState {
  return {
    seedHex: '#6750A4',
    isDark: false,
    shapeStyle: 'standard',
    contrastLevel: 'standard',
    amoledBlack: false,
    androidConfig: createDefaultAndroidConfig(),
    gridWidgets: createDefaultMaterialYouWidgets(),
    gradleConfig: {
      packageName: 'com.studio.m3.app',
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

test('buildThemeVariantMatrix emits 4 harmonized variants with contrast scores and valid JSON export', () => {
  const variants = buildThemeVariantMatrix('#386A20');
  assert.equal(variants.length, 4);
  assert.deepEqual(variants.map((v) => v.id), ['light', 'dark', 'amoled', 'high-contrast']);
  assert.equal(variants[2].scheme.surface, '#000000');
  assert.ok(variants[0].primaryContrast >= 4.5);

  const json = exportVariantMatrixJson('#386A20');
  const parsed = JSON.parse(json);
  assert.equal(parsed.format, 'compose-m3-studio.variant-matrix');
  assert.ok(parsed.variants.amoled);
});

test('Wear OS generators emit valid Compose theme and ProtoLayout tile code', () => {
  const scheme = generateM3Theme('#0061A4').dark;
  const themeKt = generateWearOsThemeKt(scheme, 'com.acme.watch');
  assert.match(themeKt, /package com\.acme\.watch\.wear/);
  assert.match(themeKt, /androidx\.wear\.compose\.material3\.MaterialTheme/);

  const tileKt = generateWearOsTileKt(scheme, 'com.acme.watch');
  assert.match(tileKt, /TilePrimaryArgb/);
});

test('Haptic Kotlin generator outputs VibrationEffect waveform with fallback constant', () => {
  const preset = HAPTIC_PRESETS[0];
  const kt = generateHapticKotlinCode(preset, preset.steps);
  assert.match(kt, /VibrationEffect\.createWaveform/);
  assert.match(kt, /HapticFeedbackConstants\.CONFIRM/);
});

test('diffWorkspaces and generatePrChangelogMarkdown detect token deltas cleanly', () => {
  const baseState = makeSampleState();
  const left = createWorkspaceFromState('Baseline', baseState, 'ws-left');
  const rightState = {
    ...baseState,
    seedHex: '#0061A4',
    isDark: true,
    shapeStyle: 'rounded' as const,
  };
  const right = createWorkspaceFromState('Ocean Dark', rightState, 'ws-right');

  const diffs = diffWorkspaces(left, right);
  assert.ok(diffs.some((d) => d.field === 'Seed Color' && d.after === '#0061A4'));
  assert.ok(diffs.some((d) => d.field === 'Surface Mode' && d.after === 'Dark'));

  const md = generatePrChangelogMarkdown(left, right);
  assert.match(md, /\| Token \| Before \| After \|/);
  assert.match(md, /Ocean Dark/);
});

test('Uploaded theme sanitizer and file parser accept Studio and Theme Park JSONs safely', () => {
  const direct = sanitizeUploadedThemeInput({
    name: 'Cobalt Night',
    seedHex: '0061a4',
    isDark: true,
    contrastLevel: 'high',
    shapeStyle: 'rounded',
    tags: ['galaxy', 'dark'],
    source: 'auto-sync',
  });
  assert.equal(direct.ok, true);
  if (direct.ok) {
    assert.equal(direct.value.seedHex, '#0061A4');
    assert.equal(direct.value.source, 'auto-sync');
  }

  const tpRecipe = parseUploadedThemeFileJson(
    JSON.stringify({
      name: 'Samsung Berry',
      isDark: true,
      sections: { Basic: { 'Primary Accent': '#9C4146' } },
    }),
  );
  assert.equal(tpRecipe.ok, true);
  if (tpRecipe.ok) {
    assert.equal(tpRecipe.value.seedHex, '#9C4146');
    assert.equal(tpRecipe.value.source, 'file-upload');
  }

  const bad = sanitizeUploadedThemeInput({ name: 'Bad', seedHex: 'not-a-color' });
  assert.equal(bad.ok, false);
});
