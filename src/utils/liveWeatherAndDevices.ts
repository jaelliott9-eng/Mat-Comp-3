import { M3ColorScheme } from './m3Color';
import { SeasonalAnimationId, resolveSeasonalMeta } from './seasonalAnimations';
import { MOTION_PRESETS, MotionPresetId } from './studioPresets';

export interface LiveWeatherSyncResult {
  city: string;
  country: string;
  temperatureC: number;
  windKmh: number;
  wmoCode: number;
  conditionLabel: string;
  mappedEffect: SeasonalAnimationId;
  syncedAtIso: string;
}

export function mapWmoCodeToWeatherEffect(
  wmoCode: number,
  windKmh = 0,
): { effect: SeasonalAnimationId; label: string } {
  if (wmoCode >= 95) {
    return { effect: 'weather-thunder', label: 'Thunderstorm' };
  }
  if ((wmoCode >= 71 && wmoCode <= 77) || wmoCode === 85 || wmoCode === 86) {
    return { effect: 'winter-snow', label: 'Snow Showers' };
  }
  if ((wmoCode >= 51 && wmoCode <= 67) || (wmoCode >= 80 && wmoCode <= 82)) {
    return { effect: 'weather-rain', label: 'Rain Showers' };
  }
  if (wmoCode === 45 || wmoCode === 48) {
    return { effect: 'weather-fog', label: 'Misty Fog' };
  }
  if (windKmh >= 30) {
    return { effect: 'weather-wind', label: 'Breezy & Windy' };
  }
  if (wmoCode <= 2) {
    return { effect: 'weather-sunny', label: 'Clear & Sunny' };
  }
  return { effect: 'weather-fog', label: 'Overcast Mist' };
}

export function generateWeatherStateKotlin(
  weather: LiveWeatherSyncResult,
  packageName = 'com.studio.m3.app',
): string {
  const safePkg = packageName.trim() || 'com.studio.m3.app';
  const meta = resolveSeasonalMeta(weather.mappedEffect);
  return `package ${safePkg}.weather

import androidx.compose.runtime.Immutable

@Immutable
data class LiveWeatherState(
    val city: String = "${weather.city.replace(/"/g, '')}",
    val temperatureC: Int = ${Math.round(weather.temperatureC)},
    val windKmh: Int = ${Math.round(weather.windKmh)},
    val condition: String = "${weather.conditionLabel}",
    val activeEffect: SeasonalEffect = ${meta.composeEnum},
)`;
}

export function generateWearOsWatchAndTileKt(
  scheme: M3ColorScheme,
  packageName = 'com.studio.m3.app',
  clockLabel = '09:41',
): string {
  const safePkg = packageName.trim() || 'com.studio.m3.app';
  return `package ${safePkg}.wear

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.wear.compose.material3.*

@Composable
fun StudioWearTileScreen(
    timeText: String = "${clockLabel}",
    stepsCount: Int = 6420,
    weatherSummary: String = "68° Clear",
) {
    ScreenScaffold(
        timeText = { TimeText() },
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF${scheme.surface.slice(1)})),
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 18.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                text = timeText,
                fontSize = 32.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF${scheme.primary.slice(1)}),
            )
            Spacer(Modifier.height(6.dp))
            FilledTonalButton(
                onClick = { /* Open Watch Activity */ },
                colors = ButtonDefaults.filledTonalButtonColors(
                    containerColor = Color(0xFF${scheme.primaryContainer.slice(1)}),
                    contentColor = Color(0xFF${scheme.onPrimaryContainer.slice(1)}),
                ),
            ) {
                Text("$weatherSummary · $stepsCount steps")
            }
        }
    }
}`;
}

