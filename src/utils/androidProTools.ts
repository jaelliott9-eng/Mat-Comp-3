import { ContrastLevel, M3ColorScheme, ShapeStyle, generateM3Theme } from './m3Color';

export interface SvgPrimitive {
  kind: 'path' | 'circle' | 'rect';
  d: string;
  opacity?: number;
}

export interface ParsedSvgVector {
  viewBoxWidth: number;
  viewBoxHeight: number;
  primitives: SvgPrimitive[];
}

export const STARTER_SVG_ICONS: { id: string; label: string; svg: string }[] = [
  {
    id: 'sparkle',
    label: 'Compose Spark',
    svg: `<svg viewBox="0 0 24 24"><path d="M12 2L14.8 8.8L22 9.3L16.5 14L18.2 21L12 17.3L5.8 21L7.5 14L2 9.3L9.2 8.8L12 2Z"/></svg>`,
  },
  {
    id: 'cloud-bolt',
    label: 'Storm Cloud',
    svg: `<svg viewBox="0 0 24 24"><path d="M6.5 17H17.5C19.98 17 22 14.98 22 12.5C22 10.17 20.22 8.26 17.95 8.03C17.28 5.14 14.7 3 11.6 3C8.01 3 5.1 5.91 5.1 9.5C5.1 9.86 5.13 10.22 5.19 10.57C3.38 11.09 2 12.75 2 14.75C2 16 2.9 17 4.25 17H6.5Z"/><path d="M13 13L10 18H13L11.5 22L15.5 16.5H12.5L13 13Z"/></svg>`,
  },
  {
    id: 'rocket',
    label: 'Launch Badge',
    svg: `<svg viewBox="0 0 24 24"><path d="M12 2C15.5 4.5 17.5 8.5 17.5 13L19.5 15V17.5L15.5 16L13.8 18.5H10.2L8.5 16L4.5 17.5V15L6.5 13C6.5 8.5 8.5 4.5 12 2Z"/><circle cx="12" cy="10" r="2.2"/></svg>`,
  },
  {
    id: 'shield',
    label: 'Verified Shield',
    svg: `<svg viewBox="0 0 24 24"><path d="M12 2L4 5.5V11.5C4 16.55 7.41 21.24 12 22.5C16.59 21.24 20 16.55 20 11.5V5.5L12 2Z"/><path d="M10.2 15.2L7.5 12.5L8.9 11.1L10.2 12.4L15.1 7.5L16.5 8.9L10.2 15.2Z"/></svg>`,
  },
];

function extractAttr(tag: string, attr: string): string | null {
  const regex = new RegExp(`${attr}\\s*=\\s*["']([^"']+)["']`, 'i');
  const match = tag.match(regex);
  return match ? match[1] : null;
}

