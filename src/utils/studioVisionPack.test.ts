import test from 'node:test';
import assert from 'node:assert/strict';
import { generateM3Theme } from './m3Color';
import {
  buildAodClockComposeKt,
  buildCvdSimulationReports,
  buildKeyboardThemeJson,
  buildSystemOverlayComposeKt,
  computeCropPixelRect,
  computePerceptualColorDistance,
  estimateAodMetrics,
  generatePrintableSpecDeckHtml,
  simulateCvdHex,
} from './studioVisionPack';

test('simulateCvdHex preserves normal vision and transforms red-green hues', () => {
  assert.equal(simulateCvdHex('#B3261E', 'normal'), '#B3261E');
  const gray = simulateCvdHex('#FF0000', 'grayscale');
  assert.equal(gray.slice(1, 3), gray.slice(3, 5));
  assert.equal(gray.slice(3, 5), gray.slice(5, 7));
  assert.notEqual(simulateCvdHex('#B3261E', 'protanopia'), '#B3261E');
});

test('buildCvdSimulationReports returns all 5 modes with perceptual warnings', () => {
  const scheme = generateM3Theme('#6750A4', 'standard', false).light;
  const reports = buildCvdSimulationReports(scheme);
  assert.equal(reports.length, 5);
  assert.equal(reports[0].mode, 'normal');
  assert.ok(reports[0].warnings.length === 4);
  assert.ok(computePerceptualColorDistance('#000000', '#FFFFFF') > 700);
});

test('estimateAodMetrics raises burn-in risk with brightness and extras', () => {
  const minimal = estimateAodMetrics({
    style: 'minimal',
    brightnessPercent: 40,
    showDatePill: false,
    showShortcuts: false,
    showBatteryRing: false,
  });
  const heavy = estimateAodMetrics({
    style: 'radial',
    brightnessPercent: 100,
    showDatePill: true,
    showShortcuts: true,
    showBatteryRing: true,
  });
  assert.equal(minimal.burnInRisk, 'Low');
  assert.ok(heavy.litPixelPercent > minimal.litPixelPercent);
  assert.ok(heavy.estimatedDrainPctPerHour > minimal.estimatedDrainPctPerHour);
  const kt = buildAodClockComposeKt({
    style: 'stacked',
    accentHex: '#D0BCFF',
    brightnessPercent: 60,
    showDatePill: true,
    showShortcuts: true,
  });
  assert.match(kt, /StudioAodLockClock/);
});

test('buildKeyboardThemeJson and buildSystemOverlayComposeKt serialize cleanly', () => {
  const json = buildKeyboardThemeJson({
    name: 'Test Keys',
    keyShape: 'pill',
    showBorders: true,
    showSuggestionStrip: true,
    boardBackgroundHex: '#141218',
    keyBackgroundHex: '#2B2930',
    keyTextHex: '#FFFFFF',
    accentKeyHex: '#6750A4',
    onAccentKeyHex: '#FFFFFF',
    spacebarHex: '#333333',
    pressGlowAlpha: 0.25,
  });
  const parsed = JSON.parse(json);
  assert.equal(parsed.geometry.cornerRadiusDp, 20);
  assert.equal(parsed.colors.actionAccent, '#6750A4');

  const overlayKt = buildSystemOverlayComposeKt({
    volumeOrientation: 'pill',
    volumePercent: 65,
    batteryPercent: 82,
    primaryHex: '#6750A4',
    containerHex: '#EADDFF',
    onContainerHex: '#21005D',
  });
  assert.match(overlayKt, /DefaultVolumeLevel = 65/);
  assert.match(overlayKt, /SampleBatteryPercent = 82/);
});

test('computeCropPixelRect clamps within image dimensions', () => {
  const rect = computeCropPixelRect('lower', 1000, 600, 1.5);
  assert.ok(rect.sx >= 0 && rect.sy >= 0);
  assert.ok(rect.sx + rect.sw <= 1000);
  assert.ok(rect.sy + rect.sh <= 600);
});

test('generatePrintableSpecDeckHtml escapes title and embeds roles and icons', () => {
  const scheme = generateM3Theme('#366927', 'standard', false).light;
  const html = generatePrintableSpecDeckHtml({
    title: 'Botanical <Pro>',
    subtitle: 'Clean spec deck',
    seedHex: '#366927',
    isDark: false,
    fontDisplay: 'Inter',
    fontBody: 'Inter',
    shapeStyle: 'rounded',
    packageName: 'com.botanical.theme',
    scheme,
    iconLabels: ['Mail', 'Camera', 'Clock'],
  });
  assert.match(html, /Botanical &lt;Pro&gt;/);
  assert.match(html, /Primary Container/);
  assert.match(html, /Camera/);
});
