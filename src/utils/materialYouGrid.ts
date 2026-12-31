import { StudioFontFamilyId } from './studioPresets';

export type GridDensityMode = 'compact' | 'medium' | 'expanded';

export type WidgetSurfaceToken =
  | 'surfaceContainerLow'
  | 'surfaceContainerHighest'
  | 'primaryContainer'
  | 'secondaryContainer'
  | 'tertiaryContainer';

export type WidgetSpan = '1x1' | '2x1' | '2x2';

export type WidgetKind =
  | 'clock'
  | 'weather'
  | 'media'
  | 'battery'
  | 'focus-timer'
  | 'quick-toggles'
  | 'calendar'
  | 'note'
  | 'steps'
  | 'hydration'
  | 'sleep'
  | 'air-quality'
  | 'transit'
  | 'stocks'
  | 'habits'
  | 'lights'
  | 'countdown'
  | 'world-clock'
  | 'tasks'
  | 'quote'
  | 'custom';

export type CustomWidgetIconId =
  | 'sparkles'
  | 'heart'
  | 'star'
  | 'zap'
  | 'target'
  | 'coffee'
  | 'wallet'
  | 'bell'
  | 'compass';

export const ALL_WIDGET_KINDS: readonly WidgetKind[] = [
  'clock',
  'weather',
  'media',
  'battery',
  'focus-timer',
  'quick-toggles',
  'calendar',
  'note',
  'steps',
  'hydration',
  'sleep',
  'air-quality',
  'transit',
  'stocks',
  'habits',
  'lights',
  'countdown',
  'world-clock',
  'tasks',
  'quote',
  'custom',
];

export interface MaterialYouWidgetConfig {
  id: string;
  kind: WidgetKind;
  title: string;
  subtitle: string;
  accentValue: string;
  span: WidgetSpan;
  surfaceToken: WidgetSurfaceToken;
  cornerRadiusDp: number;
  showBadge: boolean;
  visible: boolean;
  fontFamily?: StudioFontFamilyId | 'inherit';
  customIcon?: CustomWidgetIconId;
  progressPercent?: number;
}

export function getGridColumnCount(mode: GridDensityMode): number {
  switch (mode) {
    case 'compact':
      return 2;
    case 'medium':
      return 4;
    case 'expanded':
      return 6;
  }
}

export function clampWidgetSpan(
  span: WidgetSpan,
  columns: number,
): { cols: number; rows: number } {
  const safeCols = Math.max(1, Math.round(columns));
  switch (span) {
    case '1x1':
      return { cols: 1, rows: 1 };
    case '2x1':
      return { cols: Math.min(2, safeCols), rows: 1 };
    case '2x2':
      return { cols: Math.min(2, safeCols), rows: 2 };
  }
}

