import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ONBOARDING_SLIDES,
  SAMPLE_LEGACY_M2_SNIPPETS,
  analyzeAndMigrateComposeM2ToM3,
  buildThemeShareUrl,
  decodeThemeShareToken,
  encodeThemeShareToken,
  generateBrandSpecSheetHtml,
  generateBrandSpecSheetSvg,
  generateBrandTokensJson,
  generateOnboardingCarouselKt,
  generatePermissionDialogKt,
  generateUiStateViewsKt,
} from './studioSuiteExtras';
import { createDefaultTypographyMotionConfig } from './studioPresets';

test('encodeThemeShareToken and decodeThemeShareToken round-trip theme links cleanly', () => {
  const token = encodeThemeShareToken({
    v: 1,
    s: '#0061A4',
    d: 1,
    a: 1,
    sh: 'rounded',
    c: 'high',
    df: 'outfit',
    bf: 'dm-sans',
    cf: 'bebas-neue',
    mp: 'snappy',
    cs: 'orbit',
    cc: 'primary',
    ls: 'weather-rain',
    pkg: 'com.acme.weather',
  });
  const url = buildThemeShareUrl('https://studio.example.com/', {
    v: 1,
    s: '#0061A4',
    d: 1,
    a: 1,
    sh: 'rounded',
    c: 'high',
    df: 'outfit',
    bf: 'dm-sans',
    cf: 'bebas-neue',
    mp: 'snappy',
    cs: 'orbit',
    cc: 'primary',
    ls: 'weather-rain',
    pkg: 'com.acme.weather',
  });
  const decodedFromToken = decodeThemeShareToken(token);
  const decodedFromUrl = decodeThemeShareToken(url);
  assert.ok(decodedFromToken);
  assert.ok(decodedFromUrl);
  assert.equal(decodedFromUrl.s, '#0061A4');
  assert.equal(decodedFromUrl.a, 1);
  assert.equal(decodedFromUrl.sh, 'rounded');
  assert.equal(decodedFromUrl.ls, 'weather-rain');
  assert.equal(decodedFromUrl.pkg, 'com.acme.weather');
  assert.equal(decodeThemeShareToken('invalid!!!payload'), null);
});

test('brand spec sheet generators produce escaped SVG, printable HTML, and valid JSON', () => {
  const input = {
    brandName: 'Acme <Brand> & Co',
    seedHex: '#386A20',
    isDark: true,
    amoledBlack: true,
    shapeStyle: 'rounded' as const,
    contrastLevel: 'high' as const,
    typographyConfig: createDefaultTypographyMotionConfig(),
    clockStyle: 'modular' as const,
    packageName: 'com.acme.app',
  };
  const svg = generateBrandSpecSheetSvg(input);
  assert.match(svg, /^<svg /);
  assert.match(svg, /Acme &lt;Brand&gt; &amp; Co/);
  assert.match(svg, /AMOLED #000000/);

  const html = generateBrandSpecSheetHtml(input);
  assert.match(html, /<!DOCTYPE html>/);
  assert.match(html, /Print \/ Save as PDF/);

  const parsed = JSON.parse(generateBrandTokensJson(input));
  assert.equal(parsed.seedHex, '#386A20');
  assert.equal(parsed.color.dark.surface, '#000000');
});

test('onboarding, permission, and state kit emitters output valid Compose APIs', () => {
  const carousel = generateOnboardingCarouselKt(DEFAULT_ONBOARDING_SLIDES, 'com.studio.demo');
  assert.match(carousel, /HorizontalPager/);
  assert.match(carousel, /Craft Adaptive Android UIs/);

  const perm = generatePermissionDialogKt('location', 'com.studio.demo');
  assert.match(perm, /ACCESS_COARSE_LOCATION/);
  assert.match(perm, /rememberLauncherForActivityResult/);

  const empty = generateUiStateViewsKt('empty', 'com.studio.demo');
  const err = generateUiStateViewsKt('error', 'com.studio.demo');
  const loading = generateUiStateViewsKt('loading', 'com.studio.demo');
  assert.match(empty, /FilledTonalButton/);
  assert.match(err, /errorContainer/);
  assert.match(loading, /CircularProgressIndicator/);
});

test('analyzeAndMigrateComposeM2ToM3 detects and converts deprecated Material 2 code', () => {
  const res = analyzeAndMigrateComposeM2ToM3(SAMPLE_LEGACY_M2_SNIPPETS[0].code);
  assert.ok(res.findings.length >= 8);
  assert.ok(res.changedLineCount >= 6);
  assert.match(res.migratedCode, /androidx\.compose\.material3\.\*/);
  assert.match(res.migratedCode, /MaterialTheme\.colorScheme\.primary/);
  assert.match(res.migratedCode, /NavigationBarItem/);
  assert.match(res.migratedCode, /containerColor =/);
  assert.match(res.migratedCode, /androidx\.compose\.material\.icons\.rounded\.Home/);
  assert.match(res.migratedCode, /Icons\.Rounded\.Home/);
  assert.equal(
    res.findings.some((f) => f.ruleId === 'colors-generic'),
    false,
  );

  const formRes = analyzeAndMigrateComposeM2ToM3(SAMPLE_LEGACY_M2_SNIPPETS[1].code);
  assert.match(formRes.migratedCode, /OutlinedTextFieldDefaults\.colors/);
  assert.match(formRes.migratedCode, /tonalElevation = 4\.dp/);
  assert.match(formRes.migratedCode, /confirmButton = \{/);
});
