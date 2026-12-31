import { ShapeStyle, normalizeHex } from './m3Color';

/* -------------------------------------------------------------------------- */
/* 1. Binary TTF / OTF Font Metadata Parser & Android Font Resource Helpers   */
/* -------------------------------------------------------------------------- */

export interface ParsedFontMetadata {
  valid: boolean;
  format: 'ttf' | 'otf' | 'unknown';
  fileName: string;
  fileSizeBytes: number;
  familyName: string;
  subfamilyName: string;
  fullName: string;
  postScriptName: string;
  weightClass: number;
  unitsPerEm: number;
  tableCount: number;
  androidResourceName: string;
  error?: string;
}

export function toAndroidFontResourceName(rawName: string): string {
  const base = rawName.replace(/\.(ttf|otf|woff2?)$/i, '');
  const slug = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!slug) return 'custom_font';
  return /^[0-9]/.test(slug) ? `font_${slug}` : slug.slice(0, 48);
}

function readTag(view: DataView, offset: number): string {
  let out = '';
  for (let i = 0; i < 4; i++) out += String.fromCharCode(view.getUint8(offset + i));
  return out;
}

function decodeUtf16Be(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i + 1 < bytes.length; i += 2) {
    const code = (bytes[i] << 8) | bytes[i + 1];
    if (code !== 0) out += String.fromCharCode(code);
  }
  return out.trim();
}

function decodeAscii(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    if (b >= 32 && b <= 126) out += String.fromCharCode(b);
  }
  return out.trim();
}