export function parseSvgToPrimitives(svgText: string): ParsedSvgVector {
  let viewBoxWidth = 24;
  let viewBoxHeight = 24;

  const vbMatch = svgText.match(/viewBox\s*=\s*["']([^"']+)["']/i);
  if (vbMatch) {
    const parts = vbMatch[1]
      .trim()
      .split(/[\s,]+/)
      .map(Number)
      .filter((n) => Number.isFinite(n));
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      viewBoxWidth = parts[2];
      viewBoxHeight = parts[3];
    }
  }

  const primitives: SvgPrimitive[] = [];
  const tagRegex = /<(path|circle|rect)\b[^>]*>/gi;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(svgText)) !== null && primitives.length < 32) {
    const fullTag = match[0];
    const kind = match[1].toLowerCase();
    const rawOpacity = extractAttr(fullTag, 'opacity') ?? extractAttr(fullTag, 'fill-opacity');
    const opacity = rawOpacity ? Math.max(0.1, Math.min(1, Number(rawOpacity) || 1)) : undefined;

    if (kind === 'path') {
      const d = extractAttr(fullTag, 'd')?.replace(/[<>"'`]/g, '').trim();
      if (d) {
        primitives.push({ kind: 'path', d, opacity });
      }
    } else if (kind === 'circle') {
      const cx = Number(extractAttr(fullTag, 'cx') ?? 12);
      const cy = Number(extractAttr(fullTag, 'cy') ?? 12);
      const r = Math.max(0.5, Number(extractAttr(fullTag, 'r') ?? 4));
      const d = `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
      primitives.push({ kind: 'circle', d, opacity });
    } else if (kind === 'rect') {
      const x = Number(extractAttr(fullTag, 'x') ?? 2);
      const y = Number(extractAttr(fullTag, 'y') ?? 2);
      const w = Math.max(1, Number(extractAttr(fullTag, 'width') ?? 20));
      const h = Math.max(1, Number(extractAttr(fullTag, 'height') ?? 20));
      const d = `M ${x} ${y} H ${x + w} V ${y + h} H ${x} Z`;
      primitives.push({ kind: 'rect', d, opacity });
    }
  }

  return { viewBoxWidth, viewBoxHeight, primitives };
}

export function generateComposeImageVectorKt(
  parsed: ParsedSvgVector,
  iconName = 'StudioVectorIcon',
  packageName = 'com.studio.m3.app',
): string {
  const safeName = iconName.replace(/[^A-Za-z0-9_]/g, '') || 'StudioVectorIcon';
  const safePkg = packageName.trim() || 'com.studio.m3.app';
  const pathBlocks =
    parsed.primitives.length === 0
      ? '        // Paste an SVG with <path d="...">, <circle>, or <rect> elements'
      : parsed.primitives
          .map(
            (p) => `        addPath(
            pathData = PathParser().parsePathString("${p.d}").toNodes(),
            fill = SolidColor(Color.Black),${p.opacity !== undefined ? `\n            fillAlpha = ${p.opacity.toFixed(2)}f,` : ''}
        )`,
          )
          .join('\n');

  return `package ${safePkg}.icons

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.unit.dp

val ${safeName}: ImageVector by lazy {
    ImageVector.Builder(
        name = "${safeName}",
        defaultWidth = 24.dp,
        defaultHeight = 24.dp,
        viewportWidth = ${parsed.viewBoxWidth}f,
        viewportHeight = ${parsed.viewBoxHeight}f,
    ).apply {
${pathBlocks}
    }.build()
}`;
}

export function generateAndroidVectorDrawableXml(
  parsed: ParsedSvgVector,
  tintHex = '#6750A4',
): string {
  const paths =
    parsed.primitives.length === 0
      ? '    <!-- No vector paths detected -->'
      : parsed.primitives
          .map(
            (p) =>
              `    <path\n        android:fillColor="#FF000000"${p.opacity !== undefined ? `\n        android:fillAlpha="${p.opacity.toFixed(2)}"` : ''}\n        android:pathData="${p.d}" />`,
          )
          .join('\n');

  return `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="${parsed.viewBoxWidth}"
    android:viewportHeight="${parsed.viewBoxHeight}"
    android:tint="${tintHex}">
${paths}
</vector>`;
}

export type NotificationPresetKind = 'live-progress' | 'media' | 'big-picture';

export interface NotificationStudioConfig {
  kind: NotificationPresetKind;
  appName: string;
  title: string;
  body: string;
  progressPct: number;
  actionLabel: string;
  shortcuts: string[];
}

export function generateNotificationAndShortcutsCode(
  cfg: NotificationStudioConfig,
  scheme: M3ColorScheme,
  packageName = 'com.studio.m3.app',
  tab: 'kotlin' | 'shortcuts' = 'kotlin',
): string {
  const safePkg = packageName.trim() || 'com.studio.m3.app';
  if (tab === 'shortcuts') {
    const entries = cfg.shortcuts
      .slice(0, 4)
      .map((label, idx) => {
        const cleanId = label.toLowerCase().replace(/[^a-z0-9]+/g, '_') || `shortcut_${idx}`;
        return `    <shortcut
        android:shortcutId="${cleanId}"
        android:enabled="true"
        android:icon="@drawable/ic_shortcut_${idx + 1}"
        android:shortcutShortLabel="@string/shortcut_${cleanId}">
        <intent
            android:action="android.intent.action.VIEW"
            android:targetPackage="${safePkg}"
            android:targetClass="${safePkg}.MainActivity" />
    </shortcut>`;
      })
      .join('\n');

    return `<?xml version="1.0" encoding="utf-8"?>
<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">
${entries}
</shortcuts>`;
  }

  const styleBlock =
    cfg.kind === 'live-progress'
      ? `        .setStyle(
            NotificationCompat.ProgressStyle()
                .setProgress(${Math.max(0, Math.min(100, Math.round(cfg.progressPct)))})
                .setStyledByProgress(true)
        )`
      : cfg.kind === 'big-picture'
        ? `        .setStyle(
            NotificationCompat.BigPictureStyle()
                .bigPicture(heroBitmap)
                .setSummaryText("${cfg.body.replace(/"/g, '')}")
        )`
        : `        .setStyle(androidx.media.app.NotificationCompat.MediaStyle())`;

  return `package ${safePkg}.notifications

import android.app.Notification
import android.content.Context
import androidx.core.app.NotificationCompat

fun buildStudioNotification(context: Context, channelId: String): Notification {
    return NotificationCompat.Builder(context, channelId)
        .setSmallIcon(android.R.drawable.ic_dialog_info)
        .setContentTitle("${cfg.title.replace(/"/g, '')}")
        .setContentText("${cfg.body.replace(/"/g, '')}")
        .setColor(0xFF${scheme.primary.slice(1)}.toInt())
        .setColorized(true)
${styleBlock}
        .addAction(0, "${cfg.actionLabel.replace(/"/g, '')}", contentPendingIntent)
        .build()
}`;
}

export type ChartKind = 'bar' | 'area' | 'radial';

export interface ChartDatum {
  label: string;
  value: number;
}

export function generateComposeChartKt(
  kind: ChartKind,
  data: ChartDatum[],
  packageName = 'com.studio.m3.app',
): string {
  const safePkg = packageName.trim() || 'com.studio.m3.app';
  const vals = data.map((d) => `${Math.max(0, Math.round(d.value))}f`).join(', ');
  return `package ${safePkg}.charts

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.*
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp

