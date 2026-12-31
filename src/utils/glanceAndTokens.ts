import { ContrastLevel, ShapeStyle, normalizeHex } from './m3Color';
import { MaterialYouWidgetConfig, WidgetSurfaceToken } from './materialYouGrid';
import { StudioFontFamilyId, STUDIO_FONT_OPTIONS } from './studioPresets';

/* -------------------------------------------------------------------------- */
/* Jetpack Glance Responsive Widget Export Bundle                             */
/* -------------------------------------------------------------------------- */

export interface GlanceExportBundle {
  widgetClassName: string;
  receiverClassName: string;
  xmlFileName: string;
  widgetKt: string;
  receiverKt: string;
  widgetInfoXml: string;
}

function toPascalIdentifier(raw: string, fallback: string): string {
  const cleaned = raw.replace(/[^A-Za-z0-9]+/g, ' ').trim();
  if (!cleaned) return fallback;
  return cleaned
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')
    .replace(/^[0-9]+/, '');
}

function toSnakeSlug(raw: string, fallback: string): string {
  const slug = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return slug || fallback;
}

function glanceColorToken(surface: WidgetSurfaceToken): { bg: string; fg: string } {
  switch (surface) {
    case 'primaryContainer':
      return { bg: 'GlanceTheme.colors.primaryContainer', fg: 'GlanceTheme.colors.onPrimaryContainer' };
    case 'secondaryContainer':
      return { bg: 'GlanceTheme.colors.secondaryContainer', fg: 'GlanceTheme.colors.onSecondaryContainer' };
    case 'tertiaryContainer':
      return { bg: 'GlanceTheme.colors.tertiaryContainer', fg: 'GlanceTheme.colors.onTertiaryContainer' };
    case 'surfaceContainerLow':
      return { bg: 'GlanceTheme.colors.widgetBackground', fg: 'GlanceTheme.colors.onSurface' };
    case 'surfaceContainerHighest':
      return { bg: 'GlanceTheme.colors.surfaceVariant', fg: 'GlanceTheme.colors.onSurfaceVariant' };
  }
}

