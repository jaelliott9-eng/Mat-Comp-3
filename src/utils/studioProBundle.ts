import {
  AdaptiveIconSplashConfig,
  IconGlyphId,
  generateAdaptiveIconXml,
  generateIconBackgroundXml,
  generateSplashThemeXml,
  resolveIconColors,
} from './adaptiveIconSplash';
import {
  M3ColorScheme,
  hexToHsv,
  hexToRgb,
  hsvToHex,
  normalizeHex,
  rgbToHex,
} from './m3Color';
import { ZipEntryInput } from './zipExporter';

/* -------------------------------------------------------------------------- */
/* 1. Interactive Color Harmony Wheel                                         */
/* -------------------------------------------------------------------------- */

export type HarmonyMode =
  | 'complementary'
  | 'analogous'
  | 'triadic'
  | 'split-complementary'
  | 'monochrome';

export const HARMONY_MODE_OPTIONS: {
  id: HarmonyMode;
  label: string;
  offsets: number[];
}[] = [
  { id: 'complementary', label: 'Complementary', offsets: [0, 180, 30, 210] },
  { id: 'analogous', label: 'Analogous', offsets: [0, 30, -30, 60] },
  { id: 'triadic', label: 'Triadic', offsets: [0, 120, 240, 60] },
  { id: 'split-complementary', label: 'Split-Comp', offsets: [0, 150, 210, 30] },
  { id: 'monochrome', label: 'Monochrome', offsets: [0, 0, 0, 0] },
];

export interface HarmonySlotResult {
  role: 'Primary' | 'Secondary' | 'Tertiary' | 'Highlight';
  hex: string;
  hue: number;
}

export function computeHarmonySeeds(
  seedHex: string,
  mode: HarmonyMode,
  hueShift = 0,
): HarmonySlotResult[] {
  const safe = normalizeHex(seedHex) ?? '#6750A4';
  const base = hexToHsv(safe);
  const preset = HARMONY_MODE_OPTIONS.find((m) => m.id === mode) ?? HARMONY_MODE_OPTIONS[0];
  const roles: HarmonySlotResult['role'][] = ['Primary', 'Secondary', 'Tertiary', 'Highlight'];

  return preset.offsets.map((offset, idx) => {
    const targetHue = (base.h + hueShift + offset + 360) % 360;
    const sat =
      mode === 'monochrome'
        ? Math.max(12, Math.min(95, base.s * [1, 0.72, 0.85, 0.4][idx]))
        : Math.max(28, Math.min(90, base.s * [1, 0.86, 0.92, 0.72][idx]));
    const val =
      mode === 'monochrome'
        ? Math.max(28, Math.min(96, [base.v, base.v + 16, base.v - 18, base.v + 24][idx]))
        : Math.max(38, Math.min(94, [base.v, base.v + 6, base.v - 6, base.v + 14][idx]));
    return {
      role: roles[idx],
      hex: hsvToHex(targetHue, sat, val),
      hue: Math.round(targetHue),
    };
  });
}

/* -------------------------------------------------------------------------- */
/* 2. Dark-Mode Elevation & Low-Light Surface Tuner                           */
/* -------------------------------------------------------------------------- */

export interface DarkElevationLevel {
  dp: number;
  label: string;
  hex: string;
  alphaPct: number;
}

export function blendHexToward(baseHex: string, tintHex: string, ratio: number): string {
  const [br, bg, bb] = hexToRgb(normalizeHex(baseHex) ?? '#000000');
  const [tr, tg, tb] = hexToRgb(normalizeHex(tintHex) ?? '#D0BCFF');
  const t = Math.max(0, Math.min(1, ratio));
  return rgbToHex(br + (tr - br) * t, bg + (tg - bg) * t, bb + (tb - bb) * t);
}

