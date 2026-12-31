import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SHAPE_ELEVATION_CONFIG,
  STATE_LAYER_PRESETS,
  buildCutCornerClipPath,
  computeTonalElevationHex,
  generateExpressiveShapesKotlin,
  generateRippleConfigurationKotlin,
  hexToRgba,
  resolveAdaptiveLayoutSpec,
} from './expressiveLabs';

test('computeTonalElevationHex blends toward primary with increasing dp', () => {
  const e0 = computeTonalElevationHex('#FFFFFF', '#6750A4', 0);
  const e12 = computeTonalElevationHex('#FFFFFF', '#6750A4', 12);
  assert.equal(e0, '#FFFFFF');
  assert.notEqual(e12, '#FFFFFF');
});

test('buildCutCornerClipPath and generateExpressiveShapesKotlin support cut and rounded', () => {
  assert.equal(buildCutCornerClipPath(0), 'none');
  assert.match(buildCutCornerClipPath(12), /^polygon\(/);
  const ktCut = generateExpressiveShapesKotlin({
    ...DEFAULT_SHAPE_ELEVATION_CONFIG,
    cornerFamily: 'cut',
    elevationDp: 6,
  });
  assert.match(ktCut, /CutCornerShape\(12\.dp\)/);
  assert.match(ktCut, /tonalElevation = 6\.dp/);
});

test('state layer helpers generate valid rgba and Compose RippleConfiguration', () => {
  assert.equal(hexToRgba('#6750A4', 0.1), 'rgba(103, 80, 164, 0.1)');
  const kt = generateRippleConfigurationKotlin(STATE_LAYER_PRESETS[0].config);
  assert.match(kt, /RippleConfiguration/);
  assert.match(kt, /pressedAlpha = 0\.10f/);
});

test('resolveAdaptiveLayoutSpec maps Compact, Medium, and Expanded breakpoints', () => {
  const compact = resolveAdaptiveLayoutSpec(412, 915);
  assert.equal(compact.widthClass, 'Compact');
  assert.equal(compact.scaffold, 'NavigationBar');
  assert.equal(compact.paneLayout, 'single-pane');

  const medium = resolveAdaptiveLayoutSpec(700, 840);
  assert.equal(medium.widthClass, 'Medium');
  assert.equal(medium.scaffold, 'NavigationRail');

  const expanded = resolveAdaptiveLayoutSpec(1280, 800);
  assert.equal(expanded.widthClass, 'Expanded');
  assert.equal(expanded.scaffold, 'PermanentNavigationDrawer');
  assert.equal(expanded.paneLayout, 'list-detail');
  assert.match(expanded.composeSnippet, /NavigationSuiteScaffold/);
});
