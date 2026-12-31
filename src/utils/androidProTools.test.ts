import test from 'node:test';
import assert from 'node:assert/strict';
import { generateM3Theme } from './m3Color';
import {
  STARTER_SVG_ICONS,
  computeThemeTokenDiff,
  generateAndroidVectorDrawableXml,
  generateComposeChartKt,
  generateComposeImageVectorKt,
  generateNotificationAndShortcutsCode,
  generateTokenDiffMarkdown,
  parseSvgToPrimitives,
} from './androidProTools';

test('parseSvgToPrimitives parses path, circle, and rect cleanly and generates ImageVector & XML', () => {
  const parsed = parseSvgToPrimitives(STARTER_SVG_ICONS[2].svg);
  assert.equal(parsed.viewBoxWidth, 24);
  assert.equal(parsed.primitives.length, 2);

  const kt = generateComposeImageVectorKt(parsed, 'LaunchRocketIcon', 'dev.studio.app');
  assert.ok(kt.includes('package dev.studio.app.icons'));
  assert.ok(kt.includes('ImageVector.Builder'));
  assert.ok(kt.includes('PathParser().parsePathString'));

  const xml = generateAndroidVectorDrawableXml(parsed, '#6750A4');
  assert.ok(xml.includes('<vector xmlns:android="http://schemas.android.com/apk/res/android"'));
  assert.ok(xml.includes('android:tint="#6750A4"'));
});

test('generateNotificationAndShortcutsCode emits Android 16 ProgressStyle and shortcuts.xml', () => {
  const scheme = generateM3Theme('#0061A4').light;
  const cfg = {
    kind: 'live-progress' as const,
    appName: 'Compose Studio',
    title: 'Package Out for Delivery',
    body: 'Arriving in 12 mins',
    progressPct: 74,
    actionLabel: 'Track Courier',
    shortcuts: ['New Theme', 'Live Weather', 'Export ZIP'],
  };

  const kt = generateNotificationAndShortcutsCode(cfg, scheme, 'com.acme.app', 'kotlin');
  assert.ok(kt.includes('NotificationCompat.ProgressStyle()'));
  assert.ok(kt.includes('.setProgress(74)'));

  const xml = generateNotificationAndShortcutsCode(cfg, scheme, 'com.acme.app', 'shortcuts');
  assert.ok(xml.includes('<shortcuts xmlns:android='));
  assert.ok(xml.includes('shortcutId="live_weather"'));
});

test('generateComposeChartKt emits Canvas chart composables for radial and bar styles', () => {
  const radial = generateComposeChartKt(
    'radial',
    [
      { label: 'Mon', value: 82 },
      { label: 'Tue', value: 64 },
    ],
    'com.acme.app',
  );
  assert.ok(radial.includes('StudioExpressiveRadialChart'));
  assert.ok(radial.includes('drawArc'));

  const bar = generateComposeChartKt('bar', [{ label: 'Q1', value: 90 }], 'com.acme.app');
  assert.ok(bar.includes('StudioExpressiveBarChart'));
  assert.ok(bar.includes('drawRoundRect'));
});

test('computeThemeTokenDiff and generateTokenDiffMarkdown detect seed and AMOLED changes accurately', () => {
  const diff = computeThemeTokenDiff({
    leftLabel: 'Active Iris',
    leftSeedHex: '#6750A4',
    leftDark: false,
    leftContrast: 'standard',
    leftAmoled: false,
    leftShape: 'standard',
    rightLabel: 'Botanical AMOLED',
    rightSeedHex: '#386A20',
    rightDark: true,
    rightContrast: 'high',
    rightAmoled: true,
    rightShape: 'rounded',
  });
  assert.ok(diff.changedCount > 8);
  const md = generateTokenDiffMarkdown(diff);
  assert.ok(md.includes('Active Iris → Botanical AMOLED'));
  assert.ok(md.includes('`#000000`'));
});
