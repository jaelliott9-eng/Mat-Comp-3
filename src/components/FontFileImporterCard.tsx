import { useRef, useState } from 'react';
import { Check, Copy, Download, FileType2, Trash2, Upload } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  ParsedFontMetadata,
  formatByteSize,
  generateComposeFontResourceKt,
  parseSfntFontMetadata,
} from '../utils/studioCraftPack';

export interface ImportedFontEntry {
  meta: ParsedFontMetadata;
  bytes: Uint8Array;
}

interface FontFileImporterCardProps {
  scheme: M3ColorScheme;
  packageName?: string;
  importedFont: ImportedFontEntry | null;
  onFontImported: (entry: ImportedFontEntry | null) => void;
  onApplyFamilyName: (familyName: string) => void;
  onTriggerSnackbar: (msg: string) => void;
}

export function FontFileImporterCard({
  scheme,
  packageName = 'com.studio.m3.app',
  importedFont,
  onFontImported,
  onApplyFamilyName,
  onTriggerSnackbar,
}: FontFileImporterCardProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFile = async (file: File) => {
    setError(null);
    setLoading(true);
    try {
      const buffer = await file.arrayBuffer();
      const meta = parseSfntFontMetadata(buffer, file.name);
      if (!meta.valid) {
        setError(meta.error || 'Could not read font file.');
        setLoading(false);
        return;
      }

      // Register in live browser FontFace registry so previews immediately render in this font
      try {
        if (typeof FontFace !== 'undefined' && document.fonts) {
          const face = new FontFace(meta.familyName, buffer.slice(0));
          const loaded = await face.load();
          document.fonts.add(loaded);
        }
      } catch {
        // Metadata still works even if a browser rejects an unusual font table
      }

      onFontImported({ meta, bytes: new Uint8Array(buffer) });
      onApplyFamilyName(meta.familyName);
      onTriggerSnackbar(`Imported ${meta.familyName} (${meta.format.toUpperCase()}, ${formatByteSize(meta.fileSizeBytes)})`);
    } catch {
      setError('Failed to read the uploaded file.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadAndroidFont = () => {
    if (!importedFont) return;
    const ext = importedFont.meta.format === 'otf' ? 'otf' : 'ttf';
    const copyBuf = new Uint8Array(importedFont.bytes.byteLength);
    copyBuf.set(importedFont.bytes);
    const blob = new Blob([copyBuf.buffer], {
      type: ext === 'otf' ? 'font/otf' : 'font/ttf',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${importedFont.meta.androidResourceName}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    onTriggerSnackbar(`Downloaded res/font/${importedFont.meta.androidResourceName}.${ext}`);
  };

  const kotlinCode = importedFont
    ? generateComposeFontResourceKt(importedFont.meta, packageName)
    : '';

  const handleCopyKotlin = async () => {
    if (!kotlinCode) return;
    try {
      await navigator.clipboard.writeText(kotlinCode);
      setCopied(true);
      onTriggerSnackbar('Copied Compose FontFamily Kotlin');
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      onTriggerSnackbar('Clipboard blocked — copy snippet manually');
    }
  };

  return (
    <section
      aria-labelledby="ttf-importer-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <FileType2 className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2
              id="ttf-importer-heading"
              className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100"
            >
              TTF / OTF Font File Importer
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Drop a <span className="font-mono">.ttf</span> or <span className="font-mono">.otf</span> file to parse its real font metadata, preview it live across the Studio, and export Android <span className="font-mono">res/font/</span> code.
            </p>
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".ttf,.otf,font/ttf,font/otf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-lg text-xs font-semibold cursor-pointer shrink-0 disabled:opacity-50"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          <Upload className="w-3.5 h-3.5" />
          {loading ? 'Reading...' : 'Import .ttf / .otf'}
        </button>
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void handleFile(file);
        }}
        onClick={() => !importedFont && inputRef.current?.click()}
        className={`rounded-xl border-2 border-dashed p-4 transition-colors ${
          dragActive
            ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/20'
            : 'border-neutral-300 dark:border-neutral-700 bg-neutral-50/70 dark:bg-neutral-950/60'
        } ${!importedFont ? 'cursor-pointer' : ''}`}
      >
        {!importedFont ? (
          <div className="text-center py-3 space-y-1">
            <div className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
              Drag &amp; drop a TrueType (.ttf) or OpenType (.otf) font here
            </div>
            <div className="text-[11px] text-neutral-500">
              Parses internal <span className="font-mono">name</span>, <span className="font-mono">OS/2</span>, and <span className="font-mono">head</span> tables right in your browser — nothing leaves your device.
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                    {importedFont.meta.familyName}
                  </div>
                  <div className="text-[11px] font-mono text-neutral-500">
                    {importedFont.meta.subfamilyName} · {importedFont.meta.format.toUpperCase()} · {formatByteSize(importedFont.meta.fileSizeBytes)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onFontImported(null);
                    onTriggerSnackbar('Removed imported font file');
                  }}
                  aria-label="Remove imported font"
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
                <div className="rounded-lg p-2 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                  <div className="text-neutral-500 text-[10px]">Weight</div>
                  <div className="font-semibold">{importedFont.meta.weightClass}</div>
                </div>
                <div className="rounded-lg p-2 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                  <div className="text-neutral-500 text-[10px]">Units/EM</div>
                  <div className="font-semibold">{importedFont.meta.unitsPerEm}</div>
                </div>
                <div className="rounded-lg p-2 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                  <div className="text-neutral-500 text-[10px]">Tables</div>
                  <div className="font-semibold">{importedFont.meta.tableCount}</div>
                </div>
              </div>

              {/* Live Rendered Specimen */}
              <div
                className="rounded-xl p-3.5 border border-black/10 space-y-1"
                style={{
                  backgroundColor: scheme.surfaceContainerLow,
                  color: scheme.onSurface,
                  fontFamily: `"${importedFont.meta.familyName}", system-ui, sans-serif`,
                }}
              >
                <div className="text-xl font-bold leading-tight">
                  Aa Bb Cc · 09:41 AM
                </div>
                <div className="text-xs opacity-85">
                  The quick brown fox jumps over the lazy dog.
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onApplyFamilyName(importedFont.meta.familyName)}
                  className="h-8 px-3 rounded-lg text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
                >
                  Apply to Studio Roles
                </button>
                <button
                  type="button"
                  onClick={handleDownloadAndroidFont}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  res/font/{importedFont.meta.androidResourceName}.{importedFont.meta.format}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-semibold text-neutral-600 dark:text-neutral-300">
                  Compose FontFamily (Kotlin)
                </span>
                <button
                  type="button"
                  onClick={handleCopyKotlin}
                  className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer"
                  style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="p-3 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-56">
                <code>{kotlinCode}</code>
              </pre>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="p-2.5 rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}
    </section>
  );
}
