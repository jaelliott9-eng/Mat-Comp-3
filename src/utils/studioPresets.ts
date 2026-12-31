import { AndroidClockAndSystemConfig, sanitizeAndroidConfig } from './androidCustomizer';
import { GradleSetupConfig } from './androidDevTools';
import { ContrastLevel, ShapeStyle, normalizeHex } from './m3Color';
import { MaterialYouWidgetConfig } from './materialYouGrid';

export type StudioFontFamilyId =
  | 'plus-jakarta'
  | 'dm-sans'
  | 'outfit'
  | 'space-grotesk'
  | 'nunito'
  | 'fraunces'
  | 'playfair'
  | 'bebas-neue'
  | 'jetbrains-mono'
  | 'fira-code'
  | 'custom';

export type MotionPresetId = 'expressive' | 'standard' | 'snappy';

export interface TypographyMotionConfig {
  displayFont: StudioFontFamilyId;
  bodyFont: StudioFontFamilyId;
  labelFont: StudioFontFamilyId;
  clockFont: StudioFontFamilyId;
  widgetFont: StudioFontFamilyId;
  monoFont: StudioFontFamilyId;
  customFontName: string;
  typeScale: number;
  letterSpacingSp: number;
  motionPreset: MotionPresetId;
}

export interface FontFamilyOption {
  id: StudioFontFamilyId;
  label: string;
  cssClass: string;
  cssStack: string;
  composeFontFamily: string;
  specimenTag: string;
}

export const STUDIO_FONT_OPTIONS: FontFamilyOption[] = [
  {
    id: 'plus-jakarta',
    label: 'Plus Jakarta Sans',
    cssClass: 'font-display',
    cssStack: '"Plus Jakarta Sans", system-ui, sans-serif',
    composeFontFamily: 'FontFamily.SansSerif',
    specimenTag: 'Geometric Display',
  },
  {
    id: 'dm-sans',
    label: 'DM Sans',
    cssClass: 'font-sans',
    cssStack: '"DM Sans", system-ui, sans-serif',
    composeFontFamily: 'FontFamily.SansSerif',
    specimenTag: 'Humanist Clean',
  },
  {
    id: 'outfit',
    label: 'Outfit',
    cssClass: 'font-sans',
    cssStack: '"Outfit", system-ui, sans-serif',
    composeFontFamily: 'FontFamily.SansSerif',
    specimenTag: 'Pixel Expressive',
  },
  {
    id: 'space-grotesk',
    label: 'Space Grotesk',
    cssClass: 'font-display',
    cssStack: '"Space Grotesk", system-ui, sans-serif',
    composeFontFamily: 'FontFamily.SansSerif',
    specimenTag: 'Tech Grotesque',
  },
  {
    id: 'nunito',
    label: 'Nunito',
    cssClass: 'font-sans',
    cssStack: '"Nunito", system-ui, sans-serif',
    composeFontFamily: 'FontFamily.SansSerif',
    specimenTag: 'Soft Rounded',
  },
  {
    id: 'fraunces',
    label: 'Fraunces Serif',
    cssClass: 'font-serif',
    cssStack: '"Fraunces", Georgia, serif',
    composeFontFamily: 'FontFamily.Serif',
    specimenTag: 'Editorial Print',
  },
  {
    id: 'playfair',
    label: 'Playfair Display',
    cssClass: 'font-serif',
    cssStack: '"Playfair Display", Georgia, serif',
    composeFontFamily: 'FontFamily.Serif',
    specimenTag: 'High-Contrast Serif',
  },
  {
    id: 'bebas-neue',
    label: 'Bebas Neue',
    cssClass: 'font-display',
    cssStack: '"Bebas Neue", Impact, sans-serif',
    composeFontFamily: 'FontFamily.SansSerif',
    specimenTag: 'Tall Condensed',
  },
  {
    id: 'jetbrains-mono',
    label: 'JetBrains Mono',
    cssClass: 'font-mono',
    cssStack: '"JetBrains Mono", ui-monospace, monospace',
    composeFontFamily: 'FontFamily.Monospace',
    specimenTag: 'Technical Mono',
  },
  {
    id: 'fira-code',
    label: 'Fira Code',
    cssClass: 'font-mono',
    cssStack: '"Fira Code", ui-monospace, monospace',
    composeFontFamily: 'FontFamily.Monospace',
    specimenTag: 'Ligature Mono',
  },
  {
    id: 'custom',
    label: 'Custom Font',
    cssClass: 'font-sans',
    cssStack: '"DM Sans", system-ui, sans-serif',
    composeFontFamily: 'FontFamily.Default',
    specimenTag: 'User Font',
  },
];

export function resolveFontOption(id: StudioFontFamilyId | string | undefined): FontFamilyOption {
  return STUDIO_FONT_OPTIONS.find((f) => f.id === id) ?? STUDIO_FONT_OPTIONS[0];
}

