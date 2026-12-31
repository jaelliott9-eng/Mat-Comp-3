import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MOOD_THEME_PACKS,
  buildFolderBadgeComposeKt,
  buildScrollbarSelectionKt,
  buildScrollbarThemeXml,
  computeCompareScheme,
  serializeMoodThemePackJson,
} from './studioRemixPack';

test('computeCompareScheme returns distinct AMOLED, high-contrast, inverted, and sunset schemes', () => {
  const amoled = computeCompareScheme('#6750A4', false, 'amoled');
  assert.equal(amoled.scheme.surface.toUpperCase(), '#000000');
  assert.equal(amoled.isDark, true);

  const inverted = computeCompareScheme('#6750A4', true, 'inverted');
  assert.equal(inverted.isDark, false);

  const hc = computeCompareScheme('#0061A4', false, 'high-contrast');
  assert.match(hc.label, /High Contrast Light/);

  const sunset = computeCompareScheme('#0061A4', true, 'sunset');
  assert.match(sunset.label, /Warm Sunset Dark/);
});

test('Folder & Badge and Scrollbar/Selection generators emit valid Compose Kotlin and XML', () => {
  const folderKt = buildFolderBadgeComposeKt({
    folderTitle: 'Media Hub',
    backdrop: 'frosted',
    cornerRadiusDp: 28,
    columns: 3,
    badgeStyle: 'pill',
    unreadCount: 5,
    containerHex: '#EADDFF',
    badgeHex: '#B3261E',
  });
  assert.match(folderKt, /Media Hub/);
  assert.match(folderKt, /5 new/);
  assert.match(folderKt, /alpha = 0\.72f/);

  const scrollKt = buildScrollbarSelectionKt({
    thumbHex: '#0061A4',
    selectionHex: '#0F766E',
    handleAlphaPct: 35,
    thumbWidthDp: 6,
    overscroll: 'stretch',
    packageName: 'com.acme.ui',
  });
  assert.match(scrollKt, /LocalTextSelectionColors/);
  assert.match(scrollKt, /alpha = 0\.35f/);

  const xml = buildScrollbarThemeXml('#0061A4', 'glow');
  assert.match(xml, /android:colorEdgeEffect/);
  assert.match(xml, /#0061A4/);
});

test('MOOD_THEME_PACKS contains 12 curated packs that serialize cleanly to JSON', () => {
  assert.equal(MOOD_THEME_PACKS.length, 12);
  for (const pack of MOOD_THEME_PACKS) {
    const parsed = JSON.parse(serializeMoodThemePackJson(pack)) as {
      format: string;
      seedHex: string;
      previewPalette: { primary: string };
    };
    assert.equal(parsed.format, 'compose-m3-studio.mood-pack');
    assert.equal(parsed.seedHex, pack.seedHex);
    assert.match(parsed.previewPalette.primary, /^#[0-9A-F]{6}$/i);
  }
});
