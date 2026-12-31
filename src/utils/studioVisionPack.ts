import { ColorBlindnessMode, COLOR_BLINDNESS_PRESETS } from './colorBlindness';
import {
  M3ColorScheme,
  getContrastRatio,
  hexToRgb,
  normalizeHex,
  rgbToHex,
} from './m3Color';

/* -------------------------------------------------------------------------- */
/* 1. Color-Blindness & Vision Matrix Simulator                               */
/* -------------------------------------------------------------------------- */

function parseMatrix(matrixStr: string | null): number[] | null {
  if (!matrixStr) return null;
  const nums = matrixStr.trim().split(/\s+/).map(Number);
  return nums.length === 20 && nums.every((n) => Number.isFinite(n)) ? nums : null;
}

export function simulateCvdHex(hex: string, mode: ColorBlindnessMode): string {
  const safe = normalizeHex(hex) ?? '#6750A4';
  if (mode === 'normal') return safe;
  const preset = COLOR_BLINDNESS_PRESETS.find((p) => p.id === mode);
  const m = parseMatrix(preset?.matrix ?? null);
  if (!m) return safe;

  const [r, g, b] = hexToRgb(safe);
  const nr = m[0] * r + m[1] * g + m[2] * b + m[3] * 255 + m[4] * 255;
  const ng = m[5] * r + m[6] * g + m[7] * b + m[8] * 255 + m[9] * 255;
  const nb = m[10] * r + m[11] * g + m[12] * b + m[13] * 255 + m[14] * 255;

  return rgbToHex(nr, ng, nb);
}

/**
 * Redmean weighted Euclidean RGB distance (0..765). Good fast perceptual check
 * for whether two theme accents collapse into similar hues under CVD.
 */
export function computePerceptualColorDistance(hexA: string, hexB: string): number {
  const [ar, ag, ab] = hexToRgb(normalizeHex(hexA) ?? '#000000');
  const [br, bg, bb] = hexToRgb(normalizeHex(hexB) ?? '#000000');
  const rMean = (ar + br) / 2;
  const dr = ar - br;
  const dg = ag - bg;
  const db = ab - bb;
  return Math.round(
    Math.sqrt(
      (2 + rMean / 256) * dr * dr +
        4 * dg * dg +
        (2 + (255 - rMean) / 256) * db * db,
    ),
  );
}

export interface CvdPairWarning {
  pairLabel: string;
  simulatedA: string;
  simulatedB: string;
  distance: number;
  severity: 'ok' | 'close' | 'blend';
}

export interface CvdSimulationReport {
  mode: ColorBlindnessMode;
  label: string;
  shortLabel: string;
  description: string;
  primarySim: string;
  onPrimarySim: string;
  secondarySim: string;
  tertiarySim: string;
  errorSim: string;
  surfaceSim: string;
  onSurfaceSim: string;
  primaryContainerSim: string;
  onPrimaryContainerSim: string;
  primaryTextContrast: number;
  surfaceTextContrast: number;
  warnings: CvdPairWarning[];
  issueCount: number;
}

export function buildCvdSimulationReports(scheme: M3ColorScheme): CvdSimulationReport[] {
  const accentPairs: { label: string; a: string; b: string }[] = [
    { label: 'Primary vs Error', a: scheme.primary, b: scheme.error },
    { label: 'Primary vs Secondary', a: scheme.primary, b: scheme.secondary },
    { label: 'Secondary vs Tertiary', a: scheme.secondary, b: scheme.tertiary },
    { label: 'Tertiary vs Error', a: scheme.tertiary, b: scheme.error },
  ];

  return COLOR_BLINDNESS_PRESETS.map((preset) => {
    const warnings: CvdPairWarning[] = accentPairs.map((pair) => {
      const simA = simulateCvdHex(pair.a, preset.id);
      const simB = simulateCvdHex(pair.b, preset.id);
      const distance = computePerceptualColorDistance(simA, simB);
      const severity: CvdPairWarning['severity'] =
        distance < 55 ? 'blend' : distance < 95 ? 'close' : 'ok';
      return {
        pairLabel: pair.label,
        simulatedA: simA,
        simulatedB: simB,
        distance,
        severity,
      };
    });

    const primarySim = simulateCvdHex(scheme.primary, preset.id);
    const onPrimarySim = simulateCvdHex(scheme.onPrimary, preset.id);
    const surfaceSim = simulateCvdHex(scheme.surface, preset.id);
    const onSurfaceSim = simulateCvdHex(scheme.onSurface, preset.id);

    const primaryTextContrast = Number(getContrastRatio(primarySim, onPrimarySim).toFixed(2));
    const surfaceTextContrast = Number(getContrastRatio(surfaceSim, onSurfaceSim).toFixed(2));
    const issueCount =
      warnings.filter((w) => w.severity !== 'ok').length +
      (primaryTextContrast < 4.5 ? 1 : 0);

    return {
      mode: preset.id,
      label: preset.label,
      shortLabel: preset.shortLabel,
      description: preset.description,
      primarySim,
      onPrimarySim,
      secondarySim: simulateCvdHex(scheme.secondary, preset.id),
      tertiarySim: simulateCvdHex(scheme.tertiary, preset.id),
      errorSim: simulateCvdHex(scheme.error, preset.id),
      surfaceSim,
      onSurfaceSim,
      primaryContainerSim: simulateCvdHex(scheme.primaryContainer, preset.id),
      onPrimaryContainerSim: simulateCvdHex(scheme.onPrimaryContainer, preset.id),
      primaryTextContrast,
      surfaceTextContrast,
      warnings,
      issueCount,
    };
  });
}