export function generateGlanceResponsiveBundle(
  widget: MaterialYouWidgetConfig,
  packageName = 'com.studio.m3.app',
): GlanceExportBundle {
  const pkg = packageName.replace(/[^a-zA-Z0-9._]/g, '') || 'com.studio.m3.app';
  const baseName = toPascalIdentifier(widget.title, 'Studio') || 'Studio';
  const widgetClassName = `${baseName}GlanceWidget`;
  const receiverClassName = `${baseName}WidgetReceiver`;
  const xmlFileName = `${toSnakeSlug(widget.title, 'studio')}_widget_info.xml`;
  const { bg, fg } = glanceColorToken(widget.surfaceToken);
  const safeTitle = widget.title.replace(/"/g, '\\"');
  const safeValue = widget.accentValue.replace(/"/g, '\\"');
  const safeSub = widget.subtitle.replace(/"/g, '\\"');

  const widgetKt = `package ${pkg}.widgets

import android.content.Context
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.GlanceTheme
import androidx.glance.LocalSize
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.SizeMode
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Column
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.padding
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle

class ${widgetClassName} : GlanceAppWidget() {

    companion object {
        private val SMALL_SQUARE = DpSize(110.dp, 110.dp)
        private val HORIZONTAL_RECT = DpSize(240.dp, 110.dp)
        private val LARGE_CARD = DpSize(260.dp, 220.dp)
    }

    override val sizeMode = SizeMode.Responsive(
        setOf(SMALL_SQUARE, HORIZONTAL_RECT, LARGE_CARD),
    )

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        provideContent {
            GlanceTheme {
                val size = LocalSize.current
                val showSubtitle = size.width >= HORIZONTAL_RECT.width || size.height >= LARGE_CARD.height
                Column(
                    modifier = GlanceModifier
                        .fillMaxSize()
                        .cornerRadius(${widget.cornerRadiusDp}.dp)
                        .background(${bg})
                        .padding(14.dp),
                    verticalAlignment = Alignment.Vertical.CenterVertically,
                ) {
                    Text(
                        text = "${safeTitle}",
                        style = TextStyle(color = ${fg}, fontSize = 13.sp, fontWeight = FontWeight.Medium),
                    )
                    Text(
                        text = "${safeValue}",
                        style = TextStyle(color = ${fg}, fontSize = if (size.height >= LARGE_CARD.height) 32.sp else 24.sp, fontWeight = FontWeight.Bold),
                    )
                    if (showSubtitle) {
                        Text(
                            text = "${safeSub}",
                            style = TextStyle(color = ${fg}, fontSize = 12.sp),
                        )
                    }
                }
            }
        }
    }
}
`;

  const receiverKt = `package ${pkg}.widgets

import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver

class ${receiverClassName} : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = ${widgetClassName}()
}

/* Register inside AndroidManifest.xml <application>:
<receiver
    android:name=".widgets.${receiverClassName}"
    android:exported="true">
    <intent-filter>
        <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
    </intent-filter>
    <meta-data
        android:name="android.appwidget.provider"
        android:resource="@xml/${xmlFileName.replace('.xml', '')}" />
</receiver>
*/
`;

  const minW = widget.span === '1x1' ? 110 : 250;
  const minH = widget.span === '2x2' ? 220 : 110;
  const targetCellsX = widget.span === '1x1' ? 2 : 4;
  const targetCellsY = widget.span === '2x2' ? 3 : 2;

  const widgetInfoXml = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="${minW}dp"
    android:minHeight="${minH}dp"
    android:targetCellWidth="${targetCellsX}"
    android:targetCellHeight="${targetCellsY}"
    android:resizeMode="horizontal|vertical"
    android:widgetCategory="home_screen"
    android:updatePeriodMillis="1800000"
    android:initialLayout="@layout/glance_default_loading_layout" />
`;

  return { widgetClassName, receiverClassName, xmlFileName, widgetKt, receiverKt, widgetInfoXml };
}

/* -------------------------------------------------------------------------- */
/* Catalog Density Modes & 48dp Touch-Target Heatmap                          */
/* -------------------------------------------------------------------------- */

export type CatalogDensityMode = 'comfortable' | 'standard' | 'compact';

export interface CatalogDensityMetrics {
  mode: CatalogDensityMode;
  label: string;
  stagePaddingPx: number;
  widgetGapPx: number;
  scaleFactor: number;
  minButtonHeightDp: number;
  iconButtonSizeDp: number;
  chipHeightDp: number;
  listRowHeightDp: number;
  failingTargetsCount: number;
}

export function getCatalogDensityMetrics(mode: CatalogDensityMode): CatalogDensityMetrics {
  switch (mode) {
    case 'comfortable':
      return {
        mode,
        label: 'Comfortable',
        stagePaddingPx: 40,
        widgetGapPx: 20,
        scaleFactor: 1.06,
        minButtonHeightDp: 52,
        iconButtonSizeDp: 52,
        chipHeightDp: 48,
        listRowHeightDp: 68,
        failingTargetsCount: 0,
      };
    case 'standard':
      return {
        mode,
        label: 'Standard',
        stagePaddingPx: 32,
        widgetGapPx: 14,
        scaleFactor: 1.0,
        minButtonHeightDp: 48,
        iconButtonSizeDp: 48,
        chipHeightDp: 40,
        listRowHeightDp: 56,
        failingTargetsCount: 1,
      };
    case 'compact':
      return {
        mode,
        label: 'Compact',
        stagePaddingPx: 20,
        widgetGapPx: 8,
        scaleFactor: 0.9,
        minButtonHeightDp: 36,
        iconButtonSizeDp: 36,
        chipHeightDp: 32,
        listRowHeightDp: 44,
        failingTargetsCount: 4,
      };
  }
}

/* -------------------------------------------------------------------------- */
/* Universal Figma Variables / Tokens Studio / W3C DTCG Importer              */
/* -------------------------------------------------------------------------- */

export interface UniversalTokensSwatch {
  name: string;
  hex: string;
}

export interface UniversalTokensPatch {
  detectedFormat: 'W3C DTCG' | 'Tokens Studio' | 'Figma Variables' | 'Flat Tokens';
  seedHex?: string;
  shapeStyle?: ShapeStyle;
  contrastLevel?: ContrastLevel;
  typeScale?: number;
  displayFont?: StudioFontFamilyId;
  bodyFont?: StudioFontFamilyId;
  cornerRadiusDp?: number;
  swatches: UniversalTokensSwatch[];
  summary: string[];
}

export type UniversalTokensParseResult =
  | { ok: true; patch: UniversalTokensPatch }
  | { ok: false; error: string };

function mapRadiusToShapeStyle(radiusDp: number): ShapeStyle {
  if (radiusDp <= 6) return 'sharp';
  if (radiusDp >= 18) return 'rounded';
  return 'standard';
}

function matchStudioFontId(rawName: unknown): StudioFontFamilyId | undefined {
  if (typeof rawName !== 'string') return undefined;
  const lower = rawName.toLowerCase().trim();
  const match = STUDIO_FONT_OPTIONS.find(
    (opt) => opt.id !== 'custom' && (opt.id === lower || opt.label.toLowerCase() === lower),
  );
  return match?.id;
}

function parseRgbaObjectToHex(val: unknown): string | null {
  if (!val || typeof val !== 'object') return null;
  const obj = val as Record<string, unknown>;
  if (typeof obj.r === 'number' && typeof obj.g === 'number' && typeof obj.b === 'number') {
    const scale = obj.r <= 1 && obj.g <= 1 && obj.b <= 1 ? 255 : 1;
    const toHex = (n: number) =>
      Math.max(0, Math.min(255, Math.round(n * scale)))
        .toString(16)
        .padStart(2, '0');
    return `#${toHex(obj.r)}${toHex(obj.g)}${toHex(obj.b)}`.toUpperCase();
  }
  return null;
}

function parseNumberLike(val: unknown): number | null {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const m = val.match(/-?\d+(\.\d+)?/);
    if (m) return Number(m[0]);
  }
  return null;
}

export function parseUniversalDesignTokensJson(rawText: string): UniversalTokensParseResult {
  let root: Record<string, unknown>;
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Tokens file must be a JSON object.' };
    }
    root = parsed as Record<string, unknown>;
  } catch {
    return { ok: false, error: 'Invalid JSON syntax. Check commas, quotes, or brackets.' };
  }

  const patch: UniversalTokensPatch = {
    detectedFormat: 'Flat Tokens',
    swatches: [],
    summary: [],
  };

  const pushSwatch = (name: string, hexCandidate: string | null) => {
    if (!hexCandidate || patch.swatches.length >= 8) return;
    if (patch.swatches.some((s) => s.name === name)) return;
    patch.swatches.push({ name, hex: hexCandidate });
  };

  // 1. Figma Variables JSON export (`{ variables: [...] }`)
  if (Array.isArray(root.variables)) {
    patch.detectedFormat = 'Figma Variables';
    for (const v of root.variables) {
      if (!v || typeof v !== 'object') continue;
      const entry = v as Record<string, unknown>;
      const name = typeof entry.name === 'string' ? entry.name : 'token';
      const modes =
        entry.valuesByMode && typeof entry.valuesByMode === 'object'
          ? Object.values(entry.valuesByMode as Record<string, unknown>)
          : [];
      const firstVal = modes[0];
      const lowerName = name.toLowerCase();

      if (entry.resolvedType === 'COLOR') {
        const hex =
          typeof firstVal === 'string' ? normalizeHex(firstVal) : parseRgbaObjectToHex(firstVal);
        if (hex) {
          pushSwatch(name, hex);
          if (!patch.seedHex && (lowerName.includes('primary') || lowerName.includes('seed') || lowerName.includes('brand'))) {
            patch.seedHex = hex;
          }
        }
      } else if (entry.resolvedType === 'FLOAT') {
        const num = parseNumberLike(firstVal);
        if (num !== null) {
          if (lowerName.includes('radius') && patch.cornerRadiusDp === undefined) {
            patch.cornerRadiusDp = Math.round(Math.max(0, Math.min(36, num)));
            patch.shapeStyle = mapRadiusToShapeStyle(patch.cornerRadiusDp);
          } else if (lowerName.includes('scale') && num >= 0.85 && num <= 1.25 && patch.typeScale === undefined) {
            patch.typeScale = Number(num.toFixed(2));
          }
        }
      } else if (entry.resolvedType === 'STRING') {
        const fontId = matchStudioFontId(firstVal);
        if (fontId && lowerName.includes('display')) patch.displayFont = fontId;
        if (fontId && lowerName.includes('body')) patch.bodyFont = fontId;
      }
    }
  } else {
    // 2. W3C DTCG ($value/$type), Tokens Studio (value/type), or flat nested object
    let sawDtcg = false;
    let sawTokensStudio = false;

    const walk = (node: unknown, path: string[]) => {
      if (!node || typeof node !== 'object' || Array.isArray(node)) return;
      const obj = node as Record<string, unknown>;
      const hasDtcgValue = '$value' in obj;
      const hasTsValue = 'value' in obj && !('$value' in obj) && ('type' in obj || Object.keys(obj).length <= 3);

      if (hasDtcgValue || hasTsValue) {
        if (hasDtcgValue) sawDtcg = true;
        if (hasTsValue) sawTokensStudio = true;
        const val = hasDtcgValue ? obj.$value : obj.value;
        const tokenType = String((hasDtcgValue ? obj.$type : obj.type) ?? '').toLowerCase();
        const keyPath = path.join('.');
        const lowerPath = keyPath.toLowerCase();

        if (typeof val === 'string') {
          const hex = normalizeHex(val);
          if (hex && (tokenType === 'color' || !tokenType || lowerPath.includes('color') || lowerPath.includes('seed'))) {
            pushSwatch(keyPath, hex);
            if (!patch.seedHex && (lowerPath.includes('seed') || lowerPath.includes('primary') || lowerPath.includes('brand'))) {
              if (!lowerPath.includes('onprimary') && !lowerPath.includes('container')) {
                patch.seedHex = hex;
              }
            }
          } else if (tokenType === 'fontfamily' || lowerPath.includes('font')) {
            const matchedFont = matchStudioFontId(val);
            if (matchedFont) {
              if (lowerPath.includes('display') || lowerPath.includes('heading')) {
                patch.displayFont = matchedFont;
              } else if (lowerPath.includes('body') || lowerPath.includes('text')) {
                patch.bodyFont = matchedFont;
              }
            }
          } else if (lowerPath.includes('family') && lowerPath.includes('shape')) {
            if (val === 'sharp' || val === 'standard' || val === 'rounded') {
              patch.shapeStyle = val;
            }
          }
        }

        const num = parseNumberLike(val);
        if (num !== null) {
          if (
            (tokenType === 'borderradius' || lowerPath.includes('radius')) &&
            !lowerPath.includes('extralarge') &&
            patch.cornerRadiusDp === undefined
          ) {
            if (lowerPath.includes('medium') || lowerPath.includes('md') || lowerPath.includes('default') || !lowerPath.includes('small')) {
              patch.cornerRadiusDp = Math.round(Math.max(0, Math.min(36, num)));
              if (!patch.shapeStyle) patch.shapeStyle = mapRadiusToShapeStyle(patch.cornerRadiusDp);
            }
          }
          if (lowerPath.includes('scale') && num >= 0.85 && num <= 1.25 && patch.typeScale === undefined) {
            patch.typeScale = Number(num.toFixed(2));
          }
        }
        return;
      }

      for (const [k, child] of Object.entries(obj)) {
        if (k === '$schema' || k === '$extensions') continue;
        walk(child, [...path, k]);
      }
    };

    walk(root, []);

    const ext =
      root.$extensions && typeof root.$extensions === 'object'
        ? ((root.$extensions as Record<string, unknown>).composeM3Studio as Record<string, unknown> | undefined)
        : undefined;
    if (ext) {
      if (ext.contrastLevel === 'standard' || ext.contrastLevel === 'medium' || ext.contrastLevel === 'high') {
        patch.contrastLevel = ext.contrastLevel;
      }
      if (ext.shapeStyle === 'sharp' || ext.shapeStyle === 'standard' || ext.shapeStyle === 'rounded') {
        patch.shapeStyle = ext.shapeStyle;
      }
    }

    if (sawDtcg) patch.detectedFormat = 'W3C DTCG';
    else if (sawTokensStudio) patch.detectedFormat = 'Tokens Studio';
  }

  // Fallback seed to first extracted swatch if no explicit primary/seed key matched
  if (!patch.seedHex && patch.swatches.length > 0) {
    patch.seedHex = patch.swatches[0].hex;
  }

  if (patch.seedHex) patch.summary.push(`seed ${patch.seedHex}`);
  if (patch.shapeStyle) patch.summary.push(`${patch.shapeStyle} shape`);
  if (patch.contrastLevel) patch.summary.push(`${patch.contrastLevel} contrast`);
  if (patch.typeScale !== undefined) patch.summary.push(`${patch.typeScale}x scale`);
  if (patch.displayFont) patch.summary.push(`display ${patch.displayFont}`);
  if (patch.bodyFont) patch.summary.push(`body ${patch.bodyFont}`);

  if (patch.summary.length === 0) {
    return {
      ok: false,
      error: 'No recognizable colors, radii, fonts, or scales found in that JSON.',
    };
  }

  return { ok: true, patch };
}