export function computeDarkElevationRamp(
  floorHex: string,
  tintHex: string,
  tintStrength: number, // 0..1.8 multiplier
): DarkElevationLevel[] {
  const steps: { dp: number; label: string; baseAlpha: number }[] = [
    { dp: 0, label: 'Floor', baseAlpha: 0 },
    { dp: 1, label: 'Low', baseAlpha: 0.05 },
    { dp: 3, label: 'Card', baseAlpha: 0.09 },
    { dp: 6, label: 'Sheet', baseAlpha: 0.13 },
    { dp: 8, label: 'Bar', baseAlpha: 0.16 },
    { dp: 12, label: 'Modal', baseAlpha: 0.2 },
  ];
  const strength = Math.max(0, Math.min(2, tintStrength));
  return steps.map((s) => {
    const ratio = Math.min(0.42, s.baseAlpha * strength);
    return {
      dp: s.dp,
      label: s.label,
      hex: blendHexToward(floorHex, tintHex, ratio),
      alphaPct: Math.round(ratio * 100),
    };
  });
}

export function buildDarkElevationComposeKt(opts: {
  floorHex: string;
  ramp: DarkElevationLevel[];
  borderAlpha: number;
  packageName?: string;
}): string {
  const pkg = opts.packageName?.trim() || 'com.example.studio';
  const lines = opts.ramp
    .map((lvl) => `    val Surface${lvl.dp}dp = Color(0xFF${lvl.hex.slice(1)}) // +${lvl.alphaPct}% tint`)
    .join('\n');
  return `package ${pkg}.ui.theme

import androidx.compose.ui.graphics.Color

object StudioDarkSurfaces {
    val BaseFloor = Color(0xFF${(normalizeHex(opts.floorHex) ?? '#0B0B0F').slice(1)})
${lines}
    val HairlineBorderAlpha = ${Math.max(0, Math.min(0.4, opts.borderAlpha)).toFixed(2)}f
}
`;
}

/* -------------------------------------------------------------------------- */
/* 3. Android Settings Screen Compose Generator                               */
/* -------------------------------------------------------------------------- */

