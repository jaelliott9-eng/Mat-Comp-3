import {
  ContrastLevel,
  M3ColorScheme,
  ShapeStyle,
  formatContrastBadge,
  generateM3Theme,
  getContrastRatio,
  normalizeHex,
} from './m3Color';
import { StudioWorkspace } from './studioWorkspaces';

/* -------------------------------------------------------------------------- */
/* 1. Light / Dark / AMOLED / High-Contrast Variant Matrix                    */
/* -------------------------------------------------------------------------- */

export interface ThemeVariantCardData {
  id: 'light' | 'dark' | 'amoled' | 'high-contrast';
  label: string;
  isDark: boolean;
  amoledBlack: boolean;
  contrastLevel: ContrastLevel;
  scheme: M3ColorScheme;
  primaryContrast: number;
  surfaceContrast: number;
  containerContrast: number;
  badge: 'AAA' | 'AA' | 'AA Large' | 'Low';
}

export function buildThemeVariantMatrix(seedHex: string): ThemeVariantCardData[] {
  const lightBundle = generateM3Theme(seedHex, 'standard', false);
  const darkBundle = generateM3Theme(seedHex, 'standard', false);
  const amoledBundle = generateM3Theme(seedHex, 'standard', true);
  const highBundle = generateM3Theme(seedHex, 'high', false);

  const defs: {
    id: ThemeVariantCardData['id'];
    label: string;
    isDark: boolean;
    amoledBlack: boolean;
    contrastLevel: ContrastLevel;
    scheme: M3ColorScheme;
  }[] = [
    { id: 'light', label: 'Light', isDark: false, amoledBlack: false, contrastLevel: 'standard', scheme: lightBundle.light },
    { id: 'dark', label: 'Dark', isDark: true, amoledBlack: false, contrastLevel: 'standard', scheme: darkBundle.dark },
    { id: 'amoled', label: 'AMOLED', isDark: true, amoledBlack: true, contrastLevel: 'standard', scheme: amoledBundle.dark },
    { id: 'high-contrast', label: 'High Contrast', isDark: false, amoledBlack: false, contrastLevel: 'high', scheme: highBundle.light },
  ];

  return defs.map((d) => {
    const primaryContrast = getContrastRatio(d.scheme.primary, d.scheme.onPrimary);
    const surfaceContrast = getContrastRatio(d.scheme.surface, d.scheme.onSurface);
    const containerContrast = getContrastRatio(d.scheme.primaryContainer, d.scheme.onPrimaryContainer);
    const minRatio = Math.min(primaryContrast, surfaceContrast, containerContrast);
    return {
      ...d,
      primaryContrast,
      surfaceContrast,
      containerContrast,
      badge: formatContrastBadge(minRatio),
    };
  });
}

