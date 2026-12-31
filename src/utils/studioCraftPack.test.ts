import assert from 'node:assert/strict';
import test from 'node:test';
import {
  THEMED_ICON_GLYPHS,
  buildIconVectorXml,
  buildThemeStoryCaption,
  buildThemedIconZipEntries,
  computeApkBudgetReport,
  formatByteSize,
  generateComposeFontResourceKt,
  generateSplashScreenKt,
  generateSplashThemeXml,
  parseSfntFontMetadata,
  parseThemeParkExportJson,
  toAndroidFontResourceName,
} from './studioCraftPack';

function buildMinimalTtfBuffer(family: string, weightClass = 600): ArrayBuffer {
  const utf16 = (s: string): number[] => {
    const out: number[] = [];
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      out.push((c >> 8) & 0xff, c & 0xff);
    }
    return out;
  };
  const familyBytes = utf16(family);
  const subBytes = utf16('SemiBold');

  // Tables: head (20B), OS/2 (8B), name (6 + 2*12 + strBytes)
  const numTables = 3;
  const dirEnd = 12 + numTables * 16;
  const headOff = dirEnd;
  const os2Off = headOff + 20;
  const nameOff = os2Off + 8;
  const nameStrOff = 6 + 2 * 12;
  const nameLen = nameStrOff + familyBytes.length + subBytes.length;
  const totalLen = nameOff + nameLen;

  const buf = new ArrayBuffer(totalLen);
  const view = new DataView(buf);
  const writeTag = (off: number, tag: string) => {
    for (let i = 0; i < 4; i++) view.setUint8(off + i, tag.charCodeAt(i));
  };

  view.setUint32(0, 0x00010000, false); // TrueType
  view.setUint16(4, numTables, false);

  // Directory entries
  writeTag(12, 'head');
  view.setUint32(20, headOff, false);
  view.setUint32(24, 20, false);

  writeTag(28, 'OS/2');
  view.setUint32(36, os2Off, false);
  view.setUint32(40, 8, false);

  writeTag(44, 'name');
  view.setUint32(52, nameOff, false);
  view.setUint32(56, nameLen, false);

  // head.unitsPerEm at offset 18
  view.setUint16(headOff + 18, 2048, false);

  // OS/2.usWeightClass at offset 4
  view.setUint16(os2Off + 4, weightClass, false);

  // name table header + 2 records (nameID 1 & 2, Windows Unicode platform 3)
  view.setUint16(nameOff + 2, 2, false);
  view.setUint16(nameOff + 4, nameStrOff, false);

  // record 0: family
  view.setUint16(nameOff + 6, 3, false);
  view.setUint16(nameOff + 12, 1, false);
  view.setUint16(nameOff + 14, familyBytes.length, false);
  view.setUint16(nameOff + 16, 0, false);

  // record 1: subfamily
  view.setUint16(nameOff + 18, 3, false);
  view.setUint16(nameOff + 24, 2, false);
  view.setUint16(nameOff + 26, subBytes.length, false);
  view.setUint16(nameOff + 28, familyBytes.length, false);

  const bytes = new Uint8Array(buf);
  bytes.set(familyBytes, nameOff + nameStrOff);
  bytes.set(subBytes, nameOff + nameStrOff + familyBytes.length);

  return buf;
}

test('parseSfntFontMetadata parses valid TTF binary tables and rejects invalid files', () => {
  const buf = buildMinimalTtfBuffer('Pixel Grotesk', 600);
  const meta = parseSfntFontMetadata(buf, 'PixelGrotesk-SemiBold.ttf');
  assert.equal(meta.valid, true);
  assert.equal(meta.format, 'ttf');
  assert.equal(meta.familyName, 'Pixel Grotesk');
  assert.equal(meta.subfamilyName, 'SemiBold');
  assert.equal(meta.weightClass, 600);
  assert.equal(meta.unitsPerEm, 2048);
  assert.equal(meta.androidResourceName, 'pixel_grotesk');

  const kt = generateComposeFontResourceKt(meta, 'com.demo.app');
  assert.match(kt, /R\.font\.pixel_grotesk/);
  assert.match(kt, /FontWeight\.SemiBold/);

  const bad = parseSfntFontMetadata(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).buffer, 'bad.ttf');
  assert.equal(bad.valid, false);
  assert.equal(toAndroidFontResourceName('123 My-Font.ttf'), 'font_123_my_font');
});

test('Themed Icon Pack Maker emits valid VectorDrawable XML and complete ZIP entries', () => {
  assert.equal(THEMED_ICON_GLYPHS.length, 24);
  const xml = buildIconVectorXml(THEMED_ICON_GLYPHS[0], {
    strokeWidth: 2.2,
    iconScale: 0.68,
    tintHex: '#0061A4',
    bgHex: '#D1E4FF',
    includeBackground: true,
    packStyle: 'duotone',
  });
  assert.match(xml, /<vector xmlns:android=/);
  assert.match(xml, /android:strokeWidth="2.2"/);
  assert.match(xml, /android:strokeColor="#0061A4"/);
  assert.match(xml, /android:fillColor="#D1E4FF"/);
  assert.match(xml, /android:fillAlpha="0\.22"/);

  const zipEntries = buildThemedIconZipEntries({
    strokeWidth: 2,
    iconScale: 0.62,
    tintHex: '#6750A4',
    bgHex: '#EADDFF',
    includeBackground: false,
    packStyle: 'badge',
  });
  assert.equal(zipEntries.length, 25);
});

test('SplashScreen generators, Theme Story caption, APK budget checker, and Theme Park importer work cleanly', () => {
  const kt = generateSplashScreenKt({ preset: 'lift-reveal', durationMs: 420, packageName: 'com.acme.ui' });
  assert.match(kt, /installSplashScreen/);
  assert.match(kt, /TRANSLATION_Y/);
  const xml = generateSplashThemeXml('#6750A4', '#EADDFF');
  assert.match(xml, /Theme\.SplashScreen/);

  const caption = buildThemeStoryCaption({
    title: 'Aurora Slate',
    author: '@designer',
    tags: 'AMOLED, Minimal',
    seedHex: '#0061a4',
    fontName: 'Inter',
    isDark: true,
  });
  assert.match(caption, /Aurora Slate/);
  assert.match(caption, /#AMOLED #Minimal/);

  const report = computeApkBudgetReport(
    [
      { id: 'f1', label: 'Font', category: 'fonts', bytes: 600 * 1024, enabled: true },
      { id: 'w1', label: 'Wall', category: 'wallpapers', bytes: 1200 * 1024, enabled: true },
      { id: 'a1', label: 'Audio', category: 'audio', bytes: 100 * 1024, enabled: false },
    ],
    1500 * 1024,
  );
  assert.equal(report.status, 'over');
  assert.equal(report.byCategory.audio, 0);
  assert.ok(report.tips.length >= 2);
  assert.equal(formatByteSize(1536), '1.5 KB');

  const parsed = parseThemeParkExportJson(
    JSON.stringify({
      format: 'compose-m3-studio.themepark-recipe',
      name: 'Sunset One UI',
      seedHex: '#b45309',
      isDark: true,
      shapeStyle: 'rounded',
      sections: { Basic: { Primary: '#FFB77C', Surface: '#18120C' } },
    }),
  );
  assert.ok(parsed);
  assert.equal(parsed.name, 'Sunset One UI');
  assert.equal(parsed.seedHex, '#B45309');
  assert.equal(parsed.tokenCount, 2);
  assert.equal(parseThemeParkExportJson('not-json'), null);
});