export function parseSfntFontMetadata(buffer: ArrayBuffer, fileName: string): ParsedFontMetadata {
  const fallbackName = fileName.replace(/\.(ttf|otf)$/i, '').trim() || 'Custom Font';
  const base: ParsedFontMetadata = {
    valid: false,
    format: 'unknown',
    fileName,
    fileSizeBytes: buffer.byteLength,
    familyName: fallbackName,
    subfamilyName: 'Regular',
    fullName: fallbackName,
    postScriptName: fallbackName.replace(/\s+/g, '-'),
    weightClass: 400,
    unitsPerEm: 1000,
    tableCount: 0,
    androidResourceName: toAndroidFontResourceName(fileName),
  };

  if (buffer.byteLength < 12) {
    return { ...base, error: 'File is too small to be a valid TTF/OTF font.' };
  }

  const view = new DataView(buffer);
  const sfntVersion = view.getUint32(0, false);
  const tag0 = readTag(view, 0);

  let format: 'ttf' | 'otf' | 'unknown' = 'unknown';
  if (sfntVersion === 0x00010000 || tag0 === 'true' || tag0 === 'typ1') {
    format = 'ttf';
  } else if (tag0 === 'OTTO') {
    format = 'otf';
  } else {
    return { ...base, error: 'Unrecognized font header. Upload a TrueType (.ttf) or OpenType (.otf) file.' };
  }

  const numTables = view.getUint16(4, false);
  if (buffer.byteLength < 12 + numTables * 16) {
    return { ...base, format, error: 'Font table directory is truncated.' };
  }

  const tables = new Map<string, { offset: number; length: number }>();
  for (let i = 0; i < numTables; i++) {
    const rec = 12 + i * 16;
    const tag = readTag(view, rec);
    const offset = view.getUint32(rec + 8, false);
    const length = view.getUint32(rec + 12, false);
    if (offset + length <= buffer.byteLength) {
      tables.set(tag, { offset, length });
    }
  }

  let familyName = '';
  let subfamilyName = '';
  let fullName = '';
  let postScriptName = '';
  let weightClass = 400;
  let unitsPerEm = 1000;

  // Read head.unitsPerEm
  const head = tables.get('head');
  if (head && head.length >= 20) {
    unitsPerEm = view.getUint16(head.offset + 18, false) || 1000;
  }

  // Read OS/2.usWeightClass
  const os2 = tables.get('OS/2');
  if (os2 && os2.length >= 6) {
    const w = view.getUint16(os2.offset + 4, false);
    if (w >= 100 && w <= 900) weightClass = w;
  }

  // Read name table
  const nameTable = tables.get('name');
  if (nameTable && nameTable.length >= 6) {
    const count = view.getUint16(nameTable.offset + 2, false);
    const stringOffset = nameTable.offset + view.getUint16(nameTable.offset + 4, false);
    const recordsEnd = nameTable.offset + 6 + count * 12;

    if (recordsEnd <= buffer.byteLength) {
      for (let i = 0; i < count; i++) {
        const r = nameTable.offset + 6 + i * 12;
        const platformId = view.getUint16(r, false);
        const nameId = view.getUint16(r + 6, false);
        const len = view.getUint16(r + 8, false);
        const strOff = stringOffset + view.getUint16(r + 10, false);

        if (strOff + len > buffer.byteLength || len === 0) continue;
        const slice = new Uint8Array(buffer, strOff, len);

        let decoded = '';
        if (platformId === 3 || platformId === 0) {
          decoded = decodeUtf16Be(slice);
        } else if (platformId === 1) {
          decoded = decodeAscii(slice);
        }
        if (!decoded) continue;

        // Prefer Windows Unicode (platformId 3) when available
        const overwrite = platformId === 3;
        if (nameId === 1 && (!familyName || overwrite)) familyName = decoded;
        if (nameId === 2 && (!subfamilyName || overwrite)) subfamilyName = decoded;
        if (nameId === 4 && (!fullName || overwrite)) fullName = decoded;
        if (nameId === 6 && (!postScriptName || overwrite)) postScriptName = decoded;
      }
    }
  }

  const finalFamily = (familyName || fallbackName).replace(/["';{}<>]/g, '').trim().slice(0, 48) || fallbackName;
  return {
    valid: true,
    format,
    fileName,
    fileSizeBytes: buffer.byteLength,
    familyName: finalFamily,
    subfamilyName: subfamilyName || 'Regular',
    fullName: fullName || finalFamily,
    postScriptName: postScriptName || finalFamily.replace(/\s+/g, '-'),
    weightClass,
    unitsPerEm,
    tableCount: numTables,
    androidResourceName: toAndroidFontResourceName(finalFamily),
  };
}

export function mapWeightClassToComposeName(weightClass: number): string {
  if (weightClass <= 150) return 'FontWeight.Thin';
  if (weightClass <= 250) return 'FontWeight.ExtraLight';
  if (weightClass <= 350) return 'FontWeight.Light';
  if (weightClass <= 450) return 'FontWeight.Normal';
  if (weightClass <= 550) return 'FontWeight.Medium';
  if (weightClass <= 650) return 'FontWeight.SemiBold';
  if (weightClass <= 750) return 'FontWeight.Bold';
  if (weightClass <= 850) return 'FontWeight.ExtraBold';
  return 'FontWeight.Black';
}

export function generateComposeFontResourceKt(
  meta: ParsedFontMetadata,
  packageName = 'com.studio.m3.app',
): string {
  const pkg = packageName.replace(/[^a-zA-Z0-9._]/g, '') || 'com.studio.m3.app';
  const symbol = `${meta.androidResourceName.replace(/(^|_)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase())}FontFamily`;
  const ext = meta.format === 'otf' ? 'otf' : 'ttf';

  return `package ${pkg}.ui.theme

import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import ${pkg}.R

// Place file at: app/src/main/res/font/${meta.androidResourceName}.${ext}
val ${symbol} = FontFamily(
    Font(resId = R.font.${meta.androidResourceName}, weight = ${mapWeightClassToComposeName(meta.weightClass)})
)`;
}

/* -------------------------------------------------------------------------- */
/* 2. Themed Monochrome Icon Pack Maker (Android VectorDrawable XML)          */
/* -------------------------------------------------------------------------- */

export type ThemedIconPackStyle = 'line' | 'duotone' | 'badge' | 'glass' | 'filled';

export interface ThemedIconGlyph {
  id: string;
  label: string;
  paths: string[]; // SVG path data inside 24x24 viewBox
}

export const THEMED_ICON_GLYPHS: ThemedIconGlyph[] = [
  { id: 'phone', label: 'Phone', paths: ['M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2'] },
  { id: 'messages', label: 'Messages', paths: ['M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-7l-5 4v-4h-0a2 2 0 0 1 -2 -2z', 'M8 9h8', 'M8 13h5'] },
  { id: 'camera', label: 'Camera', paths: ['M4 8h3l2 -2h6l2 2h3a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2z', 'M9 13.5a3 3 0 1 0 6 0a3 3 0 1 0 -6 0'] },
  { id: 'gallery', label: 'Gallery', paths: ['M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z', 'M4 16l5 -5l4 4l3 -3l4 4', 'M14 9h.01'] },
  { id: 'music', label: 'Music', paths: ['M9 17a2 2 0 1 1 -4 0a2 2 0 0 1 4 0z', 'M19 15a2 2 0 1 1 -4 0a2 2 0 0 1 4 0z', 'M9 17v-11l10 -2v11'] },
  { id: 'calendar', label: 'Calendar', paths: ['M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v11a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z', 'M4 11h16', 'M8 3v4', 'M16 3v4'] },
  { id: 'maps', label: 'Maps', paths: ['M12 21s-6 -5.2 -6 -10a6 6 0 1 1 12 0c0 4.8 -6 10 -6 10z', 'M9.5 11a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0'] },
  { id: 'notes', label: 'Notes', paths: ['M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2z', 'M8 9h8', 'M8 13h8', 'M8 17h4'] },
  { id: 'browser', label: 'Browser', paths: ['M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0', 'M3.6 9h16.8', 'M3.6 15h16.8', 'M12 3a13 13 0 0 1 0 18', 'M12 3a13 13 0 0 0 0 18'] },
  { id: 'settings', label: 'Settings', paths: ['M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0', 'M12 3v3', 'M12 18v3', 'M3 12h3', 'M18 12h3', 'M5.6 5.6l2.1 2.1', 'M16.3 16.3l2.1 2.1', 'M18.4 5.6l-2.1 2.1', 'M7.7 16.3l-2.1 2.1'] },
  { id: 'clock', label: 'Clock', paths: ['M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0', 'M12 7v5l3 2'] },
  { id: 'files', label: 'Files', paths: ['M4 6a2 2 0 0 1 2 -2h4l2 2h6a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z'] },
  { id: 'terminal', label: 'Terminal', paths: ['M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z', 'M8 10l3 2l-3 2', 'M13 14h3'] },
  { id: 'wallet', label: 'Wallet', paths: ['M4 7a2 2 0 0 1 2 -2h11a2 2 0 0 1 2 2v2h1a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-1v2a2 2 0 0 1 -2 2h-11a2 2 0 0 1 -2 -2z', 'M16 12h2'] },
  { id: 'cloud', label: 'Weather', paths: ['M7 18h10a4 4 0 0 0 .8 -7.9a5.5 5.5 0 0 0 -10.5 -1.1a3.5 3.5 0 0 0 -.3 9z'] },
  { id: 'lock', label: 'Security', paths: ['M6 11h12a1 1 0 0 1 1 1v7a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-7a1 1 0 0 1 1 -1z', 'M8 11v-3a4 4 0 0 1 8 0v3'] },
  { id: 'mail', label: 'Mail', paths: ['M3 6a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z', 'M3 7l9 6l9 -6'] },
  { id: 'calculator', label: 'Calculator', paths: ['M5 3h14a1 1 0 0 1 1 1v16a1 1 0 0 1 -1 1h-14a1 1 0 0 1 -1 -1v-16a1 1 0 0 1 1 -1z', 'M8 7h8v3h-8z', 'M8 14h2', 'M14 14h2', 'M8 18h2', 'M14 18h2'] },
  { id: 'video', label: 'Video', paths: ['M4 6h11a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-11a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2z', 'M17 10l4 -2v8l-4 -2'] },
  { id: 'headphones', label: 'Audio', paths: ['M4 13v-2a8 8 0 0 1 16 0v2', 'M4 13h3v6h-3z', 'M17 13h3v6h-3z'] },
  { id: 'compass', label: 'Compass', paths: ['M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0', 'M9 15l2 -6l4 -2l-2 6z'] },
  { id: 'heart', label: 'Health', paths: ['M12 20l-7 -6.5a4.5 4.5 0 0 1 6.5 -6.3l.5 .6l.5 -.6a4.5 4.5 0 0 1 6.5 6.3z'] },
  { id: 'bookmark', label: 'Saved', paths: ['M6 4h12a1 1 0 0 1 1 1v15l-7 -4l-7 4v-15a1 1 0 0 1 1 -1z'] },
  { id: 'sparkles', label: 'Studio', paths: ['M12 3l1.8 5.2l5.2 1.8l-5.2 1.8l-1.8 5.2l-1.8 -5.2l-5.2 -1.8l5.2 -1.8z', 'M19 16l.8 2.2l2.2 .8l-2.2 .8l-.8 2.2l-.8 -2.2l-2.2 -.8l2.2 -.8z'] },
];

export function buildIconVectorXml(
  glyph: ThemedIconGlyph,
  opts: {
    strokeWidth?: number;
    iconScale?: number; // 0.45..0.9
    tintHex?: string;
    includeBackground?: boolean;
    bgHex?: string;
    packStyle?: ThemedIconPackStyle;
  } = {},
): string {
  const strokeWidth = Number(Math.max(1, Math.min(3.5, opts.strokeWidth ?? 1.9)).toFixed(2));
  const scale = Number(Math.max(0.42, Math.min(0.92, opts.iconScale ?? 0.62)).toFixed(3));
  const tint = normalizeHex(opts.tintHex ?? '#6750A4') ?? '#6750A4';
  const bg = normalizeHex(opts.bgHex ?? '#EADDFF') ?? '#EADDFF';
  const packStyle: ThemedIconPackStyle = opts.packStyle ?? 'line';

  const bgTag = opts.includeBackground || packStyle === 'badge' || packStyle === 'glass'
    ? `    <path android:fillColor="${bg}"${packStyle === 'glass' ? ' android:fillAlpha="0.58"' : ''} android:pathData="M0,0h24v24h-24z" />\n`
    : '';
  const pathNodes = glyph.paths
    .map((d, idx) => {
      const fillAttr =
        (packStyle === 'duotone' || packStyle === 'glass') && idx === 0
          ? tint
          : packStyle === 'filled' && idx === 0
            ? tint
            : '#00000000';
      const fillAlphaAttr =
        packStyle === 'duotone' && idx === 0
          ? '\n            android:fillAlpha="0.22"'
          : packStyle === 'glass' && idx === 0
            ? '\n            android:fillAlpha="0.16"'
            : packStyle === 'filled' && idx === 0
              ? '\n            android:fillAlpha="0.38"'
              : '';
      const effectiveStroke =
        packStyle === 'badge' ? Math.min(3.5, Number((strokeWidth + 0.35).toFixed(2))) : strokeWidth;
      return `        <path\n            android:pathData="${d}"\n            android:fillColor="${fillAttr}"${fillAlphaAttr}\n            android:strokeColor="${tint}"\n            android:strokeWidth="${effectiveStroke}"\n            android:strokeLineCap="round"\n            android:strokeLineJoin="round" />`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
${bgTag}    <group
        android:pivotX="12"
        android:pivotY="12"
        android:scaleX="${scale}"
        android:scaleY="${scale}">
${pathNodes}
    </group>
</vector>
`;
}

export function buildThemedIconZipEntries(opts: {
  strokeWidth: number;
  iconScale: number;
  tintHex: string;
  bgHex: string;
  includeBackground: boolean;
  packStyle?: ThemedIconPackStyle;
}): { path: string; content: string }[] {
  const styleLabel = opts.packStyle ?? 'line';
  const entries = THEMED_ICON_GLYPHS.map((glyph) => ({
    path: `res/drawable/ic_themed_${glyph.id}.xml`,
    content: buildIconVectorXml(glyph, opts),
  }));
  entries.push({
    path: 'README.txt',
    content: `Themed Monochrome Icon Pack (${THEMED_ICON_GLYPHS.length} icons)\nStyle: ${styleLabel} | Stroke: ${opts.strokeWidth}dp | Scale: ${Math.round(opts.iconScale * 100)}%\nTint: ${opts.tintHex} | Container: ${opts.bgHex}\nDrop files inside app/src/main/res/drawable/.\n`,
  });
  return entries;
}

/* -------------------------------------------------------------------------- */
/* 3. Splash-to-Home Transition Designer (Android 12+ SplashScreen API)       */
/* -------------------------------------------------------------------------- */

export type SplashExitPresetId = 'zoom-fade' | 'lift-reveal' | 'elastic-pop' | 'crossfade';

export interface SplashExitPreset {
  id: SplashExitPresetId;
  label: string;
  hint: string;
}

export const SPLASH_EXIT_PRESETS: SplashExitPreset[] = [
  { id: 'zoom-fade', label: 'Zoom Fade', hint: 'Icon scales gently while fading out' },
  { id: 'lift-reveal', label: 'Lift & Reveal', hint: 'Splash slides upward exposing Home' },
  { id: 'elastic-pop', label: 'Elastic Pop', hint: 'Icon pops inward then reveals UI' },
  { id: 'crossfade', label: 'Crossfade', hint: 'Minimal smooth opacity dissolve' },
];

export function generateSplashScreenKt(opts: {
  preset: SplashExitPresetId;
  durationMs: number;
  packageName?: string;
}): string {
  const pkg = (opts.packageName || 'com.studio.m3.app').replace(/[^a-zA-Z0-9._]/g, '') || 'com.studio.m3.app';
  const dur = Math.max(200, Math.min(1200, Math.round(opts.durationMs)));

  const body =
    opts.preset === 'lift-reveal'
      ? `            val slide = android.animation.ObjectAnimator.ofFloat(
                splashView, android.view.View.TRANSLATION_Y, 0f, -splashView.height.toFloat()
            )
            slide.duration = ${dur}L
            slide.interpolator = android.view.animation.DecelerateInterpolator()
            slide.doOnEnd { splashScreenView.remove() }
            slide.start()`
      : opts.preset === 'zoom-fade'
        ? `            splashView.animate()
                .alpha(0f)
                .scaleX(1.22f)
                .scaleY(1.22f)
                .setDuration(${dur}L)
                .withEndAction { splashScreenView.remove() }
                .start()`
        : opts.preset === 'elastic-pop'
          ? `            splashView.animate()
                .scaleX(0.65f)
                .scaleY(0.65f)
                .alpha(0f)
                .setDuration(${dur}L)
                .setInterpolator(android.view.animation.AnticipateInterpolator())
                .withEndAction { splashScreenView.remove() }
                .start()`
          : `            splashView.animate()
                .alpha(0f)
                .setDuration(${dur}L)
                .withEndAction { splashScreenView.remove() }
                .start()`;

  return `package ${pkg}

import androidx.core.animation.doOnEnd
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen

// Call inside Activity.onCreate() before setContent {}
fun android.app.Activity.installStudioSplash() {
    val splash = installSplashScreen()
    splash.setOnExitAnimationListener { splashScreenView ->
        val splashView = splashScreenView.view
${body}
    }
}`;
}

export function generateSplashThemeXml(bgHex: string, iconBgHex: string): string {
  const bg = normalizeHex(bgHex) ?? '#6750A4';
  const iconBg = normalizeHex(iconBgHex) ?? '#EADDFF';
  return `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.App.Starting" parent="Theme.SplashScreen">
        <item name="windowSplashScreenBackground">${bg}</item>
        <item name="windowSplashScreenIconBackgroundColor">${iconBg}</item>
        <item name="windowSplashScreenAnimatedIcon">@drawable/ic_launcher_foreground</item>
        <item name="postSplashScreenTheme">@style/Theme.App</item>
    </style>
</resources>
`;
}

/* -------------------------------------------------------------------------- */
/* 5. Shareable Theme Story Card Caption Formatter                            */
/* -------------------------------------------------------------------------- */

export function buildThemeStoryCaption(opts: {
  title: string;
  author: string;
  tags: string;
  seedHex: string;
  fontName: string;
  isDark: boolean;
}): string {
  const cleanTags = opts.tags
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => `#${t.replace(/[^a-zA-Z0-9]/g, '')}`)
    .join(' ');
  return [
    `${opts.title || 'Untitled Material 3 Theme'} — ${opts.isDark ? 'Dark' : 'Light'} Mode`,
    `Seed: ${opts.seedHex.toUpperCase()} | Typography: ${opts.fontName}`,
    opts.author ? `Designer: ${opts.author}` : '',
    cleanTags || '#MaterialYou #AndroidThemes',
  ]
    .filter(Boolean)
    .join('\n');
}

/* -------------------------------------------------------------------------- */
/* 6. Asset & APK Size Budget Checker                                         */
/* -------------------------------------------------------------------------- */

export interface ApkAssetEntry {
  id: string;
  label: string;
  category: 'fonts' | 'wallpapers' | 'audio' | 'icons' | 'other';
  bytes: number;
  enabled: boolean;
}

export interface ApkBudgetReport {
  totalBytes: number;
  budgetBytes: number;
  utilizationPct: number;
  status: 'ok' | 'warn' | 'over';
  byCategory: Record<ApkAssetEntry['category'], number>;
  tips: string[];
}

export function formatByteSize(bytes: number): string {
  const safe = Math.max(0, bytes);
  if (safe < 1024) return `${Math.round(safe)} B`;
  if (safe < 1024 * 1024) return `${(safe / 1024).toFixed(1)} KB`;
  return `${(safe / (1024 * 1024)).toFixed(2)} MB`;
}

export function computeApkBudgetReport(
  assets: ApkAssetEntry[],
  budgetBytes: number,
): ApkBudgetReport {
  const safeBudget = Math.max(1024, budgetBytes);
  const byCategory: Record<ApkAssetEntry['category'], number> = {
    fonts: 0,
    wallpapers: 0,
    audio: 0,
    icons: 0,
    other: 0,
  };

  let totalBytes = 0;
  for (const a of assets) {
    if (!a.enabled) continue;
    const val = Math.max(0, a.bytes);
    totalBytes += val;
    byCategory[a.category] += val;
  }

  const utilizationPct = Math.round((totalBytes / safeBudget) * 100);
  const status: 'ok' | 'warn' | 'over' =
    totalBytes > safeBudget ? 'over' : utilizationPct >= 80 ? 'warn' : 'ok';

  const tips: string[] = [];
  if (byCategory.wallpapers > 900 * 1024) {
    tips.push('Convert wallpapers from PNG to WebP (quality 85) to cut 55–70% of image weight.');
  }
  if (byCategory.fonts > 450 * 1024) {
    tips.push('Subset your custom .ttf font to Latin glyphs or use a variable font file.');
  }
  if (byCategory.audio > 250 * 1024) {
    tips.push('Encode UI sound cues as OGG Vorbis or mono 16kHz WAV for smaller res/raw/ assets.');
  }
  if (status === 'over' && tips.length === 0) {
    tips.push('Disable optional media assets or raise your target asset budget.');
  }
  if (tips.length === 0) {
    tips.push('Bundle looks lean and well inside your target theme asset budget.');
  }

  return { totalBytes, budgetBytes: safeBudget, utilizationPct, status, byCategory, tips };
}

/* -------------------------------------------------------------------------- */
/* 7. Theme Park Exporter Round-Trip Import Helper                            */
/* -------------------------------------------------------------------------- */

export interface ImportedThemeParkRecipe {
  name: string;
  seedHex: string;
  isDark: boolean;
  shapeStyle: ShapeStyle;
  tokenCount: number;
}

export function parseThemeParkExportJson(rawText: string): ImportedThemeParkRecipe | null {
  try {
    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;
    const seed = typeof parsed.seedHex === 'string' ? normalizeHex(parsed.seedHex) : null;
    if (!seed) return null;
    const validShapes: ShapeStyle[] = ['standard', 'rounded', 'sharp'];
    const rawShape = typeof parsed.shapeStyle === 'string' ? parsed.shapeStyle : 'standard';
    const shapeStyle = validShapes.includes(rawShape as ShapeStyle)
      ? (rawShape as ShapeStyle)
      : 'standard';

    let tokenCount = 0;
    if (parsed.sections && typeof parsed.sections === 'object') {
      for (const sec of Object.values(parsed.sections as Record<string, unknown>)) {
        if (sec && typeof sec === 'object') {
          tokenCount += Object.keys(sec as Record<string, unknown>).length;
        }
      }
    }

    return {
      name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim().slice(0, 60) : 'Imported Theme Park Pack',
      seedHex: seed,
      isDark: Boolean(parsed.isDark),
      shapeStyle,
      tokenCount,
    };
  } catch {
    return null;
  }
}

export function generateThemeParkReadme(profileName: string): string {
  return `SAMSUNG GOOD LOCK — THEME PARK EXPORT BUNDLE
Pack: ${profileName}

FILES INCLUDED:
- theme_park_seed_wallpaper.png  -> Import this into Theme Park > Create New so it samples your M3 colors.
- theme_park_palette_sheet.png   -> Reference card showing exact hex codes for every panel.
- theme_park_tokens.json         -> Re-importable Compose M3 Studio Theme Park recipe file.
- theme_park_recipe.txt          -> Step-by-step hex checklist for Quick Panel, Keyboard, Volume & Messages.
- values/colors.xml              -> Drop into Android Studio res/values/colors.xml.

TIP: Keep theme_park_palette_sheet.png open in split-screen while adjusting Good Lock panels!
`;
}
