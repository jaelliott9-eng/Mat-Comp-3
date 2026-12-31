import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LOCALE_PREVIEW_PACKS,
  evaluateLocaleAccessibilityRisk,
  generateLocaleMultiPreviewKt,
} from './localePreview';

test('LOCALE_PREVIEW_PACKS covers RTL Arabic/Hebrew and long German copy', () => {
  const rtlCount = LOCALE_PREVIEW_PACKS.filter((p) => p.direction === 'rtl').length;
  assert.equal(rtlCount, 2);
  assert.ok(LOCALE_PREVIEW_PACKS.some((p) => p.id === 'de-DE'));
});

test('evaluateLocaleAccessibilityRisk flags RTL mirroring and high font scales', () => {
  const rtlAudit = evaluateLocaleAccessibilityRisk('ar-SA', 1.35);
  assert.equal(rtlAudit.direction, 'rtl');
  assert.equal(rtlAudit.riskLevel, 'caution');
  assert.ok(rtlAudit.notes.some((n) => n.includes('RTL mirroring')));
  assert.ok(rtlAudit.notes.some((n) => n.includes('heightIn')));

  const highRisk = evaluateLocaleAccessibilityRisk('de-DE', 1.45);
  assert.equal(highRisk.riskLevel, 'high');
});

test('generateLocaleMultiPreviewKt emits @PreviewFontScale and locale preview annotations', () => {
  const kt = generateLocaleMultiPreviewKt('ar-SA', 1.3, 'com.acme.app');
  assert.match(kt, /locale = "ar"/);
  assert.match(kt, /fontScale = 1\.30f/);
  assert.match(kt, /@PreviewFontScale/);
});
