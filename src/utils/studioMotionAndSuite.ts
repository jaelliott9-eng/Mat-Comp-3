import {
  M3ColorScheme,
  generateM3Theme,
  getContrastRatio,
  hexToHsv,
  hsvToHex,
  normalizeHex,
} from './m3Color';
import { MaterialYouWidgetConfig } from './materialYouGrid';
import { MOTION_PRESETS, MotionPresetId } from './studioPresets';
import { ZipEntryInput } from './zipExporter';

/* -------------------------------------------------------------------------- */
/* 1. Material 3 Motion Tokens & Spring Physics CSS Helpers                   */
/* -------------------------------------------------------------------------- */

export interface M3MotionCssProfile {
  presetId: MotionPresetId;
  label: string;
  durationMs: number;
  fastMs: number;
  slowMs: number;
  spatialSpringCss: string;
  effectsEasingCss: string;
  bounceScale: number;
  pressScale: number;
}

export function resolveM3SpringCssVars(presetId: MotionPresetId): M3MotionCssProfile {
  const meta = MOTION_PRESETS.find((m) => m.id === presetId) ?? MOTION_PRESETS[0];
  switch (presetId) {
    case 'expressive':
      return {
        presetId: 'expressive',
        label: meta.label,
        durationMs: 420,
        fastMs: 220,
        slowMs: 560,
        spatialSpringCss: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        effectsEasingCss: 'cubic-bezier(0.2, 0, 0, 1)',
        bounceScale: 1.04,
        pressScale: 0.94,
      };
    case 'snappy':
      return {
        presetId: 'snappy',
        label: meta.label,
        durationMs: 180,
        fastMs: 120,
        slowMs: 260,
        spatialSpringCss: 'cubic-bezier(0.05, 0.7, 0.1, 1)',
        effectsEasingCss: 'cubic-bezier(0.2, 0, 0, 1)',
        bounceScale: 1.01,
        pressScale: 0.96,
      };
    case 'standard':
    default:
      return {
        presetId: 'standard',
        label: meta.label,
        durationMs: 300,
        fastMs: 180,
        slowMs: 420,
        spatialSpringCss: 'cubic-bezier(0.2, 0, 0, 1)',
        effectsEasingCss: 'cubic-bezier(0.2, 0, 0, 1)',
        bounceScale: 1.02,
        pressScale: 0.95,
      };
  }
}

/* -------------------------------------------------------------------------- */
/* 2. Widget Drag-and-Drop Reorder & Duplication Helpers                      */
/* -------------------------------------------------------------------------- */

export function reorderWidgetsById(
  widgets: MaterialYouWidgetConfig[],
  draggedId: string,
  targetId: string,
): MaterialYouWidgetConfig[] {
  if (!draggedId || !targetId || draggedId === targetId) return widgets;
  const fromIdx = widgets.findIndex((w) => w.id === draggedId);
  const toIdx = widgets.findIndex((w) => w.id === targetId);
  if (fromIdx === -1 || toIdx === -1) return widgets;
  const next = [...widgets];
  const [moved] = next.splice(fromIdx, 1);
  next.splice(toIdx, 0, moved);
  return next;
}

