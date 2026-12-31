import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultAndroidConfig } from './androidCustomizer';
import {
  createDefaultTypographyMotionConfig,
  generateDynamicTypeKt,
  generateMotionTokensKt,
  parseStudioPresetBundle,
  resolveFontStack,
  sanitizeTypographyMotionConfig,
  serializeStudioPresetBundle,
} from './studioPresets';

test('sanitizeTypographyMotionConfig clamps out-of-range scale and preserves role fonts', () => {
  const clean = sanitizeTypographyMotionConfig({
    displayFont: 'fraunces',
    bodyFont: 'jetbrains-mono',
    labelFont: 'outfit',
    clockFont: 'bebas-neue',
    widgetFont: 'space-grotesk',
    monoFont: 'fira-code',
    customFontName: 'Lora',
    typeScale: 3.0,
    letterSpacingSp: -4,
    motionPreset: 'snappy',
  });
  assert.equal(clean.displayFont, 'fraunces');
  assert.equal(clean.bodyFont, 'jetbrains-mono');
  assert.equal(clean.labelFont, 'outfit');
  assert.equal(clean.clockFont, 'bebas-neue');
  assert.equal(clean.widgetFont, 'space-grotesk');
  assert.equal(clean.monoFont, 'fira-code');
  assert.equal(clean.customFontName, 'Lora');
  assert.equal(clean.typeScale, 1.25);
  assert.equal(clean.letterSpacingSp, -0.5);
  assert.equal(clean.motionPreset, 'snappy');
});

test('resolveFontStack handles curated and sanitized custom font names', () => {
  assert.match(resolveFontStack('outfit'), /"Outfit"/);
  assert.match(resolveFontStack('custom', 'Lora"; alert(1)'), /"Lora alert\(1\)"/);
});

test('generateDynamicTypeKt and generateMotionTokensKt reflect active typography & spring preset', () => {
  const cfg = sanitizeTypographyMotionConfig({
    displayFont: 'fraunces',
    bodyFont: 'dm-sans',
    labelFont: 'nunito',
    clockFont: 'bebas-neue',
    typeScale: 1.15,
    letterSpacingSp: 0.5,
    motionPreset: 'expressive',
  });
  const typeKt = generateDynamicTypeKt(cfg, 'com.acme.ui');
  assert.ok(typeKt.includes('package com.acme.ui'));
  assert.ok(typeKt.includes('StudioFontRoles'));
  assert.ok(typeKt.includes('FontFamily.Serif'));
  assert.ok(typeKt.includes('66.sp'));

  const motionKt = generateMotionTokensKt(cfg, 'com.acme.ui');
  assert.ok(motionKt.includes('Spring.DampingRatioLowBouncy'));
  assert.ok(motionKt.includes('DurationMs: Int = 420'));
});

test('serializeStudioPresetBundle and parseStudioPresetBundle round-trip valid studio snapshots', () => {
  const raw = serializeStudioPresetBundle({
    id: 'p1',
    name: 'Ocean Editorial',
    updatedAt: '2026-12-17T12:00:00Z',
    seedHex: '#0061A4',
    isDark: true,
    shapeStyle: 'rounded',
    contrastLevel: 'high',
    androidConfig: createDefaultAndroidConfig(),
    typographyConfig: createDefaultTypographyMotionConfig(),
  });

  const parsed = parseStudioPresetBundle(raw);
  assert.ok(parsed);
  assert.equal(parsed.name, 'Ocean Editorial');
  assert.equal(parsed.seedHex, '#0061A4');
  assert.equal(parsed.isDark, true);
  assert.equal(parsed.shapeStyle, 'rounded');
  assert.equal(parseStudioPresetBundle('not-json'), null);
});