/* -------------------------------------------------------------------------- */
/* 2. Always-On Display (AOD) & Lock Screen Clock Studio                      */
/* -------------------------------------------------------------------------- */

export type AodClockStyle = 'stacked' | 'radial' | 'minimal';

export interface AodMetrics {
  litPixelPercent: number;
  estimatedDrainPctPerHour: number;
  burnInRisk: 'Low' | 'Moderate' | 'Elevated';
  pixelShiftRecommendedDp: number;
}

export function estimateAodMetrics(opts: {
  style: AodClockStyle;
  brightnessPercent: number;
  showDatePill: boolean;
  showShortcuts: boolean;
  showBatteryRing: boolean;
}): AodMetrics {
  const baseArea = opts.style === 'stacked' ? 4.8 : opts.style === 'radial' ? 6.2 : 2.3;
  const extras =
    (opts.showDatePill ? 1.4 : 0) +
    (opts.showShortcuts ? 0.9 : 0) +
    (opts.showBatteryRing ? 1.1 : 0);
  const b = Math.max(15, Math.min(100, opts.brightnessPercent));
  const litPixelPercent = Number(((baseArea + extras) * (0.45 + (b / 100) * 0.55)).toFixed(1));
  const estimatedDrainPctPerHour = Number((0.28 + litPixelPercent * 0.085).toFixed(2));
  const burnInRisk: AodMetrics['burnInRisk'] =
    litPixelPercent <= 4.5 && b <= 65
      ? 'Low'
      : litPixelPercent <= 7.5 && b <= 85
        ? 'Moderate'
        : 'Elevated';
  const pixelShiftRecommendedDp = burnInRisk === 'Elevated' ? 8 : burnInRisk === 'Moderate' ? 5 : 3;
  return {
    litPixelPercent,
    estimatedDrainPctPerHour,
    burnInRisk,
    pixelShiftRecommendedDp,
  };
}