@Composable
fun StudioExpressive${kind.charAt(0).toUpperCase() + kind.slice(1)}Chart(
    values: List<Float> = listOf(${vals}),
    modifier: Modifier = Modifier.fillMaxWidth().height(180.dp),
) {
    val primary = MaterialTheme.colorScheme.primary
    val secondary = MaterialTheme.colorScheme.secondary
    val tertiary = MaterialTheme.colorScheme.tertiary
    val track = MaterialTheme.colorScheme.surfaceContainerHighest

    Canvas(modifier = modifier) {
        val maxVal = (values.maxOrNull() ?: 100f).coerceAtLeast(1f)
        ${
          kind === 'radial'
            ? `val strokeW = 14.dp.toPx()
        values.take(3).forEachIndexed { idx, v ->
            val inset = idx * (strokeW + 8.dp.toPx())
            val sweep = (v / maxVal) * 360f
            val ringColor = listOf(primary, secondary, tertiary)[idx % 3]
            drawArc(track, 0f, 360f, false, topLeft = Offset(inset, inset), size = Size(size.minDimension - inset * 2, size.minDimension - inset * 2), style = Stroke(strokeW))
            drawArc(ringColor, -90f, sweep, false, topLeft = Offset(inset, inset), size = Size(size.minDimension - inset * 2, size.minDimension - inset * 2), style = Stroke(strokeW, cap = StrokeCap.Round))
        }`
            : `val slotW = size.width / values.size.coerceAtLeast(1)
        values.forEachIndexed { idx, v ->
            val barH = (v / maxVal) * size.height
            drawRoundRect(
                color = if (idx % 2 == 0) primary else secondary,
                topLeft = Offset(idx * slotW + slotW * 0.2f, size.height - barH),
                size = Size(slotW * 0.6f, barH),
                cornerRadius = CornerRadius(10.dp.toPx(), 10.dp.toPx()),
            )
        }`
        }
    }
}`;
}

export interface TokenDiffRow {
  tokenName: string;
  leftValue: string;
  rightValue: string;
  changed: boolean;
  isColor: boolean;
}

export interface ThemeDiffReport {
  leftLabel: string;
  rightLabel: string;
  changedCount: number;
  totalChecked: number;
  rows: TokenDiffRow[];
}

export function computeThemeTokenDiff(params: {
  leftLabel: string;
  leftSeedHex: string;
  leftDark: boolean;
  leftContrast: ContrastLevel;
  leftAmoled: boolean;
  leftShape: ShapeStyle;
  rightLabel: string;
  rightSeedHex: string;
  rightDark: boolean;
  rightContrast: ContrastLevel;
  rightAmoled: boolean;
  rightShape: ShapeStyle;
}): ThemeDiffReport {
  const leftBundle = generateM3Theme(params.leftSeedHex, params.leftContrast, params.leftAmoled);
  const rightBundle = generateM3Theme(params.rightSeedHex, params.rightContrast, params.rightAmoled);
  const ls = params.leftDark ? leftBundle.dark : leftBundle.light;
  const rs = params.rightDark ? rightBundle.dark : rightBundle.light;

  const colorKeys: (keyof M3ColorScheme)[] = [
    'primary',
    'onPrimary',
    'primaryContainer',
    'secondary',
    'secondaryContainer',
    'tertiary',
    'surface',
    'onSurface',
    'surfaceContainerLow',
    'surfaceContainerHigh',
    'outline',
  ];

  const rows: TokenDiffRow[] = [
    {
      tokenName: 'seedHex',
      leftValue: leftBundle.seedHex,
      rightValue: rightBundle.seedHex,
      changed: leftBundle.seedHex !== rightBundle.seedHex,
      isColor: true,
    },
    {
      tokenName: 'shapeStyle',
      leftValue: params.leftShape,
      rightValue: params.rightShape,
      changed: params.leftShape !== params.rightShape,
      isColor: false,
    },
    {
      tokenName: 'contrastLevel',
      leftValue: params.leftContrast,
      rightValue: params.rightContrast,
      changed: params.leftContrast !== params.rightContrast,
      isColor: false,
    },
    ...colorKeys.map((k) => ({
      tokenName: k,
      leftValue: ls[k],
      rightValue: rs[k],
      changed: ls[k].toUpperCase() !== rs[k].toUpperCase(),
      isColor: true,
    })),
  ];

  return {
    leftLabel: params.leftLabel,
    rightLabel: params.rightLabel,
    changedCount: rows.filter((r) => r.changed).length,
    totalChecked: rows.length,
    rows,
  };
}

export function generateTokenDiffMarkdown(report: ThemeDiffReport): string {
  const header = `### Material 3 Token Diff: ${report.leftLabel} → ${report.rightLabel}\nChanged ${report.changedCount} / ${report.totalChecked} tokens\n\n| Token | ${report.leftLabel} | ${report.rightLabel} | Status |\n| --- | --- | --- | --- |`;
  const lines = report.rows.map(
    (r) =>
      `| \`${r.tokenName}\` | \`${r.leftValue}\` | \`${r.rightValue}\` | ${r.changed ? 'Changed' : 'Same'} |`,
  );
  return `${header}\n${lines.join('\n')}`;
}
