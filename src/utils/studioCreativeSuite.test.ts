import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_CIRCADIAN_SLOTS,
  DEFAULT_HOMESCREEN_APPS,
  QS_TILE_PRESETS,
  buildHomescreenSetupJson,
  encodeMonoWavBytes,
  extractHexColorsFromAnyText,
  formatMinutesClock,
  generateCircadianWorkManagerKt,
  generateNotificationCompatKt,
  generateSoundPoolKotlinCode,
  generateTileServiceKt,
  resolveCircadianSlotForMinutes,
  synthesizeUiCueSamples,
} from './studioCreativeSuite';

test('extractHexColorsFromAnyText parses Coolors URLs, CSS vars, and raw hex lists', () => {
  const fromCoolors = extractHexColorsFromAnyText('https://coolors.co/264653-2a9d8f-e9c46a');
  assert.deepEqual(fromCoolors, ['#264653', '#2A9D8F', '#E9C46A']);

  const fromCss = extractHexColorsFromAnyText('--primary: #6750a4; --accent: #0061a4;');
  assert.deepEqual(fromCss, ['#6750A4', '#0061A4']);

  const fromBare = extractHexColorsFromAnyText('386a20, 9c4146');
  assert.deepEqual(fromBare, ['#386A20', '#9C4146']);
});

test('Circadian Theme Scheduler resolves slots across 24 hours and emits Kotlin', () => {
  assert.equal(resolveCircadianSlotForMinutes(480, DEFAULT_CIRCADIAN_SLOTS).id, 'morning');
  assert.equal(resolveCircadianSlotForMinutes(840, DEFAULT_CIRCADIAN_SLOTS).id, 'afternoon');
  assert.equal(resolveCircadianSlotForMinutes(1140, DEFAULT_CIRCADIAN_SLOTS).id, 'evening');
  assert.equal(resolveCircadianSlotForMinutes(120, DEFAULT_CIRCADIAN_SLOTS).id, 'night');
  assert.equal(formatMinutesClock(545), '09:05');

  const kt = generateCircadianWorkManagerKt(DEFAULT_CIRCADIAN_SLOTS, 'com.acme.app');
  assert.match(kt, /fun resolveCircadianTheme/);
  assert.match(kt, /com\.acme\.app\.theme/);
});

test('UI Sound synthesizer and WAV encoder produce valid RIFF/WAVE binary headers', () => {
  const samples = synthesizeUiCueSamples('success', 'glass', 11025);
  assert.ok(samples.length > 1000);
  const wav = encodeMonoWavBytes(samples, 11025);
  const riff = String.fromCharCode(wav[0], wav[1], wav[2], wav[3]);
  const wave = String.fromCharCode(wav[8], wav[9], wav[10], wav[11]);
  assert.equal(riff, 'RIFF');
  assert.equal(wave, 'WAVE');
  assert.match(generateSoundPoolKotlinCode('glass'), /SoundPool\.Builder/);
});

test('Homescreen setup JSON, NotificationCompat Kotlin, and TileService Kotlin emit expected output', () => {
  const json = buildHomescreenSetupJson({
    gridColumns: 4,
    showClockWidget: true,
    showSearchBar: true,
    wallpaperStyle: 'aurora',
    seedHex: '#6750A4',
    apps: DEFAULT_HOMESCREEN_APPS.slice(0, 4),
  });
  assert.equal(JSON.parse(json).format, 'compose-m3-studio.homescreen-setup');

  const notifKt = generateNotificationCompatKt({
    template: 'progress',
    title: 'Downloading Update',
    body: '68% complete',
    progress: 68,
    accentHex: '#0061A4',
  });
  assert.match(notifKt, /setProgress\(100, 68, false\)/);

  const tileKt = generateTileServiceKt(QS_TILE_PRESETS[0], 'com.acme.qs');
  assert.match(tileKt, /class FocusModeTileService : TileService/);
});