export function buildAodClockComposeKt(opts: {
  style: AodClockStyle;
  accentHex: string;
  brightnessPercent: number;
  showDatePill: boolean;
  showShortcuts: boolean;
  packageName?: string;
}): string {
  const pkg = opts.packageName?.trim() || 'com.example.studio';
  const accent = normalizeHex(opts.accentHex) ?? '#D0BCFF';
  const alpha = (Math.max(15, Math.min(100, opts.brightnessPercent)) / 100).toFixed(2);
  const layoutBlock =
    opts.style === 'stacked'
      ? `        Text("09", fontSize = 84.sp, lineHeight = 80.sp, color = accent)\n        Text("41", fontSize = 84.sp, lineHeight = 80.sp, color = accent.copy(alpha = 0.85f))`
      : opts.style === 'radial'
        ? `        // Draw 12-tick radial OLED ring around 09:41\n        Text("09:41", fontSize = 44.sp, color = accent)`
        : `        Text("09:41", fontSize = 54.sp, fontWeight = FontWeight.Light, color = accent)`;

  return `package ${pkg}.aod

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun StudioAodLockClock(pixelShiftOffsetDp: Int = 3) {
    val accent = Color(0xFF${accent.slice(1)}).copy(alpha = ${alpha}f)
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Black)
            .padding(top = (96 + pixelShiftOffsetDp).dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
${layoutBlock}${opts.showDatePill ? `\n        Spacer(Modifier.height(12.dp))\n        Text("TUE · DEC 22  68°", fontSize = 13.sp, color = Color.White.copy(alpha = 0.65f))` : ''}${opts.showShortcuts ? `\n        // Bottom lock shortcuts: Flashlight & Camera` : ''}
    }
}
`;
}

/* -------------------------------------------------------------------------- */
/* 3. Custom Keyboard (Gboard-Style) Themer                                   */
/* -------------------------------------------------------------------------- */

export type KeyboardKeyShape = 'pill' | 'rounded' | 'sharp';

export interface KeyboardThemeConfig {
  name: string;
  keyShape: KeyboardKeyShape;
  showBorders: boolean;
  showSuggestionStrip: boolean;
  boardBackgroundHex: string;
  keyBackgroundHex: string;
  keyTextHex: string;
  accentKeyHex: string;
  onAccentKeyHex: string;
  spacebarHex: string;
  pressGlowAlpha: number;
}

export function buildKeyboardThemeJson(config: KeyboardThemeConfig): string {
  const radiusDp = config.keyShape === 'pill' ? 20 : config.keyShape === 'rounded' ? 9 : 2;
  return JSON.stringify(
    {
      schema: 'studio-keyboard-theme/v1',
      name: config.name.trim() || 'Material You Keyboard',
      geometry: {
        keyShape: config.keyShape,
        cornerRadiusDp: radiusDp,
        keyBorders: config.showBorders,
        suggestionStrip: config.showSuggestionStrip,
      },
      colors: {
        boardBackground: normalizeHex(config.boardBackgroundHex) ?? '#141218',
        keySurface: normalizeHex(config.keyBackgroundHex) ?? '#2B2930',
        keyLabel: normalizeHex(config.keyTextHex) ?? '#E6E0E9',
        actionAccent: normalizeHex(config.accentKeyHex) ?? '#D0BCFF',
        onActionAccent: normalizeHex(config.onAccentKeyHex) ?? '#381E72',
        spacebarSurface: normalizeHex(config.spacebarHex) ?? '#36343B',
      },
      interaction: {
        pressGlowAlpha: Number(Math.max(0.08, Math.min(0.6, config.pressGlowAlpha)).toFixed(2)),
      },
    },
    null,
    2,
  );
}

/* -------------------------------------------------------------------------- */
/* 4. System Overlay Styler (Volume, Charging & Media Pill)                   */
/* -------------------------------------------------------------------------- */

export type VolumeOverlayOrientation = 'vertical' | 'pill';

export function buildSystemOverlayComposeKt(opts: {
  volumeOrientation: VolumeOverlayOrientation;
  volumePercent: number;
  batteryPercent: number;
  primaryHex: string;
  containerHex: string;
  onContainerHex: string;
  packageName?: string;
}): string {
  const pkg = opts.packageName?.trim() || 'com.example.studio';
  const primary = normalizeHex(opts.primaryHex) ?? '#6750A4';
  const container = normalizeHex(opts.containerHex) ?? '#EADDFF';
  const onContainer = normalizeHex(opts.onContainerHex) ?? '#21005D';
  const vol = Math.max(0, Math.min(100, Math.round(opts.volumePercent)));
  const bat = Math.max(0, Math.min(100, Math.round(opts.batteryPercent)));

  return `package ${pkg}.overlays

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

object StudioSystemOverlayTokens {
    val VolumeStyle = "${opts.volumeOrientation}"
    val DefaultVolumeLevel = ${vol}
    val SampleBatteryPercent = ${bat}

    val ActiveTrack = Color(0xFF${primary.slice(1)})
    val OverlayContainer = Color(0xFF${container.slice(1)})
    val OverlayContent = Color(0xFF${onContainer.slice(1)})

