import test from 'node:test';
import assert from 'node:assert/strict';
import { generateM3Theme } from './m3Color';
import { createDefaultMaterialYouWidgets } from './materialYouGrid';
import { createZipArchive } from './zipExporter';
import {
  buildAutoTvThemeComposeKt,
  buildChartPaletteComposeKt,
  buildGradleProductFlavorsBlock,
  buildOnboardingKitComposeKt,
  buildProgressLabComposeKt,
  buildShareSheetComposeKt,
  buildWhiteLabelFlavorsZipEntries,
  deriveChartSeriesPalette,
  duplicateWidgetConfig,
  reorderWidgetsById,
  resolveM3SpringCssVars,
  sanitizeFlavorId,
} from './studioMotionAndSuite';

test('resolveM3SpringCssVars returns distinct curves for all motion presets', () => {
  const expr = resolveM3SpringCssVars('expressive');
  const std = resolveM3SpringCssVars('standard');
  const snappy = resolveM3SpringCssVars('snappy');
  assert.ok(expr.durationMs > std.durationMs);
  assert.ok(std.durationMs > snappy.durationMs);
  assert.match(expr.spatialSpringCss, /cubic-bezier/);
  assert.ok(expr.bounceScale > snappy.bounceScale);
});

test('reorderWidgetsById reorders immutably and handles invalid ids', () => {
  const list = createDefaultMaterialYouWidgets();
  const firstId = list[0].id;
  const thirdId = list[2].id;
  const reordered = reorderWidgetsById(list, firstId, thirdId);
  assert.equal(list[0].id, firstId);
  assert.equal(reordered[2].id, firstId);
  assert.equal(reordered.length, list.length);
  assert.equal(reorderWidgetsById(list, firstId, firstId), list);
  assert.equal(reorderWidgetsById(list, 'missing', firstId), list);
});

test('duplicateWidgetConfig produces unique visible clone', () => {
  const base = createDefaultMaterialYouWidgets()[0];
  const dup = duplicateWidgetConfig({ ...base, visible: false }, 'unit');
  assert.notEqual(dup.id, base.id);
  assert.equal(dup.visible, true);
  assert.ok(dup.title.includes(base.title));
});

test('deriveChartSeriesPalette returns clamped hex series with contrast ratios', () => {
  const theme = generateM3Theme('#6750A4', 'standard', false);
  const series = deriveChartSeriesPalette('#6750A4', theme.light, 5, false, false);
  assert.equal(series.length, 5);
  for (const s of series) {
    assert.match(s.hex, /^#[0-9A-F]{6}$/);
    assert.ok(s.contrastVsSurface >= 1);
  }
  // Ensure Series D (harmonic) is clearly separated from Series B (tertiary)
  const diffBD = Math.abs(((series[1].hue - series[3].hue + 540) % 360) - 180);
  assert.ok(diffBD >= 30, `Expected hue gap >= 30, got ${diffBD}`);
  const kt = buildChartPaletteComposeKt(series, 'com.example.charts');
  assert.match(kt, /object StudioChartPalette/);
  assert.match(kt, /Series5/);
});

test('Compose builders output valid syntax for progress, sheet, onboarding, and Auto/TV', () => {
  const progressKt = buildProgressLabComposeKt('wavy', 6, 4);
  assert.match(progressKt, /LinearWavyProgressIndicator/);

  const sheetKt = buildShareSheetComposeKt('Share Design', 28, 0.4, 'expanded');
  assert.match(sheetKt, /ModalBottomSheet/);
  assert.match(sheetKt, /skipPartiallyExpanded = true/);

  const onboardingKt = buildOnboardingKitComposeKt('pill', 'Get Started');
  assert.match(onboardingKt, /Indicator style: pill/);

  const autoKt = buildAutoTvThemeComposeKt('auto', 4);
  assert.match(autoKt, /StudioAutoFocusCard/);
});

test('buildWhiteLabelFlavorsZipEntries creates valid multi-flavor Gradle PKZIP', () => {
  assert.equal(sanitizeFlavorId('1st Brand!'), 'b1stbrand');
  const flavors = [
    {
      id: 'f1',
      flavorName: 'Ocean',
      displayName: 'Ocean Mobile',
      applicationIdSuffix: '.ocean',
      seedHex: '#0284C7',
      amoledDark: false,
    },
    {
      id: 'f2',
      flavorName: 'Amber',
      displayName: 'Amber Studio',
      applicationIdSuffix: '.amber',
      seedHex: '#D97706',
      amoledDark: true,
    },
  ];
  const block = buildGradleProductFlavorsBlock(flavors);
  assert.match(block, /create\("ocean"\)/);
  assert.match(block, /create\("amber"\)/);

  const entries = buildWhiteLabelFlavorsZipEntries(flavors, 'com.example.wl');
  assert.equal(entries.length, 2 + flavors.length * 3);
  const zipBytes = createZipArchive(entries);
  assert.equal(zipBytes[0], 0x50); // 'P'
  assert.equal(zipBytes[1], 0x4b); // 'K'
});
