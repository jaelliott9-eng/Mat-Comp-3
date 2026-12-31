import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MOTION_CURVE_PRESETS,
  buildCapacitorAndroidResFiles,
  buildSyncedStudioThemeFiles,
  buildThemeParkTokenMap,
  computeSimpleLineDiff,
  generateCustomMotionKotlin,
  generateScreenshotRegressionTestKt,
  generateThemeParkJson,
  generateThemeParkRecipeText,
} from './studioNextGen';
import { generateM3Theme } from './m3Color';
import { createDefaultTypographyMotionConfig } from './studioPresets';
import { createDefaultAdaptiveIconSplashConfig } from './adaptiveIconSplash';
import { createDefaultMaterialYouWidgets } from './materialYouGrid';
import { createZipArchive } from './zipExporter';

test('computeSimpleLineDiff marks added, removed, and unchanged lines', () => {
  const diff = computeSimpleLineDiff('a\nb\nc', 'a\nx\nc\nd');
  assert.ok(diff.some((d) => d.type === 'removed' && d.text === 'b'));
  assert.ok(diff.some((d) => d.type === 'added' && d.text === 'x'));
  assert.ok(diff.some((d) => d.type === 'added' && d.text === 'd'));
  assert.ok(diff.some((d) => d.type === 'same' && d.text === 'a'));
});

test('buildSyncedStudioThemeFiles and buildCapacitorAndroidResFiles emit Android paths', () => {
  const bundle = generateM3Theme('#6750A4', 'standard', false);
  const synced = buildSyncedStudioThemeFiles({
    bundle,
    shapeStyle: 'rounded',
    typographyConfig: createDefaultTypographyMotionConfig(),
    packageName: 'com.acme.app',
    glanceWidget: createDefaultMaterialYouWidgets()[0],
  });
  assert.ok(synced.some((f) => f.path.endsWith('/ui/theme/Color.kt')));
  assert.ok(synced.some((f) => f.path.endsWith('/ui/theme/Theme.kt')));
  assert.ok(synced.some((f) => f.path.includes('/widgets/')));

  const resFiles = buildCapacitorAndroidResFiles(
    bundle,
    createDefaultAdaptiveIconSplashConfig(),
    'Acme Studio',
  );
  assert.ok(resFiles.some((f) => f.path === 'android/app/src/main/res/values/colors.xml'));
  assert.ok(resFiles.some((f) => f.path === 'android/app/src/main/res/values-night/colors.xml'));
  assert.ok(resFiles.some((f) => f.path === 'android/app/src/main/res/drawable-v24/ic_launcher_foreground.xml'));
});

test('generateScreenshotRegressionTestKt supports Paparazzi and Roborazzi', () => {
  const p = generateScreenshotRegressionTestKt({
    framework: 'paparazzi',
    packageName: 'com.acme.app',
    includeLight: true,
    includeDark: true,
    includeAmoled: true,
    includeRtl: true,
    includeTablet: true,
  });
  assert.match(p, /Paparazzi/);
  assert.match(p, /snapshot_phone_rtl/);

  const r = generateScreenshotRegressionTestKt({
    framework: 'roborazzi',
    packageName: 'com.acme.app',
    includeLight: true,
    includeDark: true,
    includeAmoled: false,
    includeRtl: false,
    includeTablet: false,
  });
  assert.match(r, /captureRoboImage/);
});

test('custom motion curve generator emits CubicBezierEasing and spring()', () => {
  const bezierKt = generateCustomMotionKotlin(MOTION_CURVE_PRESETS[0].config);
  assert.match(bezierKt, /CubicBezierEasing/);
  const springKt = generateCustomMotionKotlin(MOTION_CURVE_PRESETS[2].config);
  assert.match(springKt, /spring<Float>/);
});

test('Theme Park compatibility kit maps all sections and bundles binary ZIP entries', () => {
  const bundle = generateM3Theme('#0F766E', 'standard', true);
  const tokens = buildThemeParkTokenMap(bundle.dark, true, 'rounded');
  assert.ok(tokens.length >= 20);
  const recipe = generateThemeParkRecipeText('Emerald Night', tokens, '#0F766E', true, 'rounded');
  assert.match(recipe, /QUICK PANEL/);
  assert.match(recipe, /KEYBOARD/);
  const json = JSON.parse(generateThemeParkJson('Emerald Night', tokens, '#0F766E', true, 'rounded'));
  assert.equal(json.format, 'compose-m3-studio.themepark-recipe');

  const pngStub = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const zip = createZipArchive([
    { path: 'theme_park_recipe.txt', content: recipe },
    { path: 'theme_park_seed_wallpaper.png', content: pngStub },
  ]);
  assert.ok(zip.length > recipe.length + pngStub.length);
});