export function resolveFontStack(
  fontId: StudioFontFamilyId | undefined,
  customFontName?: string,
): string {
  if (fontId === 'custom') {
    const clean = (customFontName ?? '').replace(/["';{}<>]/g, '').trim();
    if (clean) {
      return `"${clean}", "Plus Jakarta Sans", system-ui, sans-serif`;
    }
  }
  return resolveFontOption(fontId).cssStack;
}

export interface MotionPresetMeta {
  id: MotionPresetId;
  label: string;
  dampingRatioKotlin: string;
  stiffnessKotlin: string;
  durationMs: number;
  cubicBezierCss: string;
  description: string;
}

export const MOTION_PRESETS: MotionPresetMeta[] = [
  {
    id: 'expressive',
    label: 'Expressive Spring',
    dampingRatioKotlin: 'Spring.DampingRatioLowBouncy',
    stiffnessKotlin: 'Spring.StiffnessMediumLow',
    durationMs: 420,
    cubicBezierCss: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    description: 'Playful overshoot for Android 16 Material 3 Expressive cards and FABs.',
  },
  {
    id: 'standard',
    label: 'Standard Fluid',
    dampingRatioKotlin: 'Spring.DampingRatioNoBouncy',
    stiffnessKotlin: 'Spring.StiffnessMedium',
    durationMs: 300,
    cubicBezierCss: 'cubic-bezier(0.2, 0, 0, 1)',
    description: 'Balanced M3 emphasized decelerate curve for navigation and sheets.',
  },
  {
    id: 'snappy',
    label: 'Snappy Crisp',
    dampingRatioKotlin: 'Spring.DampingRatioNoBouncy',
    stiffnessKotlin: 'Spring.StiffnessHigh',
    durationMs: 180,
    cubicBezierCss: 'cubic-bezier(0.05, 0.7, 0.1, 1)',
    description: 'Low-latency response for switches, tiles, and compact toggles.',
  },
];

export function createDefaultTypographyMotionConfig(): TypographyMotionConfig {
  return {
    displayFont: 'plus-jakarta',
    bodyFont: 'dm-sans',
    labelFont: 'outfit',
    clockFont: 'space-grotesk',
    widgetFont: 'dm-sans',
    monoFont: 'jetbrains-mono',
    customFontName: 'Inter',
    typeScale: 1.0,
    letterSpacingSp: 0,
    motionPreset: 'expressive',
  };
}

function sanitizeFontId(
  candidate: unknown,
  fallback: StudioFontFamilyId,
): StudioFontFamilyId {
  return STUDIO_FONT_OPTIONS.some((f) => f.id === candidate)
    ? (candidate as StudioFontFamilyId)
    : fallback;
}

export function sanitizeTypographyMotionConfig(
  raw: Partial<TypographyMotionConfig> | null | undefined,
): TypographyMotionConfig {
  const base = createDefaultTypographyMotionConfig();
  if (!raw || typeof raw !== 'object') return base;
  const scale = Number(raw.typeScale ?? base.typeScale);
  const tracking = Number(raw.letterSpacingSp ?? base.letterSpacingSp);
  const customFont =
    typeof raw.customFontName === 'string' && raw.customFontName.trim()
      ? raw.customFontName.replace(/["';{}<>]/g, '').trim().slice(0, 48)
      : base.customFontName;

  return {
    displayFont: sanitizeFontId(raw.displayFont, base.displayFont),
    bodyFont: sanitizeFontId(raw.bodyFont, base.bodyFont),
    labelFont: sanitizeFontId(raw.labelFont, base.labelFont),
    clockFont: sanitizeFontId(raw.clockFont, base.clockFont),
    widgetFont: sanitizeFontId(raw.widgetFont, base.widgetFont),
    monoFont: sanitizeFontId(raw.monoFont, base.monoFont),
    customFontName: customFont,
    typeScale: Number.isFinite(scale) ? Math.min(1.25, Math.max(0.85, scale)) : base.typeScale,
    letterSpacingSp: Number.isFinite(tracking)
      ? Math.min(1.5, Math.max(-0.5, tracking))
      : base.letterSpacingSp,
    motionPreset: MOTION_PRESETS.some((m) => m.id === raw.motionPreset)
      ? (raw.motionPreset as MotionPresetId)
      : base.motionPreset,
  };
}

export function generateDynamicTypeKt(
  config: TypographyMotionConfig,
  packageName = 'com.studio.m3.theme',
): string {
  const displayOpt = resolveFontOption(config.displayFont);
  const bodyOpt = resolveFontOption(config.bodyFont);
  const labelOpt = resolveFontOption(config.labelFont);
  const clockOpt = resolveFontOption(config.clockFont);
  const widgetOpt = resolveFontOption(config.widgetFont);
  const monoOpt = resolveFontOption(config.monoFont);

  const labelFor = (opt: FontFamilyOption) =>
    opt.id === 'custom' ? `Custom(${config.customFontName || 'Sans'})` : opt.label;

  const s = (sp: number) => Math.round(sp * config.typeScale);
  const tracking = config.letterSpacingSp.toFixed(2);

  return `package ${packageName}

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

// Display: ${labelFor(displayOpt)} · Body: ${labelFor(bodyOpt)} · Labels: ${labelFor(labelOpt)}
// Clock: ${labelFor(clockOpt)} · Widgets: ${labelFor(widgetOpt)} · Mono: ${labelFor(monoOpt)}
// Scale: ${config.typeScale.toFixed(2)}x
object StudioFontRoles {
    val Display = ${displayOpt.composeFontFamily}
    val Body = ${bodyOpt.composeFontFamily}
    val Label = ${labelOpt.composeFontFamily}
    val Clock = ${clockOpt.composeFontFamily}
    val Widget = ${widgetOpt.composeFontFamily}
    val Mono = ${monoOpt.composeFontFamily}
}

val StudioTypography = Typography(
    displayLarge = TextStyle(fontFamily = StudioFontRoles.Display, fontWeight = FontWeight.Normal, fontSize = ${s(57)}.sp, lineHeight = ${s(64)}.sp, letterSpacing = (${tracking}).sp),
    headlineLarge = TextStyle(fontFamily = StudioFontRoles.Display, fontWeight = FontWeight.SemiBold, fontSize = ${s(32)}.sp, lineHeight = ${s(40)}.sp, letterSpacing = (${tracking}).sp),
    titleLarge = TextStyle(fontFamily = StudioFontRoles.Display, fontWeight = FontWeight.SemiBold, fontSize = ${s(22)}.sp, lineHeight = ${s(28)}.sp),
    bodyLarge = TextStyle(fontFamily = StudioFontRoles.Body, fontWeight = FontWeight.Normal, fontSize = ${s(16)}.sp, lineHeight = ${s(24)}.sp, letterSpacing = (${tracking}).sp),
    bodyMedium = TextStyle(fontFamily = StudioFontRoles.Body, fontWeight = FontWeight.Normal, fontSize = ${s(14)}.sp, lineHeight = ${s(20)}.sp),
    labelLarge = TextStyle(fontFamily = StudioFontRoles.Label, fontWeight = FontWeight.Medium, fontSize = ${s(14)}.sp, lineHeight = ${s(20)}.sp),
)`;
}

export function generateMotionTokensKt(
  config: TypographyMotionConfig,
  packageName = 'com.studio.m3.theme',
): string {
  const preset = MOTION_PRESETS.find((m) => m.id === config.motionPreset) ?? MOTION_PRESETS[0];
  return `package ${packageName}

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.ui.unit.IntOffset

// Active Motion Profile: ${preset.label}
object StudioMotionTokens {
    const val DurationMs: Int = ${preset.durationMs}

    fun <T> defaultSpring() = spring<T>(
        dampingRatio = ${preset.dampingRatioKotlin},
        stiffness = ${preset.stiffnessKotlin},
    )

    fun spatialOffsetSpring() = spring<IntOffset>(
        dampingRatio = ${preset.dampingRatioKotlin},
        stiffness = ${preset.stiffnessKotlin},
    )

    fun <T> emphasizedTween() = tween<T>(durationMillis = DurationMs)
}`;
}

export interface StudioSavedPreset {
  id: string;
  name: string;
  updatedAt: string;
  seedHex: string;
  isDark: boolean;
  shapeStyle: ShapeStyle;
  contrastLevel: ContrastLevel;
  androidConfig: AndroidClockAndSystemConfig;
  typographyConfig: TypographyMotionConfig;
  gridWidgets?: MaterialYouWidgetConfig[];
  gradleConfig?: GradleSetupConfig;
}

export function serializeStudioPresetBundle(preset: StudioSavedPreset): string {
  return JSON.stringify(preset, null, 2);
}

export function parseStudioPresetBundle(rawJson: string): StudioSavedPreset | null {
  try {
    const obj = JSON.parse(rawJson) as Partial<StudioSavedPreset>;
    if (!obj || typeof obj !== 'object') return null;
    const normSeed = typeof obj.seedHex === 'string' ? normalizeHex(obj.seedHex) : null;
    if (!normSeed) return null;

    const validShape: ShapeStyle =
      obj.shapeStyle === 'sharp' || obj.shapeStyle === 'rounded' ? obj.shapeStyle : 'standard';
    const validContrast: ContrastLevel =
      obj.contrastLevel === 'medium' || obj.contrastLevel === 'high' ? obj.contrastLevel : 'standard';

    return {
      id: typeof obj.id === 'string' && obj.id ? obj.id : `preset-${Date.now()}`,
      name:
        typeof obj.name === 'string' && obj.name.trim()
          ? obj.name.trim().slice(0, 40)
          : 'Imported Studio Preset',
      updatedAt:
        typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
      seedHex: normSeed,
      isDark: Boolean(obj.isDark),
      shapeStyle: validShape,
      contrastLevel: validContrast,
      androidConfig: sanitizeAndroidConfig(obj.androidConfig),
      typographyConfig: sanitizeTypographyMotionConfig(obj.typographyConfig),
      gridWidgets: Array.isArray(obj.gridWidgets) ? obj.gridWidgets : undefined,
      gradleConfig: obj.gradleConfig,
    };
  } catch {
    return null;
  }
}
