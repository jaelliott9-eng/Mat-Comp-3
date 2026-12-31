import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SEASONAL_ANIMATION_PRESETS,
  WEATHER_ANIMATION_PRESETS,
  createSeasonalParticles,
  generateSeasonalComposeWrapper,
  resolveSeasonalMeta,
  sampleSeasonalActors,
} from './seasonalAnimations';

test('createSeasonalParticles returns empty list for none and bounded deterministic particles for active seasons', () => {
  assert.equal(createSeasonalParticles('none').length, 0);

  const snowA = createSeasonalParticles('winter-snow', 12);
  const snowB = createSeasonalParticles('winter-snow', 12);
  assert.equal(snowA.length, 12);
  assert.deepEqual(snowA, snowB);
  for (const p of snowA) {
    assert.ok(p.leftPercent >= 0 && p.leftPercent <= 100);
    assert.ok(p.sizePx >= 7 && p.sizePx <= 12);
  }
});

test('sampleSeasonalActors generates bounded gliding actors and skate trails', () => {
  assert.equal(sampleSeasonalActors('none', 1.2, 420, 100).length, 0);

  const skatersA = sampleSeasonalActors('winter-snow', 1.5, 420, 100);
  const skatersB = sampleSeasonalActors('winter-snow', 2.4, 420, 100);

  assert.equal(skatersA.length, 4);
  for (const skater of skatersA) {
    assert.ok(skater.x >= 0 && skater.x <= 420);
    assert.ok(skater.y >= 0 && skater.y <= 100);
    assert.equal(skater.trail.length, 22);
  }
  assert.notEqual(skatersA[0].x, skatersB[0].x);
});

test('resolveSeasonalMeta handles seasonal and weather presets and falls back safely to none', () => {
  assert.equal(resolveSeasonalMeta(undefined).id, 'none');
  assert.equal(SEASONAL_ANIMATION_PRESETS.length, 6);
  assert.equal(WEATHER_ANIMATION_PRESETS.length, 5);
  assert.equal(resolveSeasonalMeta('weather-rain').category, 'weather');
  assert.equal(resolveSeasonalMeta('weather-thunder').composeEnum, 'SeasonalEffect.WeatherThunder');
});

test('generateSeasonalComposeWrapper returns raw field when none and wraps Compose Canvas for seasonal & weather', () => {
  const base = 'OutlinedTextField(value = v, onValueChange = {})';
  assert.equal(generateSeasonalComposeWrapper('none', 'always', base), base);

  const winter = generateSeasonalComposeWrapper('winter-snow', 'focus-or-type', base);
  assert.match(winter, /SeasonalEffect\.WinterSnow/);
  assert.match(winter, /rememberInfiniteTransition/);
  assert.match(winter, /isFocused/);

  const thunder = generateSeasonalComposeWrapper('weather-thunder', 'always', base);
  assert.match(thunder, /SeasonalEffect\.WeatherThunder/);
  assert.match(thunder, /Weather Simulation/);
});
