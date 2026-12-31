import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CURATED_FONT_PAIRINGS,
  HIERARCHY_SLOTS,
  applyCandidateToTypographyConfig,
  compareHierarchyReadability,
  computeSlotMetrics,
  createCandidateFromTypographyConfig,
} from './fontPlayground';
import { createDefaultTypographyMotionConfig } from './studioPresets';

test('CURATED_FONT_PAIRINGS includes 5 valid pairings with bounded scales', () => {
  assert.equal(CURATED_FONT_PAIRINGS.length, 5);
  for (const p of CURATED_FONT_PAIRINGS) {
    assert.ok(p.name.length > 0);
    assert.ok(p.scaleMultiplier >= 0.85 && p.scaleMultiplier <= 1.25);
    assert.ok(p.letterSpacingSp >= -0.5 && p.letterSpacingSp <= 1.5);
  }
});

test('computeSlotMetrics scales Material 3 roles and assigns role fonts', () => {
  const editorial = CURATED_FONT_PAIRINGS[0];
  const headline = computeSlotMetrics(HIERARCHY_SLOTS[0], editorial);
  const body = computeSlotMetrics(HIERARCHY_SLOTS[2], editorial);
  const label = computeSlotMetrics(HIERARCHY_SLOTS[3], editorial);

  assert.equal(headline.fontId, editorial.displayFont);
  assert.equal(body.fontId, editorial.bodyFont);
  assert.equal(label.fontId, editorial.labelFont);
  assert.ok(headline.sizeSp > body.sizeSp);
  assert.ok(headline.lineHeightSp >= headline.sizeSp);
  assert.equal(headline.weight, editorial.headlineWeight);
});

test('compareHierarchyReadability reports ratio and pairing contrast status', () => {
  const editorial = CURATED_FONT_PAIRINGS.find((p) => p.id === 'editorial')!;
  const stats = compareHierarchyReadability(editorial);
  assert.equal(stats.distinctPairing, true);
  assert.equal(stats.bodyStatus, 'Comfortable');
  assert.ok(stats.ratio >= 1.5 && stats.ratio <= 2.2);

  const friendly = CURATED_FONT_PAIRINGS.find((p) => p.id === 'friendly')!;
  const friendlyStats = compareHierarchyReadability(friendly);
  assert.equal(friendlyStats.distinctPairing, false);
});

test('createCandidateFromTypographyConfig and applyCandidateToTypographyConfig round-trip cleanly', () => {
  const base = createDefaultTypographyMotionConfig();
  const cand = createCandidateFromTypographyConfig('a', 'Studio Copy', {
    ...base,
    displayFont: 'space-grotesk',
    bodyFont: 'dm-sans',
    labelFont: 'jetbrains-mono',
    typeScale: 1.15,
    letterSpacingSp: 0.3,
  });

  assert.equal(cand.displayFont, 'space-grotesk');
  assert.equal(cand.scaleMultiplier, 1.15);

  const applied = applyCandidateToTypographyConfig(base, cand);
  assert.equal(applied.displayFont, 'space-grotesk');
  assert.equal(applied.bodyFont, 'dm-sans');
  assert.equal(applied.labelFont, 'jetbrains-mono');
  assert.equal(applied.typeScale, 1.15);
  assert.equal(applied.letterSpacingSp, 0.3);
  assert.equal(applied.motionPreset, base.motionPreset);
});
