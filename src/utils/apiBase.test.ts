import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildApiUrl,
  formatAiFetchError,
  formatApiHttpError,
  isValidServerBaseUrl,
  normalizeApiBase,
  readJsonSafely,
} from './apiBase.ts';

test('normalizeApiBase trims whitespace and trailing slashes', () => {
  assert.equal(normalizeApiBase('  https://example.run.app/// '), 'https://example.run.app');
  assert.equal(normalizeApiBase(''), '');
  assert.equal(normalizeApiBase(undefined), '');
});

test('buildApiUrl joins normalized base and leading-slash path', () => {
  assert.equal(buildApiUrl('/api/ai/build-helper', 'https://example.run.app/'), 'https://example.run.app/api/ai/build-helper');
  assert.equal(buildApiUrl('api/ai/build-helper', ''), '/api/ai/build-helper');
});

test('readJsonSafely parses valid JSON and survives HTML error bodies', async () => {
  const jsonRes = new Response(JSON.stringify({ text: 'OK' }), { status: 200 });
  const parsed = await readJsonSafely<{ text?: string }>(jsonRes);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.data?.text, 'OK');

  const htmlRes = new Response('<html>504 Gateway Timeout</html>', { status: 504 });
  const fallback = await readJsonSafely<{ error?: string }>(htmlRes);
  assert.equal(fallback.ok, false);
  assert.equal(fallback.status, 504);
  assert.equal(fallback.data, null);
});

test('formatApiHttpError and formatAiFetchError produce clear user messages', () => {
  assert.equal(formatApiHttpError(500, 'Custom error'), 'Custom error');
  assert.match(formatApiHttpError(504), /timed out/i);
  assert.match(formatApiHttpError(404), /not found/i);
  assert.match(formatAiFetchError(new Error('Failed to fetch'), true, ''), /VITE_API_BASE_URL/);
  const abort = new Error('aborted');
  abort.name = 'AbortError';
  assert.match(formatAiFetchError(abort, false, ''), /timed out/i);
});

test('isValidServerBaseUrl allows empty, https, and http URLs and rejects unsafe schemes', () => {
  assert.equal(isValidServerBaseUrl(''), true);
  assert.equal(isValidServerBaseUrl('https://my-studio.run.app'), true);
  assert.equal(isValidServerBaseUrl('http://localhost:3000'), true);
  assert.equal(isValidServerBaseUrl('javascript:alert(1)'), false);
  assert.equal(isValidServerBaseUrl('not-a-url'), false);
});
