import test from 'node:test';
import assert from 'node:assert/strict';
import { WALLPAPER_PRESETS, extractSeedCandidatesFromRgba } from './wallpaperExtractor';

test('extractSeedCandidatesFromRgba extracts dominant chromatic colors and ignores neutrals', () => {
  const buf: number[] = [];
  for (let i = 0; i < 40; i++) buf.push(30, 90, 165, 255);
  for (let i = 0; i < 15; i++) buf.push(190, 88, 52, 255);
  for (let i = 0; i < 30; i++) buf.push(128, 128, 128, 255);

  const candidates = extractSeedCandidatesFromRgba(buf, 4);
  assert.ok(candidates.length >= 2);
  assert.ok(candidates[0].score >= candidates[1].score);
});

test('extractSeedCandidatesFromRgba returns baseline fallback for monochrome buffers', () => {
  const buf = [120, 120, 120, 255, 240, 240, 240, 255];
  const candidates = extractSeedCandidatesFromRgba(buf);
  assert.equal(candidates[0].hex, '#6750A4');
});

test('curated WALLPAPER_PRESETS all include image paths and fallback seeds', () => {
  assert.equal(WALLPAPER_PRESETS.length, 4);
  for (const wp of WALLPAPER_PRESETS) {
    assert.ok(wp.imageUrl.startsWith('/src/assets/images/'));
    assert.ok(wp.fallbackSeeds.length >= 3);
  }
});
