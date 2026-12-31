import { AndroidClockAndSystemConfig } from './androidCustomizer';
import { GradleSetupConfig } from './androidDevTools';
import { ProductionBuildConfig } from './androidBuildTemplate';
import { M3ThemeBundle, ShapeStyle } from './m3Color';
import { MaterialYouWidgetConfig } from './materialYouGrid';
import { TypographyMotionConfig } from './studioPresets';

function escapeKotlinString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ');
}

export interface DemoAppExportInput {
  bundle: M3ThemeBundle;
  shapeStyle: ShapeStyle;
  gradleConfig: GradleSetupConfig;
  prodConfig: ProductionBuildConfig;
  androidConfig: AndroidClockAndSystemConfig;
  typographyConfig: TypographyMotionConfig;
  gridWidgets: MaterialYouWidgetConfig[];
}

export function generateStudioDemoAppKt(input: DemoAppExportInput): string {
  const pkg = input.gradleConfig.packageName.trim() || 'com.studio.m3.app';
  const appName = escapeKotlinString(input.prodConfig.appName);
  const clockStyle = escapeKotlinString(input.androidConfig.clockStyle);
  const shapeLabel = escapeKotlinString(input.shapeStyle);
  const contrastLabel = escapeKotlinString(input.bundle.contrastLevel);
  const seedHex = escapeKotlinString(input.bundle.seedHex);
  const versionName = escapeKotlinString(input.prodConfig.versionName);
  const visibleWidgets = input.gridWidgets.filter((w) => w.visible).slice(0, 6);

  const initialStepsWidget = visibleWidgets.find((w) => w.kind === 'steps');
  const parsedSteps = initialStepsWidget
    ? Number(initialStepsWidget.accentValue.replace(/[^0-9]/g, ''))
    : 8420;
  const initialSteps = Number.isFinite(parsedSteps) && parsedSteps > 0 ? parsedSteps : 8420;

  const widgetItems =
    visibleWidgets.length > 0
      ? visibleWidgets
          .map(
            (w) =>
              `        DemoWidgetCard(title = "${escapeKotlinString(w.title)}", subtitle = "${escapeKotlinString(w.subtitle)}", badge = "${escapeKotlinString(w.accentValue || w.span)}", cornerDp = ${Math.max(4, Math.min(32, Math.round(w.cornerRadiusDp || 20)))})`,
          )
          .join('\n')
      : `        DemoWidgetCard(title = "Compose M3 Ready", subtitle = "Customize widgets in the Studio", badge = "2x1", cornerDp = 20)`;

  const seedTasks = visibleWidgets
    .filter((w) => w.kind === 'tasks' || w.kind === 'note' || w.kind === 'habits')
    .map((w) => escapeKotlinString(w.title));
  const taskEntries = (
    seedTasks.length > 0
      ? [...seedTasks, 'Review M3 contrast tokens', 'Ship signed release build']
      : ['Review dynamic color scheme', 'Verify dark & AMOLED surfaces', 'Ship signed release build']
  )
    .slice(0, 4)
    .map((label) => `"${label}"`)
    .join(', ');

  return `package ${pkg}

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ${pkg}.ui.theme.StudioFontRoles

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StudioDemoApp(
    darkTheme: Boolean,
    amoledBlack: Boolean,
    onToggleDark: (Boolean) -> Unit,
    onToggleAmoled: (Boolean) -> Unit,
) {
    var selectedTab by rememberSaveable { mutableIntStateOf(0) }
    val tabs = listOf("Home", "Track", "Tokens", "Settings")

    Scaffold(
        modifier = Modifier.fillMaxSize(),
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = "${appName}",
                        style = MaterialTheme.typography.titleLarge,
                    )
                },
            )
        },
        bottomBar = {
            NavigationBar {
                tabs.forEachIndexed { index, label ->
                    NavigationBarItem(
                        selected = selectedTab == index,
                        onClick = { selectedTab = index },
                        icon = {
                            Box(
                                modifier = Modifier
                                    .size(10.dp)
                                    .clip(RoundedCornerShape(5.dp))
                                    .background(
                                        if (selectedTab == index) {
                                            MaterialTheme.colorScheme.primary
                                        } else {
                                            MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.45f)
                                        },
                                    ),
                            )
                        },
                        label = { Text(label) },
                    )
                }
            }
        },
    ) { innerPadding ->
        when (selectedTab) {
            0 -> DemoHomeScreen(innerPadding)
            1 -> DemoTrackerScreen(innerPadding)
            2 -> DemoTokensScreen(innerPadding)
            else -> DemoSettingsScreen(
                innerPadding = innerPadding,
                darkTheme = darkTheme,
                amoledBlack = amoledBlack,
                onToggleDark = onToggleDark,
                onToggleAmoled = onToggleAmoled,
            )
        }
    }
}

@Composable
private fun DemoHomeScreen(innerPadding: PaddingValues) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(innerPadding)
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        contentPadding = PaddingValues(vertical = 12.dp),
    ) {
        item {
            ElevatedCard(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.elevatedCardColors(
                    containerColor = MaterialTheme.colorScheme.primaryContainer,
                ),
                shape = RoundedCornerShape(24.dp),
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Text(
                        text = "09:41",
                        fontFamily = StudioFontRoles.Clock,
                        fontSize = 54.sp,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onPrimaryContainer,
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = "Clock: ${clockStyle} · Seed ${seedHex}",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.85f),
                    )
                }
            }
        }
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
${widgetItems}
            }
        }
    }
}

@Composable
private fun DemoTrackerScreen(innerPadding: PaddingValues) {
    var steps by rememberSaveable { mutableIntStateOf(${initialSteps}) }
    val stepGoal = 10000
    val taskTitles = remember { listOf(${taskEntries}) }
    val taskDone = remember { mutableStateListOf(*Array(taskTitles.size) { false }) }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(innerPadding)
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        contentPadding = PaddingValues(vertical = 12.dp),
    ) {
        item {
            ElevatedCard(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.elevatedCardColors(
                    containerColor = MaterialTheme.colorScheme.secondaryContainer,
                ),
            ) {
                Column(
                    modifier = Modifier.padding(20.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Text(
                        text = "Daily Step Counter",
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.onSecondaryContainer,
                    )
                    Text(
                        text = "$steps / $stepGoal",
                        style = MaterialTheme.typography.headlineLarge,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSecondaryContainer,
                    )
                    LinearProgressIndicator(
                        progress = { (steps.toFloat() / stepGoal.toFloat()).coerceIn(0f, 1f) },
                        modifier = Modifier.fillMaxWidth(),
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(onClick = { steps += 250 }) { Text("+250 Steps") }
                        OutlinedButton(onClick = { steps = 0 }) { Text("Reset") }
                    }
                }
            }
        }
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(20.dp),
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Interactive Checklist",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.padding(bottom = 8.dp),
                    )
                    taskTitles.forEachIndexed { idx, title ->
                        val checked = taskDone[idx]
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { taskDone[idx] = !checked }
                                .padding(vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Checkbox(
                                checked = checked,
                                onCheckedChange = { taskDone[idx] = it },
                            )
                            Text(
                                text = title,
                                style = MaterialTheme.typography.bodyLarge,
                                textDecoration = if (checked) TextDecoration.LineThrough else TextDecoration.None,
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun DemoWidgetCard(
    title: String,
    subtitle: String,
    badge: String,
    cornerDp: Int,
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(cornerDp.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceContainerHigh,
        ),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSurface,
                )
                if (subtitle.isNotBlank()) {
                    Text(
                        text = subtitle,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
            if (badge.isNotBlank()) {
                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = MaterialTheme.colorScheme.secondaryContainer,
                ) {
                    Text(
                        text = badge,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.onSecondaryContainer,
                    )
                }
            }
        }
    }
}

@Composable
private fun DemoTokensScreen(innerPadding: PaddingValues) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(innerPadding)
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
        contentPadding = PaddingValues(vertical = 12.dp),
    ) {
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FilterChip(selected = true, onClick = {}, label = { Text("Shape: ${shapeLabel}") })
                FilterChip(selected = true, onClick = {}, label = { Text("Contrast: ${contrastLabel}") })
            }
        }
        item {
            TokenSwatchRow("Primary", MaterialTheme.colorScheme.primary, MaterialTheme.colorScheme.onPrimary)
        }
        item {
            TokenSwatchRow("Primary Container", MaterialTheme.colorScheme.primaryContainer, MaterialTheme.colorScheme.onPrimaryContainer)
        }
        item {
            TokenSwatchRow("Secondary", MaterialTheme.colorScheme.secondary, MaterialTheme.colorScheme.onSecondary)
        }
        item {
            TokenSwatchRow("Tertiary", MaterialTheme.colorScheme.tertiary, MaterialTheme.colorScheme.onTertiary)
        }
        item {
            TokenSwatchRow("Surface", MaterialTheme.colorScheme.surfaceContainer, MaterialTheme.colorScheme.onSurface)
        }
    }
}

@Composable
private fun TokenSwatchRow(name: String, bg: Color, fg: Color) {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        color = bg,
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(name, style = MaterialTheme.typography.titleMedium, color = fg)
            Text("Aa", fontWeight = FontWeight.Bold, color = fg)
        }
    }
}

@Composable
private fun DemoSettingsScreen(
    innerPadding: PaddingValues,
    darkTheme: Boolean,
    amoledBlack: Boolean,
    onToggleDark: (Boolean) -> Unit,
    onToggleAmoled: (Boolean) -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(innerPadding)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(20.dp),
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("Dark Theme", style = MaterialTheme.typography.titleMedium)
                    Text("Switch light and dark Material 3 palette", style = MaterialTheme.typography.bodyMedium)
                }
                Switch(checked = darkTheme, onCheckedChange = onToggleDark)
            }
        }
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(20.dp),
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("AMOLED Pure-Black", style = MaterialTheme.typography.titleMedium)
                    Text("Use #000000 surfaces in dark mode", style = MaterialTheme.typography.bodyMedium)
                }
                Switch(checked = amoledBlack, onCheckedChange = onToggleAmoled)
            }
        }
        Text(
            text = "${appName} · v${versionName} · ${pkg}",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.padding(top = 8.dp),
        )
    }
}`;
}
