import { ClockFaceStyleId, ClockColorToken } from './androidCustomizer';
import {
  ContrastLevel,
  M3ColorScheme,
  ShapeStyle,
  generateM3Theme,
  getShapeTokens,
  normalizeHex,
} from './m3Color';
import { SeasonalAnimationId } from './seasonalAnimations';
import {
  MotionPresetId,
  StudioFontFamilyId,
  TypographyMotionConfig,
  resolveFontOption,
} from './studioPresets';

/* -------------------------------------------------------------------------- */
/* 1. QR CODE & SHAREABLE THEME LINK HANDOFF                                  */
/* -------------------------------------------------------------------------- */

export interface SharedThemePayload {
  v: 1;
  s: string; // seedHex
  d: 0 | 1; // isDark
  a: 0 | 1; // amoledBlack
  sh: ShapeStyle;
  c: ContrastLevel;
  df: StudioFontFamilyId;
  bf: StudioFontFamilyId;
  cf: StudioFontFamilyId;
  mp: MotionPresetId;
  cs: ClockFaceStyleId;
  cc: ClockColorToken;
  ls?: SeasonalAnimationId;
  pkg?: string;
}

const VALID_SHAPES = new Set<ShapeStyle>(['sharp', 'standard', 'rounded']);
const VALID_CONTRASTS = new Set<ContrastLevel>(['standard', 'medium', 'high']);
const VALID_CLOCKS = new Set<ClockFaceStyleId>([
  'stacked',
  'inline',
  'orbit',
  'modular',
  'horizon',
]);
const VALID_CLOCK_COLORS = new Set<ClockColorToken>([
  'primary',
  'primaryContainer',
  'secondary',
  'tertiary',
  'onSurface',
]);
const VALID_MOTIONS = new Set<MotionPresetId>(['expressive', 'standard', 'snappy']);

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(token: string): string {
  const padded = token.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const b64 = padded + '='.repeat(padLen);
  const binary =
    typeof atob === 'function'
      ? atob(b64)
      : Buffer.from(b64, 'base64').toString('binary');
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeThemeShareToken(payload: SharedThemePayload): string {
  const cleanPkg = payload.pkg?.replace(/[^a-zA-Z0-9._]/g, '').slice(0, 64);
  const compact: SharedThemePayload = {
    v: 1,
    s: normalizeHex(payload.s) ?? '#6750A4',
    d: payload.d ? 1 : 0,
    a: payload.a ? 1 : 0,
    sh: VALID_SHAPES.has(payload.sh) ? payload.sh : 'standard',
    c: VALID_CONTRASTS.has(payload.c) ? payload.c : 'standard',
    df: payload.df,
    bf: payload.bf,
    cf: payload.cf,
    mp: VALID_MOTIONS.has(payload.mp) ? payload.mp : 'expressive',
    cs: VALID_CLOCKS.has(payload.cs) ? payload.cs : 'stacked',
    cc: VALID_CLOCK_COLORS.has(payload.cc) ? payload.cc : 'primaryContainer',
    ...(payload.ls && payload.ls !== 'none' ? { ls: payload.ls } : {}),
    ...(cleanPkg ? { pkg: cleanPkg } : {}),
  };
  return toBase64Url(JSON.stringify(compact));
}

export function decodeThemeShareToken(rawInput: string): SharedThemePayload | null {
  try {
    const trimmed = rawInput.trim();
    if (!trimmed) return null;

    let token = trimmed;
    if (trimmed.includes('theme=')) {
      try {
        const parsedUrl = new URL(
          trimmed.startsWith('http') ? trimmed : `https://example.local/${trimmed.replace(/^\//, '')}`,
        );
        const qp = parsedUrl.searchParams.get('theme');
        if (qp) token = qp;
      } catch {
        const match = trimmed.match(/[?&]theme=([A-Za-z0-9_-]+)/);
        if (match) token = match[1];
      }
    }

    if (!/^[A-Za-z0-9_-]+$/.test(token) || token.length > 1024) return null;
    const json = fromBase64Url(token);
    const obj = JSON.parse(json) as Partial<SharedThemePayload>;
    if (!obj || typeof obj !== 'object') return null;

    const validSeed = typeof obj.s === 'string' ? normalizeHex(obj.s) : null;
    if (!validSeed) return null;

    return {
      v: 1,
      s: validSeed,
      d: obj.d === 1 ? 1 : 0,
      a: obj.a === 1 ? 1 : 0,
      sh: obj.sh && VALID_SHAPES.has(obj.sh) ? obj.sh : 'standard',
      c: obj.c && VALID_CONTRASTS.has(obj.c) ? obj.c : 'standard',
      df: typeof obj.df === 'string' ? (obj.df as StudioFontFamilyId) : 'plus-jakarta',
      bf: typeof obj.bf === 'string' ? (obj.bf as StudioFontFamilyId) : 'dm-sans',
      cf: typeof obj.cf === 'string' ? (obj.cf as StudioFontFamilyId) : 'plus-jakarta',
      mp: obj.mp && VALID_MOTIONS.has(obj.mp) ? obj.mp : 'expressive',
      cs: obj.cs && VALID_CLOCKS.has(obj.cs) ? obj.cs : 'stacked',
      cc: obj.cc && VALID_CLOCK_COLORS.has(obj.cc) ? obj.cc : 'primaryContainer',
      ls: typeof obj.ls === 'string' ? (obj.ls as SeasonalAnimationId) : undefined,
      pkg:
        typeof obj.pkg === 'string'
          ? obj.pkg.replace(/[^a-zA-Z0-9._]/g, '').slice(0, 64)
          : undefined,
    };
  } catch {
    return null;
  }
}

export function buildThemeShareUrl(baseUrl: string, payload: SharedThemePayload): string {
  const token = encodeThemeShareToken(payload);
  try {
    const url = new URL(baseUrl);
    url.searchParams.set('theme', token);
    return url.toString();
  } catch {
    const cleanBase = baseUrl.split('?')[0].replace(/\/$/, '') || 'https://compose-studio.local';
    return `${cleanBase}/?theme=${token}`;
  }
}

/* -------------------------------------------------------------------------- */
/* 2. DESIGN SPEC SHEET EXPORT                                                */
/* -------------------------------------------------------------------------- */

export interface BrandSpecInput {
  brandName: string;
  seedHex: string;
  isDark: boolean;
  amoledBlack: boolean;
  shapeStyle: ShapeStyle;
  contrastLevel: ContrastLevel;
  typographyConfig: TypographyMotionConfig;
  clockStyle: ClockFaceStyleId;
  packageName: string;
}

function escapeXmlAndHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const SPEC_SWATCH_KEYS: { key: keyof M3ColorScheme; label: string }[] = [
  { key: 'primary', label: 'Primary' },
  { key: 'primaryContainer', label: 'Primary Container' },
  { key: 'secondary', label: 'Secondary' },
  { key: 'secondaryContainer', label: 'Secondary Container' },
  { key: 'tertiary', label: 'Tertiary' },
  { key: 'surface', label: 'Surface' },
  { key: 'surfaceContainerHigh', label: 'Surface High' },
  { key: 'outline', label: 'Outline' },
];

export function generateBrandSpecSheetSvg(input: BrandSpecInput): string {
  const bundle = generateM3Theme(input.seedHex, input.contrastLevel, input.amoledBlack);
  const shapes = getShapeTokens(input.shapeStyle);
  const displayFont = resolveFontOption(input.typographyConfig.displayFont).label;
  const bodyFont = resolveFontOption(input.typographyConfig.bodyFont).label;
  const title = escapeXmlAndHtml(input.brandName.trim() || 'Compose Material 3 Brand Spec');
  const pkg = escapeXmlAndHtml(input.packageName || 'com.studio.m3.app');
  const modeNote = `${input.contrastLevel.toUpperCase()} CONTRAST · ${input.shapeStyle.toUpperCase()} SHAPES${input.amoledBlack ? ' · AMOLED #000000' : ''}`;

  const renderRow = (scheme: M3ColorScheme, rowTitle: string, startY: number, isDarkRow: boolean) => {
    const cardBg = isDarkRow ? '#111115' : '#F8FAFC';
    const textMain = isDarkRow ? '#F8FAFC' : '#0F172A';
    const textSub = isDarkRow ? '#94A3B8' : '#475569';
    const swatches = SPEC_SWATCH_KEYS.map((item, idx) => {
      const x = 64 + idx * 134;
      const hex = scheme[item.key];
      return `
    <g>
      <rect x="${x}" y="${startY + 42}" width="118" height="72" rx="14" fill="${hex}" stroke="${isDarkRow ? '#2A2A32' : '#CBD5E1'}" stroke-width="1"/>
      <text x="${x}" y="${startY + 132}" fill="${textMain}" font-family="system-ui, sans-serif" font-size="11" font-weight="600">${escapeXmlAndHtml(item.label)}</text>
      <text x="${x}" y="${startY + 148}" fill="${textSub}" font-family="monospace" font-size="10">${hex}</text>
    </g>`;
    }).join('');

    return `
  <rect x="40" y="${startY}" width="1120" height="172" rx="20" fill="${cardBg}" stroke="${isDarkRow ? '#27272A' : '#E2E8F0'}" stroke-width="1"/>
  <text x="64" y="${startY + 26}" fill="${textMain}" font-family="system-ui, sans-serif" font-size="13" font-weight="700">${escapeXmlAndHtml(rowTitle)}</text>${swatches}`;
  };

  const activeScheme = input.isDark ? bundle.dark : bundle.light;
  const rLg = parseInt(shapes.large, 10) || 16;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="820" viewBox="0 0 1200 820">
  <rect width="1200" height="820" fill="#FFFFFF"/>
  <rect x="0" y="0" width="1200" height="118" fill="${bundle.light.primaryContainer}"/>
  <circle cx="80" cy="59" r="24" fill="${bundle.light.primary}"/>
  <text x="120" y="54" fill="${bundle.light.onPrimaryContainer}" font-family="system-ui, sans-serif" font-size="26" font-weight="800">${title}</text>
  <text x="120" y="80" fill="${bundle.light.onPrimaryContainer}" opacity="0.82" font-family="monospace" font-size="12">SEED ${bundle.seedHex} · ${modeNote} · ${pkg}</text>
  ${renderRow(bundle.light, 'LIGHT COLOR SCHEME', 142, false)}
  ${renderRow(bundle.dark, input.amoledBlack ? 'DARK COLOR SCHEME (AMOLED #000000)' : 'DARK COLOR SCHEME', 332, true)}
  <rect x="40" y="522" width="720" height="256" rx="20" fill="#F8FAFC" stroke="#E2E8F0"/>
  <text x="64" y="554" fill="#0F172A" font-family="system-ui, sans-serif" font-size="13" font-weight="700">TYPOGRAPHY &amp; SHAPE SYSTEM</text>
  <text x="64" y="600" fill="#0F172A" font-family="system-ui, sans-serif" font-size="32" font-weight="700">Display Large — ${escapeXmlAndHtml(displayFont)}</text>
  <text x="64" y="636" fill="#334155" font-family="system-ui, sans-serif" font-size="16" font-weight="400">Body Large — ${escapeXmlAndHtml(bodyFont)} · Scale ${input.typographyConfig.typeScale.toFixed(2)}x</text>
  <rect x="64" y="666" width="120" height="84" rx="${parseInt(shapes.small, 10) || 8}" fill="${bundle.light.primaryContainer}" stroke="${bundle.light.primary}"/>
  <text x="124" y="712" text-anchor="middle" fill="${bundle.light.onPrimaryContainer}" font-family="monospace" font-size="12">Small ${shapes.small}</text>
  <rect x="208" y="666" width="120" height="84" rx="${parseInt(shapes.medium, 10) || 12}" fill="${bundle.light.secondaryContainer}" stroke="${bundle.light.secondary}"/>
  <text x="268" y="712" text-anchor="middle" fill="${bundle.light.onSecondaryContainer}" font-family="monospace" font-size="12">Med ${shapes.medium}</text>
  <rect x="352" y="666" width="120" height="84" rx="${rLg}" fill="${bundle.light.tertiaryContainer}" stroke="${bundle.light.tertiary}"/>
  <text x="412" y="712" text-anchor="middle" fill="${bundle.light.onTertiaryContainer}" font-family="monospace" font-size="12">Large ${shapes.large}</text>
  <rect x="496" y="666" width="120" height="84" rx="${parseInt(shapes.extraLarge, 10) || 28}" fill="${bundle.light.surfaceContainerHigh}" stroke="${bundle.light.outline}"/>
  <text x="556" y="712" text-anchor="middle" fill="${bundle.light.onSurface}" font-family="monospace" font-size="12">XL ${shapes.extraLarge}</text>
  <rect x="784" y="522" width="376" height="256" rx="20" fill="${activeScheme.surface}" stroke="#CBD5E1"/>
  <text x="808" y="554" fill="${activeScheme.onSurfaceVariant}" font-family="system-ui, sans-serif" font-size="12" font-weight="700">LOCK SCREEN PREVIEW (${input.clockStyle.toUpperCase()})</text>
  <text x="972" y="656" text-anchor="middle" fill="${activeScheme.primary}" font-family="system-ui, sans-serif" font-size="68" font-weight="800">09:41</text>
  <text x="972" y="692" text-anchor="middle" fill="${activeScheme.onSurface}" font-family="system-ui, sans-serif" font-size="14" font-weight="500">Thu, Dec 18 · 68°F · Clear</text>
  <rect x="862" y="716" width="220" height="34" rx="17" fill="${activeScheme.primaryContainer}"/>
  <text x="972" y="738" text-anchor="middle" fill="${activeScheme.onPrimaryContainer}" font-family="system-ui, sans-serif" font-size="12" font-weight="600">Material 3 Brand Spec</text>
</svg>`;
}

export function generateBrandSpecSheetHtml(input: BrandSpecInput): string {
  const svgBoard = generateBrandSpecSheetSvg(input);
  const title = escapeXmlAndHtml(input.brandName.trim() || 'Compose Material 3 Brand Spec');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    body { margin: 0; padding: 32px; background: #F1F5F9; font-family: system-ui, sans-serif; color: #0F172A; }
    .sheet { max-width: 1200px; margin: 0 auto; background: #FFFFFF; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 50px rgba(15,23,42,0.12); }
    .sheet svg { display: block; width: 100%; height: auto; }
    .actions { max-width: 1200px; margin: 0 auto 16px; display: flex; justify-content: flex-end; }
    @media print { body { background: #FFF; padding: 0; } .actions { display: none; } .sheet { box-shadow: none; } }
  </style>
</head>
<body>
  <div class="actions">
    <button onclick="window.print()" style="padding:8px 16px;border-radius:8px;border:1px solid #CBD5E1;background:#FFF;cursor:pointer;font-weight:600;">Print / Save as PDF</button>
  </div>
  <main class="sheet">${svgBoard}</main>
</body>
</html>`;
}

export function generateBrandTokensJson(input: BrandSpecInput): string {
  const bundle = generateM3Theme(input.seedHex, input.contrastLevel, input.amoledBlack);
  const shapes = getShapeTokens(input.shapeStyle);
  return JSON.stringify(
    {
      $schema: 'https://design-tokens.github.io/community-group/format/',
      brand: input.brandName,
      packageName: input.packageName,
      seedHex: bundle.seedHex,
      contrastLevel: input.contrastLevel,
      amoledBlack: input.amoledBlack,
      shapeStyle: input.shapeStyle,
      shapes,
      typography: {
        displayFont: resolveFontOption(input.typographyConfig.displayFont).label,
        bodyFont: resolveFontOption(input.typographyConfig.bodyFont).label,
        labelFont: resolveFontOption(input.typographyConfig.labelFont).label,
        typeScale: input.typographyConfig.typeScale,
        letterSpacingSp: input.typographyConfig.letterSpacingSp,
        motionPreset: input.typographyConfig.motionPreset,
      },
      color: {
        light: bundle.light,
        dark: bundle.dark,
      },
    },
    null,
    2,
  );
}

/* -------------------------------------------------------------------------- */
/* 3. ONBOARDING, PERMISSION & EMPTY-STATE KIT                                */
/* -------------------------------------------------------------------------- */

export interface OnboardingSlide {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
}

export const DEFAULT_ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: 'welcome',
    title: 'Craft Adaptive Android UIs',
    subtitle: 'Pick a seed color once and generate accessible light, dark, and AMOLED themes.',
    cta: 'Next',
  },
  {
    id: 'live-weather',
    title: 'Expressive Motion & Weather',
    subtitle: 'Preview spring transitions, live rain or snow text fields, and lock screen clocks.',
    cta: 'Next',
  },
  {
    id: 'export',
    title: 'Ship Clean Compose Kotlin',
    subtitle: 'Export ready-to-build Theme.kt, Type.kt, navigation graphs, and Glance widgets.',
    cta: 'Get Started',
  },
];

