import { normalizeHex } from './m3Color';

export type CornerFamily = 'rounded' | 'cut';
export type ElevationLevelDp = 0 | 1 | 3 | 6 | 8 | 12;

export const ELEVATION_LEVELS_DP: ElevationLevelDp[] = [0, 1, 3, 6, 8, 12];

export interface ShapeElevationConfig {
  cornerFamily: CornerFamily;
  extraSmallDp: number;
  smallDp: number;
  mediumDp: number;
  largeDp: number;
  extraLargeDp: number;
  elevationDp: ElevationLevelDp;
  morphDurationMs: number;
}

export const DEFAULT_SHAPE_ELEVATION_CONFIG: ShapeElevationConfig = {
  cornerFamily: 'rounded',
  extraSmallDp: 4,
  smallDp: 8,
  mediumDp: 12,
  largeDp: 16,
  extraLargeDp: 28,
  elevationDp: 3,
  morphDurationMs: 320,
};

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = (normalizeHex(hex) ?? '#6750A4').replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbTupleToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

/** Material 3 surface tonal elevation tint percentages per dp level. */
export function getElevationTintPercent(elevationDp: ElevationLevelDp): number {
  switch (elevationDp) {
    case 0: return 0;
    case 1: return 5;
    case 3: return 8;
    case 6: return 11;
    case 8: return 12;
    case 12: return 14;
  }
}

export function computeTonalElevationHex(
  surfaceHex: string,
  primaryHex: string,
  elevationDp: ElevationLevelDp,
): string {
  const pct = getElevationTintPercent(elevationDp) / 100;
  if (pct <= 0) return normalizeHex(surfaceHex) ?? surfaceHex.toUpperCase();
  const [sr, sg, sb] = hexToRgbTuple(surfaceHex);
  const [pr, pg, pb] = hexToRgbTuple(primaryHex);
  return rgbTupleToHex(
    sr + (pr - sr) * pct,
    sg + (pg - sg) * pct,
    sb + (pb - sb) * pct,
  );
}

/** Returns a CSS clip-path polygon for cut-corner previews. */
export function buildCutCornerClipPath(radiusPx: number): string {
  const r = Math.max(0, Math.min(36, Math.round(radiusPx)));
  if (r === 0) return 'none';
  return `polygon(${r}px 0, calc(100% - ${r}px) 0, 100% ${r}px, 100% calc(100% - ${r}px), calc(100% - ${r}px) 100%, ${r}px 100%, 0 calc(100% - ${r}px), 0 ${r}px)`;
}

export function generateExpressiveShapesKotlin(config: ShapeElevationConfig): string {
  const shapeCtor = config.cornerFamily === 'cut' ? 'CutCornerShape' : 'RoundedCornerShape';
  const shapeImport =
    config.cornerFamily === 'cut'
      ? 'androidx.compose.foundation.shape.CutCornerShape'
      : 'androidx.compose.foundation.shape.RoundedCornerShape';

  return `import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.tween
import ${shapeImport}
import androidx.compose.material3.Shapes
import androidx.compose.material3.Surface
import androidx.compose.ui.unit.dp

val ExpressiveShapes = Shapes(
    extraSmall = ${shapeCtor}(${config.extraSmallDp}.dp),
    small = ${shapeCtor}(${config.smallDp}.dp),
    medium = ${shapeCtor}(${config.mediumDp}.dp),
    large = ${shapeCtor}(${config.largeDp}.dp),
    extraLarge = ${shapeCtor}(${config.extraLargeDp}.dp),
)

// Morphing Expressive Surface example
val corner by animateDpAsState(
    targetValue = if (isPressed) ${config.extraLargeDp}.dp else ${config.mediumDp}.dp,
    animationSpec = tween(durationMillis = ${config.morphDurationMs}),
    label = "expressiveCorner",
)

Surface(
    shape = ${shapeCtor}(corner),
    tonalElevation = ${config.elevationDp}.dp,
) {
    /* Content */
}`;
}