export function exportVariantMatrixJson(seedHex: string): string {
  const variants = buildThemeVariantMatrix(seedHex);
  return JSON.stringify(
    {
      format: 'compose-m3-studio.variant-matrix',
      version: 1,
      seedHex: normalizeHex(seedHex) ?? '#6750A4',
      variants: variants.reduce<Record<string, M3ColorScheme>>((acc, v) => {
        acc[v.id] = v.scheme;
        return acc;
      }, {}),
    },
    null,
    2,
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Material You Wallpaper & Mesh Generator                                 */
/* -------------------------------------------------------------------------- */

export type WallpaperMeshStyle = 'aurora' | 'orbs' | 'waves' | 'prism';

export interface WallpaperResolution {
  id: string;
  label: string;
  width: number;
  height: number;
}

export const WALLPAPER_MESH_STYLES: { id: WallpaperMeshStyle; label: string }[] = [
  { id: 'aurora', label: 'Aurora Mesh' },
  { id: 'orbs', label: 'Layered Orbs' },
  { id: 'waves', label: 'Silk Waves' },
  { id: 'prism', label: 'Geometric Prism' },
];

export const WALLPAPER_RESOLUTIONS: WallpaperResolution[] = [
  { id: 'qhd', label: '1440×3120 (Phone QHD+)', width: 1440, height: 3120 },
  { id: 'fhd', label: '1080×1920 (Full HD)', width: 1080, height: 1920 },
  { id: 'seed', label: '540×960 (Theme Park Seed)', width: 540, height: 960 },
];

export function renderWallpaperMeshToCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scheme: M3ColorScheme,
  options: { style: WallpaperMeshStyle; shift: number; grain: number },
): void {
  const shiftRad = (options.shift / 100) * Math.PI * 2;
  ctx.clearRect(0, 0, w, h);

  // Base gradient
  const baseGrad = ctx.createLinearGradient(0, 0, w, h);
  baseGrad.addColorStop(0, scheme.surface);
  baseGrad.addColorStop(0.55, scheme.primaryContainer);
  baseGrad.addColorStop(1, scheme.secondaryContainer);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  if (options.style === 'aurora') {
    const blobs = [
      { cx: 0.2 + Math.cos(shiftRad) * 0.14, cy: 0.26, r: 0.65, color: scheme.primary, alpha: 0.68 },
      { cx: 0.8 + Math.sin(shiftRad) * 0.12, cy: 0.52, r: 0.72, color: scheme.tertiary, alpha: 0.58 },
      { cx: 0.35 + Math.sin(shiftRad * 1.4) * 0.16, cy: 0.82, r: 0.62, color: scheme.secondary, alpha: 0.52 },
    ];
    for (const b of blobs) {
      const grad = ctx.createRadialGradient(w * b.cx, h * b.cy, 0, w * b.cx, h * b.cy, Math.max(w, h) * b.r);
      grad.addColorStop(0, b.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.globalAlpha = b.alpha;
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  } else if (options.style === 'orbs') {
    const orbs = [
      { cx: 0.3 + Math.cos(shiftRad) * 0.1, cy: 0.28, r: 0.44, color: scheme.primary, alpha: 0.92 },
      { cx: 0.72 + Math.sin(shiftRad) * 0.1, cy: 0.45, r: 0.38, color: scheme.tertiary, alpha: 0.85 },
      { cx: 0.36, cy: 0.72 + Math.cos(shiftRad) * 0.08, r: 0.42, color: scheme.secondary, alpha: 0.82 },
    ];
    for (const o of orbs) {
      ctx.save();
      ctx.globalAlpha = o.alpha;
      ctx.fillStyle = o.color;
      ctx.beginPath();
      ctx.arc(w * o.cx, h * o.cy, w * o.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (options.style === 'waves') {
    const layers = [
      { yBase: 0.28, amp: 0.08, phase: shiftRad, color: scheme.primary, alpha: 0.78 },
      { yBase: 0.48, amp: 0.09, phase: shiftRad + 1.4, color: scheme.tertiary, alpha: 0.7 },
      { yBase: 0.68, amp: 0.07, phase: shiftRad + 2.6, color: scheme.secondary, alpha: 0.65 },
    ];
    for (const layer of layers) {
      ctx.save();
      ctx.globalAlpha = layer.alpha;
      ctx.fillStyle = layer.color;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += Math.max(8, Math.floor(w / 28))) {
        const t = x / w;
        const y = h * (layer.yBase + Math.sin(t * Math.PI * 2.2 + layer.phase) * layer.amp);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else {
    // Geometric Prism
    const offset = (options.shift / 100) * w * 0.25;
    const tris = [
      { pts: [[0, 0], [w * 0.9, 0], [w * 0.2 + offset, h * 0.55]], color: scheme.primary, alpha: 0.72 },
      { pts: [[w, h * 0.15], [w, h], [w * 0.15 - offset * 0.4, h * 0.65]], color: scheme.tertiary, alpha: 0.64 },
      { pts: [[0, h * 0.55], [w * 0.85, h], [0, h]], color: scheme.secondary, alpha: 0.6 },
    ];
    for (const tri of tris) {
      ctx.save();
      ctx.globalAlpha = tri.alpha;
      ctx.fillStyle = tri.color;
      ctx.beginPath();
      ctx.moveTo(tri.pts[0][0], tri.pts[0][1]);
      ctx.lineTo(tri.pts[1][0], tri.pts[1][1]);
      ctx.lineTo(tri.pts[2][0], tri.pts[2][1]);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // Deterministic subtle grain overlay
  if (options.grain > 0) {
    const count = Math.min(4500, Math.round((w * h) / 480));
    let seed = 42 + options.shift * 13;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = (options.grain / 100) * 0.16;
    const dotSize = Math.max(1, Math.round(w / 420));
    for (let i = 0; i < count; i++) {
      ctx.fillRect(rand() * w, rand() * h, dotSize, dotSize);
    }
    ctx.restore();
  }
}

/* -------------------------------------------------------------------------- */
/* 3. Wear OS Compose Theme & Tile Generator                                  */
/* -------------------------------------------------------------------------- */

function ktHex(hex: string): string {
  return `Color(0xFF${hex.replace('#', '').toUpperCase()})`;
}

export function generateWearOsThemeKt(scheme: M3ColorScheme, packageName = 'com.studio.m3.app'): string {
  const pkg = packageName.replace(/[^a-zA-Z0-9._]/g, '') || 'com.studio.m3.app';
  return `package ${pkg}.wear

import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.wear.compose.material3.ColorScheme
import androidx.wear.compose.material3.MaterialTheme

private val WearColorScheme = ColorScheme(
    primary = ${ktHex(scheme.primary)},
    onPrimary = ${ktHex(scheme.onPrimary)},
    primaryContainer = ${ktHex(scheme.primaryContainer)},
    onPrimaryContainer = ${ktHex(scheme.onPrimaryContainer)},
    secondary = ${ktHex(scheme.secondary)},
    onSecondary = ${ktHex(scheme.onSecondary)},
    tertiary = ${ktHex(scheme.tertiary)},
    background = Color.Black,
    onBackground = Color.White,
)

@Composable
fun StudioWearTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = WearColorScheme, content = content)
}`;
}

export function generateWearOsTileKt(scheme: M3ColorScheme, packageName = 'com.studio.m3.app'): string {
  const pkg = packageName.replace(/[^a-zA-Z0-9._]/g, '') || 'com.studio.m3.app';
  return `package ${pkg}.wear

import androidx.wear.protolayout.ColorBuilders.argb
import androidx.wear.protolayout.LayoutElementBuilders
import androidx.wear.protolayout.material3.materialScope
import androidx.wear.protolayout.material3.primaryLayout
import androidx.wear.protolayout.material3.text

// Primary accent: ${scheme.primary} | Container: ${scheme.primaryContainer}
val TilePrimaryArgb = argb(0xFF${scheme.primary.replace('#', '').toUpperCase()}.toInt())
val TileContainerArgb = argb(0xFF${scheme.primaryContainer.replace('#', '').toUpperCase()}.toInt())
`;
}

/* -------------------------------------------------------------------------- */
/* 4. Android Gesture & Haptic Pattern Studio                                 */
/* -------------------------------------------------------------------------- */

export interface HapticPatternStep {
  durationMs: number;
  amplitude: number; // 0..255 (0 = pause)
}

export interface HapticPreset {
  id: string;
  label: string;
  gesture: string;
  androidConstant: string;
  steps: HapticPatternStep[];
}

export const HAPTIC_PRESETS: HapticPreset[] = [
  {
    id: 'confirm',
    label: 'Tap Confirm',
    gesture: 'Tap primary button',
    androidConstant: 'HapticFeedbackConstants.CONFIRM',
    steps: [
      { durationMs: 28, amplitude: 185 },
      { durationMs: 36, amplitude: 0 },
      { durationMs: 42, amplitude: 230 },
    ],
  },
  {
    id: 'long-press',
    label: 'Long Press Menu',
    gesture: 'Hold card 500ms',
    androidConstant: 'HapticFeedbackConstants.LONG_PRESS',
    steps: [{ durationMs: 65, amplitude: 165 }],
  },
  {
    id: 'swipe',
    label: 'Swipe Dismiss',
    gesture: 'Swipe card horizontally',
    androidConstant: 'HapticFeedbackConstants.GESTURE_END',
    steps: [
      { durationMs: 18, amplitude: 110 },
      { durationMs: 24, amplitude: 0 },
      { durationMs: 30, amplitude: 205 },
    ],
  },
  {
    id: 'error',
    label: 'Error Shake',
    gesture: 'Rejected action',
    androidConstant: 'HapticFeedbackConstants.REJECT',
    steps: [
      { durationMs: 40, amplitude: 220 },
      { durationMs: 40, amplitude: 0 },
      { durationMs: 40, amplitude: 220 },
      { durationMs: 40, amplitude: 0 },
      { durationMs: 55, amplitude: 255 },
    ],
  },
  {
    id: 'tick',
    label: 'Slider Tick',
    gesture: 'Step detent',
    androidConstant: 'HapticFeedbackConstants.CLOCK_TICK',
    steps: [{ durationMs: 12, amplitude: 120 }],
  },
  {
    id: 'double',
    label: 'Double Pulse',
    gesture: 'Sync complete',
    androidConstant: 'HapticFeedbackConstants.CONFIRM',
    steps: [
      { durationMs: 24, amplitude: 170 },
      { durationMs: 55, amplitude: 0 },
      { durationMs: 24, amplitude: 240 },
    ],
  },
];

export function generateHapticKotlinCode(preset: HapticPreset, steps: HapticPatternStep[]): string {
  const safeSteps = steps.length ? steps : preset.steps;
  const timings = safeSteps.map((s) => `${Math.max(0, Math.round(s.durationMs))}L`).join(', ');
  const amps = safeSteps.map((s) => `${Math.max(0, Math.min(255, Math.round(s.amplitude)))}`).join(', ');
  return `import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.view.HapticFeedbackConstants
import android.view.View

// Preset: ${preset.label} (${preset.gesture})
fun View.performStudioHaptic(vibrator: Vibrator?) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && vibrator?.hasAmplitudeControl() == true) {
        val effect = VibrationEffect.createWaveform(
            longArrayOf(${timings}),
            intArrayOf(${amps}),
            -1,
        )
        vibrator.vibrate(effect)
    } else {
        performHapticFeedback(${preset.androidConstant})
    }
}`;
}

/* -------------------------------------------------------------------------- */
/* 5. Workspace Token Diff & PR Changelog Exporter                            */
/* -------------------------------------------------------------------------- */

export interface TokenDiffEntry {
  field: string;
  before: string;
  after: string;
}

export function diffWorkspaces(left: StudioWorkspace, right: StudioWorkspace): TokenDiffEntry[] {
  const entries: TokenDiffEntry[] = [];
  const compare = (field: string, before: string, after: string) => {
    if (before !== after) entries.push({ field, before, after });
  };

  compare('Seed Color', left.state.seedHex, right.state.seedHex);
  compare('Surface Mode', left.state.isDark ? 'Dark' : 'Light', right.state.isDark ? 'Dark' : 'Light');
  compare('AMOLED Pure-Black', left.state.amoledBlack ? 'On' : 'Off', right.state.amoledBlack ? 'On' : 'Off');
  compare('Contrast Level', left.state.contrastLevel, right.state.contrastLevel);
  compare('Shape Family', left.state.shapeStyle, right.state.shapeStyle);
  compare('Package Name', left.packageName, right.packageName);
  compare('Display Font', left.state.typographyConfig.displayFont, right.state.typographyConfig.displayFont);
  compare('Body Font', left.state.typographyConfig.bodyFont, right.state.typographyConfig.bodyFont);
  compare('Type Scale', `${left.state.typographyConfig.typeScale.toFixed(2)}x`, `${right.state.typographyConfig.typeScale.toFixed(2)}x`);
  compare('Motion Preset', left.state.typographyConfig.motionPreset, right.state.typographyConfig.motionPreset);
  compare('Widgets Count', String(left.state.gridWidgets.length), String(right.state.gridWidgets.length));

  const leftBundle = generateM3Theme(left.state.seedHex, left.state.contrastLevel, left.state.amoledBlack);
  const rightBundle = generateM3Theme(right.state.seedHex, right.state.contrastLevel, right.state.amoledBlack);
  const leftScheme = left.state.isDark ? leftBundle.dark : leftBundle.light;
  const rightScheme = right.state.isDark ? rightBundle.dark : rightBundle.light;
  compare('Primary Token', leftScheme.primary, rightScheme.primary);
  compare('Surface Token', leftScheme.surface, rightScheme.surface);
  compare('Primary Container', leftScheme.primaryContainer, rightScheme.primaryContainer);

  return entries;
}

export function generatePrChangelogMarkdown(left: StudioWorkspace, right: StudioWorkspace): string {
  const diffs = diffWorkspaces(left, right);
  const lines = [
    `## Material 3 Theme Update: \`${left.name}\` → \`${right.name}\``,
    '',
  ];
  if (diffs.length === 0) {
    lines.push('No token differences detected between these two workspaces.');
    return lines.join('\n');
  }

  lines.push('| Token | Before | After |');
  lines.push('| --- | --- | --- |');
  for (const d of diffs) {
    lines.push(`| ${d.field} | \`${d.before}\` | \`${d.after}\` |`);
  }
  lines.push('');
  lines.push(`_${diffs.length} token change${diffs.length === 1 ? '' : 's'} exported from Compose M3 Studio._`);
  return lines.join('\n');
}

/* -------------------------------------------------------------------------- */
/* 6. Uploaded Theme Library Schema & Parser (Server + Client Shared)         */
/* -------------------------------------------------------------------------- */

export interface UploadedThemeRecord {
  id: string;
  name: string;
  seedHex: string;
  isDark: boolean;
  amoledBlack: boolean;
  contrastLevel: ContrastLevel;
  shapeStyle: ShapeStyle;
  tags: string[];
  source: 'studio' | 'auto-sync' | 'file-upload';
  uploadedAt: string;
}

const VALID_CONTRAST: ContrastLevel[] = ['standard', 'medium', 'high'];
const VALID_SHAPES: ShapeStyle[] = ['sharp', 'standard', 'rounded'];

export function sanitizeUploadedThemeInput(raw: unknown): {
  ok: true;
  value: Omit<UploadedThemeRecord, 'id' | 'uploadedAt'>;
} | {
  ok: false;
  error: string;
} {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Invalid theme payload.' };
  }
  const obj = raw as Record<string, unknown>;
  const rawSeed = typeof obj.seedHex === 'string' ? obj.seedHex : '';
  const seedHex = normalizeHex(rawSeed);
  if (!seedHex) {
    return { ok: false, error: 'Valid seedHex color (e.g. #6750A4) is required.' };
  }
  const name = typeof obj.name === 'string' ? obj.name.trim().slice(0, 60) : '';
  if (!name) {
    return { ok: false, error: 'Theme name is required.' };
  }
  const contrastLevel = VALID_CONTRAST.includes(obj.contrastLevel as ContrastLevel)
    ? (obj.contrastLevel as ContrastLevel)
    : 'standard';
  const shapeStyle = VALID_SHAPES.includes(obj.shapeStyle as ShapeStyle)
    ? (obj.shapeStyle as ShapeStyle)
    : 'standard';
  const source =
    obj.source === 'auto-sync' || obj.source === 'file-upload' ? obj.source : 'studio';
  const tags = Array.isArray(obj.tags)
    ? obj.tags
        .filter((t): t is string => typeof t === 'string')
        .map((t) => t.trim().slice(0, 20))
        .filter(Boolean)
        .slice(0, 6)
    : [];

  return {
    ok: true,
    value: {
      name,
      seedHex,
      isDark: Boolean(obj.isDark),
      amoledBlack: Boolean(obj.amoledBlack),
      contrastLevel,
      shapeStyle,
      tags,
      source,
    },
  };
}

export function parseUploadedThemeFileJson(text: string): {
  ok: true;
  value: Omit<UploadedThemeRecord, 'id' | 'uploadedAt'>;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(text) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'JSON file must contain an object.' };
    }

    // Handle Studio backup JSON wrapper ({ state: { seedHex, ... } })
    const target =
      parsed.state && typeof parsed.state === 'object'
        ? (parsed.state as Record<string, unknown>)
        : parsed;

    const candidateSeed =
      (typeof target.seedHex === 'string' && target.seedHex) ||
      (typeof target.primary === 'string' && target.primary) ||
      ((target.sections as Record<string, Record<string, string>> | undefined)?.Basic?.['Primary Accent'] ?? '') ||
      '';

    const name =
      (typeof parsed.name === 'string' && parsed.name) ||
      (typeof target.name === 'string' && target.name) ||
      'Uploaded Theme';

    return sanitizeUploadedThemeInput({
      name,
      seedHex: candidateSeed,
      isDark: target.isDark,
      amoledBlack: target.amoledBlack,
      contrastLevel: target.contrastLevel,
      shapeStyle: target.shapeStyle,
      tags: Array.isArray(parsed.tags) ? parsed.tags : ['imported'],
      source: 'file-upload',
    });
  } catch {
    return { ok: false, error: 'Could not parse JSON theme file.' };
  }
}