export function duplicateWidgetConfig(
  widget: MaterialYouWidgetConfig,
  suffixId?: string,
): MaterialYouWidgetConfig {
  const unique = suffixId ?? `${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;
  return {
    ...widget,
    id: `${widget.id}-copy-${unique}`,
    title: `${widget.title} Copy`,
    visible: true,
  };
}

/* -------------------------------------------------------------------------- */
/* 3. Data Visualization & Chart Palette Builder                              */
/* -------------------------------------------------------------------------- */

export interface ChartSeriesColor {
  index: number;
  label: string;
  hex: string;
  onHex: string;
  contrastVsSurface: number;
  hue: number;
  roleSource: string;
}

const SERIES_LABELS = [
  'Series A',
  'Series B',
  'Series C',
  'Series D',
  'Series E',
  'Series F',
];

export function deriveChartSeriesPalette(
  seedHex: string,
  scheme: M3ColorScheme,
  count: number,
  isDark: boolean,
  highContrast = false,
): ChartSeriesColor[] {
  const clamped = Math.max(3, Math.min(6, Math.round(count)));
  const safeSeed = normalizeHex(seedHex) ?? '#6750A4';
  const baseHsv = hexToHsv(safeSeed);

  const baseSeeds: { hex: string; source: string }[] = [
    { hex: scheme.primary, source: 'primary' },
    { hex: scheme.tertiary, source: 'tertiary' },
    { hex: scheme.secondary, source: 'secondary' },
  ];

  const usedHues = baseSeeds.map((item) => hexToHsv(item.hex).h);
  const candidateOffsets = [150, 215, 55, 110, 290, 25, 180, 325, 85, 255];
  const minHueGap = (hue: number, existing: number[]) =>
    existing.reduce((min, h) => {
      const diff = Math.abs(((hue - h + 540) % 360) - 180);
      return Math.min(min, diff);
    }, 360);

  const rawCandidates: { hex: string; source: string }[] = [...baseSeeds];
  while (rawCandidates.length < clamped) {
    let bestOffset = candidateOffsets[0];
    let bestGap = -1;
    for (const offset of candidateOffsets) {
      const candidateHue = (baseHsv.h + offset) % 360;
      const gap = minHueGap(candidateHue, usedHues);
      if (gap > bestGap) {
        bestGap = gap;
        bestOffset = offset;
      }
    }
    const chosenHue = (baseHsv.h + bestOffset) % 360;
    usedHues.push(chosenHue);
    rawCandidates.push({
      hex: hsvToHex(
        chosenHue,
        Math.min(92, Math.max(54, highContrast ? baseHsv.s + 18 : baseHsv.s + 6)),
        isDark ? (highContrast ? 84 : 74) : highContrast ? 40 : 50,
      ),
      source: `harmonic +${bestOffset}°`,
    });
  }

  return rawCandidates.slice(0, clamped).map((item, idx) => {
    const contrastWhite = getContrastRatio(item.hex, '#FFFFFF');
    const contrastBlack = getContrastRatio(item.hex, '#111111');
    const onHex = contrastWhite >= contrastBlack ? '#FFFFFF' : '#111111';
    const contrastVsSurface = getContrastRatio(item.hex, scheme.surfaceContainerLow);
    return {
      index: idx,
      label: SERIES_LABELS[idx] ?? `Series ${idx + 1}`,
      hex: item.hex.toUpperCase(),
      onHex,
      contrastVsSurface: Number(contrastVsSurface.toFixed(2)),
      hue: Math.round(hexToHsv(item.hex).h),
      roleSource: item.source,
    };
  });
}

export function buildChartPaletteComposeKt(
  series: ChartSeriesColor[],
  packageName = 'com.studio.m3.theme',
): string {
  const pkg = packageName.trim() || 'com.studio.m3.theme';
  const lines = series
    .map((s) => `    val Series${s.index + 1} = Color(0xFF${s.hex.replace('#', '')}) // ${s.roleSource}`)
    .join('\n');
  const listRefs = series.map((s) => `Series${s.index + 1}`).join(', ');
  return `package ${pkg}.charts

import androidx.compose.ui.graphics.Color

object StudioChartPalette {
${lines}

    val All = listOf(${listRefs})
}`;
}

/* -------------------------------------------------------------------------- */
/* 4. Pull-to-Refresh, Shimmer & Progress Lab Compose Export                  */
/* -------------------------------------------------------------------------- */

export type ProgressVariant = 'linear' | 'circular' | 'wavy';

