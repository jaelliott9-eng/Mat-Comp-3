import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultAndroidConfig } from './androidCustomizer';
import {
  HAPTIC_PRESETS,
  computePredictiveBackTransform,
  createDefaultEdgeToEdgeConfig,
  generateEdgeToEdgeActivityKt,
  generateHapticComposeKt,
  runThemeAccessibilityAudit,
} from './edgeToEdgeAndHaptics';
import { generateM3Theme } from './m3Color';
import { createDefaultMaterialYouWidgets } from './materialYouGrid';
import { createDefaultTypographyMotionConfig } from './studioPresets';

test('computePredictiveBackTransform clamps progress and scales smoothly', () => {
  const rest = computePredictiveBackTransform(0);
  assert.equal(rest.scale, 1);
  assert.equal(rest.translateX, 0);

  const half = computePredictiveBackTransform(0.5);
  assert.equal(half.scale, 0.93);
  assert.equal(half.translateX, 18);

  const clampedOver = computePredictiveBackTransform(2.5);
  assert.equal(clampedOver.scale, 0.86);
  assert.equal(clampedOver.translateX, 36);
});

test('generateEdgeToEdgeActivityKt emits enableEdgeToEdge and PredictiveBackHandler', () => {
  const cfg = {
    ...createDefaultEdgeToEdgeConfig(),
    statusBarIcons: 'light-icons' as const,
    navBarScrim: 'scrim' as const,
  };
  const kt = generateEdgeToEdgeActivityKt(cfg, 'com.example.edge');
  assert.match(kt, /package com\.example\.edge/);
  assert.match(kt, /enableEdgeToEdge\(/);
  assert.match(kt, /SystemBarStyle\.dark/);
  assert.match(kt, /PredictiveBackHandler/);
  assert.match(kt, /\.safeDrawingPadding\(\)/);
});

test('generateHapticComposeKt generates LocalHapticFeedback Kotlin wrapper', () => {
  const kt = generateHapticComposeKt(HAPTIC_PRESETS[0], 'dev.studio.haptics');
  assert.match(kt, /package dev\.studio\.haptics\.haptics/);
  assert.match(kt, /LocalHapticFeedback\.current/);
  assert.match(kt, /HapticFeedbackType\.Confirm/);
});

test('runThemeAccessibilityAudit scores generated M3 theme pairs and reports contrast ratios', () => {
  const bundle = generateM3Theme('#6750A4', 'standard');
  const report = runThemeAccessibilityAudit(
    bundle.light,
    createDefaultAndroidConfig(),
    createDefaultTypographyMotionConfig(),
    createDefaultMaterialYouWidgets(),
  );

  assert.equal(report.items.length, 9);
  assert.ok(report.score >= 70 && report.score <= 100);
  assert.ok(report.passCount >= 6);
  const primaryCheck = report.items.find((i) => i.id === 'primary-pair');
  assert.ok(primaryCheck);
  assert.match(primaryCheck.measuredValue, /:\s*1$/);
});
