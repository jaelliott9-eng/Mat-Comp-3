export interface ZipEntryInput {
  path: string;
  content: string | Uint8Array;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function computeCrc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function writeUint16LE(view: DataView, offset: number, val: number) {
  view.setUint16(offset, val & 0xffff, true);
}

function writeUint32LE(view: DataView, offset: number, val: number) {
  view.setUint32(offset, val >>> 0, true);
}

export function createZipArchive(entries: ZipEntryInput[]): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const cleanPath = entry.path.replace(/^\/+/, '');
    const nameBytes = encoder.encode(cleanPath);
    const dataBytes =
      typeof entry.content === 'string' ? encoder.encode(entry.content) : entry.content;
    const crc = computeCrc32(dataBytes);

    // Local file header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    writeUint32LE(lv, 0, 0x04034b50); // Local file header signature
    writeUint16LE(lv, 4, 20); // Version needed (2.0)
    writeUint16LE(lv, 6, 0x0800); // UTF-8 filename flag
    writeUint16LE(lv, 8, 0); // Store (no compression)
    writeUint16LE(lv, 10, 0); // Mod time
    writeUint16LE(lv, 12, 0x5421); // Mod date
    writeUint32LE(lv, 14, crc);
    writeUint32LE(lv, 18, dataBytes.length);
    writeUint32LE(lv, 22, dataBytes.length);
    writeUint16LE(lv, 26, nameBytes.length);
    writeUint16LE(lv, 28, 0); // Extra len
    localHeader.set(nameBytes, 30);

    // Central directory header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    writeUint32LE(cv, 0, 0x02014b50); // Central directory signature
    writeUint16LE(cv, 4, 20); // Version made by
    writeUint16LE(cv, 6, 20); // Version needed
    writeUint16LE(cv, 8, 0x0800); // UTF-8 flag
    writeUint16LE(cv, 10, 0); // Store
    writeUint16LE(cv, 12, 0); // Mod time
    writeUint16LE(cv, 14, 0x5421); // Mod date
    writeUint32LE(cv, 16, crc);
    writeUint32LE(cv, 20, dataBytes.length);
    writeUint32LE(cv, 24, dataBytes.length);
    writeUint16LE(cv, 28, nameBytes.length);
    writeUint16LE(cv, 30, 0); // Extra len
    writeUint16LE(cv, 32, 0); // Comment len
    writeUint16LE(cv, 34, 0); // Disk start
    writeUint16LE(cv, 36, 0); // Internal attrs
    writeUint32LE(cv, 38, 0); // External attrs
    writeUint32LE(cv, 42, offset); // Relative offset of local header
    centralHeader.set(nameBytes, 46);

    localParts.push(localHeader, dataBytes);
    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  writeUint32LE(ev, 0, 0x06054b50); // End of central directory signature
  writeUint16LE(ev, 4, 0);
  writeUint16LE(ev, 6, 0);
  writeUint16LE(ev, 8, entries.length);
  writeUint16LE(ev, 10, entries.length);
  writeUint32LE(ev, 12, centralSize);
  writeUint32LE(ev, 16, offset);
  writeUint16LE(ev, 20, 0);

  const totalLength = offset + centralSize + eocd.length;
  const archive = new Uint8Array(totalLength);
  let cursor = 0;
  for (const part of localParts) {
    archive.set(part, cursor);
    cursor += part.length;
  }
  for (const part of centralParts) {
    archive.set(part, cursor);
    cursor += part.length;
  }
  archive.set(eocd, cursor);

  return archive;
}

function readUint16LE(view: DataView, offset: number): number {
  return view.getUint16(offset, true);
}

function readUint32LE(view: DataView, offset: number): number {
  return view.getUint32(offset, true);
}

async function inflateDeflateRaw(data: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream !== 'function') {
    throw new Error('This browser cannot decompress deflated ZIP entries.');
  }
  const stream = new Blob([
    data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer,
  ])
    .stream()
    .pipeThrough(new DecompressionStream('deflate-raw'));
  const ab = await new Response(stream).arrayBuffer();
  return new Uint8Array(ab);
}

export async function readZipEntries(bytes: Uint8Array): Promise<ZipEntryInput[]> {
  if (bytes.byteLength < 22) {
    throw new Error('File is too small to be a valid ZIP archive.');
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const minEocdOffset = Math.max(0, bytes.byteLength - 65557);
  let eocdOffset = -1;
  for (let i = bytes.byteLength - 22; i >= minEocdOffset; i--) {
    if (readUint32LE(view, i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('Missing ZIP end-of-central-directory record.');
  }

  const totalEntries = readUint16LE(view, eocdOffset + 10);
  const centralSize = readUint32LE(view, eocdOffset + 12);
  const centralOffset = readUint32LE(view, eocdOffset + 16);

  if (centralOffset + centralSize > bytes.byteLength) {
    throw new Error('ZIP central directory exceeds file bounds.');
  }
  if (totalEntries > 512) {
    throw new Error('ZIP archive contains too many entries to restore safely.');
  }

  const decoder = new TextDecoder('utf-8', { fatal: false });
  const entries: ZipEntryInput[] = [];
  let ptr = centralOffset;

  for (let i = 0; i < totalEntries; i++) {
    if (ptr + 46 > bytes.byteLength || readUint32LE(view, ptr) !== 0x02014b50) {
      throw new Error('Corrupt ZIP central directory entry.');
    }

    const method = readUint16LE(view, ptr + 10);
    const compressedSize = readUint32LE(view, ptr + 20);
    const fileNameLen = readUint16LE(view, ptr + 28);
    const extraLen = readUint16LE(view, ptr + 30);
    const commentLen = readUint16LE(view, ptr + 32);
    const localOffset = readUint32LE(view, ptr + 42);

    if (ptr + 46 + fileNameLen > bytes.byteLength) {
      throw new Error('Truncated ZIP entry filename.');
    }
    const nameBytes = bytes.subarray(ptr + 46, ptr + 46 + fileNameLen);
    const path = decoder.decode(nameBytes).replace(/^\/+/, '');
    ptr += 46 + fileNameLen + extraLen + commentLen;

    // Skip directory records
    if (!path || path.endsWith('/')) continue;
    // Skip obviously unsafe traversal paths
    if (path.split('/').includes('..')) continue;

    if (localOffset + 30 > bytes.byteLength || readUint32LE(view, localOffset) !== 0x04034b50) {
      throw new Error(`Invalid local header for "${path}".`);
    }
    const localNameLen = readUint16LE(view, localOffset + 26);
    const localExtraLen = readUint16LE(view, localOffset + 28);
    const dataStart = localOffset + 30 + localNameLen + localExtraLen;
    const dataEnd = dataStart + compressedSize;
    if (dataEnd > bytes.byteLength) {
      throw new Error(`Truncated payload for "${path}".`);
    }

    const rawSlice = bytes.subarray(dataStart, dataEnd);
    let contentBytes: Uint8Array;
    if (method === 0) {
      contentBytes = rawSlice;
    } else if (method === 8) {
      contentBytes = await inflateDeflateRaw(rawSlice);
    } else {
      throw new Error(`Unsupported ZIP compression method (${method}) for "${path}".`);
    }

    entries.push({
      path,
      content: decoder.decode(contentBytes),
    });
  }

  return entries;
}

