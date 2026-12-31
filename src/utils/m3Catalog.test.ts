import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterCatalogComponents,
  generateComposeSnippet,
  getDefaultInspectorConfig,
} from './m3Catalog';

test('filterCatalogComponents filters by category and search query', () => {
  assert.equal(filterCatalogComponents('all', '').length, 20);
  assert.equal(filterCatalogComponents('actions', '').length, 4);
  const matched = filterCatalogComponents('all', 'Snackbar');
  assert.equal(matched.length, 1);
  assert.equal(matched[0].id, 'snackbar');
});

test('generateComposeSnippet reacts to variant, enabled, and error properties', () => {
  const base = getDefaultInspectorConfig('buttons');
  const tonal = generateComposeSnippet({
    ...base,
    variant: 'Filled Tonal',
    enabled: false,
    colorRole: 'tertiary',
    cornerOverride: 'medium',
  });
  assert.match(tonal, /FilledTonalButton/);
  assert.match(tonal, /enabled = false/);
  assert.match(tonal, /RoundedCornerShape\(12\.dp\)/);
  assert.match(tonal, /MaterialTheme\.colorScheme\.tertiary/);

  const tf = getDefaultInspectorConfig('text-fields');
  const errSnippet = generateComposeSnippet({ ...tf, isError: true });
  assert.match(errSnippet, /isError = true/);

  const seasonalSnippet = generateComposeSnippet({
    ...tf,
    seasonalAnimation: 'autumn-leaves',
    seasonalTrigger: 'focus-or-type',
  });
  assert.match(seasonalSnippet, /SeasonalEffect\.AutumnLeaves/);
  assert.match(seasonalSnippet, /OutlinedTextField/);
});