    val VolumeTrackWidth = ${opts.volumeOrientation === 'vertical' ? '52.dp' : '220.dp'}
    val VolumeCornerRadius = 28.dp
    val ChargingRingStroke = 8.dp
    val MediaPillRadius = 24.dp
}
`;
}

/* -------------------------------------------------------------------------- */
/* 5. Photo Wallpaper Crop Region Extractor Helpers                           */
/* -------------------------------------------------------------------------- */

export type CropRegionId = 'full' | 'upper' | 'center' | 'lower';

export interface CropRegionPreset {
  id: CropRegionId;
  label: string;
  hint: string;
  xRatio: number;
  yRatio: number;
  wRatio: number;
  hRatio: number;
}

export const CROP_REGION_PRESETS: CropRegionPreset[] = [
  { id: 'full', label: 'Full Frame', hint: 'Whole wallpaper average', xRatio: 0, yRatio: 0, wRatio: 1, hRatio: 1 },
  { id: 'upper', label: 'Upper Sky', hint: 'Top 45% behind status bar & clock', xRatio: 0.08, yRatio: 0.02, wRatio: 0.84, hRatio: 0.45 },
  { id: 'center', label: 'Center Focal', hint: 'Middle subject zone', xRatio: 0.18, yRatio: 0.24, wRatio: 0.64, hRatio: 0.52 },
  { id: 'lower', label: 'Lower Ground', hint: 'Bottom 45% behind dock & widgets', xRatio: 0.08, yRatio: 0.53, wRatio: 0.84, hRatio: 0.45 },
];

export function computeCropPixelRect(
  regionId: CropRegionId,
  width: number,
  height: number,
  zoom = 1,
): { sx: number; sy: number; sw: number; sh: number } {
  const safeW = Math.max(1, Math.round(width));
  const safeH = Math.max(1, Math.round(height));
  const preset = CROP_REGION_PRESETS.find((p) => p.id === regionId) ?? CROP_REGION_PRESETS[0];
  const z = Math.max(1, Math.min(2.5, zoom));

  const baseW = safeW * preset.wRatio;
  const baseH = safeH * preset.hRatio;
  const cx = safeW * preset.xRatio + baseW / 2;
  const cy = safeH * preset.yRatio + baseH / 2;

  const sw = Math.max(1, Math.round(baseW / z));
  const sh = Math.max(1, Math.round(baseH / z));
  const sx = Math.max(0, Math.min(safeW - sw, Math.round(cx - sw / 2)));
  const sy = Math.max(0, Math.min(safeH - sh, Math.round(cy - sh / 2)));
  return { sx, sy, sw, sh };
}

/* -------------------------------------------------------------------------- */
/* 6. Printable Theme Spec Sheet Deck (Standalone HTML Export)                */
/* -------------------------------------------------------------------------- */

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function generatePrintableSpecDeckHtml(opts: {
  title: string;
  subtitle: string;
  seedHex: string;
  isDark: boolean;
  fontDisplay: string;
  fontBody: string;
  shapeStyle: string;
  packageName: string;
  scheme: M3ColorScheme;
  iconLabels: string[];
}): string {
  const safeTitle = escapeHtml(opts.title.trim() || 'Android Theme Spec Sheet');
  const safeSubtitle = escapeHtml(opts.subtitle.trim() || 'Generated Material You design system deck');
  const safePkg = escapeHtml(opts.packageName.trim() || 'com.example.studio');
  const roles: { name: string; bg: string; fg: string }[] = [
    { name: 'Primary', bg: opts.scheme.primary, fg: opts.scheme.onPrimary },
    { name: 'Primary Container', bg: opts.scheme.primaryContainer, fg: opts.scheme.onPrimaryContainer },
    { name: 'Secondary', bg: opts.scheme.secondary, fg: opts.scheme.onSecondary },
    { name: 'Secondary Container', bg: opts.scheme.secondaryContainer, fg: opts.scheme.onSecondaryContainer },
    { name: 'Tertiary', bg: opts.scheme.tertiary, fg: opts.scheme.onTertiary },
    { name: 'Surface', bg: opts.scheme.surface, fg: opts.scheme.onSurface },
    { name: 'Surface Container', bg: opts.scheme.surfaceContainer, fg: opts.scheme.onSurface },
    { name: 'Error', bg: opts.scheme.error, fg: opts.scheme.onError },
  ];

  const swatchCards = roles
    .map((r) => {
      const ratio = getContrastRatio(r.bg, r.fg).toFixed(2);
      return `<div class="swatch" style="background:${r.bg};color:${r.fg}">
        <div class="swatch-name">${escapeHtml(r.name)}</div>
        <div class="swatch-meta">${r.bg.toUpperCase()} · ${ratio}:1</div>
      </div>`;
    })
    .join('\n');

  const iconPills = opts.iconLabels
    .slice(0, 16)
    .map(
      (label) =>
        `<div class="icon-chip" style="background:${opts.scheme.secondaryContainer};color:${opts.scheme.onSecondaryContainer}">${escapeHtml(label)}</div>`,
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${safeTitle} — Theme Spec Sheet</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;padding:32px;font-family:system-ui,-apple-system,sans-serif;background:#f7f7f9;color:#141218}
  .page{max-width:960px;margin:0 auto;background:#fff;border-radius:20px;padding:36px;border:1px solid #e4e4e7}
  header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid #e4e4e7;padding-bottom:20px;margin-bottom:24px;gap:16px}
  h1{margin:0;font-size:28px;letter-spacing:-0.02em}
  .sub{margin:6px 0 0;color:#52525b;font-size:14px}
  .meta{font-family:ui-monospace,monospace;font-size:12px;color:#3f3f46;text-align:right;line-height:1.6}
  h2{font-size:13px;text-transform:uppercase;letter-spacing:0.08em;color:#71717a;margin:28px 0 12px}
  .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
  .swatch{border-radius:14px;padding:16px 14px;border:1px solid rgba(0,0,0,0.08);min-height:84px;display:flex;flex-direction:column;justify-content:space-between}
  .swatch-name{font-weight:600;font-size:13px}
  .swatch-meta{font-family:ui-monospace,monospace;font-size:11px;opacity:0.88}
  .type-row{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px dashed #e4e4e7;padding:10px 0}
  .widgets{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
  .w-card{border-radius:18px;padding:18px;border:1px solid rgba(0,0,0,0.08)}
  .icon-grid{display:grid;grid-template-columns:repeat(8,1fr);gap:8px}
  .icon-chip{border-radius:12px;padding:10px 6px;font-size:11px;font-weight:600;text-align:center}
  @media print{body{background:#fff;padding:0}.page{border:none;border-radius:0;padding:16px}}
</style>
</head>
<body>
  <div class="page">
    <header>
      <div>
        <h1>${safeTitle}</h1>
        <p class="sub">${safeSubtitle}</p>
      </div>
      <div class="meta">
        Seed: ${escapeHtml(opts.seedHex.toUpperCase())}<br/>
        Mode: ${opts.isDark ? 'Dark' : 'Light'} · Shape: ${escapeHtml(opts.shapeStyle)}<br/>
        Package: ${safePkg}
      </div>
    </header>
    <h2>Color Roles &amp; WCAG Contrast</h2>
    <div class="grid">${swatchCards}</div>
    <h2>Typography Scale</h2>
    <div class="type-row"><span style="font-size:32px;font-weight:700">Display · ${escapeHtml(opts.fontDisplay)}</span><span class="meta">57 / 64 sp</span></div>
    <div class="type-row"><span style="font-size:20px;font-weight:600">Headline · Section Headers</span><span class="meta">28 / 34 sp</span></div>
    <div class="type-row"><span style="font-size:15px">Body · ${escapeHtml(opts.fontBody)} readable mobile prose copy.</span><span class="meta">16 / 24 sp</span></div>
    <h2>Widget &amp; Surface Preview</h2>
    <div class="widgets">
      <div class="w-card" style="background:${opts.scheme.primaryContainer};color:${opts.scheme.onPrimaryContainer}">
        <div style="font-size:11px;opacity:.75;font-weight:600">WEATHER</div>
        <div style="font-size:28px;font-weight:700;margin-top:4px">68° Sunny</div>
      </div>
      <div class="w-card" style="background:${opts.scheme.secondaryContainer};color:${opts.scheme.onSecondaryContainer}">
        <div style="font-size:11px;opacity:.75;font-weight:600">DAILY WALK</div>
        <div style="font-size:28px;font-weight:700;margin-top:4px">7,420</div>
      </div>
      <div class="w-card" style="background:${opts.scheme.tertiaryContainer};color:${opts.scheme.onTertiaryContainer}">
        <div style="font-size:11px;opacity:.75;font-weight:600">HYDRATION</div>
        <div style="font-size:28px;font-weight:700;margin-top:4px">1.8 L</div>
      </div>
    </div>
    <h2>Themed Icon Pack (${Math.min(16, opts.iconLabels.length)} Icons)</h2>
    <div class="icon-grid">${iconPills}</div>
  </div>
</body>
</html>`;
}
