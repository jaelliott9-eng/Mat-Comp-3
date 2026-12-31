import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANDROID_SYSTEM_PRESETS,
  createDefaultAndroidConfig,
  formatClockParts,
  generateAndroidClockComposeCode,
  getAppIconRadius,
  resolveClockAccentColor,
  sanitizeAndroidConfig,
} from './androidCustomizer';
import { generateM3Theme } from './m3Color';

test('sanitizeAndroidConfig clamps out-of-range numeric customization values', () => {
  const sanitized = sanitizeAndroidConfig({
    clockScale: 5.0,
    clockWeight: 100,
    wallpaperDim: -10,
    screenCornerRadiusDp: 99,
    systemFontScale: 0.2,
    gesturePillWidthDp: 400,
    customWallpaperUrl: 'javascript:alert(1)',
    showSearchDock: false,
  });

  assert.equal(sanitized.clockScale, 1.35);
  assert.equal(sanitized.clockWeight, 400);
  assert.equal(sanitized.wallpaperDim, 0);
  assert.equal(sanitized.screenCornerRadiusDp, 44);
  assert.equal(sanitized.systemFontScale, 0.85);
  assert.equal(sanitized.gesturePillWidthDp, 148);
  assert.equal(sanitized.customWallpaperUrl, null);
  assert.equal(sanitized.showSearchDock, false);
  assert.equal(sanitized.showHomeWidgets, true);
});

test('formatClockParts handles 12h/24h formatting and static deterministic clock preview', () => {
  const sampleDate = new Date(2026, 11, 17, 15, 5, 9);
  const parts24 = formatClockParts(sampleDate, true, true);
  assert.equal(parts24.hoursStr, '15');
  assert.equal(parts24.minutesStr, '05');
  assert.equal(parts24.secondsStr, '09');
  assert.equal(parts24.meridiem, '');

  const parts12 = formatClockParts(sampleDate, false, true);
  assert.equal(parts12.hoursStr, '3');
  assert.equal(parts12.meridiem, 'PM');

  const staticParts = formatClockParts(sampleDate, false, false);
  assert.equal(staticParts.hoursStr, '9');
  assert.equal(staticParts.minutesStr, '41');
});

test('resolveClockAccentColor maps M3 tokens and handles AOD contrast safely', () => {
  const bundle = generateM3Theme('#6750A4', 'standard');
  assert.equal(resolveClockAccentColor('primary', bundle.light), bundle.light.primary);
  assert.equal(resolveClockAccentColor('tertiary', bundle.light), bundle.light.tertiary);
  assert.equal(resolveClockAccentColor('onSurface', bundle.light), '#FFFFFF');
  assert.equal(resolveClockAccentColor('primaryContainer', bundle.dark, true), bundle.dark.primaryContainer);
});

test('getAppIconRadius maps Android launcher icon shapes cleanly', () => {
  assert.equal(getAppIconRadius('circle'), '9999px');
  assert.equal(getAppIconRadius('squircle'), '34%');
  assert.equal(getAppIconRadius('rounded-square'), '14px');
  assert.equal(getAppIconRadius('teardrop'), '50% 50% 18% 50%');
});

test('generateAndroidClockComposeCode outputs selected style, weight, scale, and navigation config', () => {
  const base = createDefaultAndroidConfig();
  const preset = ANDROID_SYSTEM_PRESETS.find((p) => p.id === 'field-utility')!;
  const config = sanitizeAndroidConfig({
    ...base,
    ...preset.patch,
    lockScreenSeason: 'winter-snow',
  });

  const kt = generateAndroidClockComposeCode(config, '#1E5A8A', 'dev.pixel.clock');
  assert.match(kt, /package dev\.pixel\.clock\.systemui/);
  assert.match(kt, /Dynamic Seed: #1E5A8A/);
  assert.match(kt, /ModularBlocks/);
  assert.match(kt, /ClassicThreeButton/);
  assert.match(kt, /MaterialTheme\.colorScheme\.tertiary/);
  assert.match(kt, /SeasonalOverlayBox\(effect = SeasonalEffect\.WinterSnow/);
});
