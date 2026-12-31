import test from 'node:test';
import assert from 'node:assert/strict';
import { IMPORT_SAMPLE_SNIPPETS, parseImportedDevCode } from './devCodeImporter';

test('parseImportedDevCode extracts seed, package, and shape from Compose Color.kt', () => {
  const sample = IMPORT_SAMPLE_SNIPPETS.find((s) => s.id === 'color-kt')!;
  const res = parseImportedDevCode(sample.code);
  assert.equal(res.detectedFormat, 'compose-color-kt');
  assert.equal(res.seedHex, '#0E6BA8');
  assert.equal(res.packageName, 'com.acme.pixelnotes.ui.theme');
  assert.equal(res.shapeStyle, 'rounded');
});

test('parseImportedDevCode extracts primary seed from Material Theme Builder JSON', () => {
  const sample = IMPORT_SAMPLE_SNIPPETS.find((s) => s.id === 'mtb-json')!;
  const res = parseImportedDevCode(sample.code);
  assert.equal(res.detectedFormat, 'material-theme-json');
  assert.equal(res.seedHex, '#B33B24');
  assert.ok(res.extractedColors.length >= 4);
});

test('parseImportedDevCode parses Android colors.xml resources', () => {
  const sample = IMPORT_SAMPLE_SNIPPETS.find((s) => s.id === 'colors-xml')!;
  const res = parseImportedDevCode(sample.code);
  assert.equal(res.detectedFormat, 'android-colors-xml');
  assert.equal(res.seedHex, '#2E6B4E');
});

test('parseImportedDevCode extracts Gradle Version Catalog dependencies and versions', () => {
  const sample = IMPORT_SAMPLE_SNIPPETS.find((s) => s.id === 'gradle-toml')!;
  const res = parseImportedDevCode(sample.code);
  assert.equal(res.detectedFormat, 'gradle-config');
  assert.equal(res.gradlePatch?.composeBom, '2025.05.00');
  assert.equal(res.gradlePatch?.includeHilt, true);
  assert.equal(res.gradlePatch?.includeAdaptive, true);
});

test('parseImportedDevCode identifies Compose UI snippets for AI helper handoff', () => {
  const sample = IMPORT_SAMPLE_SNIPPETS.find((s) => s.id === 'compose-widget')!;
  const res = parseImportedDevCode(sample.code);
  assert.equal(res.detectedFormat, 'compose-ui-snippet');
});