export function buildProgressLabComposeKt(
  variant: ProgressVariant,
  trackHeightDp: number,
  wavyAmplitudeDp: number,
  packageName = 'com.studio.m3.theme',
): string {
  const pkg = packageName.trim() || 'com.studio.m3.theme';
  const body =
    variant === 'circular'
      ? `CircularProgressIndicator(
        progress = { progress },
        color = MaterialTheme.colorScheme.primary,
        trackColor = MaterialTheme.colorScheme.surfaceContainerHighest,
        strokeWidth = ${trackHeightDp}.dp,
    )`
      : variant === 'wavy'
        ? `LinearWavyProgressIndicator(
        progress = { progress },
        color = MaterialTheme.colorScheme.primary,
        trackColor = MaterialTheme.colorScheme.surfaceContainerHighest,
        amplitude = { ${wavyAmplitudeDp / 10}f },
        stroke = Stroke(width = ${trackHeightDp}.dp.toPx(), cap = StrokeCap.Round),
    )`
        : `LinearProgressIndicator(
        progress = { progress },
        color = MaterialTheme.colorScheme.primary,
        trackColor = MaterialTheme.colorScheme.surfaceContainerHighest,
        modifier = Modifier.fillMaxWidth().height(${trackHeightDp}.dp),
    )`;

  return `package ${pkg}.ui.loading

import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun StudioLoadingIndicator(progress: Float) {
    ${body}
}`;
}

/* -------------------------------------------------------------------------- */
/* 5. Android Share Sheet & Bottom Sheet Modal Compose Export                 */
/* -------------------------------------------------------------------------- */

export type SheetDetent = 'peek' | 'half' | 'expanded';

export function buildShareSheetComposeKt(
  title: string,
  cornerRadiusDp: number,
  scrimAlpha: number,
  detent: SheetDetent,
  packageName = 'com.studio.m3.theme',
): string {
  const pkg = packageName.trim() || 'com.studio.m3.theme';
  const skipPartial = detent === 'expanded' ? 'true' : 'false';
  return `package ${pkg}.ui.sheets

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.dp

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StudioShareBottomSheet(
    onDismiss: () -> Unit,
    content: @Composable () -> Unit,
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = ${skipPartial})
    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        shape = RoundedCornerShape(topStart = ${cornerRadiusDp}.dp, topEnd = ${cornerRadiusDp}.dp),
        containerColor = MaterialTheme.colorScheme.surfaceContainerLow,
        scrimColor = MaterialTheme.colorScheme.scrim.copy(alpha = ${scrimAlpha.toFixed(2)}f),
        dragHandle = { BottomSheetDefaults.DragHandle() },
    ) {
        Text(text = "${title}", style = MaterialTheme.typography.titleMedium)
        content()
    }
}`;
}

/* -------------------------------------------------------------------------- */
/* 6. Onboarding Carousel & Empty-State Kit Compose Export                    */
/* -------------------------------------------------------------------------- */

export function buildOnboardingKitComposeKt(
  indicatorStyle: 'dots' | 'pill' | 'bar',
  ctaLabel: string,
  packageName = 'com.studio.m3.theme',
): string {
  const pkg = packageName.trim() || 'com.studio.m3.theme';
  return `package ${pkg}.ui.onboarding

import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier

@Composable
fun StudioOnboardingFooter(
    currentPage: Int,
    pageCount: Int,
    onSkip: () -> Unit,
    onNext: () -> Unit,
) {
    // Indicator style: ${indicatorStyle}
    Row(modifier = Modifier.animateContentSize(spring(dampingRatio = Spring.DampingRatioLowBouncy))) {
        TextButton(onClick = onSkip) { Text("Skip") }
        Button(
            onClick = onNext,
            colors = ButtonDefaults.buttonColors(
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary,
            ),
        ) { Text("${ctaLabel}") }
    }
}`;
}

/* -------------------------------------------------------------------------- */
/* 7. Android Auto & TV Focus-Ring Compose Export                             */
/* -------------------------------------------------------------------------- */

export function buildAutoTvThemeComposeKt(
  mode: 'auto' | 'tv',
  focusRingDp: number,
  packageName = 'com.studio.m3.theme',
): string {
  const pkg = packageName.trim() || 'com.studio.m3.theme';
  return `package ${pkg}.ui.${mode}

import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.BorderStroke
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.unit.dp

@Composable
fun Studio${mode === 'auto' ? 'Auto' : 'Tv'}FocusCard(
    focused: Boolean,
    content: @Composable () -> Unit,
) {
    val ringWidth by animateDpAsState(
        targetValue = if (focused) ${focusRingDp}.dp else 0.dp,
        animationSpec = spring(dampingRatio = 0.72f, stiffness = 420f),
        label = "focusRingWidth",
    )
    Surface(
        border = if (focused) BorderStroke(ringWidth, MaterialTheme.colorScheme.primary) else null,
        color = MaterialTheme.colorScheme.${mode === 'auto' ? 'surfaceContainerHigh' : 'surfaceContainer'},
        content = content,
    )
}`;
}

