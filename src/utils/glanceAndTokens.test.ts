import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SAMPLE_DESIGN_TOKENS_PRESETS,
  generateGlanceResponsiveBundle,
  getCatalogDensityMetrics,
  parseUniversalDesignTokensJson,
} from './glanceAndTokens';
import { createDefaultMaterialYouWidgets } from './materialYouGrid';

test('generateGlanceResponsiveBundle emits GlanceAppWidget, Receiver, and widget XML', () => {
  const widget = createDefaultMaterialYouWidgets()[0];
  const bundle = generateGlanceResponsiveBundle(widget, 'com.acme.studio');
  assert.match(bundle.widgetKt, /package com\.acme\.studio\.widgets/);
  assert.match(bundle.widgetKt, /SizeMode\.Responsive/);
  assert.match(bundle.widgetKt, /GlanceTheme\.colors/);
  assert.match(bundle.receiverKt, /GlanceAppWidgetReceiver/);
  assert.match(bundle.widgetInfoXml, /<appwidget-provider/);
});

test('getCatalogDensityMetrics flags tight touch targets in compact mode', () => {
  const comfortable = getCatalogDensityMetrics('comfortable');
  const compact = getCatalogDensityMetrics('compact');
  assert.equal(comfortable.failingTargetsCount, 0);
  assert.ok(compact.failingTargetsCount > 0);
  assert.ok(compact.minButtonHeightDp < 48);
});

test('parseUniversalDesignTokensJson handles Figma Variables, Tokens Studio, and W3C DTCG', () => {
  const figma = parseUniversalDesignTokensJson(SAMPLE_DESIGN_TOKENS_PRESETS[0].json);
  assert.equal(figma.ok, true);
  if (figma.ok) {
    assert.equal(figma.patch.detectedFormat, 'Figma Variables');
    assert.equal(figma.patch.shapeStyle, 'rounded');
    assert.equal(figma.patch.displayFont, 'space-grotesk');
    assert.ok(figma.patch.seedHex);
  }

  const ts = parseUniversalDesignTokensJson(SAMPLE_DESIGN_TOKENS_PRESETS[1].json);
  assert.equal(ts.ok, true);
  if (ts.ok) {
    assert.equal(ts.patch.detectedFormat, 'Tokens Studio');
    assert.equal(ts.patch.seedHex, '#0F766E');
    assert.equal(ts.patch.shapeStyle, 'sharp');
  }

  const dtcg = parseUniversalDesignTokensJson(SAMPLE_DESIGN_TOKENS_PRESETS[2].json);
  assert.equal(dtcg.ok, true);
  if (dtcg.ok) {
    assert.equal(dtcg.patch.detectedFormat, 'W3C DTCG');
    assert.equal(dtcg.patch.seedHex, '#9D174D');
    assert.equal(dtcg.patch.typeScale, 1.1);
  }
});