export function generateAdaptiveSplitPaneKt(
  packageName = 'com.studio.m3.app',
): string {
  const safePkg = packageName.trim() || 'com.studio.m3.app';
  return `package ${safePkg}.adaptive

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.material3.adaptive.ExperimentalMaterial3AdaptiveApi
import androidx.compose.material3.adaptive.layout.*
import androidx.compose.material3.adaptive.navigation.rememberListDetailPaneScaffoldNavigator
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@OptIn(ExperimentalMaterial3AdaptiveApi::class)
@Composable
fun StudioFoldableListDetailScreen(itemsList: List<String>) {
    val navigator = rememberListDetailPaneScaffoldNavigator<String>()
    ListDetailPaneScaffold(
        directive = navigator.scaffoldDirective,
        value = navigator.scaffoldValue,
        listPane = {
            AnimatedPane {
                LazyColumn(contentPadding = PaddingValues(16.dp)) {
                    items(itemsList) { entry ->
                        ListItem(
                            headlineContent = { Text(entry) },
                            modifier = Modifier.clickable {
                                navigator.navigateTo(ListDetailPaneScaffoldRole.Detail, entry)
                            },
                        )
                    }
                }
            }
        },
        detailPane = {
            AnimatedPane {
                val selected = navigator.currentDestination?.contentKey ?: itemsList.firstOrNull().orEmpty()
                Surface(tonalElevation = 2.dp, modifier = Modifier.fillMaxSize().padding(16.dp)) {
                    Column(Modifier.padding(24.dp)) {
                        Text(selected, style = MaterialTheme.typography.headlineMedium)
                        Spacer(Modifier.height(8.dp))
                        Text("Two-pane adaptive layout for Android Foldables and Tablets.")
                    }
                }
            }
        },
    )
}`;
}

export function generateSharedTransitionMotionKt(
  springPreset: MotionPresetId,
  packageName = 'com.studio.m3.app',
): string {
  const safePkg = packageName.trim() || 'com.studio.m3.app';
  const presetMeta = MOTION_PRESETS.find((p) => p.id === springPreset) ?? MOTION_PRESETS[0];
  const springCfg = `${presetMeta.dampingRatioKotlin}, stiffness = ${presetMeta.stiffnessKotlin}`;

  return `package ${safePkg}.motion

import androidx.compose.animation.*
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@OptIn(ExperimentalSharedTransitionApi::class)
@Composable
fun SharedElementCardMorphDemo() {
    var expanded by remember { mutableStateOf(false) }
    val boundsTransform = BoundsTransform { _, _ ->
        spring(${springCfg})
    }

    SharedTransitionLayout {
        AnimatedContent(targetState = expanded, label = "cardMorph") { isExpanded ->
            if (!isExpanded) {
                ElevatedCard(
                    modifier = Modifier
                        .sharedBounds(
                            rememberSharedContentState(key = "hero-card"),
                            animatedVisibilityScope = this,
                            boundsTransform = boundsTransform,
                        )
                        .clickable { expanded = true },
                ) {
                    Text("Tap to Morph Card", modifier = Modifier.padding(20.dp))
                }
            } else {
                Surface(
                    color = MaterialTheme.colorScheme.primaryContainer,
                    modifier = Modifier
                        .fillMaxWidth()
                        .sharedBounds(
                            rememberSharedContentState(key = "hero-card"),
                            animatedVisibilityScope = this,
                            boundsTransform = boundsTransform,
                        )
                        .clickable { expanded = false },
                ) {
                    Text("Expanded Detail Sheet (${springPreset})", modifier = Modifier.padding(28.dp))
                }
            }
        }
    }
}`;
}

export function generatePreviewMatrixAndBaselineProfileKt(
  packageName = 'com.studio.m3.app',
  amoledBlack = false,
): string {
  const safePkg = packageName.trim() || 'com.studio.m3.app';
  return `package ${safePkg}.tooling

import androidx.compose.runtime.Composable
import androidx.compose.ui.tooling.preview.PreviewLightDark
import androidx.compose.ui.tooling.preview.PreviewScreenSizes

@PreviewLightDark
@PreviewScreenSizes
annotation class StudioMultiDevicePreviews

@StudioMultiDevicePreviews
@Composable
fun StudioThemeMatrixPreview() {
    StudioMaterialTheme(amoledBlack = ${amoledBlack}) {
        StudioHomeScreen()
    }
}

// BaselineProfileGenerator.kt (androidx.benchmark.macro.junit4.BaselineProfileRule)
// rule.collect(packageName = "${safePkg}") {
//     pressHome()
//     startActivityAndWait()
//     device.waitForIdle()
// }`;
}
