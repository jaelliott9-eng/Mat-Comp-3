import { AndroidClockAndSystemConfig } from './androidCustomizer';
import { M3ColorScheme, getContrastRatio } from './m3Color';
import { MaterialYouWidgetConfig } from './materialYouGrid';
import { TypographyMotionConfig } from './studioPresets';

export type SystemBarIconMode = 'auto' | 'light-icons' | 'dark-icons';
export type NavBarScrimMode = 'transparent' | 'translucent' | 'scrim';
export type CutoutDisplayMode = 'shortEdges' | 'always' | 'default';

export interface EdgeToEdgeConfig {
  statusBarIcons: SystemBarIconMode;
  navBarScrim: NavBarScrimMode;
  cutoutMode: CutoutDisplayMode;
  predictiveBackProgress: number; // 0..1
  enableSafeDrawingPadding: boolean;
}

export function createDefaultEdgeToEdgeConfig(): EdgeToEdgeConfig {
  return {
    statusBarIcons: 'auto',
    navBarScrim: 'transparent',
    cutoutMode: 'shortEdges',
    predictiveBackProgress: 0,
    enableSafeDrawingPadding: true,
  };
}

export interface PredictiveBackTransform {
  scale: number;
  translateX: number;
  cornerRadiusDp: number;
  scrimOpacity: number;
}

export function computePredictiveBackTransform(progress: number): PredictiveBackTransform {
  const clamped = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
  return {
    scale: Number((1 - clamped * 0.14).toFixed(3)),
    translateX: Math.round(clamped * 36),
    cornerRadiusDp: Math.round(28 + clamped * 16),
    scrimOpacity: Number((0.45 * (1 - clamped * 0.65)).toFixed(2)),
  };
}

export function generateEdgeToEdgeActivityKt(
  config: EdgeToEdgeConfig,
  packageName = 'com.studio.m3.app',
): string {
  const safePkg = packageName.trim() || 'com.studio.m3.app';
  const statusStyleExpr =
    config.statusBarIcons === 'light-icons'
      ? 'SystemBarStyle.dark(android.graphics.Color.TRANSPARENT)'
      : config.statusBarIcons === 'dark-icons'
        ? 'SystemBarStyle.light(android.graphics.Color.TRANSPARENT, android.graphics.Color.TRANSPARENT)'
        : 'SystemBarStyle.auto(android.graphics.Color.TRANSPARENT, android.graphics.Color.TRANSPARENT)';

  const navStyleExpr =
    config.navBarScrim === 'transparent'
      ? 'SystemBarStyle.auto(android.graphics.Color.TRANSPARENT, android.graphics.Color.TRANSPARENT)'
      : config.navBarScrim === 'translucent'
        ? 'SystemBarStyle.auto(0x55FFFFFF, 0x55000000)'
        : 'SystemBarStyle.dark(0x99000000.toInt())';

  return `package ${safePkg}

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.PredictiveBackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import kotlinx.coroutines.CancellationException

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(
            statusBarStyle = ${statusStyleExpr},
            navigationBarStyle = ${navStyleExpr},
        )
        super.onCreate(savedInstanceState)

        setContent {
            var backProgress by remember { mutableFloatStateOf(0f) }

            PredictiveBackHandler(enabled = true) { progress ->
                try {
                    progress.collect { event ->
                        backProgress = event.progress
                    }
                    // Navigate back when gesture commits
                } catch (_: CancellationException) {
                    backProgress = 0f
                }
            }

            Box(
                modifier = Modifier
                    .fillMaxSize()${config.enableSafeDrawingPadding ? '\n                    .safeDrawingPadding()' : ''}
                    .graphicsLayer {
                        val s = 1f - (backProgress * 0.14f)
                        scaleX = s
                        scaleY = s
                        translationX = backProgress * 36f
                    },
            ) {
                // App Content (${config.cutoutMode} cutout mode)
            }
        }
    }
}`;
}

