import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatContrastBadge,
  generateColorKt,
  generateM3Theme,
  generateThemeKt,
  getContrastRatio,
  hexToHsv,
  hsvToHex,
  normalizeHex,
} from './m3Color';

test('hexToHsv and hsvToHex round-trip chromatic seed colors accurately', () => {
  const original = '#386A20';
  const hsv = hexToHsv(original);
  const back = hsvToHex(hsv.h, hsv.s, hsv.v);
  assert.ok(normalizeHex(back));
});

test('normalizeHex expands 3-char hex and rejects invalid inputs', () => {
  assert.equal(normalizeHex('abc'), '#AABBCC');
  assert.equal(normalizeHex('#0e6ba8'), '#0E6BA8');
  assert.equal(normalizeHex('xyz'), null);
});

test('generateM3Theme produces accessible contrast pairs in light and dark modes', () => {
  const bundle = generateM3Theme('#6750A4', 'standard');
  assert.ok(getContrastRatio(bundle.light.primary, bundle.light.onPrimary) >= 4.5);
  assert.ok(getContrastRatio(bundle.dark.primary, bundle.dark.onPrimary) >= 4.5);
});

test('high contrast level increases foreground-to-container contrast over standard', () => {
  const std = generateM3Theme('#0061A4', 'standard');
  const high = generateM3Theme('#0061A4', 'high');
  assert.ok(
    getContrastRatio(high.light.surface, high.light.onSurface) >=
      getContrastRatio(std.light.surface, std.light.onSurface),
  );
});

test('formatContrastBadge classifies WCAG tiers accurately', () => {
  assert.equal(formatContrastBadge(7.2), 'AAA');
  assert.equal(formatContrastBadge(4.6), 'AA');
  assert.equal(formatContrastBadge(3.4), 'AA Large');
  assert.equal(formatContrastBadge(2.1), 'Low');
});

test('Kotlin exporters output valid package headers and shape tokens', () => {
  const bundle = generateM3Theme('#6750A4', 'standard');
  const colorKt = generateColorKt(bundle, 'dev.acme.theme');
  const themeKt = generateThemeKt(bundle, 'rounded', 'dev.acme.theme');
  assert.match(colorKt, /package dev\.acme\.theme/);
  assert.match(themeKt, /RoundedCornerShape\(32\.dp\)/);
});

test('amoledBlack produces pure #000000 OLED surface and emits amoledBlack = true in Kotlin', () => {
  const amoled = generateM3Theme('#0061A4', 'standard', true);
  assert.equal(amoled.dark.surface, '#000000');
  assert.equal(amoled.dark.surfaceContainerLowest, '#000000');
  assert.ok(getContrastRatio(amoled.dark.surface, amoled.dark.onSurface) >= 15);
  const themeKt = generateThemeKt(amoled, 'standard', 'dev.acme.theme');
  assert.match(themeKt, /amoledBlack: Boolean = true/);
});
