import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampWidgetSpan,
  createDefaultMaterialYouWidgets,
  generateJetpackGlanceAppWidgetKt,
  generateMaterialYouGridComposeCode,
  generateWidgetGlanceComposeCode,
  getGridColumnCount,
  moveWidgetOrder,
} from './materialYouGrid';

test('getGridColumnCount maps Material You breakpoints accurately', () => {
  assert.equal(getGridColumnCount('compact'), 2);
  assert.equal(getGridColumnCount('medium'), 4);
  assert.equal(getGridColumnCount('expanded'), 6);
});

test('clampWidgetSpan prevents widget column span from exceeding grid columns', () => {
  assert.deepEqual(clampWidgetSpan('2x2', 1), { cols: 1, rows: 2 });
  assert.deepEqual(clampWidgetSpan('2x1', 4), { cols: 2, rows: 1 });
  assert.deepEqual(clampWidgetSpan('1x1', 6), { cols: 1, rows: 1 });
});

test('moveWidgetOrder swaps widget positions cleanly and clamps bounds', () => {
  const list = createDefaultMaterialYouWidgets();
  const secondId = list[1].id;
  const movedUp = moveWidgetOrder(list, secondId, -1);
  assert.equal(movedUp[0].id, secondId);
  const unchanged = moveWidgetOrder(list, list[0].id, -1);
  assert.equal(unchanged[0].id, list[0].id);
});

test('Kotlin generators output valid LazyVerticalGrid, Surface, and GlanceAppWidget tokens', () => {
  const list = createDefaultMaterialYouWidgets();
  const widgetCode = generateWidgetGlanceComposeCode(list[0]);
  const gridCode = generateMaterialYouGridComposeCode(list, 4, 12, 16);
  const glanceCode = generateJetpackGlanceAppWidgetKt(list[0], 'dev.studio.widgets');
  assert.match(widgetCode, /RoundedCornerShape\(28\.dp\)/);
  assert.match(widgetCode, /primaryContainer/);
  assert.match(gridCode, /GridCells\.Fixed\(4\)/);
  assert.match(gridCode, /GridItemSpan\(2\)/);
  assert.match(glanceCode, /package dev\.studio\.widgets\.glance/);
  assert.match(glanceCode, /GlanceAppWidget/);
  assert.match(glanceCode, /GlanceAppWidgetReceiver/);
  assert.match(glanceCode, /provideGlance/);
});