export function createDefaultMaterialYouWidgets(): MaterialYouWidgetConfig[] {
  return [
    {
      id: 'w-weather',
      kind: 'weather',
      title: 'Pacific Heights',
      subtitle: 'Crisp & Breezy · AQI 24 · H 71°',
      accentValue: '68°',
      span: '2x2',
      surfaceToken: 'primaryContainer',
      cornerRadiusDp: 28,
      showBadge: true,
      visible: true,
    },
    {
      id: 'w-clock',
      kind: 'clock',
      title: 'World & Local',
      subtitle: 'PST · Next Alarm 07:15',
      accentValue: '09:41',
      span: '2x1',
      surfaceToken: 'secondaryContainer',
      cornerRadiusDp: 28,
      showBadge: false,
      visible: true,
    },
    {
      id: 'w-battery',
      kind: 'battery',
      title: 'Device Care',
      subtitle: '88% · ~14h Left',
      accentValue: '88%',
      span: '1x1',
      surfaceToken: 'tertiaryContainer',
      cornerRadiusDp: 26,
      showBadge: false,
      visible: true,
      progressPercent: 88,
    },
    {
      id: 'w-focus',
      kind: 'focus-timer',
      title: 'Deep Focus',
      subtitle: 'Sprint 2 of 4',
      accentValue: '25:00',
      span: '1x1',
      surfaceToken: 'surfaceContainerHighest',
      cornerRadiusDp: 26,
      showBadge: true,
      visible: true,
      progressPercent: 62,
    },
    {
      id: 'w-media',
      kind: 'media',
      title: 'Solstice Tape',
      subtitle: 'Analog Horizon · 2:14 / 3:48',
      accentValue: 'Playing',
      span: '2x1',
      surfaceToken: 'surfaceContainerLow',
      cornerRadiusDp: 28,
      showBadge: true,
      visible: true,
      progressPercent: 60,
    },
    {
      id: 'w-toggles',
      kind: 'quick-toggles',
      title: 'Quick Deck',
      subtitle: 'Wi-Fi · BT · DND · Theme',
      accentValue: '4 Active',
      span: '2x1',
      surfaceToken: 'surfaceContainerHighest',
      cornerRadiusDp: 26,
      showBadge: false,
      visible: true,
    },
    {
      id: 'w-steps',
      kind: 'steps',
      title: 'Daily Walk',
      subtitle: 'Goal 10,000 steps',
      accentValue: '7,420',
      span: '1x1',
      surfaceToken: 'primaryContainer',
      cornerRadiusDp: 26,
      showBadge: true,
      visible: true,
      progressPercent: 74,
    },
    {
      id: 'w-hydration',
      kind: 'hydration',
      title: 'Hydration',
      subtitle: '6 of 8 glasses',
      accentValue: '75%',
      span: '1x1',
      surfaceToken: 'secondaryContainer',
      cornerRadiusDp: 26,
      showBadge: false,
      visible: true,
      progressPercent: 75,
    },
    {
      id: 'w-calendar',
      kind: 'calendar',
      title: 'Design Critique',
      subtitle: 'Room B · 2:00 PM',
      accentValue: 'Today',
      span: '2x1',
      surfaceToken: 'tertiaryContainer',
      cornerRadiusDp: 24,
      showBadge: true,
      visible: false,
    },
    {
      id: 'w-note',
      kind: 'note',
      title: 'Launch Notes',
      subtitle: 'Release QA',
      accentValue: '4 items',
      span: '1x1',
      surfaceToken: 'secondaryContainer',
      cornerRadiusDp: 22,
      showBadge: false,
      visible: false,
    },
  ];
}

export function moveWidgetOrder(
  widgets: MaterialYouWidgetConfig[],
  id: string,
  direction: -1 | 1,
): MaterialYouWidgetConfig[] {
  const index = widgets.findIndex((w) => w.id === id);
  if (index === -1) return widgets;
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= widgets.length) return widgets;
  const copy = [...widgets];
  const [item] = copy.splice(index, 1);
  copy.splice(targetIndex, 0, item);
  return copy;
}

export function generateWidgetGlanceComposeCode(widget: MaterialYouWidgetConfig): string {
  const colorMap: Record<WidgetSurfaceToken, [string, string]> = {
    surfaceContainerLow: ['MaterialTheme.colorScheme.surfaceContainerLow', 'MaterialTheme.colorScheme.onSurface'],
    surfaceContainerHighest: ['MaterialTheme.colorScheme.surfaceContainerHighest', 'MaterialTheme.colorScheme.onSurface'],
    primaryContainer: ['MaterialTheme.colorScheme.primaryContainer', 'MaterialTheme.colorScheme.onPrimaryContainer'],
    secondaryContainer: ['MaterialTheme.colorScheme.secondaryContainer', 'MaterialTheme.colorScheme.onSecondaryContainer'],
    tertiaryContainer: ['MaterialTheme.colorScheme.tertiaryContainer', 'MaterialTheme.colorScheme.onTertiaryContainer'],
  };
  const [bg, fg] = colorMap[widget.surfaceToken];
  const fnName = widget.title.replace(/[^A-Za-z0-9]/g, '') || 'MaterialYouWidget';

  return `@Composable
fun ${fnName}Widget(modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier.fillMaxSize(),
        shape = RoundedCornerShape(${widget.cornerRadiusDp}.dp),
        color = ${bg},
        contentColor = ${fg},
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.SpaceBetween,
        ) {
            Text(text = "${widget.title}", style = MaterialTheme.typography.titleMedium)
            Text(text = "${widget.accentValue}", style = MaterialTheme.typography.displaySmall)
            Text(text = "${widget.subtitle}", style = MaterialTheme.typography.bodySmall)
        }
    }
}`;
}

