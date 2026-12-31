import { M3ColorScheme } from './m3Color';
import { SeasonalAnimationId, resolveSeasonalMeta } from './seasonalAnimations';
import { StudioFontFamilyId } from './studioPresets';
import { WALLPAPER_PRESETS } from './wallpaperExtractor';

export type ClockFaceStyleId = 'stacked' | 'inline' | 'orbit' | 'modular' | 'horizon';
export type ClockFontPreset = 'geometric' | 'serif' | 'mono' | 'rounded';
export type ClockAlignment = 'left' | 'center' | 'right';
export type ClockColorToken =
  | 'primary'
  | 'primaryContainer'
  | 'secondary'
  | 'tertiary'
  | 'onSurface';
export type LockShortcutKind = 'none' | 'camera' | 'flashlight' | 'wallet' | 'qr' | 'mute' | 'home';
export type NavigationBarMode = 'gesture' | 'three-button' | 'hidden';
export type AppIconShape = 'circle' | 'squircle' | 'rounded-square' | 'teardrop';
export type NotificationStyle = 'cards' | 'compact' | 'hidden';
export type AndroidPreviewSurface = 'lockscreen' | 'homescreen' | 'quick-settings' | 'aod';

export interface AndroidClockAndSystemConfig {
  clockStyle: ClockFaceStyleId;
  clockFont: ClockFontPreset;
  clockWeight: number;
  clockScale: number;
  clockAlignment: ClockAlignment;
  clockColorToken: ClockColorToken;
  use24Hour: boolean;
  showSeconds: boolean;
  useLiveClock: boolean;
  showWeatherComplication: boolean;
  showNextAlarm: boolean;
  alarmText: string;
  dateFormat: 'full' | 'compact' | 'hidden';

  wallpaperId: string;
  customWallpaperUrl: string | null;
  wallpaperDim: number;
  wallpaperBlur: number;
  leftShortcut: LockShortcutKind;
  rightShortcut: LockShortcutKind;
  notificationStyle: NotificationStyle;
  showFingerprintBadge: boolean;
  showSearchDock: boolean;
  showHomeWidgets: boolean;

  navigationMode: NavigationBarMode;
  gesturePillWidthDp: number;
  screenCornerRadiusDp: number;
  showStatusBatteryPercent: boolean;
  showStatusConnectivity: boolean;
  quickSettingsTileShape: 'pill' | 'rounded';
  themedAppIcons: boolean;
  appIconShape: AppIconShape;
  systemFontScale: number;
  hapticsEnabled: boolean;
  clockStudioFont?: StudioFontFamilyId | 'inherit';
  launcherFont?: StudioFontFamilyId | 'inherit';
  lockScreenSeason?: SeasonalAnimationId;
}

export interface AndroidSystemPreset {
  id: string;
  label: string;
  description: string;
  patch: Partial<AndroidClockAndSystemConfig>;
}

export const ANDROID_SYSTEM_PRESETS: AndroidSystemPreset[] = [
  {
    id: 'pixel-expressive',
    label: 'Pixel Expressive',
    description: 'Stacked bold clock, themed icons, gesture bar',
    patch: {
      clockStyle: 'stacked',
      clockFont: 'geometric',
      clockWeight: 700,
      clockScale: 1.05,
      clockAlignment: 'center',
      clockColorToken: 'primaryContainer',
      navigationMode: 'gesture',
      appIconShape: 'circle',
      themedAppIcons: true,
      quickSettingsTileShape: 'pill',
      notificationStyle: 'cards',
    },
  },
  {
    id: 'editorial-serif',
    label: 'Editorial Print',
    description: 'Refined serif inline clock with left alignment & squircles',
    patch: {
      clockStyle: 'inline',
      clockFont: 'serif',
      clockWeight: 600,
      clockScale: 1.0,
      clockAlignment: 'left',
      clockColorToken: 'onSurface',
      navigationMode: 'gesture',
      appIconShape: 'squircle',
      themedAppIcons: true,
      quickSettingsTileShape: 'rounded',
      notificationStyle: 'compact',
    },
  },
  {
    id: 'orbit-chronograph',
    label: 'Orbit Analog',
    description: 'Analog watch dial with live seconds sweep & modular tiles',
    patch: {
      clockStyle: 'orbit',
      clockFont: 'mono',
      clockWeight: 600,
      clockScale: 1.05,
      clockAlignment: 'center',
      clockColorToken: 'primary',
      showSeconds: true,
      navigationMode: 'gesture',
      appIconShape: 'circle',
      quickSettingsTileShape: 'pill',
    },
  },
  {
    id: 'field-utility',
    label: 'Field Utility',
    description: 'Modular blocks, 3-button nav, compact notifications & high contrast',
    patch: {
      clockStyle: 'modular',
      clockFont: 'mono',
      clockWeight: 700,
      clockScale: 0.95,
      clockAlignment: 'center',
      clockColorToken: 'tertiary',
      use24Hour: true,
      navigationMode: 'three-button',
      appIconShape: 'rounded-square',
      themedAppIcons: false,
      quickSettingsTileShape: 'rounded',
      notificationStyle: 'compact',
    },
  },
];