export type PermissionKind = 'notifications' | 'location' | 'camera';
export type UiStateKind = 'loading' | 'empty' | 'error';

export const PERMISSION_PRESETS: Record<
  PermissionKind,
  { title: string; manifest: string; rationale: string; allowLabel: string }
> = {
  notifications: {
    title: 'Allow Live Notifications?',
    manifest: 'android.permission.POST_NOTIFICATIONS',
    rationale: 'Receive real-time progress updates, weather shifts, and build completion alerts.',
    allowLabel: 'Allow Alerts',
  },
  location: {
    title: 'Sync Local Weather?',
    manifest: 'android.permission.ACCESS_COARSE_LOCATION',
    rationale: 'Match your text box and lock screen atmosphere to real conditions around you.',
    allowLabel: 'While Using App',
  },
  camera: {
    title: 'Extract Wallpaper Palette?',
    manifest: 'android.permission.CAMERA',
    rationale: 'Capture colors from real surfaces to build a dynamic Material You seed palette.',
    allowLabel: 'Enable Camera',
  },
};

export function generateOnboardingCarouselKt(
  slides: OnboardingSlide[],
  packageName = 'com.studio.m3.app',
): string {
  const safePkg = packageName.trim() || 'com.studio.m3.app';
  const items = slides
    .map(
      (s) =>
        `    OnboardingStep(title = "${s.title.replace(/"/g, '')}", subtitle = "${s.subtitle.replace(/"/g, '')}", cta = "${s.cta.replace(/"/g, '')}")`,
    )
    .join(',\n');

  return `package ${safePkg}.onboarding

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch

data class OnboardingStep(val title: String, val subtitle: String, val cta: String)

private val StudioOnboardingSteps = listOf(
${items}
)

@Composable
fun StudioOnboardingCarousel(onFinish: () -> Unit) {
    val pagerState = rememberPagerState(pageCount = { StudioOnboardingSteps.size })
    val scope = rememberCoroutineScope()

    Column(
        modifier = Modifier.fillMaxSize().background(MaterialTheme.colorScheme.surface).padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween,
    ) {
        HorizontalPager(state = pagerState, modifier = Modifier.weight(1f)) { page ->
            val step = StudioOnboardingSteps[page]
            Column(
                modifier = Modifier.fillMaxSize(),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text(step.title, style = MaterialTheme.typography.headlineMedium, color = MaterialTheme.colorScheme.onSurface)
                Spacer(Modifier.height(12.dp))
                Text(step.subtitle, style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(bottom = 20.dp)) {
            repeat(StudioOnboardingSteps.size) { index ->
                Box(
                    Modifier.size(if (pagerState.currentPage == index) 10.dp else 8.dp)
                        .clip(CircleShape)
                        .background(if (pagerState.currentPage == index) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant)
                )
            }
        }
        val active = StudioOnboardingSteps[pagerState.currentPage]
        Button(
            onClick = {
                if (pagerState.currentPage < StudioOnboardingSteps.lastIndex) {
                    scope.launch { pagerState.animateScrollToPage(pagerState.currentPage + 1) }
                } else onFinish()
            },
            modifier = Modifier.fillMaxWidth(),
        ) { Text(active.cta) }
    }
}`;
}

