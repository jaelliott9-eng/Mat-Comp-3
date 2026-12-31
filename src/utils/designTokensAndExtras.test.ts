import assert from 'node:assert/strict';
import test from 'node:test';
import { generateM3Theme } from './m3Color';
import {
  exportW3CDesignTokensJson,
  parseW3CDesignTokensJson,
} from './designTokens';
import { CLOCK_GALLERY_PRESETS } from './clockPresetsGallery';
import { generateStudioDemoAppKt } from './apkDemoExporter';
import { createDefaultAndroidConfig } from './androidCustomizer';
import { createDefaultTypographyMotionConfig } from './studioPresets';
import { createDefaultProductionBuildConfig } from './androidBuildTemplate';
import { buildWidgetPack } from './prebuiltLibrary';

test('W3C design tokens export and import round-trip cleanly', () => {
  const bundle = generateM3Theme('#366927', 'high');
  const typo = { ...createDefaultTypographyMotionConfig(), typeScale: 1.1 };
  const jsonText = exportW3CDesignTokensJson({
    bundle,
    shapeStyle: 'rounded',
    typographyConfig: typo,
    packageName: 'com.example.studio',
  });

  const parsed = parseW3CDesignTokensJson(jsonText);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.patch.seedHex, '#366927');
    assert.equal(parsed.patch.shapeStyle, 'rounded');
    assert.equal(parsed.patch.contrastLevel, 'high');
    assert.equal(parsed.patch.typeScale, 1.1);
  }
});

test('parseW3CDesignTokensJson rejects malformed or unrecognized JSON', () => {
  assert.equal(parseW3CDesignTokensJson('{bad').ok, false);
  assert.equal(parseW3CDesignTokensJson('{"hello":"world"}').ok, false);
});

test('clock gallery presets are populated with valid styles', () => {
  assert.ok(CLOCK_GALLERY_PRESETS.length >= 6);
  for (const preset of CLOCK_GALLERY_PRESETS) {
    assert.ok(preset.name.length > 0);
    assert.ok(preset.patch.clockStyle);
  }
});

test('upgraded StudioDemoApp.kt emits 4-tab interactive Track screen with step counter & checklist', () => {
  const bundle = generateM3Theme('#4F46E5', 'standard');
  const widgets = buildWidgetPack('pack-wellness');
  const kt = generateStudioDemoAppKt({
    bundle,
    shapeStyle: 'rounded',
    gradleConfig: {
      packageName: 'com.studio.m3.demo',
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
    prodConfig: createDefaultProductionBuildConfig(),
    androidConfig: createDefaultAndroidConfig(),
    typographyConfig: createDefaultTypographyMotionConfig(),
    gridWidgets: widgets,
  });

  assert.match(kt, /listOf\("Home", "Track", "Tokens", "Settings"\)/);
  assert.match(kt, /Daily Step Counter/);
  assert.match(kt, /\+250 Steps/);
  assert.match(kt, /Interactive Checklist/);
  assert.match(kt, /Daily Steps/);
});
