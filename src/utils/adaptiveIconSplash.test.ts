import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultAdaptiveIconSplashConfig,
  generateAdaptiveIconXml,
  generateIconBackgroundXml,
  generateSplashThemeXml,
  getAdaptiveMaskRadius,
  sanitizeAdaptiveIconSplashConfig,
} from './adaptiveIconSplash';
import { generateM3Theme } from './m3Color';

const SCHEME = generateM3Theme('#6750A4', 'standard').light;

test('sanitizeAdaptiveIconSplashConfig clamps foreground scale and splash duration', () => {
  const clean = sanitizeAdaptiveIconSplashConfig({
    foregroundScale: 2.0,
    splashDurationMs: 120,
    monogramText: 'ab123',
  });
  assert.equal(clean.foregroundScale, 0.96);
  assert.equal(clean.splashDurationMs, 400);
  assert.equal(clean.monogramText, 'AB1');
});

test('adaptive icon & splash XML generators emit valid Android resources', () => {
  const cfg = {
    ...createDefaultAdaptiveIconSplashConfig(),
    includeMonochromeLayer: true,
    backgroundFill: 'linear-gradient' as const,
    splashDurationMs: 850,
  };
  const iconXml = generateAdaptiveIconXml(cfg);
  const bgXml = generateIconBackgroundXml(cfg, SCHEME);
  const splashXml = generateSplashThemeXml(cfg, SCHEME);

  assert.match(iconXml, /<monochrome android:drawable="@drawable\/ic_launcher_monochrome"/);
  assert.match(bgXml, /android:type="linear"/);
  assert.match(splashXml, /windowSplashScreenAnimationDuration">850<\/item>/);
  assert.equal(getAdaptiveMaskRadius('circle'), '9999px');
});
