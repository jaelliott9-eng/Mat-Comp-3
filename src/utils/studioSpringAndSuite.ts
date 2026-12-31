/* -------------------------------------------------------------------------- */
/* 1. Spring Physics Math (Damped Harmonic Oscillator) for Jetpack Compose    */
/* -------------------------------------------------------------------------- */

export interface SpringSamplePoint {
  tMs: number;
  value: number; // 0 -> 1 target (can overshoot > 1 for underdamped)
}

export interface SpringMetrics {
  dampingRatio: number;
  stiffness: number;
  omega0: number; // natural angular frequency (rad/s)
  regime: 'underdamped' | 'critical' | 'overdamped';
  overshootPercent: number;
  settlingTimeMs: number;
  peakValue: number;
  peakTimeMs: number;
}

export const SPRING_TUNING_PRESETS: {
  id: string;
  label: string;
  dampingRatio: number;
  stiffness: number;
  kotlinDamping?: string;
  kotlinStiffness?: string;
}[] = [
  {
    id: 'm3-bouncy',
    label: 'Expressive Bouncy',
    dampingRatio: 0.45,
    stiffness: 380,
    kotlinDamping: 'Spring.DampingRatioLowBouncy',
    kotlinStiffness: 'Spring.StiffnessMediumLow',
  },
  {
    id: 'm3-medium',
    label: 'Medium Bounce',
    dampingRatio: 0.62,
    stiffness: 480,
    kotlinDamping: '0.62f',
    kotlinStiffness: '480f',
  },
  {
    id: 'm3-standard',
    label: 'Fluid No-Bounce',
    dampingRatio: 1.0,
    stiffness: 420,
    kotlinDamping: 'Spring.DampingRatioNoBouncy',
    kotlinStiffness: 'Spring.StiffnessMedium',
  },
  {
    id: 'm3-snappy',
    label: 'Snappy Crisp',
    dampingRatio: 0.88,
    stiffness: 950,
    kotlinDamping: '0.88f',
    kotlinStiffness: '950f',
  },
  {
    id: 'm3-high-bounce',
    label: 'Playful Elastic',
    dampingRatio: 0.28,
    stiffness: 320,
    kotlinDamping: 'Spring.DampingRatioHighBouncy',
    kotlinStiffness: 'Spring.StiffnessLow',
  },
];

export function evaluateSpringAt(
  tSeconds: number,
  dampingRatio: number,
  stiffness: number,
): number {
  const t = Math.max(0, tSeconds);
  const zeta = Math.max(0.08, Math.min(2.0, dampingRatio));
  const k = Math.max(20, Math.min(2500, stiffness));
  const omega0 = Math.sqrt(k);

  if (Math.abs(zeta - 1) < 1e-4) {
    // Critically damped: x(t) = 1 - (1 + w0*t)*e^(-w0*t)
    return 1 - (1 + omega0 * t) * Math.exp(-omega0 * t);
  }

  if (zeta < 1) {
    // Underdamped
    const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);
    const decay = Math.exp(-zeta * omega0 * t);
    const cosTerm = Math.cos(omegaD * t);
    const sinTerm = ((zeta * omega0) / omegaD) * Math.sin(omegaD * t);
    return 1 - decay * (cosTerm + sinTerm);
  }

  // Overdamped
  const root = Math.sqrt(zeta * zeta - 1);
  const r1 = -omega0 * (zeta - root);
  const r2 = -omega0 * (zeta + root);
  const c1 = r2 / (r2 - r1);
  const c2 = -r1 / (r2 - r1);
  return 1 - (c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t));
}

export function sampleSpringResponse(
  dampingRatio: number,
  stiffness: number,
  durationMs = 1200,
  steps = 80,
): SpringSamplePoint[] {
  const safeSteps = Math.max(10, steps);
  const points: SpringSamplePoint[] = [];
  for (let i = 0; i <= safeSteps; i++) {
    const tMs = (durationMs * i) / safeSteps;
    points.push({
      tMs: Math.round(tMs),
      value: evaluateSpringAt(tMs / 1000, dampingRatio, stiffness),
    });
  }
  return points;
}

export function analyzeSpringMetrics(
  dampingRatio: number,
  stiffness: number,
): SpringMetrics {
  const zeta = Math.max(0.08, Math.min(2.0, dampingRatio));
  const k = Math.max(20, Math.min(2500, stiffness));
  const omega0 = Math.sqrt(k);
  const samples = sampleSpringResponse(zeta, k, 2000, 200);

  let peakValue = 0;
  let peakTimeMs = 0;
  for (const pt of samples) {
    if (pt.value > peakValue) {
      peakValue = pt.value;
      peakTimeMs = pt.tMs;
    }
  }

  let settlingTimeMs = 2000;
  for (let i = samples.length - 1; i >= 0; i--) {
    if (Math.abs(samples[i].value - 1) > 0.02) {
      settlingTimeMs = samples[Math.min(samples.length - 1, i + 1)].tMs;
      break;
    }
  }

  const regime: SpringMetrics['regime'] =
    Math.abs(zeta - 1) < 0.015 ? 'critical' : zeta < 1 ? 'underdamped' : 'overdamped';

  return {
    dampingRatio: Number(zeta.toFixed(2)),
    stiffness: Math.round(k),
    omega0: Number(omega0.toFixed(1)),
    regime,
    overshootPercent: Math.max(0, Number(((peakValue - 1) * 100).toFixed(1))),
    settlingTimeMs,
    peakValue: Number(peakValue.toFixed(3)),
    peakTimeMs,
  };
}