export type HapticActionId =
  | 'confirm'
  | 'toggle-on'
  | 'long-press'
  | 'segment-tick'
  | 'reject';

export interface HapticPreset {
  id: HapticActionId;
  label: string;
  composeConstant: string;
  androidVibrationConst: string;
  patternMs: number[];
  useCase: string;
}

export const HAPTIC_PRESETS: HapticPreset[] = [
  {
    id: 'confirm',
    label: 'Confirm Action',
    composeConstant: 'HapticFeedbackType.Confirm',
    androidVibrationConst: 'VibrationEffect.EFFECT_CLICK',
    patternMs: [18],
    useCase: 'Primary CTA, FAB press, and snackbar trigger confirmation.',
  },
  {
    id: 'toggle-on',
    label: 'Switch / Chip Toggle',
    composeConstant: 'HapticFeedbackType.ToggleOn',
    androidVibrationConst: 'VibrationEffect.EFFECT_TICK',
    patternMs: [12, 18, 22],
    useCase: 'Material 3 Switch state changes and FilterChip selection.',
  },
  {
    id: 'long-press',
    label: 'Long Press Menu',
    composeConstant: 'HapticFeedbackType.LongPress',
    androidVibrationConst: 'VibrationEffect.EFFECT_HEAVY_CLICK',
    patternMs: [40],
    useCase: 'Widget drag-and-drop reorder and contextual card menus.',
  },
  {
    id: 'segment-tick',
    label: 'Slider / Clock Tick',
    composeConstant: 'HapticFeedbackType.SegmentTick',
    androidVibrationConst: 'VibrationEffect.EFFECT_TICK',
    patternMs: [8, 12, 8],
    useCase: 'Discrete Slider snaps and DatePicker day scrubs.',
  },
  {
    id: 'reject',
    label: 'Validation Reject',
    composeConstant: 'HapticFeedbackType.Reject',
    androidVibrationConst: 'VibrationEffect.EFFECT_DOUBLE_CLICK',
    patternMs: [28, 36, 28],
    useCase: 'TextField validation error or locked action feedback.',
  },
];

export function generateHapticComposeKt(
  preset: HapticPreset,
  packageName = 'com.studio.m3.app',
): string {
  const safePkg = packageName.trim() || 'com.studio.m3.app';
  return `package ${safePkg}.haptics

import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback

@Composable
fun HapticActionButton(
    label: String,
    onAction: () -> Unit,
) {
    val haptic = LocalHapticFeedback.current
    Button(
        onClick = {
            haptic.performHapticFeedback(${preset.composeConstant})
            onAction()
        },
    ) {
        Text(label)
    }
}`;
}

export type AuditStatus = 'pass' | 'warn' | 'fail';

export interface AccessibilityAuditItem {
  id: string;
  category: 'Contrast' | 'Typography' | 'Touch & System';
  title: string;
  detail: string;
  measuredValue: string;
  status: AuditStatus;
}

export interface ThemeAccessibilityAuditReport {
  score: number;
  passCount: number;
  warnCount: number;
  failCount: number;
  items: AccessibilityAuditItem[];
}

