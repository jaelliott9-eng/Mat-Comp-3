import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultAdaptiveIconSplashConfig } from './adaptiveIconSplash';
import { createDefaultProductionBuildConfig } from './androidBuildTemplate';
import { createDefaultAndroidConfig } from './androidCustomizer';
import { createDefaultMaterialYouWidgets } from './materialYouGrid';
import { createDefaultNavFlowConfig } from './navFlowBuilder';
import { createDefaultTypographyMotionConfig } from './studioPresets';
import {
  STUDIO_BACKUP_FORMAT,
  STUDIO_BACKUP_JSON_PATH,
  STUDIO_BACKUP_VERSION,
  StudioBackupState,
  createStudioBackupZipBytes,
  parseStudioBackupFileBytes,
  validateAndParseStudioBackupJson,
} from './studioBackup';
import { createZipArchive, readZipEntries } from './zipExporter';

function makeSampleState(): StudioBackupState {
  const androidConfig = createDefaultAndroidConfig();
  const typographyConfig = createDefaultTypographyMotionConfig();
  const gridWidgets = createDefaultMaterialYouWidgets();
  const gradleConfig = {
    packageName: 'com.acme.backupdemo',
    minSdk: 26,
    targetSdk: 35,
    composeBom: '2025.05.00',
    kotlinVersion: '2.1.20',
    agpVersion: '8.9.1',
    includeIconsExtended: true,
    includeNavigation: true,
    includeAdaptive: false,
    includeHilt: false,
  };

  return {
    seedHex: '#2563EB',
    isDark: true,
    shapeStyle: 'rounded',
    contrastLevel: 'high',
    amoledBlack: true,
    androidConfig,
    gridWidgets,
    gradleConfig,
    productionBuildConfig: createDefaultProductionBuildConfig(),
    typographyConfig,
    adaptiveIconConfig: createDefaultAdaptiveIconSplashConfig(),
    navFlowConfig: createDefaultNavFlowConfig(),
    savedPresets: [
      {
        id: 'preset-1',
        name: 'Cobalt Night',
        updatedAt: '2026-12-20T10:00:00.000Z',
        seedHex: '#2563EB',
        isDark: true,
        shapeStyle: 'rounded',
        contrastLevel: 'high',
        androidConfig,
        typographyConfig,
        gridWidgets,
        gradleConfig,
      },
    ],
    aiBoxSeason: 'autumn-leaves',
  };
}

test('createStudioBackupZipBytes and parseStudioBackupFileBytes round-trip all 14 settings', async () => {
  const sample = makeSampleState();
  const zipBytes = createStudioBackupZipBytes(sample, '2026-12-20T10:00:00.000Z');
  const entries = await readZipEntries(zipBytes);
  assert.ok(entries.some((e) => e.path === STUDIO_BACKUP_JSON_PATH));
  assert.ok(entries.some((e) => e.path === 'README.txt'));

  const result = await parseStudioBackupFileBytes('compose-m3-studio-backup.zip', zipBytes);
  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.equal(result.sourceKind, 'zip');
  assert.equal(result.summary.sectionsFound.length, 14);
  assert.equal(result.summary.warnings.length, 0);
  assert.equal(result.envelope.data.seedHex, '#2563EB');
  assert.equal(result.envelope.data.isDark, true);
  assert.equal(result.envelope.data.amoledBlack, true);
  assert.equal(result.envelope.data.shapeStyle, 'rounded');
  assert.equal(result.envelope.data.contrastLevel, 'high');
  assert.equal(result.envelope.data.aiBoxSeason, 'autumn-leaves');
  assert.equal(result.envelope.data.gradleConfig?.packageName, 'com.acme.backupdemo');
  assert.equal(result.envelope.data.savedPresets?.length, 1);
  assert.equal(result.envelope.data.savedPresets?.[0].name, 'Cobalt Night');
});

test('parseStudioBackupFileBytes rejects Android Starter ZIPs with a clear message', async () => {
  const starterZip = createZipArchive([
    { path: 'app/src/main/java/com/example/Color.kt', content: 'package com.example' },
    { path: 'app/build.gradle.kts', content: 'plugins {}' },
  ]);
  const result = await parseStudioBackupFileBytes('compose-m3-android-starter.zip', starterZip);
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.match(result.error, /Android Starter/i);
});

test('validateAndParseStudioBackupJson handles partial valid backups and warns on bad fields', () => {
  const raw = JSON.stringify({
    format: STUDIO_BACKUP_FORMAT,
    version: STUDIO_BACKUP_VERSION,
    exportedAt: '2026-12-20T10:00:00.000Z',
    data: {
      seedHex: '#0F766E',
      isDark: 'not-a-boolean',
      shapeStyle: 'sharp',
      aiBoxSeason: 'not-a-real-season',
    },
  });

  const result = validateAndParseStudioBackupJson(raw, 'json');
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.envelope.data.seedHex, '#0F766E');
  assert.equal(result.envelope.data.shapeStyle, 'sharp');
  assert.equal('isDark' in result.envelope.data, false);
  assert.equal('aiBoxSeason' in result.envelope.data, false);
  assert.equal(result.summary.warnings.length, 2);
});

test('validateAndParseStudioBackupJson rejects wrong format, wrong version, and invalid JSON', () => {
  assert.equal(validateAndParseStudioBackupJson('not json').ok, false);
  assert.equal(validateAndParseStudioBackupJson('{"foo":1}').ok, false);
  assert.equal(
    validateAndParseStudioBackupJson(
      JSON.stringify({ format: STUDIO_BACKUP_FORMAT, version: 99, data: { seedHex: '#6750A4' } }),
    ).ok,
    false,
  );
  assert.equal(
    validateAndParseStudioBackupJson(
      JSON.stringify({ format: STUDIO_BACKUP_FORMAT, version: 1, data: {} }),
    ).ok,
    false,
  );
});
