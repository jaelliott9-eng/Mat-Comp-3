import {
  ContrastLevel,
  M3ColorScheme,
  ShapeStyle,
  generateM3Theme,
  normalizeHex,
} from './m3Color';

/* -------------------------------------------------------------------------- */
/* 1. Before / After Theme Split-Compare Helpers                              */
/* -------------------------------------------------------------------------- */

export type SplitCompareTargetId = 'amoled' | 'high-contrast' | 'inverted' | 'sunset';

export const SPLIT_COMPARE_TARGETS: {
  id: SplitCompareTargetId;
  label: string;
  description: string;
}[] = [
  { id: 'amoled', label: 'AMOLED Black', description: 'Pure #000000 OLED dark surface' },
  { id: 'high-contrast', label: 'High Contrast', description: 'Boosted WCAG contrast levels' },
  { id: 'inverted', label: 'Opposite Mode', description: 'Light vs Dark inversion' },
  { id: 'sunset', label: 'Warm Sunset', description: 'Amber terracotta comparison seed' },
];

export function computeCompareScheme(
  seedHex: string,
  isDark: boolean,
  targetId: SplitCompareTargetId,
): { label: string; scheme: M3ColorScheme; isDark: boolean } {
  const safeSeed = normalizeHex(seedHex) ?? '#6750A4';
  switch (targetId) {
    case 'amoled': {
      const b = generateM3Theme(safeSeed, 'standard', true);
      return { label: 'AMOLED Pure-Black', scheme: b.dark, isDark: true };
    }
    case 'high-contrast': {
      const b = generateM3Theme(safeSeed, 'high', false);
      return {
        label: `High Contrast ${isDark ? 'Dark' : 'Light'}`,
        scheme: isDark ? b.dark : b.light,
        isDark,
      };
    }
    case 'inverted': {
      const b = generateM3Theme(safeSeed, 'standard', false);
      return {
        label: isDark ? 'Light Mode' : 'Dark Mode',
        scheme: isDark ? b.light : b.dark,
        isDark: !isDark,
      };
    }
    case 'sunset': {
      const b = generateM3Theme('#B45309', 'standard', false);
      return {
        label: `Warm Sunset ${isDark ? 'Dark' : 'Light'}`,
        scheme: isDark ? b.dark : b.light,
        isDark,
      };
    }
  }
}

/* -------------------------------------------------------------------------- */
/* 2. Folder & Notification Badge Styler Kotlin Helper                        */
/* -------------------------------------------------------------------------- */

export type FolderBackdropStyle = 'frosted' | 'tonal' | 'outlined' | 'solid';
export type BadgeDisplayStyle = 'dot' | 'counter' | 'pill';