export function generateMaterialYouGridComposeCode(
  widgets: MaterialYouWidgetConfig[],
  columns: number,
  gutterDp: number,
  marginDp: number,
): string {
  const visible = widgets.filter((w) => w.visible);
  const items = visible
    .map((w) => {
      const span = clampWidgetSpan(w.span, columns);
      return `        item(span = { GridItemSpan(${span.cols}) }) {
            Surface(
                modifier = Modifier.height(${span.rows * 116}.dp),
                shape = RoundedCornerShape(${w.cornerRadiusDp}.dp),
                color = MaterialTheme.colorScheme.${w.surfaceToken},
            ) {
                // ${w.title}: ${w.accentValue}
            }
        }`;
    })
    .join('\n');

  return `@Composable
fun MaterialYouAdaptiveGrid(modifier: Modifier = Modifier) {
    LazyVerticalGrid(
        columns = GridCells.Fixed(${columns}),
        contentPadding = PaddingValues(${marginDp}.dp),
        horizontalArrangement = Arrangement.spacedBy(${gutterDp}.dp),
        verticalArrangement = Arrangement.spacedBy(${gutterDp}.dp),
        modifier = modifier.fillMaxSize(),
    ) {
${items}
    }
}`;
}

export function generateJetpackGlanceAppWidgetKt(
  widget: MaterialYouWidgetConfig,
  packageName = 'com.studio.m3.app',
): string {
  const safePkg = packageName.trim() || 'com.studio.m3.app';
  const classBase = widget.title.replace(/[^A-Za-z0-9]/g, '') || 'MaterialYou';
  const colorMap: Record<WidgetSurfaceToken, [string, string]> = {
    surfaceContainerLow: ['GlanceTheme.colors.surface', 'GlanceTheme.colors.onSurface'],
    surfaceContainerHighest: ['GlanceTheme.colors.surfaceVariant', 'GlanceTheme.colors.onSurfaceVariant'],
    primaryContainer: ['GlanceTheme.colors.primaryContainer', 'GlanceTheme.colors.onPrimaryContainer'],
    secondaryContainer: ['GlanceTheme.colors.secondaryContainer', 'GlanceTheme.colors.onSecondaryContainer'],
    tertiaryContainer: ['GlanceTheme.colors.tertiaryContainer', 'GlanceTheme.colors.onTertiaryContainer'],
  };
  const [bg, fg] = colorMap[widget.surfaceToken];

  return `package ${safePkg}.glance

import android.content.Context
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.GlanceTheme
import androidx.glance.action.actionStartActivity
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.*
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle

class ${classBase}GlanceWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        provideContent {
            GlanceTheme {
                Column(
                    modifier = GlanceModifier
                        .fillMaxSize()
                        .cornerRadius(${widget.cornerRadiusDp}.dp)
                        .background(${bg})
                        .padding(16.dp)
                        .clickable(actionStartActivity<${safePkg}.MainActivity>()),
                    verticalAlignment = Alignment.Vertical.CenterVertically,
                ) {
                    Text(
                        text = "${widget.title}",
                        style = TextStyle(color = ${fg}, fontSize = 13.sp, fontWeight = FontWeight.Medium),
                    )
                    Spacer(GlanceModifier.height(6.dp))
                    Text(
                        text = "${widget.accentValue}",
                        style = TextStyle(color = ${fg}, fontSize = 26.sp, fontWeight = FontWeight.Bold),
                    )
                    Spacer(GlanceModifier.height(4.dp))
                    Text(
                        text = "${widget.subtitle}",
                        style = TextStyle(color = ${fg}, fontSize = 11.sp),
                    )
                }
            }
        }
    }
}

class ${classBase}WidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = ${classBase}GlanceWidget()
}`;
}