/* -------------------------------------------------------------------------- */
/* State Layer & Ripple Interaction Tester                                    */
/* -------------------------------------------------------------------------- */

export type RippleColorRole = 'primary' | 'secondary' | 'tertiary' | 'onSurface';

export interface StateLayerConfig {
  hoverOpacity: number;
  focusOpacity: number;
  pressedOpacity: number;
  draggedOpacity: number;
  disabledContainerOpacity: number;
  disabledContentOpacity: number;
  rippleRole: RippleColorRole;
  bounded: boolean;
}

export const STATE_LAYER_PRESETS: { id: string; label: string; config: StateLayerConfig }[] = [
  {
    id: 'm3-default',
    label: 'M3 Standard',
    config: {
      hoverOpacity: 0.08,
      focusOpacity: 0.1,
      pressedOpacity: 0.1,
      draggedOpacity: 0.16,
      disabledContainerOpacity: 0.12,
      disabledContentOpacity: 0.38,
      rippleRole: 'primary',
      bounded: true,
    },
  },
  {
    id: 'crisp-tactile',
    label: 'Crisp Tactile',
    config: {
      hoverOpacity: 0.1,
      focusOpacity: 0.14,
      pressedOpacity: 0.18,
      draggedOpacity: 0.22,
      disabledContainerOpacity: 0.14,
      disabledContentOpacity: 0.4,
      rippleRole: 'tertiary',
      bounded: true,
    },
  },
  {
    id: 'subtle-quiet',
    label: 'Subtle Quiet',
    config: {
      hoverOpacity: 0.05,
      focusOpacity: 0.08,
      pressedOpacity: 0.08,
      draggedOpacity: 0.12,
      disabledContainerOpacity: 0.1,
      disabledContentOpacity: 0.35,
      rippleRole: 'onSurface',
      bounded: false,
    },
  },
];

export function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgbTuple(hex);
  const clampedAlpha = Math.max(0, Math.min(1, Number(alpha.toFixed(3))));
  return `rgba(${r}, ${g}, ${b}, ${clampedAlpha})`;
}

export function generateRippleConfigurationKotlin(config: StateLayerConfig): string {
  const tokenMap: Record<RippleColorRole, string> = {
    primary: 'MaterialTheme.colorScheme.primary',
    secondary: 'MaterialTheme.colorScheme.secondary',
    tertiary: 'MaterialTheme.colorScheme.tertiary',
    onSurface: 'MaterialTheme.colorScheme.onSurface',
  };
  const rippleToken = tokenMap[config.rippleRole];

  return `import androidx.compose.material.ripple.RippleAlpha
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.LocalRippleConfiguration
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.RippleConfiguration
import androidx.compose.runtime.CompositionLocalProvider

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StudioRippleTheme(content: @Composable () -> Unit) {
    val rippleConfig = RippleConfiguration(
        color = ${rippleToken},
        rippleAlpha = RippleAlpha(
            pressedAlpha = ${config.pressedOpacity.toFixed(2)}f,
            focusedAlpha = ${config.focusOpacity.toFixed(2)}f,
            draggedAlpha = ${config.draggedOpacity.toFixed(2)}f,
            hoveredAlpha = ${config.hoverOpacity.toFixed(2)}f,
        ),
    )

    CompositionLocalProvider(LocalRippleConfiguration provides rippleConfig) {
        content()
    }
}
// Disabled alpha tokens: container=${config.disabledContainerOpacity.toFixed(2)}f, content=${config.disabledContentOpacity.toFixed(2)}f
// Bounded ripple: ${config.bounded}`;
}

/* -------------------------------------------------------------------------- */
/* Window Size Class & Adaptive Layout Simulator                              */
/* -------------------------------------------------------------------------- */

