import test from 'node:test';
import assert from 'node:assert/strict';
import { generateM3Theme } from './m3Color';
import {
  generateAdaptiveSplitPaneKt,
  generatePreviewMatrixAndBaselineProfileKt,
  generateSharedTransitionMotionKt,
  generateWearOsWatchAndTileKt,
  generateWeatherStateKotlin,
  mapWmoCodeToWeatherEffect,
} from './liveWeatherAndDevices';

test('mapWmoCodeToWeatherEffect maps storm, rain, snow, fog, wind, and sun accurately', () => {
  assert.equal(mapWmoCodeToWeatherEffect(95).effect, 'weather-thunder');
  assert.equal(mapWmoCodeToWeatherEffect(73).effect, 'winter-snow');
  assert.equal(mapWmoCodeToWeatherEffect(61).effect, 'weather-rain');
  assert.equal(mapWmoCodeToWeatherEffect(45).effect, 'weather-fog');
  assert.equal(mapWmoCodeToWeatherEffect(1, 38).effect, 'weather-wind');
  assert.equal(mapWmoCodeToWeatherEffect(0, 8).effect, 'weather-sunny');
});

test('generateWeatherStateKotlin emits LiveWeatherState with active SeasonalEffect', () => {
  const code = generateWeatherStateKotlin(
    {
      city: 'Seattle',
      country: 'US',
      temperatureC: 11.4,
      windKmh: 18,
      wmoCode: 61,
      conditionLabel: 'Rain Showers',
      mappedEffect: 'weather-rain',
      syncedAtIso: '2026-12-18T15:00:00Z',
    },
    'com.example.weather',
  );
  assert.ok(code.includes('package com.example.weather.weather'));
  assert.ok(code.includes('SeasonalEffect.WeatherRain'));
  assert.ok(code.includes('temperatureC: Int = 11'));
});

test('generateWearOsWatchAndTileKt and generateAdaptiveSplitPaneKt emit Wear M3 and ListDetailPaneScaffold', () => {
  const scheme = generateM3Theme('#0061A4').dark;
  const wear = generateWearOsWatchAndTileKt(scheme, 'com.example.app', '10:30');
  assert.ok(wear.includes('androidx.wear.compose.material3'));
  assert.ok(wear.includes('ScreenScaffold'));

  const adaptive = generateAdaptiveSplitPaneKt('com.example.app');
  assert.ok(adaptive.includes('ListDetailPaneScaffold'));
  assert.ok(adaptive.includes('rememberListDetailPaneScaffoldNavigator'));
});

test('generateSharedTransitionMotionKt and generatePreviewMatrixAndBaselineProfileKt emit Compose motion & preview annotations', () => {
  const motion = generateSharedTransitionMotionKt('expressive', 'com.example.app');
  assert.ok(motion.includes('SharedTransitionLayout'));
  assert.ok(motion.includes('DampingRatioLowBouncy'));

  const matrix = generatePreviewMatrixAndBaselineProfileKt('com.example.app', true);
  assert.ok(matrix.includes('@PreviewLightDark'));
  assert.ok(matrix.includes('@PreviewScreenSizes'));
  assert.ok(matrix.includes('amoledBlack = true'));
});
