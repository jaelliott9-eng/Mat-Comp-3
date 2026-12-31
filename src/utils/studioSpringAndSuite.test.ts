import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SPRING_TUNING_PRESETS,
  analyzeSpringMetrics,
  buildBiometricComposeKt,
  buildCustomSpringComposeKt,
  buildDynamicPillComposeKt,
  buildFrostedGlassComposeKt,
  buildSearchBarComposeKt,
  buildSpringSvgPath,
  evaluateSimpleCalc,
  evaluateSpringAt,
  sampleSpringResponse,
} from './studioSpringAndSuite';

test('evaluateSpringAt distinguishes underdamped overshoot from overdamped settle', () => {
  assert.equal(evaluateSpringAt(0, 0.5, 400), 0);
  const bouncy = analyzeSpringMetrics(0.35, 380);
  assert.equal(bouncy.regime, 'underdamped');
  assert.ok(bouncy.overshootPercent > 15, `Expected overshoot > 15%, got ${bouncy.overshootPercent}`);

  const critical = analyzeSpringMetrics(1.0, 420);
  assert.equal(critical.regime, 'critical');
  assert.ok(critical.overshootPercent <= 0.5);

  const overdamped = analyzeSpringMetrics(1.4, 300);
  assert.equal(overdamped.regime, 'overdamped');
  assert.equal(overdamped.overshootPercent, 0);
});

test('sampleSpringResponse and buildSpringSvgPath output valid curve path', () => {
  const pts = sampleSpringResponse(SPRING_TUNING_PRESETS[0].dampingRatio, 380, 1000, 40);
  assert.equal(pts.length, 41);
  const path = buildSpringSvgPath(pts, 320, 160);
  assert.ok(path.startsWith('M '));
  assert.ok(path.includes(' L '));
});

test('buildCustomSpringComposeKt outputs custom damping and stiffness constants', () => {
  const kt = buildCustomSpringComposeKt(0.45, 520, 'com.example.anim');
  assert.match(kt, /package com\.example\.anim\.motion/);
  assert.match(kt, /DampingRatio = 0\.45f/);
  assert.match(kt, /Stiffness = 520f/);
});

test('evaluateSimpleCalc computes operator precedence safely', () => {
  assert.equal(evaluateSimpleCalc('2+3*4'), '14');
  assert.equal(evaluateSimpleCalc('10/4'), '2.5');
  assert.equal(evaluateSimpleCalc('8/0'), 'Error');
  assert.equal(evaluateSimpleCalc(''), '0');
});

test('new studio Compose snippet builders emit valid Kotlin', () => {
  assert.match(buildSearchBarComposeKt('Find tokens', true), /DockedSearchBar/);
  assert.match(buildFrostedGlassComposeKt(16, 0.72, 1), /createBlurEffect/);
  assert.match(buildBiometricComposeKt('Verify Identity', 4), /BiometricPrompt/);
  assert.match(buildDynamicPillComposeKt('Charging', 82), /DynamicActivityPill/);
});