export const SAMPLE_DESIGN_TOKENS_PRESETS: { id: string; label: string; json: string }[] = [
  {
    id: 'figma-variables',
    label: 'Figma Variables',
    json: JSON.stringify(
      {
        variables: [
          { name: 'color/brand/primary', resolvedType: 'COLOR', valuesByMode: { '1:0': { r: 0.145, g: 0.388, b: 0.922 } } },
          { name: 'color/brand/secondary', resolvedType: 'COLOR', valuesByMode: { '1:0': { r: 0.31, g: 0.275, b: 0.898 } } },
          { name: 'radius/card/medium', resolvedType: 'FLOAT', valuesByMode: { '1:0': 20 } },
          { name: 'type/scale', resolvedType: 'FLOAT', valuesByMode: { '1:0': 1.05 } },
          { name: 'type/displayFont', resolvedType: 'STRING', valuesByMode: { '1:0': 'Space Grotesk' } },
          { name: 'type/bodyFont', resolvedType: 'STRING', valuesByMode: { '1:0': 'DM Sans' } },
        ],
      },
      null,
      2,
    ),
  },
  {
    id: 'tokens-studio',
    label: 'Tokens Studio',
    json: JSON.stringify(
      {
        global: {
          brand: {
            primary: { value: '#0F766E', type: 'color' },
            accent: { value: '#D97706', type: 'color' },
          },
          borderRadius: {
            md: { value: '6px', type: 'borderRadius' },
          },
          typography: {
            scale: { value: 0.95, type: 'number' },
            displayFont: { value: 'Fraunces Serif', type: 'fontFamily' },
          },
        },
      },
      null,
      2,
    ),
  },
  {
    id: 'w3c-dtcg',
    label: 'W3C DTCG',
    json: JSON.stringify(
      {
        $schema: 'https://tr.designtokens.org/format/',
        seed: { $value: '#9D174D', $type: 'color' },
        shape: { family: { $value: 'rounded', $type: 'string' }, medium: { $value: '22px', $type: 'dimension' } },
        typography: {
          scale: { $value: 1.1, $type: 'number' },
          displayFont: { $value: 'Plus Jakarta Sans', $type: 'fontFamily' },
          bodyFont: { $value: 'Nunito', $type: 'fontFamily' },
        },
      },
      null,
      2,
    ),
  },
];