export function runThemeAccessibilityAudit(
  scheme: M3ColorScheme,
  androidConfig: AndroidClockAndSystemConfig,
  typographyConfig: TypographyMotionConfig,
  widgets: MaterialYouWidgetConfig[],
): ThemeAccessibilityAuditReport {
  const items: AccessibilityAuditItem[] = [];

  const contrastPairs: {
    id: string;
    title: string;
    fg: string;
    bg: string;
    minRatio: number;
  }[] = [
    {
      id: 'primary-pair',
      title: 'Primary / OnPrimary',
      fg: scheme.onPrimary,
      bg: scheme.primary,
      minRatio: 4.5,
    },
    {
      id: 'primary-container-pair',
      title: 'PrimaryContainer / OnPrimaryContainer',
      fg: scheme.onPrimaryContainer,
      bg: scheme.primaryContainer,
      minRatio: 4.5,
    },
    {
      id: 'secondary-container-pair',
      title: 'SecondaryContainer / OnSecondaryContainer',
      fg: scheme.onSecondaryContainer,
      bg: scheme.secondaryContainer,
      minRatio: 4.5,
    },
    {
      id: 'tertiary-container-pair',
      title: 'TertiaryContainer / OnTertiaryContainer',
      fg: scheme.onTertiaryContainer,
      bg: scheme.tertiaryContainer,
      minRatio: 4.5,
    },
    {
      id: 'surface-pair',
      title: 'Surface / OnSurface',
      fg: scheme.onSurface,
      bg: scheme.surface,
      minRatio: 4.5,
    },
    {
      id: 'error-pair',
      title: 'Error / OnError',
      fg: scheme.onError,
      bg: scheme.error,
      minRatio: 4.5,
    },
  ];

  for (const pair of contrastPairs) {
    const ratio = getContrastRatio(pair.fg, pair.bg);
    const rounded = `${ratio.toFixed(2)}:1`;
    const status: AuditStatus =
      ratio >= pair.minRatio ? 'pass' : ratio >= 3.0 ? 'warn' : 'fail';
    items.push({
      id: pair.id,
      category: 'Contrast',
      title: pair.title,
      detail:
        status === 'pass'
          ? 'Meets WCAG AA normal text threshold (>= 4.5:1).'
          : status === 'warn'
            ? 'Passes AA Large (>= 3.0:1) only; boost contrast for small body labels.'
            : 'Below 3.0:1 contrast minimum; adjust seed or enable High contrast level.',
      measuredValue: rounded,
      status,
    });
  }

  const fontScaleStatus: AuditStatus =
    typographyConfig.typeScale <= 1.2 && androidConfig.systemFontScale <= 1.2
      ? 'pass'
      : 'warn';
  items.push({
    id: 'font-scale-safety',
    category: 'Typography',
    title: 'Dynamic Type Scaling Headroom',
    detail:
      fontScaleStatus === 'pass'
        ? 'Studio and Android font scales leave safe breathing room against truncation.'
        : 'Scale above 1.20x requires maxLines/ellipsis testing on small widget cards.',
    measuredValue: `${Math.max(typographyConfig.typeScale, androidConfig.systemFontScale).toFixed(2)}x`,
    status: fontScaleStatus,
  });

  const maxWidgetRadius = widgets.reduce((max, w) => Math.max(max, w.cornerRadiusDp), 0);
  const radiusStatus: AuditStatus = maxWidgetRadius <= 32 ? 'pass' : 'warn';
  items.push({
    id: 'widget-corner-clipping',
    category: 'Touch & System',
    title: 'Widget Corner Clipping & Touch Rhythm',
    detail:
      radiusStatus === 'pass'
        ? 'All grid widget corner radii stay cleanly inside 1x1 inner text safe zones.'
        : 'High widget corner radius (>32dp) may clip 1x1 card corners unless padded >= 16dp.',
    measuredValue: `${maxWidgetRadius}dp max`,
    status: radiusStatus,
  });

  items.push({
    id: 'haptic-feedback-status',
    category: 'Touch & System',
    title: 'System Haptic Confirmation State',
    detail: androidConfig.hapticsEnabled
      ? 'Haptic confirmation enabled for system shortcuts, toggles, and lock interactions.'
      : 'Haptic feedback disabled in Android System preferences; subtle feedback recommended.',
    measuredValue: androidConfig.hapticsEnabled ? 'Enabled' : 'Disabled',
    status: androidConfig.hapticsEnabled ? 'pass' : 'warn',
  });

  const passCount = items.filter((i) => i.status === 'pass').length;
  const warnCount = items.filter((i) => i.status === 'warn').length;
  const failCount = items.filter((i) => i.status === 'fail').length;
  const score = Math.round(((passCount + warnCount * 0.5) / items.length) * 100);

  return { score, passCount, warnCount, failCount, items };
}