export function buildSettingsScreenComposeKt(opts: {
  profileName: string;
  notificationsOn: boolean;
  darkFollowSystem: boolean;
  textScalePct: number;
  syncMode: 'wifi' | 'always' | 'manual';
  primaryHex: string;
  packageName?: string;
}): string {
  const pkg = opts.packageName?.trim() || 'com.example.studio';
  const safeName = opts.profileName.replace(/"/g, '\\"') || 'Alex Morgan';
  return `package ${pkg}.settings

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun StudioSettingsScreen() {
    var notificationsEnabled by remember { mutableStateOf(${opts.notificationsOn}) }
    var followSystemDark by remember { mutableStateOf(${opts.darkFollowSystem}) }
    var textScale by remember { mutableStateOf(${(opts.textScalePct / 100).toFixed(2)}f) }
    val syncPolicy = "${opts.syncMode}"

    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("${safeName}", style = MaterialTheme.typography.titleLarge)
        ListItem(
            headlineContent = { Text("Push notifications") },
            trailingContent = { Switch(checked = notificationsEnabled, onCheckedChange = { notificationsEnabled = it }) },
        )
        ListItem(
            headlineContent = { Text("Match system dark theme") },
            trailingContent = { Switch(checked = followSystemDark, onCheckedChange = { followSystemDark = it }) },
        )
        Slider(value = textScale, onValueChange = { textScale = it }, valueRange = 0.85f..1.3f)
        Text("Cloud sync policy: $syncPolicy", style = MaterialTheme.typography.bodySmall)
    }
}
`;
}

/* -------------------------------------------------------------------------- */
/* 4. Toast, Tooltip & Spotlight Coachmark Compose Generator                  */
/* -------------------------------------------------------------------------- */

export function buildFeedbackOverlaysComposeKt(opts: {
  toastText: string;
  tooltipText: string;
  coachmarkTitle: string;
  cornerDp: number;
  packageName?: string;
}): string {
  const pkg = opts.packageName?.trim() || 'com.example.studio';
  const esc = (s: string) => s.replace(/"/g, '\\"');
  return `package ${pkg}.components

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.dp

object StudioFeedbackTokens {
    val OverlayShape = RoundedCornerShape(${Math.max(6, Math.min(32, Math.round(opts.cornerDp)))}.dp)
    const val ToastMessage = "${esc(opts.toastText)}"
    const val TooltipCopy = "${esc(opts.tooltipText)}"
    const val CoachmarkHeadline = "${esc(opts.coachmarkTitle)}"
}
`;
}

/* -------------------------------------------------------------------------- */
/* 5. App Icon Long-Press Shortcuts (shortcuts.xml) Generator                 */
/* -------------------------------------------------------------------------- */

export interface AppShortcutEntry {
  id: string;
  shortLabel: string;
  longLabel: string;
  actionRoute: string;
  enabled: boolean;
}

function xmlEscape(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildShortcutsXml(
  packageName: string,
  items: AppShortcutEntry[],
): string {
  const pkg = packageName.trim() || 'com.example.studio';
  const active = items.filter((i) => i.enabled);
  const blocks = active
    .map((item) => {
      const safeId = item.id.replace(/[^a-zA-Z0-9_]/g, '_') || 'shortcut';
      const route = item.actionRoute.startsWith('/') ? item.actionRoute : `/${item.actionRoute}`;
      return `    <shortcut
        android:shortcutId="${safeId}"
        android:enabled="true"
        android:icon="@drawable/ic_shortcut_${safeId}"
        android:shortcutShortLabel="@string/shortcut_${safeId}_short"
        android:shortcutLongLabel="@string/shortcut_${safeId}_long">
        <intent
            android:action="android.intent.action.VIEW"
            android:targetPackage="${xmlEscape(pkg)}"
            android:targetClass="${xmlEscape(pkg)}.MainActivity"
            android:data="app://studio${xmlEscape(route)}" />
    </shortcut>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="utf-8"?>
<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">
${blocks}
</shortcuts>
`;
}

/* -------------------------------------------------------------------------- */
/* 6. Theme Release Notes & Changelog Builder                                 */
/* -------------------------------------------------------------------------- */

export interface PaletteDiffEntry {
  role: string;
  before: string;
  after: string;
}

export function diffThemePalettes(
  before: Record<string, string>,
  after: Record<string, string>,
): PaletteDiffEntry[] {
  const keys = Array.from(new Set([...Object.keys(before), ...Object.keys(after)]));
  const diffs: PaletteDiffEntry[] = [];
  for (const key of keys) {
    const b = (normalizeHex(before[key] ?? '') ?? '').toUpperCase();
    const a = (normalizeHex(after[key] ?? '') ?? '').toUpperCase();
    if (b !== a) {
      diffs.push({ role: key, before: b || '—', after: a || '—' });
    }
  }
  return diffs;
}

export function buildReleaseNotesMarkdown(opts: {
  packName: string;
  version: string;
  previousVersion: string;
  highlights: string[];
  diffs: PaletteDiffEntry[];
}): string {
  const title = opts.packName.trim() || 'Studio Theme Pack';
  const bullets = opts.highlights
    .map((h) => h.trim())
    .filter(Boolean)
    .map((h) => `- ${h}`)
    .join('\n');
  const diffSection =
    opts.diffs.length === 0
      ? '_No color role changes since the baseline snapshot._'
      : opts.diffs.map((d) => `- **${d.role}**: \`${d.before}\` → \`${d.after}\``).join('\n');

  return `# ${title} — ${opts.version}

_Upgrading from ${opts.previousVersion}_

## Highlights
${bullets || '- Refreshed Material You color tokens'}

## Color Role Changes
${diffSection}

## Install Instructions
1. Import the theme JSON or copy \`res/values/colors.xml\` into your Android Studio module.
2. Apply \`Theme.App.Starting\` in \`AndroidManifest.xml\` if using the bundled splash assets.
3. Rebuild and verify light, dark, and AMOLED variants.
`;
}

/* -------------------------------------------------------------------------- */
/* 7. Adaptive Icon & Splash Screen Android Studio ZIP Package                */
/* -------------------------------------------------------------------------- */

function getGlyphVectorPath(glyph: IconGlyphId): string {
  switch (glyph) {
    case 'compass':
      return 'M12 2a10 10 0 1 0 0 20a10 10 0 0 0 0 -20zm3.5 6.5l-2 5l-5 2l2 -5z';
    case 'music':
      return 'M9 17a2 2 0 1 1 -4 0a2 2 0 0 1 4 0zm10 -2a2 2 0 1 1 -4 0a2 2 0 0 1 4 0zM9 17V6l10 -2v11';
    case 'camera':
      return 'M4 8h3l2 -2h6l2 2h3a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2H4a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2zm8 3a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0 -7z';
    case 'shield':
      return 'M12 3l8 3v6c0 5 -3.5 8.5 -8 10c-4.5 -1.5 -8 -5 -8 -10V6z';
    case 'bolt':
      return 'M13 2L4 14h6l-1 8l9 -12h-6z';
    case 'layers':
      return 'M12 3l9 5l-9 5l-9 -5zM3 13l9 5l9 -5';
    case 'monogram':
    case 'sparkles':
    default:
      return 'M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2 -5.8L4 11l5.8 -2.2z';
  }
}

export function buildAdaptiveIconForegroundXml(
  config: AdaptiveIconSplashConfig,
  tintHex: string,
  monochrome = false,
): string {
  const safeTint = normalizeHex(tintHex) ?? '#FFFFFF';
  const scale = Math.max(0.5, Math.min(0.95, config.foregroundScale)).toFixed(2);
  const path = getGlyphVectorPath(config.glyph);
  const strokeOrFill = monochrome
    ? `android:fillColor="#000000"`
    : `android:fillColor="${safeTint}"`;

  return `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <group
        android:pivotX="12"
        android:pivotY="12"
        android:scaleX="${scale}"
        android:scaleY="${scale}">
        <path
            android:pathData="${path}"
            ${strokeOrFill} />
    </group>
</vector>
`;
}

export function buildColorsXmlResource(
  scheme: M3ColorScheme,
  iconBgHex: string,
  splashBgHex: string,
): string {
  const entries: [string, string][] = [
    ['md_theme_primary', scheme.primary],
    ['md_theme_onPrimary', scheme.onPrimary],
    ['md_theme_primaryContainer', scheme.primaryContainer],
    ['md_theme_onPrimaryContainer', scheme.onPrimaryContainer],
    ['md_theme_secondary', scheme.secondary],
    ['md_theme_onSecondary', scheme.onSecondary],
    ['md_theme_secondaryContainer', scheme.secondaryContainer],
    ['md_theme_onSecondaryContainer', scheme.onSecondaryContainer],
    ['md_theme_tertiary', scheme.tertiary],
    ['md_theme_onTertiary', scheme.onTertiary],
    ['md_theme_background', scheme.surface],
    ['md_theme_surface', scheme.surface],
    ['md_theme_onSurface', scheme.onSurface],
    ['md_theme_error', scheme.error],
    ['ic_launcher_background_color', iconBgHex],
    ['splash_screen_background', splashBgHex],
  ];
  const lines = entries
    .map(([k, v]) => `    <color name="${k}">${(normalizeHex(v) ?? '#6750A4').toUpperCase()}</color>`)
    .join('\n');
  return `<?xml version="1.0" encoding="utf-8"?>
<resources>
${lines}
</resources>
`;
}

export function buildAdaptiveIconSplashZipEntries(opts: {
  seedHex: string;
  lightScheme: M3ColorScheme;
  darkScheme: M3ColorScheme;
  config: AdaptiveIconSplashConfig;
  packageName?: string;
  appName?: string;
}): ZipEntryInput[] {
  const pkg = opts.packageName?.trim() || 'com.example.studio';
  const app = opts.appName?.trim() || 'Compose M3 App';
  const colors = resolveIconColors(opts.config, opts.lightScheme);
  const adaptiveXml = generateAdaptiveIconXml(opts.config);
  const backgroundXml = generateIconBackgroundXml(opts.config, opts.lightScheme);
  const foregroundXml = buildAdaptiveIconForegroundXml(opts.config, colors.fg, false);
  const monochromeXml = buildAdaptiveIconForegroundXml(opts.config, '#000000', true);
  const splashLogoXml = buildAdaptiveIconForegroundXml(
    { ...opts.config, foregroundScale: Math.min(0.68, opts.config.foregroundScale) },
    colors.fg,
    false,
  );
  const splashThemeLight = generateSplashThemeXml(opts.config, opts.lightScheme);
  const splashThemeDark = generateSplashThemeXml(opts.config, opts.darkScheme);

  const readme = `# ${app} — Android Studio Adaptive Icon & Splash Bundle

Generated from seed color **${(normalizeHex(opts.seedHex) ?? '#6750A4').toUpperCase()}** for package \`${pkg}\`.

## Folder Structure
- \`app/src/main/res/values/colors.xml\` — Light Material You theme palette + icon/splash colors
- \`app/src/main/res/values-night/colors.xml\` — Dark Material You theme palette
- \`app/src/main/res/values/themes.xml\` — SplashScreen theme (Light)
- \`app/src/main/res/values-night/themes.xml\` — SplashScreen theme (Dark)
- \`app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml\` — Adaptive icon definition
- \`app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml\` — Round adaptive icon definition
- \`app/src/main/res/drawable/ic_launcher_background.xml\` — Vector background layer
- \`app/src/main/res/drawable/ic_launcher_foreground.xml\` — Safe-zone scaled vector foreground
${opts.config.includeMonochromeLayer ? '- `app/src/main/res/drawable/ic_launcher_monochrome.xml` — Android 13+ themed icon layer\n' : ''}- \`app/src/main/res/drawable/ic_splash_logo.xml\` — SplashScreen animated logo vector

## Integration
1. Copy the \`app/src/main/res/\` directory into your Android Studio module.
2. Add \`androidx.core:core-splashscreen:1.0.1\` to \`build.gradle.kts\`.
3. Set \`android:theme="@style/Theme.App.Starting"\` on your launcher activity.
`;

  const entries: ZipEntryInput[] = [
    { path: 'app/src/main/res/values/colors.xml', content: buildColorsXmlResource(opts.lightScheme, colors.bgStart, opts.lightScheme.surface) },
    { path: 'app/src/main/res/values-night/colors.xml', content: buildColorsXmlResource(opts.darkScheme, colors.bgStart, opts.darkScheme.surface) },
    { path: 'app/src/main/res/values/themes.xml', content: splashThemeLight },
    { path: 'app/src/main/res/values-night/themes.xml', content: splashThemeDark },
    { path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml', content: adaptiveXml },
    { path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml', content: adaptiveXml },
    { path: 'app/src/main/res/drawable/ic_launcher_background.xml', content: backgroundXml },
    { path: 'app/src/main/res/drawable/ic_launcher_foreground.xml', content: foregroundXml },
    { path: 'app/src/main/res/drawable/ic_splash_logo.xml', content: splashLogoXml },
    { path: 'README_ANDROID_STUDIO.md', content: readme },
  ];

  if (opts.config.includeMonochromeLayer) {
    entries.push({
      path: 'app/src/main/res/drawable/ic_launcher_monochrome.xml',
      content: monochromeXml,
    });
  }

  return entries;
}

/* -------------------------------------------------------------------------- */
/* 8. Pre-Built Material You Lock & Home Screen Widget Layout Templates       */
/* -------------------------------------------------------------------------- */

export interface LockHomeLayoutTemplate {
  id: string;
  name: string;
  mood: string;
  clockLabel: string;
  dateLabel: string;
  lockStyle: 'stacked' | 'editorial' | 'minimal' | 'horizon';
  cornerRadiusDp: number;
  widgets: {
    title: string;
    value: string;
    meta: string;
    span: 1 | 2;
    role: 'primaryContainer' | 'secondaryContainer' | 'tertiaryContainer' | 'surfaceContainerHigh';
  }[];
  dockLabels: string[];
}

export const LOCK_HOME_LAYOUT_TEMPLATES: LockHomeLayoutTemplate[] = [
  {
    id: 'minimal-editorial',
    name: 'Minimal Editorial',
    mood: 'Calm typography & open space',
    clockLabel: '09:41',
    dateLabel: 'Tuesday · Dec 22',
    lockStyle: 'editorial',
    cornerRadiusDp: 24,
    widgets: [
      { title: 'Today', value: '68° Clear', meta: 'High 72° · Sunset 5:12 PM', span: 2, role: 'primaryContainer' },
      { title: 'Agenda', value: '2 Events', meta: 'Design Sync · 11 AM', span: 1, role: 'surfaceContainerHigh' },
      { title: 'Focus', value: '45 min', meta: 'Deep work ready', span: 1, role: 'secondaryContainer' },
    ],
    dockLabels: ['Phone', 'Mail', 'Notes', 'Camera'],
  },
  {
    id: 'bento-wellness',
    name: 'Bento Wellness',
    mood: 'Activity rings & daily balance',
    clockLabel: '07:15',
    dateLabel: 'Wed · 100% Charged',
    lockStyle: 'stacked',
    cornerRadiusDp: 28,
    widgets: [
      { title: 'Daily Walk', value: '7,420', meta: '74% of 10k goal', span: 1, role: 'primaryContainer' },
      { title: 'Hydration', value: '1.8 L', meta: '3 glasses remaining', span: 1, role: 'tertiaryContainer' },
      { title: 'Sleep Score', value: '88 · Great', meta: '7h 42m restorative cycle', span: 2, role: 'secondaryContainer' },
    ],
    dockLabels: ['Health', 'Timer', 'Music', 'Journal'],
  },
  {
    id: 'travel-commute',
    name: 'Travel & Commute',
    mood: 'Live gate, weather & transit',
    clockLabel: '14:20',
    dateLabel: 'SFO → SEA · Gate B12',
    lockStyle: 'horizon',
    cornerRadiusDp: 22,
    widgets: [
      { title: 'Flight Status', value: 'On Time', meta: 'Boarding in 38 min', span: 2, role: 'primaryContainer' },
      { title: 'Arrival', value: '52° Rain', meta: 'Pack light jacket', span: 1, role: 'secondaryContainer' },
      { title: 'Wallet', value: 'Pass Ready', meta: 'Seat 14A · Window', span: 1, role: 'tertiaryContainer' },
    ],
    dockLabels: ['Maps', 'Wallet', 'Flights', 'Camera'],
  },
  {
    id: 'media-studio',
    name: 'Media Studio',
    mood: 'Album tint & audio controls',
    clockLabel: '21:08',
    dateLabel: 'Spatial Audio · Buds Pro',
    lockStyle: 'minimal',
    cornerRadiusDp: 26,
    widgets: [
      { title: 'Now Playing', value: 'Midnight Drive', meta: 'Tonal Studies · 2:14 / 3:52', span: 2, role: 'primaryContainer' },
      { title: 'Recorder', value: 'Ready', meta: '24-bit · Stereo mic', span: 1, role: 'surfaceContainerHigh' },
      { title: 'EQ Mode', value: 'Warm', meta: 'Bass +2dB · Clear', span: 1, role: 'tertiaryContainer' },
    ],
    dockLabels: ['Music', 'Podcast', 'Radio', 'Files'],
  },
  {
    id: 'focus-dashboard',
    name: 'Focus Dashboard',
    mood: 'Tasks, pomodoro & quiet alerts',
    clockLabel: '10:30',
    dateLabel: 'DND Active · Until Noon',
    lockStyle: 'stacked',
    cornerRadiusDp: 18,
    widgets: [
      { title: 'Top Priority', value: 'Ship v2.4', meta: '3 of 5 milestones done', span: 2, role: 'secondaryContainer' },
      { title: 'Timer', value: '24:10', meta: 'Pomodoro #2', span: 1, role: 'primaryContainer' },
      { title: 'Battery', value: '91%', meta: '14 hrs estimated', span: 1, role: 'surfaceContainerHigh' },
    ],
    dockLabels: ['Tasks', 'Docs', 'Slack', 'Clock'],
  },
  {
    id: 'night-oled',
    name: 'Night OLED',
    mood: 'Dim low-light bedside layout',
    clockLabel: '23:45',
    dateLabel: 'Alarm 07:00 · Sleep Mode',
    lockStyle: 'minimal',
    cornerRadiusDp: 28,
    widgets: [
      { title: 'Alarm', value: '07:00 AM', meta: 'Gentle sunrise chime', span: 1, role: 'surfaceContainerHigh' },
      { title: 'Battery', value: 'Charging', meta: 'Slow overnight · 80%', span: 1, role: 'primaryContainer' },
      { title: 'Ambient Rain', value: 'Playing', meta: 'Auto-fade in 30 min', span: 2, role: 'tertiaryContainer' },
    ],
    dockLabels: ['Clock', 'Light', 'Audio', 'Sleep'],
  },
  {
    id: 'creator-desk',
    name: 'Creator Desk',
    mood: 'Render status, mic & uploads',
    clockLabel: '16:05',
    dateLabel: 'Studio Live · 4K 60fps',
    lockStyle: 'editorial',
    cornerRadiusDp: 20,
    widgets: [
      { title: 'Upload Queue', value: '68%', meta: 'trailer-final.mp4 · 2m left', span: 2, role: 'primaryContainer' },
      { title: 'Mic Input', value: '-6 dB', meta: 'Stereo Cardioid', span: 1, role: 'tertiaryContainer' },
      { title: 'Storage', value: '142 GB', meta: 'Free on internal', span: 1, role: 'surfaceContainerHigh' },
    ],
    dockLabels: ['Camera', 'Audio', 'Edit', 'Drive'],
  },
  {
    id: 'outdoor-trail',
    name: 'Outdoor Trail',
    mood: 'Elevation, UV & offline map',
    clockLabel: '08:12',
    dateLabel: 'Mist Trail · 1,420 ft',
    lockStyle: 'horizon',
    cornerRadiusDp: 24,
    widgets: [
      { title: 'Active Hike', value: '4.2 mi', meta: 'Pace 22m/mi · GPS locked', span: 2, role: 'primaryContainer' },
      { title: 'UV Index', value: '6 High', meta: 'Reapply SPF noon', span: 1, role: 'tertiaryContainer' },
      { title: 'Battery', value: '84%', meta: 'Offline map saved', span: 1, role: 'secondaryContainer' },
    ],
    dockLabels: ['Maps', 'Compass', 'Camera', 'SOS'],
  },
  {
    id: 'calm-reader',
    name: 'Calm Reader',
    mood: 'Books, highlights & audio queue',
    clockLabel: '20:15',
    dateLabel: 'Evening Wind-Down · Warm',
    lockStyle: 'minimal',
    cornerRadiusDp: 28,
    widgets: [
      { title: 'Currently Reading', value: '64%', meta: 'Design Systems · Ch. 7', span: 2, role: 'secondaryContainer' },
      { title: 'Streak', value: '21 days', meta: '20 min nightly goal', span: 1, role: 'primaryContainer' },
      { title: 'Audiobook', value: '18m left', meta: 'Chapter 4 · 1.2x', span: 1, role: 'surfaceContainerHigh' },
    ],
    dockLabels: ['Books', 'Notes', 'Audio', 'Timer'],
  },
  {
    id: 'finance-pulse',
    name: 'Finance Pulse',
    mood: 'Budget ring, bills & savings',
    clockLabel: '12:00',
    dateLabel: 'Payday in 4 days',
    lockStyle: 'stacked',
    cornerRadiusDp: 22,
    widgets: [
      { title: 'Monthly Budget', value: '$1,240', meta: '62% used · On track', span: 2, role: 'primaryContainer' },
      { title: 'Savings Goal', value: '78%', meta: 'Emergency fund', span: 1, role: 'tertiaryContainer' },
      { title: 'Next Bill', value: 'Fri', meta: 'Internet · $65', span: 1, role: 'surfaceContainerHigh' },
    ],
    dockLabels: ['Wallet', 'Bank', 'Bills', 'Calc'],
  },
];
