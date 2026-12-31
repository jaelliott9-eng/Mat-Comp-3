export type ShapeStyle = 'sharp' | 'standard' | 'rounded';
export type ContrastLevel = 'standard' | 'medium' | 'high';

export interface SeedPreset {
  id: string;
  name: string;
  hex: string;
}

export const SEED_PRESETS: SeedPreset[] = [
  { id: 'iris', name: 'Baseline Iris', hex: '#6750A4' },
  { id: 'sage', name: 'Botanical Sage', hex: '#386A20' },
  { id: 'cobalt', name: 'Cobalt Ocean', hex: '#0061A4' },
  { id: 'terracotta', name: 'Terracotta Clay', hex: '#9C4146' },
  { id: 'ochre', name: 'Amber Ochre', hex: '#825500' },
  { id: 'plum', name: 'Deep Plum', hex: '#7C4B76' },
];

export interface M3ColorScheme {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;
  surface: string;
  onSurface: string;
  surfaceVariant: string;
  onSurfaceVariant: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  outline: string;
  outlineVariant: string;
  inverseSurface: string;
  inverseOnSurface: string;
  inversePrimary: string;
}

export interface M3ThemeBundle {
  seedHex: string;
  contrastLevel: ContrastLevel;
  amoledBlack?: boolean;
  light: M3ColorScheme;
  dark: M3ColorScheme;
}

export interface ShapeTokens {
  extraSmall: string;
  small: string;
  medium: string;
  large: string;
  extraLarge: string;
}

export function getShapeTokens(style: ShapeStyle): ShapeTokens {
  switch (style) {
    case 'sharp':
      return {
        extraSmall: '2px',
        small: '4px',
        medium: '6px',
        large: '8px',
        extraLarge: '12px',
      };
    case 'rounded':
      return {
        extraSmall: '8px',
        small: '12px',
        medium: '18px',
        large: '24px',
        extraLarge: '32px',
      };
    case 'standard':
    default:
      return {
        extraSmall: '4px',
        small: '8px',
        medium: '12px',
        large: '16px',
        extraLarge: '28px',
      };
  }
}

