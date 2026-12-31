import { AdaptiveIconSplashConfig, resolveIconColors } from './adaptiveIconSplash';
import { M3ColorScheme, M3ThemeBundle, ShapeStyle, getShapeTokens } from './m3Color';
import { TypographyMotionConfig, generateDynamicTypeKt } from './studioPresets';
import { MaterialYouWidgetConfig } from './materialYouGrid';
import { generateGlanceResponsiveBundle } from './glanceAndTokens';

/* -------------------------------------------------------------------------- */
/* 1. Workspace Line Diff Utility                                             */
/* -------------------------------------------------------------------------- */

export interface DiffLine {
  type: 'same' | 'added' | 'removed';
  lineNumberOld: number | null;
  lineNumberNew: number | null;
  text: string;
}

export function computeSimpleLineDiff(oldText: string, newText: string): DiffLine[] {
  const a = oldText.split('\n');
  const b = newText.split('\n');
  const m = a.length;
  const n = b.length;

  // Cap LCS grid for very large files to stay instant in browser
  if (m * n > 250000) {
    const out: DiffLine[] = [];
    const maxLen = Math.max(m, n);
    for (let i = 0; i < maxLen; i++) {
      if (a[i] === b[i]) {
        out.push({ type: 'same', lineNumberOld: i + 1, lineNumberNew: i + 1, text: a[i] ?? '' });
      } else {
        if (i < m) out.push({ type: 'removed', lineNumberOld: i + 1, lineNumberNew: null, text: a[i] });
        if (i < n) out.push({ type: 'added', lineNumberOld: null, lineNumberNew: i + 1, text: b[i] });
      }
    }
    return out;
  }

  const dp: Int32Array[] = Array.from({ length: m + 1 }, () => new Int32Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      result.push({ type: 'same', lineNumberOld: i + 1, lineNumberNew: j + 1, text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: 'removed', lineNumberOld: i + 1, lineNumberNew: null, text: a[i] });
      i++;
    } else {
      result.push({ type: 'added', lineNumberOld: null, lineNumberNew: j + 1, text: b[j] });
      j++;
    }
  }
  while (i < m) {
    result.push({ type: 'removed', lineNumberOld: i + 1, lineNumberNew: null, text: a[i] });
    i++;
  }
  while (j < n) {
    result.push({ type: 'added', lineNumberOld: null, lineNumberNew: j + 1, text: b[j] });
    j++;
  }
  return result;
}

/* -------------------------------------------------------------------------- */
/* 2. Studio Theme Sync Files & Capacitor android/res Sync Pack               */
/* -------------------------------------------------------------------------- */

export interface WorkspaceProjectFile {
  path: string;
  content: string;
}

function toKotlinColor(hex: string): string {
  const clean = hex.replace('#', '').toUpperCase();
  return `Color(0xFF${clean})`;
}