export type AdaptiveWidthClass = 'Compact' | 'Medium' | 'Expanded';
export type AdaptiveHeightClass = 'Compact' | 'Medium' | 'Expanded';
export type AdaptiveScaffoldKind = 'NavigationBar' | 'NavigationRail' | 'PermanentNavigationDrawer';
export type AdaptivePaneLayout = 'single-pane' | 'supporting-pane' | 'list-detail';

export interface AdaptiveDevicePreset {
  id: string;
  label: string;
  widthDp: number;
  heightDp: number;
}

export const ADAPTIVE_DEVICE_PRESETS: AdaptiveDevicePreset[] = [
  { id: 'phone', label: 'Phone (412×915)', widthDp: 412, heightDp: 915 },
  { id: 'fold-inner', label: 'Foldable (700×840)', widthDp: 700, heightDp: 840 },
  { id: 'tablet-port', label: 'Tablet (840×1120)', widthDp: 840, heightDp: 1120 },
  { id: 'desktop', label: 'Desktop (1280×800)', widthDp: 1280, heightDp: 800 },
];

export interface AdaptiveLayoutSpec {
  widthDp: number;
  heightDp: number;
  widthClass: AdaptiveWidthClass;
  heightClass: AdaptiveHeightClass;
  scaffold: AdaptiveScaffoldKind;
  paneLayout: AdaptivePaneLayout;
  gridColumns: number;
  composeSnippet: string;
}

export function resolveAdaptiveLayoutSpec(widthDp: number, heightDp: number): AdaptiveLayoutSpec {
  const w = Math.max(280, Math.round(widthDp || 412));
  const h = Math.max(320, Math.round(heightDp || 915));

  const widthClass: AdaptiveWidthClass =
    w < 600 ? 'Compact' : w < 840 ? 'Medium' : 'Expanded';
  const heightClass: AdaptiveHeightClass =
    h < 480 ? 'Compact' : h < 900 ? 'Medium' : 'Expanded';

  const scaffold: AdaptiveScaffoldKind =
    widthClass === 'Compact'
      ? 'NavigationBar'
      : widthClass === 'Medium'
        ? 'NavigationRail'
        : 'PermanentNavigationDrawer';

  const paneLayout: AdaptivePaneLayout =
    widthClass === 'Compact'
      ? 'single-pane'
      : widthClass === 'Medium'
        ? 'supporting-pane'
        : 'list-detail';

  const gridColumns = widthClass === 'Compact' ? 1 : widthClass === 'Medium' ? 2 : 3;

  const navSuiteType =
    scaffold === 'NavigationBar'
      ? 'NavigationSuiteType.NavigationBar'
      : scaffold === 'NavigationRail'
        ? 'NavigationSuiteType.NavigationRail'
        : 'NavigationSuiteType.NavigationDrawer';

  const composeSnippet = `// ${widthClass} (${w}dp × ${h}dp) → ${scaffold} + ${paneLayout}
val windowInfo = currentWindowAdaptiveInfo()
val layoutType = NavigationSuiteScaffoldDefaults.calculateFromAdaptiveInfo(windowInfo)
// Active breakpoint resolves to: ${navSuiteType}

NavigationSuiteScaffold(
    layoutType = layoutType,
    navigationSuiteItems = {
        item(selected = tab == 0, onClick = { tab = 0 }, icon = { Icon(Icons.Rounded.Home, null) }, label = { Text("Home") })
        item(selected = tab == 1, onClick = { tab = 1 }, icon = { Icon(Icons.Rounded.Explore, null) }, label = { Text("Explore") })
        item(selected = tab == 2, onClick = { tab = 2 }, icon = { Icon(Icons.Rounded.Settings, null) }, label = { Text("Settings") })
    },
) {
    // Render ${gridColumns}-column ${paneLayout} content
    AdaptiveContentPane(columns = ${gridColumns}, isListDetail = ${paneLayout === 'list-detail'})
}`;

  return {
    widthDp: w,
    heightDp: h,
    widthClass,
    heightClass,
    scaffold,
    paneLayout,
    gridColumns,
    composeSnippet,
  };
}