export function generatePermissionDialogKt(
  kind: PermissionKind,
  packageName = 'com.studio.m3.app',
): string {
  const safePkg = packageName.trim() || 'com.studio.m3.app';
  const preset = PERMISSION_PRESETS[kind];
  const fnName = kind.charAt(0).toUpperCase() + kind.slice(1);
  return `package ${safePkg}.permissions

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.material3.*
import androidx.compose.runtime.Composable

@Composable
fun ${fnName}PermissionDialog(
    visible: Boolean,
    onResult: (Boolean) -> Unit,
    onDismiss: () -> Unit,
) {
    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        onResult(granted)
        onDismiss()
    }
    if (!visible) return

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = MaterialTheme.colorScheme.surfaceContainerHigh,
        title = { Text("${preset.title}") },
        text = { Text("${preset.rationale}") },
        confirmButton = {
            Button(onClick = { launcher.launch("${preset.manifest}") }) {
                Text("${preset.allowLabel}")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Not Now") }
        },
    )
}`;
}

export function generateUiStateViewsKt(
  activeState: UiStateKind,
  packageName = 'com.studio.m3.app',
): string {
  const safePkg = packageName.trim() || 'com.studio.m3.app';
  if (activeState === 'loading') {
    return `package ${safePkg}.states

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun StudioLoadingState(message: String = "Syncing dynamic tokens...") {
    Column(
        modifier = Modifier.fillMaxWidth().padding(32.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        CircularProgressIndicator(color = MaterialTheme.colorScheme.primary)
        Text(message, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}`;
  }
  if (activeState === 'error') {
    return `package ${safePkg}.states

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun StudioErrorState(onRetry: () -> Unit) {
    Surface(
        color = MaterialTheme.colorScheme.errorContainer,
        shape = MaterialTheme.shapes.large,
        modifier = Modifier.fillMaxWidth(),
    ) {
        Column(
            modifier = Modifier.padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text("Couldn't refresh data", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onErrorContainer)
            Text("Check your connection and try again.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onErrorContainer)
            Button(onClick = onRetry, colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error)) {
                Text("Retry")
            }
        }
    }
}`;
  }
  return `package ${safePkg}.states

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun StudioEmptyState(onCreate: () -> Unit) {
    Column(
        modifier = Modifier.fillMaxWidth().padding(32.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text("No saved presets yet", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.onSurface)
        Text("Save your current theme tokens to reuse them across projects.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        FilledTonalButton(onClick = onCreate) { Text("Create First Preset") }
    }
}`;
}