/* -------------------------------------------------------------------------- */
/* 8. White-Label Multi-Flavor Gradle Exporter                                */
/* -------------------------------------------------------------------------- */

export interface BrandFlavorSpec {
  id: string;
  flavorName: string;
  displayName: string;
  applicationIdSuffix: string;
  seedHex: string;
  amoledDark: boolean;
}

export function sanitizeFlavorId(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 24);
  if (!cleaned) return 'brand';
  return /^[0-9]/.test(cleaned) ? `b${cleaned}` : cleaned;
}

function buildFlavorColorsXml(scheme: M3ColorScheme, flavorLabel: string): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<!-- Brand Flavor: ${flavorLabel} -->
<resources>
    <color name="md_theme_primary">${scheme.primary}</color>
    <color name="md_theme_onPrimary">${scheme.onPrimary}</color>
    <color name="md_theme_primaryContainer">${scheme.primaryContainer}</color>
    <color name="md_theme_onPrimaryContainer">${scheme.onPrimaryContainer}</color>
    <color name="md_theme_secondary">${scheme.secondary}</color>
    <color name="md_theme_onSecondary">${scheme.onSecondary}</color>
    <color name="md_theme_tertiary">${scheme.tertiary}</color>
    <color name="md_theme_surface">${scheme.surface}</color>
    <color name="md_theme_onSurface">${scheme.onSurface}</color>
    <color name="md_theme_surfaceContainer">${scheme.surfaceContainer}</color>
</resources>
`;
}

export function buildGradleProductFlavorsBlock(flavors: BrandFlavorSpec[]): string {
  const entries = flavors
    .map((f) => {
      const id = sanitizeFlavorId(f.flavorName);
      return `        create("${id}") {
            dimension = "brand"
            applicationIdSuffix = "${f.applicationIdSuffix || `.${id}`}"
            resValue("string", "app_name", "${f.displayName}")
        }`;
    })
    .join('\n');

  return `android {
    flavorDimensions += "brand"
    productFlavors {
${entries}
    }
}`;
}

export function buildWhiteLabelFlavorsZipEntries(
  flavors: BrandFlavorSpec[],
  basePackageName = 'com.studio.m3.app',
): ZipEntryInput[] {
  const entries: ZipEntryInput[] = [
    {
      path: 'build.gradle.flavors.kts',
      content: `// Drop into app/build.gradle.kts (base package: ${basePackageName})\n${buildGradleProductFlavorsBlock(flavors)}\n`,
    },
    {
      path: 'README_FLAVORS.md',
      content: `# White-Label Multi-Flavor Resource Pack

Copy the \`src/\` folders into your Android Studio app module and merge \`build.gradle.flavors.kts\` into \`app/build.gradle.kts\`.

## Included Brand Flavors (${flavors.length})
${flavors.map((f) => `- **${f.displayName}** (\`${sanitizeFlavorId(f.flavorName)}\`) — Seed \`${f.seedHex}\`, AMOLED Dark: ${f.amoledDark ? 'Yes' : 'No'}`).join('\n')}
`,
    },
  ];

  for (const flavor of flavors) {
    const id = sanitizeFlavorId(flavor.flavorName);
    const theme = generateM3Theme(flavor.seedHex, 'standard', flavor.amoledDark);
    entries.push({
      path: `src/${id}/res/values/colors.xml`,
      content: buildFlavorColorsXml(theme.light, `${flavor.displayName} (Light)`),
    });
    entries.push({
      path: `src/${id}/res/values-night/colors.xml`,
      content: buildFlavorColorsXml(theme.dark, `${flavor.displayName} (Dark)`),
    });
    entries.push({
      path: `src/${id}/res/values/strings.xml`,
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${flavor.displayName.replace(/[<>&"]/g, '')}</string>
</resources>
`,
    });
  }

  return entries;
}