export function buildFolderBadgeComposeKt(opts: {
  folderTitle: string;
  backdrop: FolderBackdropStyle;
  cornerRadiusDp: number;
  columns: 3 | 4;
  badgeStyle: BadgeDisplayStyle;
  unreadCount: number;
  containerHex: string;
  badgeHex: string;
}): string {
  const title = opts.folderTitle.replace(/"/g, '\\"') || 'Essentials';
  const radius = Math.max(8, Math.min(40, Math.round(opts.cornerRadiusDp)));
  const bg = normalizeHex(opts.containerHex) ?? '#EADDFF';
  const badge = normalizeHex(opts.badgeHex) ?? '#B3261E';
  const alphaExpr = opts.backdrop === 'frosted' ? '.copy(alpha = 0.72f)' : '';
  const borderLine =
    opts.backdrop === 'outlined'
      ? `    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),\n`
      : '';

  const badgeCode =
    opts.badgeStyle === 'dot'
      ? `Badge(containerColor = Color(0xFF${badge.slice(1)}))`
      : opts.badgeStyle === 'pill'
        ? `Badge(containerColor = Color(0xFF${badge.slice(1)})) { Text("${opts.unreadCount} new") }`
        : `Badge(containerColor = Color(0xFF${badge.slice(1)})) { Text("${opts.unreadCount}") }`;

  return `@Composable
fun StudioAppFolder(modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(${radius}.dp),
        color = Color(0xFF${bg.slice(1)})${alphaExpr},
${borderLine}    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                Text("${title}", style = MaterialTheme.typography.titleMedium)
                ${badgeCode}
            }
            // Render ${opts.columns}-column launcher icon grid inside folder
        }
    }
}`;
}

/* -------------------------------------------------------------------------- */
/* 5. Scrollbar, Selection & Overscroll Styler Generators                     */
/* -------------------------------------------------------------------------- */

export type OverscrollMode = 'stretch' | 'glow';

export function buildScrollbarSelectionKt(opts: {
  thumbHex: string;
  selectionHex: string;
  handleAlphaPct: number;
  thumbWidthDp: number;
  overscroll: OverscrollMode;
  packageName?: string;
}): string {
  const pkg = (opts.packageName || 'com.studio.m3.app').replace(/[^a-zA-Z0-9._]/g, '') || 'com.studio.m3.app';
  const thumb = normalizeHex(opts.thumbHex) ?? '#6750A4';
  const sel = normalizeHex(opts.selectionHex) ?? '#6750A4';
  const alpha = (Math.max(10, Math.min(80, opts.handleAlphaPct)) / 100).toFixed(2);
  const w = Math.max(3, Math.min(12, Math.round(opts.thumbWidthDp)));

  return `package ${pkg}.ui.theme

import androidx.compose.foundation.text.selection.LocalTextSelectionColors
import androidx.compose.foundation.text.selection.TextSelectionColors
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.graphics.Color

// Fast-scroll thumb target: ${w}dp wide, Color(0xFF${thumb.slice(1)})
// Overscroll style: ${opts.overscroll === 'stretch' ? 'Android 12+ Stretch EdgeEffect' : 'Classic Glow EdgeEffect'}
private val StudioSelectionColors = TextSelectionColors(
    handleColor = Color(0xFF${sel.slice(1)}),
    backgroundColor = Color(0xFF${sel.slice(1)}).copy(alpha = ${alpha}f),
)

@Composable
fun ProvideStudioSelection(content: @Composable () -> Unit) {
    CompositionLocalProvider(
        LocalTextSelectionColors provides StudioSelectionColors,
        content = content,
    )
}`;
}

export function buildScrollbarThemeXml(thumbHex: string, overscroll: OverscrollMode): string {
  const thumb = normalizeHex(thumbHex) ?? '#6750A4';
  return `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.App.Scrollbars" parent="Theme.Material3.DayNight.NoActionBar">
        <item name="android:colorEdgeEffect">${thumb}</item>
        <item name="android:scrollbarThumbVertical">${thumb}</item>
        <item name="android:scrollbarAlwaysDrawVerticalTrack">false</item>
        <!-- Overscroll mode: ${overscroll} -->
    </style>
</resources>`;
}

/* -------------------------------------------------------------------------- */
/* 6. Seasonal & Mood Theme Packs (Remade Curated Multi-Slot Collection)      */
/* -------------------------------------------------------------------------- */

export interface MoodThemePack {
  id: string;
  name: string;
  season: string;
  tagline: string;
  seedHex: string;
  isDark: boolean;
  amoledBlack: boolean;
  shapeStyle: ShapeStyle;
  contrastLevel: ContrastLevel;
  accentTags: string[];
}

export const MOOD_THEME_PACKS: MoodThemePack[] = [
  {
    id: 'frost-glass',
    name: 'Frost Glass',
    season: 'Winter',
    tagline: 'Glacial ice blue with ultra-clean translucent card rhythm',
    seedHex: '#0284C7',
    isDark: false,
    amoledBlack: false,
    shapeStyle: 'rounded',
    contrastLevel: 'standard',
    accentTags: ['Clean', 'Airy', 'Rounded'],
  },
  {
    id: 'autumn-amber',
    name: 'Autumn Amber',
    season: 'Autumn',
    tagline: 'Toasted ochre, cedar warmth, and high-legibility dark surfaces',
    seedHex: '#B45309',
    isDark: true,
    amoledBlack: false,
    shapeStyle: 'standard',
    contrastLevel: 'standard',
    accentTags: ['Cozy', 'Warm', 'Dark'],
  },
  {
    id: 'sakura-bloom',
    name: 'Sakura Bloom',
    season: 'Spring',
    tagline: 'Soft petal rose balanced with crisp slate ink and pill corners',
    seedHex: '#BE185D',
    isDark: false,
    amoledBlack: false,
    shapeStyle: 'rounded',
    contrastLevel: 'standard',
    accentTags: ['Pastel', 'Expressive', 'Light'],
  },
  {
    id: 'coastal-mist',
    name: 'Coastal Mist',
    season: 'Summer',
    tagline: 'Muted sea-glass teal crafted for relaxed all-day daylight reading',
    seedHex: '#0F766E',
    isDark: false,
    amoledBlack: false,
    shapeStyle: 'standard',
    contrastLevel: 'medium',
    accentTags: ['Calm', 'Teal', 'Balanced'],
  },
  {
    id: 'midnight-signal',
    name: 'Midnight Signal',
    season: 'Night',
    tagline: 'Pure OLED black backdrop with razor-sharp electric indigo accents',
    seedHex: '#4F46E5',
    isDark: true,
    amoledBlack: true,
    shapeStyle: 'sharp',
    contrastLevel: 'high',
    accentTags: ['AMOLED', 'Battery', 'Sharp'],
  },
  {
    id: 'desert-sage',
    name: 'Desert Sage',
    season: 'Minimal',
    tagline: 'Earthy botanical moss tuned for low-fatigue e-ink inspired focus',
    seedHex: '#3F6212',
    isDark: true,
    amoledBlack: false,
    shapeStyle: 'rounded',
    contrastLevel: 'medium',
    accentTags: ['Earthy', 'Focus', 'Botanical'],
  },
  {
    id: 'kyoto-matcha',
    name: 'Kyoto Matcha',
    season: 'Zen',
    tagline: 'Creamy bamboo greens and soft paper whites for calm note-taking',
    seedHex: '#4D7C0F',
    isDark: false,
    amoledBlack: false,
    shapeStyle: 'rounded',
    contrastLevel: 'standard',
    accentTags: ['Calm', 'Organic', 'Light'],
  },
  {
    id: 'obsidian-neon',
    name: 'Obsidian Neon',
    season: 'Cyber',
    tagline: 'Pitch-black OLED surfaces accented with vivid electric cyan highlights',
    seedHex: '#06B6D4',
    isDark: true,
    amoledBlack: true,
    shapeStyle: 'sharp',
    contrastLevel: 'high',
    accentTags: ['OLED', 'Cyan', 'Contrast'],
  },
  {
    id: 'lavender-cloud',
    name: 'Lavender Cloud',
    season: 'Spring',
    tagline: 'Dreamy lilac tints paired with generous pillowy container radii',
    seedHex: '#7C3AED',
    isDark: false,
    amoledBlack: false,
    shapeStyle: 'rounded',
    contrastLevel: 'standard',
    accentTags: ['Soft', 'Lilac', 'Playful'],
  },
  {
    id: 'terracotta-dusk',
    name: 'Terracotta Dusk',
    season: 'Desert',
    tagline: 'Muted canyon clay and warm plum shadows inspired by sunset vistas',
    seedHex: '#C2410C',
    isDark: true,
    amoledBlack: false,
    shapeStyle: 'standard',
    contrastLevel: 'medium',
    accentTags: ['Warm', 'Clay', 'Editorial'],
  },
  {
    id: 'arctic-slate',
    name: 'Arctic Slate',
    season: 'Minimal',
    tagline: 'Balanced cool graphite tones built for crisp developer dashboards',
    seedHex: '#475569',
    isDark: true,
    amoledBlack: false,
    shapeStyle: 'sharp',
    contrastLevel: 'high',
    accentTags: ['Crisp', 'Neutral', 'Pro'],
  },
  {
    id: 'electric-coral',
    name: 'Electric Coral',
    season: 'Summer',
    tagline: 'Energetic coral-vermilion accents ideal for fitness and social apps',
    seedHex: '#E11D48',
    isDark: false,
    amoledBlack: false,
    shapeStyle: 'rounded',
    contrastLevel: 'standard',
    accentTags: ['Vibrant', 'Bold', 'Social'],
  },
];

export function serializeMoodThemePackJson(pack: MoodThemePack): string {
  const bundle = generateM3Theme(pack.seedHex, pack.contrastLevel, pack.amoledBlack);
  const scheme = pack.isDark ? bundle.dark : bundle.light;
  return JSON.stringify(
    {
      format: 'compose-m3-studio.mood-pack',
      version: 2,
      id: pack.id,
      name: pack.name,
      season: pack.season,
      tagline: pack.tagline,
      seedHex: pack.seedHex,
      isDark: pack.isDark,
      amoledBlack: pack.amoledBlack,
      shapeStyle: pack.shapeStyle,
      contrastLevel: pack.contrastLevel,
      previewPalette: {
        primary: scheme.primary,
        primaryContainer: scheme.primaryContainer,
        secondary: scheme.secondary,
        tertiary: scheme.tertiary,
        surface: scheme.surface,
      },
    },
    null,
    2,
  );
}