/* -------------------------------------------------------------------------- */
/* 4. COMPOSE MIGRATION & DEPRECATION LINTER                                  */
/* -------------------------------------------------------------------------- */

export interface LintFinding {
  ruleId: string;
  severity: 'error' | 'warning' | 'info';
  line: number;
  message: string;
  replacementHint: string;
}

export interface LintMigrationResult {
  migratedCode: string;
  findings: LintFinding[];
  changedLineCount: number;
}

export const SAMPLE_LEGACY_M2_SNIPPETS: { id: string; label: string; code: string }[] = [
  {
    id: 'profile-screen',
    label: 'Legacy M2 Screen',
    code: `import androidx.compose.material.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Home

@Composable
fun ProfileScreen() {
    val scaffoldState = rememberScaffoldState()
    Scaffold(
        scaffoldState = scaffoldState,
        backgroundColor = MaterialTheme.colors.background,
        topBar = {
            TopAppBar(
                title = { Text("Profile", style = MaterialTheme.typography.h6) },
                backgroundColor = MaterialTheme.colors.primary,
                contentColor = MaterialTheme.colors.onPrimary,
            )
        },
        bottomBar = {
            BottomNavigation(backgroundColor = MaterialTheme.colors.surface) {
                BottomNavigationItem(
                    selected = true,
                    onClick = {},
                    icon = { Icon(Icons.Default.Home, contentDescription = "Home") },
                    label = { Text("Home") },
                )
            }
        },
    ) { padding ->
        Button(
            onClick = {},
            colors = ButtonDefaults.buttonColors(
                backgroundColor = MaterialTheme.colors.primary,
                contentColor = MaterialTheme.colors.onPrimary,
            ),
            modifier = Modifier.padding(padding),
        ) {
            Text("Save", color = MaterialTheme.colors.onPrimary)
        }
    }
}`,
  },
  {
    id: 'm2-form',
    label: 'M2 Form & Dialog',
    code: `import androidx.compose.material.*

@Composable
fun SettingsDialog() {
    Surface(
        color = MaterialTheme.colors.surface,
        elevation = 4.dp,
    ) {
        OutlinedTextField(
            value = "",
            onValueChange = {},
            colors = TextFieldDefaults.outlinedTextFieldColors(
                focusedBorderColor = MaterialTheme.colors.primary,
            ),
            label = { Text("Username", style = MaterialTheme.typography.body1) },
        )
        AlertDialog(
            onDismissRequest = {},
            title = { Text("Reset?") },
            text = { Text("Restores defaults.", style = MaterialTheme.typography.subtitle1) },
            buttons = { Button(onClick = {}) { Text("OK") } },
        )
    }
}`,
  },
];