export function normalizeHex(input: string): string | null {
  const clean = input.trim().replace(/^#/, '');
  if (/^[0-9A-Fa-f]{3}$/.test(clean)) {
    const expanded = clean
      .split('')
      .map((ch) => ch + ch)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  if (/^[0-9A-Fa-f]{6}$/.test(clean)) {
    return `#${clean.toUpperCase()}`;
  }
  return null;
}

export function hexToRgb(hex: string): [number, number, number] {
  const norm = normalizeHex(hex) ?? '#6750A4';
  const raw = norm.slice(1);
  return [
    parseInt(raw.slice(0, 2), 16),
    parseInt(raw.slice(2, 4), 16),
    parseInt(raw.slice(4, 6), 16),
  ];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const [rRaw, gRaw, bRaw] = hexToRgb(hex);
  const r = rRaw / 255;
  const g = gRaw / 255;
  const b = bRaw / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  let h = 0;
  if (delta !== 0) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : (delta / max) * 100;
  const v = max * 100;
  return { h: Math.round(h), s: Math.round(s), v: Math.round(v) };
}

export function hsvToHex(h: number, s: number, v: number): string {
  const hh = ((h % 360) + 360) % 360;
  const ss = Math.max(0, Math.min(100, s)) / 100;
  const vv = Math.max(0, Math.min(100, v)) / 100;
  const c = vv * ss;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = vv - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hh < 60) [r, g, b] = [c, x, 0];
  else if (hh < 120) [r, g, b] = [x, c, 0];
  else if (hh < 180) [r, g, b] = [0, c, x];
  else if (hh < 240) [r, g, b] = [0, x, c];
  else if (hh < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

export function hexToLch(hex: string): { h: number; c: number; l: number } {
  const { h, s, v } = hexToHsv(hex);
  return { h, c: Math.round(s * 0.9), l: Math.round(v * 0.85) };
}

function hslToHex(h: number, sPct: number, lPct: number): string {
  const hh = ((h % 360) + 360) % 360;
  const s = Math.max(0, Math.min(100, sPct)) / 100;
  const l = Math.max(0, Math.min(100, lPct)) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hh < 60) [r, g, b] = [c, x, 0];
  else if (hh < 120) [r, g, b] = [x, c, 0];
  else if (hh < 180) [r, g, b] = [0, c, x];
  else if (hh < 240) [r, g, b] = [0, x, c];
  else if (hh < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const ch = v / 255;
    return ch <= 0.03928 ? ch / 12.92 : Math.pow((ch + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return Math.round(((bright + 0.05) / (dark + 0.05)) * 100) / 100;
}

export function formatContrastBadge(ratio: number): 'AAA' | 'AA' | 'AA Large' | 'Low' {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA Large';
  return 'Low';
}

function pickAccessibleOnColor(bgHex: string, hue: number, sat: number, darkSideL: number, lightSideL: number): string {
  const darkCandidate = hslToHex(hue, Math.min(sat, 45), darkSideL);
  const lightCandidate = hslToHex(hue, Math.min(sat, 35), lightSideL);
  return getContrastRatio(bgHex, darkCandidate) >= getContrastRatio(bgHex, lightCandidate)
    ? darkCandidate
    : lightCandidate;
}

export function generateM3Theme(
  rawSeedHex: string,
  contrastLevel: ContrastLevel = 'standard',
  amoledBlack = false,
): M3ThemeBundle {
  const seedHex = normalizeHex(rawSeedHex) ?? '#6750A4';
  const { h, s } = hexToHsv(seedHex);
  const primaryHue = h;
  const secondaryHue = (h + 24) % 360;
  const tertiaryHue = (h + 150) % 360;
  const baseSat = Math.max(28, Math.min(82, s));

  const boost = contrastLevel === 'high' ? 14 : contrastLevel === 'medium' ? 7 : 0;

  const lightPrimary = hslToHex(primaryHue, baseSat, Math.max(22, 38 - boost));
  const lightPrimaryContainer = hslToHex(primaryHue, Math.min(90, baseSat + 10), Math.min(95, 89 + Math.round(boost / 2)));
  const lightSecondary = hslToHex(secondaryHue, Math.max(18, baseSat * 0.48), Math.max(22, 40 - boost));
  const lightSecondaryContainer = hslToHex(secondaryHue, Math.max(22, baseSat * 0.52), 90);
  const lightTertiary = hslToHex(tertiaryHue, Math.max(24, baseSat * 0.62), Math.max(22, 39 - boost));
  const lightTertiaryContainer = hslToHex(tertiaryHue, Math.max(28, baseSat * 0.65), 90);
  const lightError = hslToHex(4, 72, Math.max(24, 42 - boost));

  const light: M3ColorScheme = {
    primary: lightPrimary,
    onPrimary: pickAccessibleOnColor(lightPrimary, primaryHue, 25, 6, 98),
    primaryContainer: lightPrimaryContainer,
    onPrimaryContainer: pickAccessibleOnColor(lightPrimaryContainer, primaryHue, baseSat, 10, 96),
    secondary: lightSecondary,
    onSecondary: pickAccessibleOnColor(lightSecondary, secondaryHue, 20, 6, 98),
    secondaryContainer: lightSecondaryContainer,
    onSecondaryContainer: pickAccessibleOnColor(lightSecondaryContainer, secondaryHue, 40, 12, 96),
    tertiary: lightTertiary,
    onTertiary: pickAccessibleOnColor(lightTertiary, tertiaryHue, 20, 6, 98),
    tertiaryContainer: lightTertiaryContainer,
    onTertiaryContainer: pickAccessibleOnColor(lightTertiaryContainer, tertiaryHue, 45, 12, 96),
    error: lightError,
    onError: '#FFFFFF',
    errorContainer: '#FFDAD6',
    onErrorContainer: '#410002',
    surface: hslToHex(primaryHue, 14, 98),
    onSurface: hslToHex(primaryHue, 14, Math.max(6, 12 - Math.round(boost / 2))),
    surfaceVariant: hslToHex(primaryHue, 16, 91),
    onSurfaceVariant: hslToHex(primaryHue, 14, Math.max(16, 30 - boost)),
    surfaceContainerLowest: '#FFFFFF',
    surfaceContainerLow: hslToHex(primaryHue, 16, 96),
    surfaceContainer: hslToHex(primaryHue, 16, 94),
    surfaceContainerHigh: hslToHex(primaryHue, 16, 91),
    surfaceContainerHighest: hslToHex(primaryHue, 18, 88),
    outline: hslToHex(primaryHue, 12, Math.max(28, 48 - boost)),
    outlineVariant: hslToHex(primaryHue, 14, Math.max(58, 78 - boost)),
    inverseSurface: hslToHex(primaryHue, 14, 20),
    inverseOnSurface: hslToHex(primaryHue, 12, 95),
    inversePrimary: hslToHex(primaryHue, baseSat, 80),
  };

  const darkPrimary = hslToHex(primaryHue, Math.max(35, baseSat * 0.85), Math.min(88, 78 + Math.round(boost / 2)));
  const darkPrimaryContainer = hslToHex(primaryHue, Math.min(72, baseSat * 0.78), Math.max(18, 28 - Math.round(boost / 2)));
  const darkSecondary = hslToHex(secondaryHue, Math.max(22, baseSat * 0.45), Math.min(88, 78 + Math.round(boost / 2)));
  const darkSecondaryContainer = hslToHex(secondaryHue, Math.max(24, baseSat * 0.45), 26);
  const darkTertiary = hslToHex(tertiaryHue, Math.max(26, baseSat * 0.58), Math.min(88, 78 + Math.round(boost / 2)));
  const darkTertiaryContainer = hslToHex(tertiaryHue, Math.max(28, baseSat * 0.55), 26);
  const darkError = '#FFB4AB';

  const dark: M3ColorScheme = {
    primary: darkPrimary,
    onPrimary: pickAccessibleOnColor(darkPrimary, primaryHue, 40, 12, 98),
    primaryContainer: darkPrimaryContainer,
    onPrimaryContainer: pickAccessibleOnColor(darkPrimaryContainer, primaryHue, 50, 8, 92),
    secondary: darkSecondary,
    onSecondary: pickAccessibleOnColor(darkSecondary, secondaryHue, 30, 12, 98),
    secondaryContainer: darkSecondaryContainer,
    onSecondaryContainer: pickAccessibleOnColor(darkSecondaryContainer, secondaryHue, 35, 10, 92),
    tertiary: darkTertiary,
    onTertiary: pickAccessibleOnColor(darkTertiary, tertiaryHue, 30, 12, 98),
    tertiaryContainer: darkTertiaryContainer,
    onTertiaryContainer: pickAccessibleOnColor(darkTertiaryContainer, tertiaryHue, 40, 10, 92),
    error: darkError,
    onError: '#690005',
    errorContainer: '#93000A',
    onErrorContainer: '#FFDAD6',
    surface: amoledBlack ? '#000000' : hslToHex(primaryHue, 14, 9),
    onSurface: amoledBlack ? '#F8FAFC' : hslToHex(primaryHue, 14, Math.min(98, 90 + Math.round(boost / 2))),
    surfaceVariant: amoledBlack ? '#14141A' : hslToHex(primaryHue, 16, 22),
    onSurfaceVariant: hslToHex(primaryHue, 14, Math.min(92, 76 + boost)),
    surfaceContainerLowest: amoledBlack ? '#000000' : hslToHex(primaryHue, 16, 6),
    surfaceContainerLow: amoledBlack ? '#07070A' : hslToHex(primaryHue, 14, 12),
    surfaceContainer: amoledBlack ? '#0D0D12' : hslToHex(primaryHue, 14, 14),
    surfaceContainerHigh: amoledBlack ? '#14141A' : hslToHex(primaryHue, 14, 18),
    surfaceContainerHighest: amoledBlack ? '#1B1B22' : hslToHex(primaryHue, 16, 22),
    outline: hslToHex(primaryHue, 12, Math.min(78, 58 + boost)),
    outlineVariant: amoledBlack ? '#272730' : hslToHex(primaryHue, 14, Math.min(48, 28 + boost)),
    inverseSurface: hslToHex(primaryHue, 14, 90),
    inverseOnSurface: hslToHex(primaryHue, 14, 18),
    inversePrimary: lightPrimary,
  };

  return { seedHex, contrastLevel, amoledBlack, light, dark };
}

function toKotlinColor(hex: string): string {
  return `Color(0xFF${hex.replace('#', '').toUpperCase()})`;
}

export function generateColorKt(bundle: M3ThemeBundle, packageName = 'com.studio.m3.theme'): string {
  const { light, dark } = bundle;
  return `package ${packageName}

import androidx.compose.ui.graphics.Color

// Seed: ${bundle.seedHex} (${bundle.contrastLevel} contrast)
val md_theme_light_primary = ${toKotlinColor(light.primary)}
val md_theme_light_onPrimary = ${toKotlinColor(light.onPrimary)}
val md_theme_light_primaryContainer = ${toKotlinColor(light.primaryContainer)}
val md_theme_light_onPrimaryContainer = ${toKotlinColor(light.onPrimaryContainer)}
val md_theme_light_secondary = ${toKotlinColor(light.secondary)}
val md_theme_light_onSecondary = ${toKotlinColor(light.onSecondary)}
val md_theme_light_secondaryContainer = ${toKotlinColor(light.secondaryContainer)}
val md_theme_light_onSecondaryContainer = ${toKotlinColor(light.onSecondaryContainer)}
val md_theme_light_tertiary = ${toKotlinColor(light.tertiary)}
val md_theme_light_onTertiary = ${toKotlinColor(light.onTertiary)}
val md_theme_light_tertiaryContainer = ${toKotlinColor(light.tertiaryContainer)}
val md_theme_light_onTertiaryContainer = ${toKotlinColor(light.onTertiaryContainer)}
val md_theme_light_surface = ${toKotlinColor(light.surface)}
val md_theme_light_onSurface = ${toKotlinColor(light.onSurface)}

val md_theme_dark_primary = ${toKotlinColor(dark.primary)}
val md_theme_dark_onPrimary = ${toKotlinColor(dark.onPrimary)}
val md_theme_dark_primaryContainer = ${toKotlinColor(dark.primaryContainer)}
val md_theme_dark_onPrimaryContainer = ${toKotlinColor(dark.onPrimaryContainer)}
val md_theme_dark_secondary = ${toKotlinColor(dark.secondary)}
val md_theme_dark_onSecondary = ${toKotlinColor(dark.onSecondary)}
val md_theme_dark_tertiary = ${toKotlinColor(dark.tertiary)}
val md_theme_dark_surface = ${toKotlinColor(dark.surface)}
val md_theme_dark_onSurface = ${toKotlinColor(dark.onSurface)}`;
}

export function generateThemeKt(
  bundle: M3ThemeBundle,
  shapeStyle: ShapeStyle,
  packageName = 'com.studio.m3.theme',
): string {
  const shapes = getShapeTokens(shapeStyle);
  const parseDp = (px: string) => `${parseInt(px, 10)}.dp`;
  return `package ${packageName}

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp

private val LightColorScheme = lightColorScheme(
    primary = md_theme_light_primary,
    onPrimary = md_theme_light_onPrimary,
    primaryContainer = md_theme_light_primaryContainer,
    onPrimaryContainer = md_theme_light_onPrimaryContainer,
    secondary = md_theme_light_secondary,
    onSecondary = md_theme_light_onSecondary,
    secondaryContainer = md_theme_light_secondaryContainer,
    onSecondaryContainer = md_theme_light_onSecondaryContainer,
    tertiary = md_theme_light_tertiary,
    onTertiary = md_theme_light_onTertiary,
    tertiaryContainer = md_theme_light_tertiaryContainer,
    onTertiaryContainer = md_theme_light_onTertiaryContainer,
    surface = md_theme_light_surface,
    onSurface = md_theme_light_onSurface,
)

private val DarkColorScheme = darkColorScheme(
    primary = md_theme_dark_primary,
    onPrimary = md_theme_dark_onPrimary,
    primaryContainer = md_theme_dark_primaryContainer,
    onPrimaryContainer = md_theme_dark_onPrimaryContainer,
    secondary = md_theme_dark_secondary,
    onSecondary = md_theme_dark_onSecondary,
    tertiary = md_theme_dark_tertiary,
    surface = md_theme_dark_surface,
    onSurface = md_theme_dark_onSurface,
)

private val StudioShapes = Shapes(
    extraSmall = RoundedCornerShape(${parseDp(shapes.extraSmall)}),
    small = RoundedCornerShape(${parseDp(shapes.small)}),
    medium = RoundedCornerShape(${parseDp(shapes.medium)}),
    large = RoundedCornerShape(${parseDp(shapes.large)}),
    extraLarge = RoundedCornerShape(${parseDp(shapes.extraLarge)}),
)

@Composable
fun StudioMaterialTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = true,
    amoledBlack: Boolean = ${Boolean(bundle.amoledBlack)},
    content: @Composable () -> Unit,
) {
    val baseScheme = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            val context = LocalContext.current
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }
        darkTheme -> DarkColorScheme
        else -> LightColorScheme
    }
    val colorScheme = if (darkTheme && amoledBlack) {
        baseScheme.copy(
            background = Color.Black,
            surface = Color.Black,
            surfaceContainerLowest = Color.Black,
            surfaceContainerLow = Color(0xFF07070A),
        )
    } else baseScheme
    MaterialTheme(
        colorScheme = colorScheme,
        typography = StudioTypography,
        shapes = StudioShapes,
        content = content,
    )
} // Seed ${bundle.seedHex}`;
}

export function generateTypeKt(packageName = 'com.studio.m3.theme'): string {
  return `package ${packageName}

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

val StudioTypography = Typography(
    displayLarge = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Normal, fontSize = 57.sp, lineHeight = 64.sp),
    headlineMedium = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.SemiBold, fontSize = 28.sp, lineHeight = 36.sp),
    titleMedium = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Medium, fontSize = 16.sp, lineHeight = 24.sp),
    bodyMedium = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Normal, fontSize = 14.sp, lineHeight = 20.sp),
    labelLarge = TextStyle(fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Medium, fontSize = 14.sp, lineHeight = 20.sp),
)`;
}