export function buildSyncedStudioThemeFiles(input: {
  bundle: M3ThemeBundle;
  shapeStyle: ShapeStyle;
  typographyConfig: TypographyMotionConfig;
  packageName?: string;
  glanceWidget?: MaterialYouWidgetConfig;
}): WorkspaceProjectFile[] {
  const pkg = (input.packageName || 'com.example.materialstudio').replace(/[^a-zA-Z0-9._]/g, '') || 'com.example.materialstudio';
  const pkgPath = pkg.replace(/\./g, '/');
  const baseDir = `app/src/main/java/${pkgPath}/ui/theme`;
  const shapes = getShapeTokens(input.shapeStyle);

  const colorKt = `package ${pkg}.ui.theme

import androidx.compose.ui.graphics.Color

// Generated from Compose M3 Studio (seed: ${input.bundle.seedHex})
val PrimaryLight = ${toKotlinColor(input.bundle.light.primary)}
val OnPrimaryLight = ${toKotlinColor(input.bundle.light.onPrimary)}
val PrimaryContainerLight = ${toKotlinColor(input.bundle.light.primaryContainer)}
val OnPrimaryContainerLight = ${toKotlinColor(input.bundle.light.onPrimaryContainer)}
val SecondaryLight = ${toKotlinColor(input.bundle.light.secondary)}
val OnSecondaryLight = ${toKotlinColor(input.bundle.light.onSecondary)}
val TertiaryLight = ${toKotlinColor(input.bundle.light.tertiary)}
val SurfaceLight = ${toKotlinColor(input.bundle.light.surface)}
val OnSurfaceLight = ${toKotlinColor(input.bundle.light.onSurface)}

val PrimaryDark = ${toKotlinColor(input.bundle.dark.primary)}
val OnPrimaryDark = ${toKotlinColor(input.bundle.dark.onPrimary)}
val PrimaryContainerDark = ${toKotlinColor(input.bundle.dark.primaryContainer)}
val OnPrimaryContainerDark = ${toKotlinColor(input.bundle.dark.onPrimaryContainer)}
val SecondaryDark = ${toKotlinColor(input.bundle.dark.secondary)}
val OnSecondaryDark = ${toKotlinColor(input.bundle.dark.onSecondary)}
val TertiaryDark = ${toKotlinColor(input.bundle.dark.tertiary)}
val SurfaceDark = ${toKotlinColor(input.bundle.dark.surface)}
val OnSurfaceDark = ${toKotlinColor(input.bundle.dark.onSurface)}
`;

  const shapesKt = `package ${pkg}.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Shapes
import androidx.compose.ui.unit.dp

// Shape family: ${input.shapeStyle}
val StudioShapes = Shapes(
    extraSmall = RoundedCornerShape(${parseInt(shapes.extraSmall, 10) || 4}.dp),
    small = RoundedCornerShape(${parseInt(shapes.small, 10) || 8}.dp),
    medium = RoundedCornerShape(${parseInt(shapes.medium, 10) || 12}.dp),
    large = RoundedCornerShape(${parseInt(shapes.large, 10) || 16}.dp),
    extraLarge = RoundedCornerShape(${parseInt(shapes.extraLarge, 10) || 28}.dp),
)
`;

  const typeKt = `package ${pkg}.ui.theme\n\n${generateDynamicTypeKt(input.typographyConfig)}\n`;

  const themeKt = `package ${pkg}.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable

private val LightColors = lightColorScheme(
    primary = PrimaryLight,
    onPrimary = OnPrimaryLight,
    primaryContainer = PrimaryContainerLight,
    onPrimaryContainer = OnPrimaryContainerLight,
    secondary = SecondaryLight,
    onSecondary = OnSecondaryLight,
    tertiary = TertiaryLight,
    surface = SurfaceLight,
    onSurface = OnSurfaceLight,
)

private val DarkColors = darkColorScheme(
    primary = PrimaryDark,
    onPrimary = OnPrimaryDark,
    primaryContainer = PrimaryContainerDark,
    onPrimaryContainer = OnPrimaryContainerDark,
    secondary = SecondaryDark,
    onSecondary = OnSecondaryDark,
    tertiary = TertiaryDark,
    surface = SurfaceDark,
    onSurface = OnSurfaceDark,
)

@Composable
fun StudioMaterialTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit,
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        shapes = StudioShapes,
        typography = StudioTypography,
        content = content,
    )
}
`;

  const files: WorkspaceProjectFile[] = [
    { path: `${baseDir}/Color.kt`, content: colorKt },
    { path: `${baseDir}/Shapes.kt`, content: shapesKt },
    { path: `${baseDir}/Type.kt`, content: typeKt },
    { path: `${baseDir}/Theme.kt`, content: themeKt },
  ];

  if (input.glanceWidget) {
    const glance = generateGlanceResponsiveBundle(input.glanceWidget, pkg);
    files.push({
      path: `app/src/main/java/${pkgPath}/widgets/${glance.widgetClassName}.kt`,
      content: glance.widgetKt,
    });
    files.push({
      path: `app/src/main/res/xml/${glance.xmlFileName}`,
      content: glance.widgetInfoXml,
    });
  }

  return files;
}