export function createDefaultAndroidConfig(): AndroidClockAndSystemConfig {
  return {
    clockStyle: 'stacked',
    clockFont: 'geometric',
    clockWeight: 700,
    clockScale: 1.05,
    clockAlignment: 'center',
    clockColorToken: 'primaryContainer',
    use24Hour: false,
    showSeconds: false,
    useLiveClock: false,
    showWeatherComplication: true,
    showNextAlarm: true,
    alarmText: '07:00 AM',
    dateFormat: 'full',

    wallpaperId: WALLPAPER_PRESETS[0]?.id ?? 'tonal-mesh',
    customWallpaperUrl: null,
    wallpaperDim: 28,
    wallpaperBlur: 0,
    leftShortcut: 'flashlight',
    rightShortcut: 'camera',
    notificationStyle: 'cards',
    showFingerprintBadge: true,
    showSearchDock: true,
    showHomeWidgets: true,

    navigationMode: 'gesture',
    gesturePillWidthDp: 108,
    screenCornerRadiusDp: 34,
    showStatusBatteryPercent: true,
    showStatusConnectivity: true,
    quickSettingsTileShape: 'pill',
    themedAppIcons: true,
    appIconShape: 'circle',
    systemFontScale: 1.0,
    hapticsEnabled: true,
    clockStudioFont: 'inherit',
    launcherFont: 'inherit',
    lockScreenSeason: 'none',
  };
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function sanitizeAndroidConfig(
  raw: Partial<AndroidClockAndSystemConfig> | null | undefined,
): AndroidClockAndSystemConfig {
  const base = createDefaultAndroidConfig();
  if (!raw || typeof raw !== 'object') return base;

  return {
    ...base,
    ...raw,
    clockWeight: clampNumber(Number(raw.clockWeight ?? base.clockWeight), 400, 800),
    clockScale: clampNumber(Number(raw.clockScale ?? base.clockScale), 0.75, 1.35),
    wallpaperDim: clampNumber(Number(raw.wallpaperDim ?? base.wallpaperDim), 0, 80),
    wallpaperBlur: clampNumber(Number(raw.wallpaperBlur ?? base.wallpaperBlur), 0, 24),
    gesturePillWidthDp: clampNumber(
      Number(raw.gesturePillWidthDp ?? base.gesturePillWidthDp),
      72,
      148,
    ),
    screenCornerRadiusDp: clampNumber(
      Number(raw.screenCornerRadiusDp ?? base.screenCornerRadiusDp),
      16,
      44,
    ),
    systemFontScale: clampNumber(Number(raw.systemFontScale ?? base.systemFontScale), 0.85, 1.3),
    customWallpaperUrl:
      typeof raw.customWallpaperUrl === 'string' &&
      (raw.customWallpaperUrl.startsWith('data:image/') || raw.customWallpaperUrl.startsWith('/'))
        ? raw.customWallpaperUrl
        : null,
    showSearchDock: typeof raw.showSearchDock === 'boolean' ? raw.showSearchDock : base.showSearchDock,
    showHomeWidgets:
      typeof raw.showHomeWidgets === 'boolean' ? raw.showHomeWidgets : base.showHomeWidgets,
    alarmText:
      typeof raw.alarmText === 'string' && raw.alarmText.trim()
        ? raw.alarmText.slice(0, 16)
        : base.alarmText,
    lockScreenSeason: resolveSeasonalMeta(raw.lockScreenSeason).id,
  };
}

export interface FormattedClockParts {
  hoursStr: string;
  minutesStr: string;
  secondsStr: string;
  meridiem: string;
  hours24: number;
  minutes: number;
  seconds: number;
  dateFull: string;
  dateCompact: string;
}

export function formatClockParts(
  date: Date,
  use24Hour: boolean,
  useLiveClock: boolean,
): FormattedClockParts {
  const effectiveDate = useLiveClock ? date : new Date(2026, 11, 17, 9, 41, 28);
  const hours24 = effectiveDate.getHours();
  const minutes = effectiveDate.getMinutes();
  const seconds = effectiveDate.getSeconds();

  const meridiem = hours24 >= 12 ? 'PM' : 'AM';
  const displayHour = use24Hour ? hours24 : hours24 % 12 || 12;

  const hoursStr = use24Hour ? String(displayHour).padStart(2, '0') : String(displayHour);
  const minutesStr = String(minutes).padStart(2, '0');
  const secondsStr = String(seconds).padStart(2, '0');

  const dateFull = effectiveDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const dateCompact = effectiveDate.toLocaleDateString('en-US', {
    month: 'numeric',
    day: 'numeric',
  });

  return {
    hoursStr,
    minutesStr,
    secondsStr,
    meridiem: use24Hour ? '' : meridiem,
    hours24,
    minutes,
    seconds,
    dateFull,
    dateCompact,
  };
}

export function getClockFontClass(font: ClockFontPreset): string {
  switch (font) {
    case 'geometric':
      return 'font-display';
    case 'serif':
      return 'font-serif';
    case 'mono':
      return 'font-mono';
    case 'rounded':
      return 'font-sans tracking-tight';
  }
}

export function getAppIconRadius(shape: AppIconShape): string {
  switch (shape) {
    case 'circle':
      return '9999px';
    case 'squircle':
      return '34%';
    case 'rounded-square':
      return '14px';
    case 'teardrop':
      return '50% 50% 18% 50%';
  }
}

export function resolveClockAccentColor(
  token: ClockColorToken,
  scheme: M3ColorScheme,
  isAod = false,
): string {
  if (isAod) {
    return token === 'tertiary' ? scheme.tertiary : scheme.primaryContainer;
  }
  switch (token) {
    case 'primary':
      return scheme.primary;
    case 'primaryContainer':
      return scheme.primaryContainer;
    case 'secondary':
      return scheme.secondary;
    case 'tertiary':
      return scheme.tertiary;
    case 'onSurface':
      return '#FFFFFF';
  }
}

export function generateAndroidClockComposeCode(
  config: AndroidClockAndSystemConfig,
  seedHex: string,
  packageName = 'com.studio.m3.app',
): string {
  const safePkg = packageName.trim() || 'com.studio.m3.app';
  const styleNameMap: Record<ClockFaceStyleId, string> = {
    stacked: 'StackedEditorial',
    inline: 'DualInline',
    orbit: 'OrbitAnalog',
    modular: 'ModularBlocks',
    horizon: 'WeatherHorizon',
  };
  const navSpec =
    config.navigationMode === 'gesture'
      ? `EdgeToEdgeGesture(pillWidth = ${config.gesturePillWidthDp}.dp)`
      : config.navigationMode === 'three-button'
        ? 'ClassicThreeButton'
        : 'ImmersiveHidden';

  const colorExpr =
    config.clockColorToken === 'onSurface'
      ? 'Color.White'
      : `MaterialTheme.colorScheme.${config.clockColorToken}`;
  const seasonMeta = resolveSeasonalMeta(config.lockScreenSeason);

  return `package ${safePkg}.systemui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

// Dynamic Seed: ${seedHex} · Clock Style: ${styleNameMap[config.clockStyle]}
data class AndroidClockProfile(
    val style: String = "${styleNameMap[config.clockStyle]}",
    val fontFamily: String = "${config.clockFont}",
    val fontWeight: Int = ${config.clockWeight},
    val scaleFactor: Float = ${config.clockScale.toFixed(2)}f,
    val use24Hour: Boolean = ${config.use24Hour},
    val showSeconds: Boolean = ${config.showSeconds},
    val navigationMode: String = "${navSpec}",
    val appIconShape: String = "${config.appIconShape}",
    val themedIcons: Boolean = ${config.themedAppIcons},
    val fontScale: Float = ${config.systemFontScale.toFixed(2)}f,
    val lockScreenSeason: String = "${seasonMeta.composeEnum}",
)

@Composable
fun CustomLockScreenClock(
    hours: String,
    minutes: String,
    dateLabel: String,
    modifier: Modifier = Modifier,
) {
    val clockColor: Color = ${colorExpr}
    Box(modifier = modifier.fillMaxSize()) {${
      seasonMeta.id !== 'none'
        ? `\n        SeasonalOverlayBox(effect = ${seasonMeta.composeEnum}, modifier = Modifier.matchParentSize())`
        : ''
    }
        Column(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 24.dp),
            horizontalAlignment = Alignment.${config.clockAlignment === 'left' ? 'Start' : config.clockAlignment === 'right' ? 'End' : 'CenterHorizontally'},
        ) {
            Text(
                text = dateLabel,
                style = MaterialTheme.typography.titleMedium,
                color = clockColor.copy(alpha = 0.88f),
            )
            Spacer(Modifier.height(8.dp))
            Text(
                text = ${config.clockStyle === 'stacked' ? '"$hours\\n$minutes"' : '"$hours:$minutes"'},
                fontSize = (${Math.round(72 * config.clockScale)}).sp,
                fontWeight = FontWeight(${config.clockWeight}),
                color = clockColor,
            )
        }
    }
}`;
}