export function buildSpringSvgPath(
  points: SpringSamplePoint[],
  width: number,
  height: number,
  padding = 14,
): string {
  if (points.length === 0) return '';
  const maxT = points[points.length - 1].tMs || 1;
  const maxVal = Math.max(1.35, ...points.map((p) => p.value));
  const minVal = Math.min(-0.05, ...points.map((p) => p.value));
  const valRange = maxVal - minVal || 1;
  const innerW = width - padding * 2;
  const innerH = height - padding * 2;

  return points
    .map((p, idx) => {
      const x = padding + (p.tMs / maxT) * innerW;
      const y = padding + innerH - ((p.value - minVal) / valRange) * innerH;
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

export function buildCustomSpringComposeKt(
  dampingRatio: number,
  stiffness: number,
  packageName = 'com.studio.m3.theme',
): string {
  const pkg = packageName.trim() || 'com.studio.m3.theme';
  const zeta = dampingRatio.toFixed(2);
  const k = Math.round(stiffness);
  return `package ${pkg}.motion

import androidx.compose.animation.core.spring
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset

object CustomSpringSpec {
    const val DampingRatio = ${zeta}f
    const val Stiffness = ${k}f

    fun <T> valueSpring() = spring<T>(
        dampingRatio = DampingRatio,
        stiffness = Stiffness,
    )

    fun dpSpring() = spring<Dp>(
        dampingRatio = DampingRatio,
        stiffness = Stiffness,
    )

    fun offsetSpring() = spring<IntOffset>(
        dampingRatio = DampingRatio,
        stiffness = Stiffness,
    )
}`;
}

/* -------------------------------------------------------------------------- */
/* 2. Safe Arithmetic Helper for Calculator Lab                               */
/* -------------------------------------------------------------------------- */

export function evaluateSimpleCalc(expr: string): string {
  const sanitized = expr.replace(/[^0-9.+\-*/() ]/g, '').trim();
  if (!sanitized) return '0';
  const tokens = sanitized.match(/\d+(?:\.\d+)?|[+\-*/]/g);
  if (!tokens || tokens.length === 0) return '0';

  const nums: number[] = [];
  const ops: string[] = [];

  for (const tok of tokens) {
    if (/^[+\-*/]$/.test(tok)) {
      ops.push(tok);
    } else {
      const n = Number(tok);
      if (!Number.isFinite(n)) return 'Error';
      nums.push(n);
    }
  }
  if (nums.length === 0) return '0';

  // First pass: * and /
  const passNums: number[] = [nums[0]];
  const passOps: string[] = [];
  for (let i = 0; i < ops.length && i + 1 < nums.length; i++) {
    const op = ops[i];
    const next = nums[i + 1];
    if (op === '*') {
      passNums[passNums.length - 1] *= next;
    } else if (op === '/') {
      if (next === 0) return 'Error';
      passNums[passNums.length - 1] /= next;
    } else {
      passOps.push(op);
      passNums.push(next);
    }
  }

  // Second pass: + and -
  let total = passNums[0];
  for (let i = 0; i < passOps.length && i + 1 < passNums.length; i++) {
    total = passOps[i] === '+' ? total + passNums[i + 1] : total - passNums[i + 1];
  }
  if (!Number.isFinite(total)) return 'Error';
  return Number.isInteger(total) ? String(total) : total.toFixed(4).replace(/\.?0+$/, '');
}

/* -------------------------------------------------------------------------- */
/* 3. Compose Snippet Emitters for New Studio Kits                            */
/* -------------------------------------------------------------------------- */

export function buildSearchBarComposeKt(placeholder: string, docked: boolean): string {
  const sym = docked ? 'DockedSearchBar' : 'SearchBar';
  return `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun Studio${sym}(query: String, onQueryChange: (String) -> Unit, active: Boolean, onActiveChange: (Boolean) -> Unit) {
    ${sym}(
        query = query,
        onQueryChange = onQueryChange,
        onSearch = { onActiveChange(false) },
        active = active,
        onActiveChange = onActiveChange,
        placeholder = { Text("${placeholder.replace(/"/g, '')}") },
        leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
    ) {
        // Suggestion rows
    }
}`;
}

export function buildFrostedGlassComposeKt(blurDp: number, alpha: number, borderWidthDp: number): string {
  return `Modifier
    .clip(RoundedCornerShape(24.dp))
    .background(MaterialTheme.colorScheme.surface.copy(alpha = ${alpha.toFixed(2)}f))
    .border(${borderWidthDp}.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.45f), RoundedCornerShape(24.dp))
    .graphicsLayer {
        renderEffect = if (Build.VERSION.SDK_INT >= 31) {
            RenderEffect.createBlurEffect(${blurDp}f, ${blurDp}f, Shader.TileMode.CLAMP).asComposeRenderEffect()
        } else null
    }`;
}

export function buildBiometricComposeKt(title: string, pinLength: number): string {
  return `val promptInfo = BiometricPrompt.PromptInfo.Builder()
    .setTitle("${title.replace(/"/g, '')}")
    .setSubtitle("Enter ${pinLength}-digit PIN or touch sensor")
    .setNegativeButtonText("Use PIN")
    .build()`;
}

export function buildDynamicPillComposeKt(activity: string, ringPercent: number): string {
  return `@Composable
fun DynamicActivityPill() {
    Surface(
        shape = CircleShape,
        color = MaterialTheme.colorScheme.inverseSurface,
        contentColor = MaterialTheme.colorScheme.inverseOnSurface,
    ) {
        Row(Modifier.padding(horizontal = 14.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
            CircularProgressIndicator(progress = { ${(ringPercent / 100).toFixed(2)}f }, strokeWidth = 2.5.dp, modifier = Modifier.size(16.dp))
            Spacer(Modifier.width(8.dp))
            Text("${activity.replace(/"/g, '')}", style = MaterialTheme.typography.labelMedium)
        }
    }
}`;
}
