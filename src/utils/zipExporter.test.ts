import test from 'node:test';
import assert from 'node:assert/strict';
import { computeCrc32, createZipArchive } from './zipExporter';

test('computeCrc32 matches standard CRC-32 test vector', () => {
  const bytes = new TextEncoder().encode('123456789');
  assert.equal(computeCrc32(bytes), 0xcbf43926);
});

test('createZipArchive writes valid PKZIP headers, entries, and EOCD', () => {
  const bytes = createZipArchive([
    { path: 'theme/Color.kt', content: 'package com.example\nval Primary = 0xFF6750A4\n' },
    { path: 'gradle/libs.versions.toml', content: '[versions]\nkotlin = "2.1.20"\n' },
  ]);

  // Local file header magic PK\x03\x04
  assert.equal(bytes[0], 0x50);
  assert.equal(bytes[1], 0x4b);
  assert.equal(bytes[2], 0x03);
  assert.equal(bytes[3], 0x04);

  // EOCD magic PK\x05\x06 at the end (22 bytes)
  const view = new DataView(bytes.buffer);
  const eocdOffset = bytes.length - 22;
  assert.equal(view.getUint32(eocdOffset, true), 0x06054b50);
  assert.equal(view.getUint16(eocdOffset + 10, true), 2);

  const decoded = new TextDecoder().decode(bytes);
  assert.ok(decoded.includes('theme/Color.kt'));
  assert.ok(decoded.includes('gradle/libs.versions.toml'));
});