interface MigrationRule {
  id: string;
  severity: 'error' | 'warning' | 'info';
  pattern: RegExp;
  replace: string;
  message: string;
  hint: string;
}

const M2_TO_M3_RULES: MigrationRule[] = [
  {
    id: 'import-m2',
    severity: 'error',
    pattern: /androidx\.compose\.material\.\*/g,
    replace: 'androidx.compose.material3.*',
    message: 'Material 2 wildcard import detected.',
    hint: 'Switch to androidx.compose.material3.*',
  },
  {
    id: 'colors-background',
    severity: 'error',
    pattern: /MaterialTheme\.colors\.background/g,
    replace: 'MaterialTheme.colorScheme.background',
    message: 'Deprecated MaterialTheme.colors.background token.',
    hint: 'Use MaterialTheme.colorScheme.background (or surface).',
  },
  {
    id: 'colors-primary',
    severity: 'error',
    pattern: /MaterialTheme\.colors\.primary/g,
    replace: 'MaterialTheme.colorScheme.primary',
    message: 'Deprecated MaterialTheme.colors.primary token.',
    hint: 'Use MaterialTheme.colorScheme.primary.',
  },
  {
    id: 'colors-onprimary',
    severity: 'error',
    pattern: /MaterialTheme\.colors\.onPrimary/g,
    replace: 'MaterialTheme.colorScheme.onPrimary',
    message: 'Deprecated MaterialTheme.colors.onPrimary token.',
    hint: 'Use MaterialTheme.colorScheme.onPrimary.',
  },
  {
    id: 'colors-surface',
    severity: 'error',
    pattern: /MaterialTheme\.colors\.surface/g,
    replace: 'MaterialTheme.colorScheme.surface',
    message: 'Deprecated MaterialTheme.colors.surface token.',
    hint: 'Use MaterialTheme.colorScheme.surface.',
  },
  {
    id: 'colors-generic',
    severity: 'warning',
    pattern: /MaterialTheme\.colors\.(?!background\b|primary\b|onPrimary\b|surface\b)/g,
    replace: 'MaterialTheme.colorScheme.',
    message: 'Material 2 MaterialTheme.colors reference.',
    hint: 'Replace with MaterialTheme.colorScheme.',
  },
  {
    id: 'type-h6',
    severity: 'warning',
    pattern: /MaterialTheme\.typography\.h6/g,
    replace: 'MaterialTheme.typography.titleLarge',
    message: 'Legacy Material 2 typography slot h6.',
    hint: 'Map h6 to MaterialTheme.typography.titleLarge.',
  },
  {
    id: 'type-subtitle1',
    severity: 'warning',
    pattern: /MaterialTheme\.typography\.subtitle1/g,
    replace: 'MaterialTheme.typography.titleMedium',
    message: 'Legacy Material 2 typography slot subtitle1.',
    hint: 'Map subtitle1 to MaterialTheme.typography.titleMedium.',
  },
  {
    id: 'type-body1',
    severity: 'warning',
    pattern: /MaterialTheme\.typography\.body1/g,
    replace: 'MaterialTheme.typography.bodyLarge',
    message: 'Legacy Material 2 typography slot body1.',
    hint: 'Map body1 to MaterialTheme.typography.bodyLarge.',
  },
  {
    id: 'button-bg',
    severity: 'error',
    pattern: /backgroundColor\s*=/g,
    replace: 'containerColor =',
    message: 'Material 2 backgroundColor parameter deprecated in M3.',
    hint: 'Use containerColor = ... on Scaffold, TopAppBar, ButtonDefaults.',
  },
  {
    id: 'bottom-nav-item',
    severity: 'error',
    pattern: /\bBottomNavigationItem\b/g,
    replace: 'NavigationBarItem',
    message: 'BottomNavigationItem replaced in Material 3.',
    hint: 'Use NavigationBarItem inside NavigationBar.',
  },
  {
    id: 'bottom-nav',
    severity: 'error',
    pattern: /\bBottomNavigation\b/g,
    replace: 'NavigationBar',
    message: 'BottomNavigation replaced in Material 3.',
    hint: 'Use Material 3 NavigationBar.',
  },
  {
    id: 'outlined-tf-colors',
    severity: 'error',
    pattern: /TextFieldDefaults\.outlinedTextFieldColors/g,
    replace: 'OutlinedTextFieldDefaults.colors',
    message: 'TextFieldDefaults.outlinedTextFieldColors moved in M3.',
    hint: 'Use OutlinedTextFieldDefaults.colors(...).',
  },
  {
    id: 'surface-elevation',
    severity: 'warning',
    pattern: /\belevation\s*=\s*(\d+\.dp)/g,
    replace: 'tonalElevation = $1',
    message: 'Surface elevation parameter renamed in M3.',
    hint: 'Use tonalElevation = ... (and shadowElevation if needed).',
  },
  {
    id: 'scaffold-state',
    severity: 'warning',
    pattern: /val\s+scaffoldState\s*=\s*rememberScaffoldState\(\)/g,
    replace: 'val snackbarHostState = remember { SnackbarHostState() }',
    message: 'rememberScaffoldState() removed in Material 3.',
    hint: 'Use SnackbarHostState directly with SnackbarHost.',
  },
  {
    id: 'scaffold-state-arg',
    severity: 'warning',
    pattern: /scaffoldState\s*=\s*scaffoldState/g,
    replace: 'snackbarHost = { SnackbarHost(snackbarHostState) }',
    message: 'Scaffold(scaffoldState = ...) replaced in M3.',
    hint: 'Pass snackbarHost = { SnackbarHost(snackbarHostState) }.',
  },
  {
    id: 'icons-filled-import',
    severity: 'info',
    pattern: /androidx\.compose\.material\.icons\.filled\./g,
    replace: 'androidx.compose.material.icons.rounded.',
    message: 'Filled icon import used alongside M3 migration.',
    hint: 'Switch import to androidx.compose.material.icons.rounded.*.',
  },
  {
    id: 'icons-default',
    severity: 'info',
    pattern: /Icons\.Default\./g,
    replace: 'Icons.Rounded.',
    message: 'Filled default icon used.',
    hint: 'Consider Icons.Rounded.* to match M3 expressive geometry.',
  },
  {
    id: 'dialog-buttons',
    severity: 'error',
    pattern: /\bbuttons\s*=\s*\{/g,
    replace: 'confirmButton = {',
    message: 'AlertDialog(buttons = ...) removed in Material 3.',
    hint: 'Split into confirmButton = {} and dismissButton = {}.',
  },
];

export function analyzeAndMigrateComposeM2ToM3(source: string): LintMigrationResult {
  const findings: LintFinding[] = [];
  const inputLines = source.split('\n');

  inputLines.forEach((lineText, idx) => {
    for (const rule of M2_TO_M3_RULES) {
      const testRegex = new RegExp(rule.pattern.source, rule.pattern.flags.replace('g', ''));
      if (testRegex.test(lineText)) {
        findings.push({
          ruleId: rule.id,
          severity: rule.severity,
          line: idx + 1,
          message: rule.message,
          replacementHint: rule.hint,
        });
      }
    }
  });

  let migrated = source;
  for (const rule of M2_TO_M3_RULES) {
    migrated = migrated.replace(rule.pattern, rule.replace);
  }

  const migratedLines = migrated.split('\n');
  let changedLineCount = 0;
  for (let i = 0; i < Math.max(inputLines.length, migratedLines.length); i += 1) {
    if (inputLines[i] !== migratedLines[i]) changedLineCount += 1;
  }

  return { migratedCode: migrated, findings, changedLineCount };
}
