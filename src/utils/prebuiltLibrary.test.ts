import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeHex } from './m3Color';
import { ALL_WIDGET_KINDS } from './materialYouGrid';
import {
  PREBUILT_THEMES,
  PREBUILT_WIDGET_PACKS,
  PREBUILT_WIDGET_TEMPLATES,
  buildWidgetPack,
  instantiateWidgetFromTemplate,
} from './prebuiltLibrary';
import { WALLPAPER_PRESETS } from './wallpaperExtractor';
import { createStudioBackupZipBytes, parseStudioBackupFileBytes } from './studioBackup';
import { createDefaultAndroidConfig } from './androidCustomizer';
import { createDefaultTypographyMotionConfig } from './studioPresets';
import { createDefaultAdaptiveIconSplashConfig } from './adaptiveIconSplash';
import { createDefaultNavFlowConfig } from './navFlowBuilder';
import { createDefaultProductionBuildConfig } from './androidBuildTemplate';

test('all prebuilt themes have valid hex colors, wallpapers, and packs', () => {
  const wallpaperIds = new Set(WALLPAPER_PRESETS.map((w) => w.id));
  const packIds = new Set(PREBUILT_WIDGET_PACKS.map((p) => p.id));
  assert.ok(PREBUILT_THEMES.length >= 8);

  for (const theme of PREBUILT_THEMES) {
    assert.equal(normalizeHex(theme.seedHex), theme.seedHex.toUpperCase());
    assert.equal(theme.accentPreviewHexes.length, 3);
    assert.ok(packIds.has(theme.recommendedPackId), `Missing pack ${theme.recommendedPackId}`);
    if (theme.androidPatch.wallpaperId) {
      assert.ok(
        wallpaperIds.has(theme.androidPatch.wallpaperId),
        `Unknown wallpaper ${theme.androidPatch.wallpaperId}`,
      );
    }
  }
});

test('all prebuilt widget templates use valid ALL_WIDGET_KINDS', () => {
  const kindSet = new Set(ALL_WIDGET_KINDS);
  assert.ok(PREBUILT_WIDGET_TEMPLATES.length >= 12);
  for (const tpl of PREBUILT_WIDGET_TEMPLATES) {
    assert.ok(kindSet.has(tpl.kind), `Invalid widget kind ${tpl.kind}`);
  }
});

test('buildWidgetPack produces unique ids and round-trips through studioBackup', async () => {
  const packWidgets = buildWidgetPack('pack-wellness');
  assert.ok(packWidgets.length >= 5);
  const ids = new Set(packWidgets.map((w) => w.id));
  assert.equal(ids.size, packWidgets.length);

  const zipBytes = createStudioBackupZipBytes({
    seedHex: '#366927',
    isDark: false,
    shapeStyle: 'rounded',
    contrastLevel: 'standard',
    amoledBlack: false,
    androidConfig: createDefaultAndroidConfig(),
    gridWidgets: packWidgets,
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
    productionBuildConfig: createDefaultProductionBuildConfig(),
    typographyConfig: createDefaultTypographyMotionConfig(),
    adaptiveIconConfig: createDefaultAdaptiveIconSplashConfig(),
    navFlowConfig: createDefaultNavFlowConfig(),
    savedPresets: [],
    aiBoxSeason: 'none',
  });

  const parsed = await parseStudioBackupFileBytes('test.zip', zipBytes);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.envelope.data.gridWidgets?.length, packWidgets.length);
  }
});

test('instantiateWidgetFromTemplate generates visible widget with unique id', () => {
  const tpl = PREBUILT_WIDGET_TEMPLATES[0];
  const a = instantiateWidgetFromTemplate(tpl, 'a');
  const b = instantiateWidgetFromTemplate(tpl, 'b');
  assert.notEqual(a.id, b.id);
  assert.equal(a.visible, true);
  assert.equal(a.kind, tpl.kind);
});