export function buildCapacitorAndroidResFiles(
  bundle: M3ThemeBundle,
  iconConfig: AdaptiveIconSplashConfig,
  appName = 'Compose M3 Studio',
): WorkspaceProjectFile[] {
  const safeName = appName.replace(/[<>&"]/g, '');
  const resolvedColors = resolveIconColors(iconConfig, bundle.light);
  const bgHex = resolvedColors.bgStart || bundle.light.primary;
  const fgHex = resolvedColors.fg || '#FFFFFF';

  const colorsXml = (scheme: M3ColorScheme) => `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">${scheme.primary}</color>
    <color name="colorPrimaryDark">${scheme.primaryContainer}</color>
    <color name="colorAccent">${scheme.tertiary}</color>
    <color name="m3_surface">${scheme.surface}</color>
    <color name="m3_on_surface">${scheme.onSurface}</color>
</resources>
`;

  const icLauncherBgXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">${bgHex}</color>
</resources>
`;

  const icLauncherFgVector = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="${fgHex}"
        android:pathData="M54,28 L76,54 L54,80 L32,54 Z" />
    <path
        android:fillColor="${bgHex}"
        android:fillAlpha="0.35"
        android:pathData="M54,42 L64,54 L54,66 L44,54 Z" />
</vector>
`;

  const stylesXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="colorPrimary">@color/colorPrimary</item>
        <item name="colorPrimaryDark">@color/colorPrimaryDark</item>
        <item name="colorAccent">@color/colorAccent</item>
        <item name="android:statusBarColor">@color/m3_surface</item>
    </style>
    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="android:background">@color/ic_launcher_background</item>
    </style>
</resources>
`;

  const stringsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${safeName}</string>
    <string name="title_activity_main">${safeName}</string>
</resources>
`;

  return [
    { path: 'android/app/src/main/res/values/colors.xml', content: colorsXml(bundle.light) },
    { path: 'android/app/src/main/res/values-night/colors.xml', content: colorsXml(bundle.dark) },
    { path: 'android/app/src/main/res/values/ic_launcher_background.xml', content: icLauncherBgXml },
    { path: 'android/app/src/main/res/drawable-v24/ic_launcher_foreground.xml', content: icLauncherFgVector },
    { path: 'android/app/src/main/res/values/styles.xml', content: stylesXml },
    { path: 'android/app/src/main/res/values/strings.xml', content: stringsXml },
  ];
}

/* -------------------------------------------------------------------------- */
/* 3. Compose Screenshot Regression Matrix Generator (Paparazzi / Roborazzi)  */
/* -------------------------------------------------------------------------- */

export type ScreenshotFramework = 'paparazzi' | 'roborazzi';

export interface ScreenshotMatrixOptions {
  framework: ScreenshotFramework;
  packageName: string;
  includeLight: boolean;
  includeDark: boolean;
  includeAmoled: boolean;
  includeRtl: boolean;
  includeTablet: boolean;
}

export function generateScreenshotRegressionTestKt(opts: ScreenshotMatrixOptions): string {
  const pkg = (opts.packageName || 'com.studio.m3.app').replace(/[^a-zA-Z0-9._]/g, '') || 'com.studio.m3.app';
  const cases: { name: string; dark: boolean; amoled: boolean; rtl: boolean; device: string }[] = [];

  if (opts.includeLight) cases.push({ name: 'phone_light', dark: false, amoled: false, rtl: false, device: 'PIXEL_9_PRO' });
  if (opts.includeDark) cases.push({ name: 'phone_dark', dark: true, amoled: false, rtl: false, device: 'PIXEL_9_PRO' });
  if (opts.includeAmoled) cases.push({ name: 'phone_amoled', dark: true, amoled: true, rtl: false, device: 'PIXEL_9_PRO' });
  if (opts.includeRtl) cases.push({ name: 'phone_rtl', dark: false, amoled: false, rtl: true, device: 'PIXEL_9_PRO' });
  if (opts.includeTablet) cases.push({ name: 'tablet_expanded', dark: false, amoled: false, rtl: false, device: 'PIXEL_TABLET' });

  if (cases.length === 0) {
    cases.push({ name: 'phone_light', dark: false, amoled: false, rtl: false, device: 'PIXEL_9_PRO' });
  }

  if (opts.framework === 'paparazzi') {
    const methods = cases
      .map(
        (c) => `    @Test
    fun snapshot_${c.name}() {
        paparazzi.snapshot(name = "${c.name}") {
            val dir = if (${c.rtl}) LayoutDirection.Rtl else LayoutDirection.Ltr
            CompositionLocalProvider(LocalLayoutDirection provides dir) {
                StudioMaterialTheme(darkTheme = ${c.dark}${c.amoled ? ' /* + amoledSurface */' : ''}) {
                    StarterScreen()
                }
            }
        }
    }`,
      )
      .join('\n\n');

    return `package ${pkg}.screenshots

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import app.cash.paparazzi.DeviceConfig
import app.cash.paparazzi.Paparazzi
import org.junit.Rule
import org.junit.Test

// Run: ./gradlew verifyPaparazziDebug  |  Record: ./gradlew recordPaparazziDebug
class ThemeScreenshotMatrixTest {

    @get:Rule
    val paparazzi = Paparazzi(deviceConfig = DeviceConfig.PIXEL_6)

${methods}
}
`;
  }

  const methods = cases
    .map(
      (c) => `    @Test
    fun snapshot_${c.name}() {
        composeTestRule.setContent {
            val dir = if (${c.rtl}) LayoutDirection.Rtl else LayoutDirection.Ltr
            CompositionLocalProvider(LocalLayoutDirection provides dir) {
                StudioMaterialTheme(darkTheme = ${c.dark}${c.amoled ? ' /* + amoledSurface */' : ''}) {
                    StarterScreen()
                }
            }
        }
        composeTestRule.onRoot().captureRoboImage("src/test/screenshots/${c.name}.png")
    }`,
    )
    .join('\n\n');

  return `package ${pkg}.screenshots

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.unit.LayoutDirection
import com.github.takahirom.roborazzi.captureRoboImage
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.GraphicsMode

// Run: ./gradlew verifyRoborazziDebug  |  Record: ./gradlew recordRoborazziDebug
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class ThemeScreenshotMatrixTest {

    @get:Rule
    val composeTestRule = createComposeRule()

${methods}
}
`;
}

/* -------------------------------------------------------------------------- */
/* 4. Motion Curve & Spring Graph Editor                                      */
/* -------------------------------------------------------------------------- */

export type MotionCurveMode = 'bezier' | 'spring';

export interface CustomMotionCurveConfig {
  mode: MotionCurveMode;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  durationMs: number;
  stiffness: number;
  dampingRatio: number;
}

export const MOTION_CURVE_PRESETS: { id: string; label: string; config: CustomMotionCurveConfig }[] = [
  {
    id: 'm3-emphasized',
    label: 'M3 Emphasized',
    config: { mode: 'bezier', x1: 0.2, y1: 0, x2: 0, y2: 1, durationMs: 500, stiffness: 380, dampingRatio: 0.72 },
  },
  {
    id: 'm3-standard',
    label: 'M3 Standard',
    config: { mode: 'bezier', x1: 0.2, y1: 0, x2: 0, y2: 1, durationMs: 300, stiffness: 450, dampingRatio: 0.85 },
  },
  {
    id: 'spring-bouncy',
    label: 'Spring Bouncy',
    config: { mode: 'spring', x1: 0.34, y1: 1.4, x2: 0.64, y2: 1, durationMs: 480, stiffness: 260, dampingRatio: 0.55 },
  },
  {
    id: 'spring-snappy',
    label: 'Spring Snappy',
    config: { mode: 'spring', x1: 0.25, y1: 1.1, x2: 0.4, y2: 1, durationMs: 320, stiffness: 600, dampingRatio: 0.78 },
  },
];

export function resolveCssEasingFromConfig(cfg: CustomMotionCurveConfig): string {
  if (cfg.mode === 'bezier') {
    return `cubic-bezier(${cfg.x1.toFixed(2)}, ${cfg.y1.toFixed(2)}, ${cfg.x2.toFixed(2)}, ${cfg.y2.toFixed(2)})`;
  }
  const overshoot = Math.max(0, 1.45 - cfg.dampingRatio * 0.65);
  return `cubic-bezier(0.22, ${overshoot.toFixed(2)}, 0.36, 1.00)`;
}

export function generateCustomMotionKotlin(cfg: CustomMotionCurveConfig): string {
  if (cfg.mode === 'spring') {
    return `import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween

val StudioSpringSpec = spring<Float>(
    dampingRatio = ${cfg.dampingRatio.toFixed(2)}f,
    stiffness = ${cfg.stiffness.toFixed(1)}f,
)

// Equivalent fallback easing for CSS/WebView parity
// ${resolveCssEasingFromConfig(cfg)}`;
  }

  return `import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.tween

val StudioEasing = CubicBezierEasing(${cfg.x1.toFixed(2)}f, ${cfg.y1.toFixed(2)}f, ${cfg.x2.toFixed(2)}f, ${cfg.y2.toFixed(2)}f)

val StudioTweenSpec = tween<Float>(
    durationMillis = ${cfg.durationMs},
    easing = StudioEasing,
)`;
}

/* -------------------------------------------------------------------------- */
/* 5. Samsung Good Lock Theme Park Compatibility Kit                          */
/* -------------------------------------------------------------------------- */

export interface ThemeParkSectionToken {
  section: 'Basic' | 'Quick Panel' | 'Keyboard' | 'Volume Panel' | 'Icons' | 'Messages';
  label: string;
  hex: string;
  m3Source: string;
}

export interface ThemeParkSavedProfile {
  id: string;
  name: string;
  savedAt: string;
  seedHex: string;
  isDark: boolean;
  shapeStyle: ShapeStyle;
  tokens: ThemeParkSectionToken[];
}

export const THEME_PARK_PROFILES_STORAGE_KEY = 'm3studio.themeParkProfiles.v1';

export function buildThemeParkTokenMap(
  scheme: M3ColorScheme,
  isDark: boolean,
  shapeStyle: ShapeStyle,
): ThemeParkSectionToken[] {
  return [
    { section: 'Basic', label: 'Primary Accent', hex: scheme.primary, m3Source: 'primary' },
    { section: 'Basic', label: 'Secondary Highlight', hex: scheme.secondary, m3Source: 'secondary' },
    { section: 'Basic', label: 'Tertiary Accent', hex: scheme.tertiary, m3Source: 'tertiary' },
    { section: 'Basic', label: 'App Background', hex: scheme.surface, m3Source: 'surface' },
    { section: 'Basic', label: 'Primary Text', hex: scheme.onSurface, m3Source: 'onSurface' },

    { section: 'Quick Panel', label: 'Panel Background', hex: scheme.surfaceContainerLow, m3Source: 'surfaceContainerLow' },
    { section: 'Quick Panel', label: 'Active Toggle BG', hex: scheme.primary, m3Source: 'primary' },
    { section: 'Quick Panel', label: 'Active Toggle Icon', hex: scheme.onPrimary, m3Source: 'onPrimary' },
    { section: 'Quick Panel', label: 'Inactive Toggle BG', hex: scheme.surfaceContainerHighest, m3Source: 'surfaceContainerHighest' },
    { section: 'Quick Panel', label: 'Notification Card', hex: scheme.surfaceContainer, m3Source: 'surfaceContainer' },
    { section: 'Quick Panel', label: 'Brightness Bar Fill', hex: scheme.primaryContainer, m3Source: 'primaryContainer' },

    { section: 'Keyboard', label: 'Keyboard Backdrop', hex: scheme.surfaceContainerLowest, m3Source: 'surfaceContainerLowest' },
    { section: 'Keyboard', label: 'Letter Key BG', hex: scheme.surfaceContainerHigh, m3Source: 'surfaceContainerHigh' },
    { section: 'Keyboard', label: 'Key Label Text', hex: scheme.onSurface, m3Source: 'onSurface' },
    { section: 'Keyboard', label: 'Action / Enter Key', hex: scheme.primary, m3Source: 'primary' },
    { section: 'Keyboard', label: 'Modifier Key BG', hex: scheme.secondaryContainer, m3Source: 'secondaryContainer' },

    { section: 'Volume Panel', label: 'Slider Active Track', hex: scheme.primary, m3Source: 'primary' },
    { section: 'Volume Panel', label: 'Slider Inactive Track', hex: scheme.surfaceContainerHighest, m3Source: 'surfaceContainerHighest' },
    { section: 'Volume Panel', label: 'Panel Container', hex: isDark ? scheme.surfaceContainerHigh : scheme.surface, m3Source: isDark ? 'surfaceContainerHigh' : 'surface' },

    { section: 'Icons', label: `Icon Shape (${shapeStyle})`, hex: scheme.primaryContainer, m3Source: 'primaryContainer' },
    { section: 'Icons', label: 'Icon Glyph Tint', hex: scheme.onPrimaryContainer, m3Source: 'onPrimaryContainer' },

    { section: 'Messages', label: 'Sent Bubble BG', hex: scheme.primaryContainer, m3Source: 'primaryContainer' },
    { section: 'Messages', label: 'Sent Bubble Text', hex: scheme.onPrimaryContainer, m3Source: 'onPrimaryContainer' },
    { section: 'Messages', label: 'Received Bubble BG', hex: scheme.surfaceContainerHigh, m3Source: 'surfaceContainerHigh' },
  ];
}

export function generateThemeParkRecipeText(
  profileName: string,
  tokens: ThemeParkSectionToken[],
  seedHex: string,
  isDark: boolean,
  shapeStyle: ShapeStyle,
): string {
  const sections = ['Basic', 'Quick Panel', 'Keyboard', 'Volume Panel', 'Icons', 'Messages'] as const;
  const header = [
    `SAMSUNG GOOD LOCK — THEME PARK RECIPE`,
    `Profile: ${profileName}`,
    `Mode: ${isDark ? 'Dark' : 'Light'} | Seed: ${seedHex} | Icon Shape: ${shapeStyle}`,
    ``,
    `HOW TO IMPORT INTO THEME PARK:`,
    `1. Open Samsung Good Lock -> Theme Park -> Theme -> Create new.`,
    `2. Choose "theme_park_seed_wallpaper.png" as the wallpaper so Theme Park`,
    `   auto-generates matching base swatches from your Material 3 palette.`,
    `3. Fine-tune Quick Panel, Keyboard, Volume, Icons, and Messages using`,
    `   the exact hex values below, then tap Save & Install.`,
    `(Note: Samsung Theme Park uses a proprietary internal package format, so`,
    `seed wallpaper + hex recipe is the universal cross-device import path.)`,
    ``,
  ];

  for (const sec of sections) {
    header.push(`[ ${sec.toUpperCase()} ]`);
    for (const t of tokens.filter((item) => item.section === sec)) {
      header.push(`- ${t.label.padEnd(24, ' ')} ${t.hex}   (${t.m3Source})`);
    }
    header.push('');
  }
  return header.join('\n');
}

export function generateThemeParkJson(
  profileName: string,
  tokens: ThemeParkSectionToken[],
  seedHex: string,
  isDark: boolean,
  shapeStyle: ShapeStyle,
): string {
  return JSON.stringify(
    {
      format: 'compose-m3-studio.themepark-recipe',
      version: 1,
      name: profileName,
      seedHex,
      isDark,
      shapeStyle,
      sections: tokens.reduce<Record<string, Record<string, string>>>((acc, token) => {
        if (!acc[token.section]) acc[token.section] = {};
        acc[token.section][token.label] = token.hex;
        return acc;
      }, {}),
    },
    null,
    2,
  );
}
