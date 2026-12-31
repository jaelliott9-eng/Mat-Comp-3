export type SeasonalAnimationId =
  | 'none'
  | 'winter-snow'
  | 'spring-blossom'
  | 'summer-sunshine'
  | 'autumn-leaves'
  | 'holiday-sparkles'
  | 'weather-rain'
  | 'weather-thunder'
  | 'weather-sunny'
  | 'weather-fog'
  | 'weather-wind';

export type SeasonalTriggerMode = 'always' | 'focus-or-type';

export interface SeasonalPresetMeta {
  id: SeasonalAnimationId;
  category: 'none' | 'season' | 'weather';
  label: string;
  shortLabel: string;
  description: string;
  accentHex: string;
  tintLight: string;
  tintDark: string;
  backdropGradient: string;
  frostedBorder: string;
  foregroundHex: string;
  badgeTextHex: string;
  composeEnum: string;
}

export const SEASONAL_ANIMATION_PRESETS: SeasonalPresetMeta[] = [
  {
    id: 'none',
    category: 'none',
    label: 'None (Standard M3)',
    shortLabel: 'None',
    description: 'Clean Material 3 input surface with zero scenic overlay.',
    accentHex: '#6750A4',
    tintLight: 'transparent',
    tintDark: 'transparent',
    backdropGradient: 'none',
    frostedBorder: 'transparent',
    foregroundHex: '#1C1B1F',
    badgeTextHex: '#6750A4',
    composeEnum: 'SeasonalEffect.None',
  },
  {
    id: 'winter-snow',
    category: 'season',
    label: 'Winter Ice Rink & Snow',
    shortLabel: 'Ice Rink',
    description:
      'Frosted twilight ice pane with corner frost cracks, gliding pixel skaters, curved skate trails, and falling snow.',
    accentHex: '#7DD3FC',
    tintLight: 'rgba(15, 38, 66, 0.90)',
    tintDark: 'rgba(12, 29, 52, 0.94)',
    backdropGradient:
      'linear-gradient(135deg, rgba(16, 40, 68, 0.94) 0%, rgba(34, 68, 108, 0.88) 52%, rgba(13, 28, 48, 0.96) 100%)',
    frostedBorder: 'rgba(186, 230, 253, 0.45)',
    foregroundHex: '#F8FAFC',
    badgeTextHex: '#BAE6FD',
    composeEnum: 'SeasonalEffect.WinterSnow',
  },
  {
    id: 'spring-blossom',
    category: 'season',
    label: 'Spring Blossom Pond',
    shortLabel: 'Blossoms',
    description:
      'Twilight sakura frosted glass with corner blossom boughs, gliding butterflies, and drifting petals.',
    accentHex: '#F472B6',
    tintLight: 'rgba(62, 24, 48, 0.88)',
    tintDark: 'rgba(48, 18, 38, 0.94)',
    backdropGradient:
      'linear-gradient(135deg, rgba(58, 22, 46, 0.92) 0%, rgba(92, 37, 72, 0.86) 52%, rgba(42, 16, 36, 0.95) 100%)',
    frostedBorder: 'rgba(251, 207, 232, 0.42)',
    foregroundHex: '#FDF2F8',
    badgeTextHex: '#FBCFE8',
    composeEnum: 'SeasonalEffect.SpringBlossom',
  },
  {
    id: 'summer-sunshine',
    category: 'season',
    label: 'Summer Firefly Dusk',
    shortLabel: 'Fireflies',
    description:
      'Warm coastal dusk glass with sunlit corner rays and glowing fireflies weaving golden light trails.',
    accentHex: '#FBBF24',
    tintLight: 'rgba(20, 48, 56, 0.90)',
    tintDark: 'rgba(14, 34, 42, 0.94)',
    backdropGradient:
      'linear-gradient(135deg, rgba(18, 48, 56, 0.94) 0%, rgba(44, 72, 66, 0.88) 54%, rgba(28, 36, 28, 0.95) 100%)',
    frostedBorder: 'rgba(253, 230, 138, 0.40)',
    foregroundHex: '#FFFBEB',
    badgeTextHex: '#FDE68A',
    composeEnum: 'SeasonalEffect.SummerSunshine',
  },
  {
    id: 'autumn-leaves',
    category: 'season',
    label: 'Autumn Maple Breeze',
    shortLabel: 'Autumn',
    description:
      'Warm twilight amber glass with corner maple twigs, tumbling leaves, and crisp breeze ribbons.',
    accentHex: '#FB923C',
    tintLight: 'rgba(58, 28, 18, 0.90)',
    tintDark: 'rgba(42, 20, 14, 0.95)',
    backdropGradient:
      'linear-gradient(135deg, rgba(58, 27, 18, 0.94) 0%, rgba(92, 46, 24, 0.88) 52%, rgba(40, 18, 14, 0.95) 100%)',
    frostedBorder: 'rgba(254, 215, 170, 0.40)',
    foregroundHex: '#FFF7ED',
    badgeTextHex: '#FED7AA',
    composeEnum: 'SeasonalEffect.AutumnLeaves',
  },
  {
    id: 'holiday-sparkles',
    category: 'season',
    label: 'Holiday Starry Magic',
    shortLabel: 'Sparkles',
    description:
      'Midnight plum frosted pane with shooting star comets, stardust arcs, and twinkling holiday sparkles.',
    accentHex: '#C084FC',
    tintLight: 'rgba(30, 22, 58, 0.92)',
    tintDark: 'rgba(20, 15, 42, 0.95)',
    backdropGradient:
      'linear-gradient(135deg, rgba(28, 20, 58, 0.95) 0%, rgba(56, 36, 92, 0.88) 52%, rgba(20, 16, 44, 0.96) 100%)',
    frostedBorder: 'rgba(221, 214, 254, 0.44)',
    foregroundHex: '#F5F3FF',
    badgeTextHex: '#DDD6FE',
    composeEnum: 'SeasonalEffect.HolidaySparkles',
  },
];

export const WEATHER_ANIMATION_PRESETS: SeasonalPresetMeta[] = [
  {
    id: 'weather-rain',
    category: 'weather',
    label: 'Rain Showers & Ripples',
    shortLabel: 'Rain',
    description:
      'Frosted storm glass with corner condensation droplets, slanted rain streaks, and splash ripples.',
    accentHex: '#60A5FA',
    tintLight: 'rgba(18, 34, 56, 0.92)',
    tintDark: 'rgba(12, 24, 42, 0.95)',
    backdropGradient:
      'linear-gradient(135deg, rgba(15, 29, 50, 0.95) 0%, rgba(30, 56, 86, 0.90) 52%, rgba(14, 25, 42, 0.96) 100%)',
    frostedBorder: 'rgba(147, 197, 253, 0.44)',
    foregroundHex: '#EFF6FF',
    badgeTextHex: '#BFDBFE',
    composeEnum: 'SeasonalEffect.WeatherRain',
  },
  {
    id: 'weather-thunder',
    category: 'weather',
    label: 'Thunderstorm & Lightning',
    shortLabel: 'Thunder',
    description:
      'Moody storm-cloud pane with periodic crackling lightning flashes, heavy rain, and bright surface glow.',
    accentHex: '#FACC15',
    tintLight: 'rgba(22, 20, 48, 0.94)',
    tintDark: 'rgba(14, 13, 34, 0.96)',
    backdropGradient:
      'linear-gradient(135deg, rgba(20, 18, 46, 0.96) 0%, rgba(44, 38, 82, 0.90) 52%, rgba(14, 16, 36, 0.97) 100%)',
    frostedBorder: 'rgba(253, 224, 71, 0.44)',
    foregroundHex: '#FEFCE8',
    badgeTextHex: '#FEF08A',
    composeEnum: 'SeasonalEffect.WeatherThunder',
  },
  {
    id: 'weather-sunny',
    category: 'weather',
    label: 'Sunny Clear Sky',
    shortLabel: 'Sunny',
    description:
      'Bright azure glass with warm golden sunbeam flares, drifting clouds, and buoyant sunlit motes.',
    accentHex: '#FBBF24',
    tintLight: 'rgba(14, 64, 108, 0.90)',
    tintDark: 'rgba(12, 48, 84, 0.94)',
    backdropGradient:
      'linear-gradient(135deg, rgba(16, 68, 114, 0.93) 0%, rgba(36, 102, 152, 0.88) 54%, rgba(18, 58, 96, 0.95) 100%)',
    frostedBorder: 'rgba(253, 230, 138, 0.48)',
    foregroundHex: '#FFFFFF',
    badgeTextHex: '#FEF08A',
    composeEnum: 'SeasonalEffect.WeatherSunny',
  },
  {
    id: 'weather-fog',
    category: 'weather',
    label: 'Misty Fog & Condensation',
    shortLabel: 'Fog',
    description:
      'Soft twilight mist glass with slow rolling fog banks and cool dewy condensation glints.',
    accentHex: '#94A3B8',
    tintLight: 'rgba(30, 44, 56, 0.92)',
    tintDark: 'rgba(22, 33, 44, 0.95)',
    backdropGradient:
      'linear-gradient(135deg, rgba(30, 44, 56, 0.94) 0%, rgba(62, 82, 98, 0.88) 52%, rgba(28, 38, 48, 0.96) 100%)',
    frostedBorder: 'rgba(203, 213, 225, 0.44)',
    foregroundHex: '#F8FAFC',
    badgeTextHex: '#CBD5E1',
    composeEnum: 'SeasonalEffect.WeatherFog',
  },
  {
    id: 'weather-wind',
    category: 'weather',
    label: 'Windy Gusts & Swirls',
    shortLabel: 'Wind',
    description:
      'Breezy slate-teal pane with sweeping dotted wind-gust ribbons and fluttering airborne leaves.',
    accentHex: '#2DD4BF',
    tintLight: 'rgba(17, 50, 58, 0.92)',
    tintDark: 'rgba(13, 38, 46, 0.95)',
    backdropGradient:
      'linear-gradient(135deg, rgba(16, 48, 56, 0.94) 0%, rgba(30, 78, 86, 0.88) 52%, rgba(14, 40, 48, 0.96) 100%)',
    frostedBorder: 'rgba(153, 246, 228, 0.44)',
    foregroundHex: '#F0FDFA',
    badgeTextHex: '#99F6E4',
    composeEnum: 'SeasonalEffect.WeatherWind',
  },
];

export const ALL_TEXTBOX_FX_PRESETS: SeasonalPresetMeta[] = [
  ...SEASONAL_ANIMATION_PRESETS,
  ...WEATHER_ANIMATION_PRESETS,
];

export interface SeasonalParticle {
  id: number;
  leftPercent: number;
  topPercent: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftPx: number;
  rotationDeg: number;
  opacity: number;
  colorHex: string;
}

export interface SeasonalActorTrailPoint {
  x: number;
  y: number;
  alpha: number;
}

export interface SeasonalActorState {
  id: number;
  x: number;
  y: number;
  facingRight: boolean;
  hatColor: string;
  coatColor: string;
  scarfColor: string;
  trail: SeasonalActorTrailPoint[];
}

export function resolveSeasonalMeta(
  season: SeasonalAnimationId | undefined,
): SeasonalPresetMeta {
  return (
    ALL_TEXTBOX_FX_PRESETS.find((s) => s.id === season) ??
    SEASONAL_ANIMATION_PRESETS[0]
  );
}

function getSeasonPalette(season: Exclude<SeasonalAnimationId, 'none'>): string[] {
  switch (season) {
    case 'winter-snow':
      return ['#FFFFFF', '#BAE6FD', '#7DD3FC'];
    case 'spring-blossom':
      return ['#F9A8D4', '#F472B6', '#FBCFE8'];
    case 'summer-sunshine':
      return ['#FBBF24', '#FDE68A', '#F59E0B'];
    case 'autumn-leaves':
      return ['#FB923C', '#F59E0B', '#EF4444'];
    case 'holiday-sparkles':
      return ['#FACC15', '#34D399', '#F472B6', '#93C5FD'];
    case 'weather-rain':
      return ['#93C5FD', '#60A5FA', '#E0F2FE'];
    case 'weather-thunder':
      return ['#93C5FD', '#FEF08A', '#C4B5FD'];
    case 'weather-sunny':
      return ['#FEF08A', '#FDE68A', '#FFFFFF'];
    case 'weather-fog':
      return ['#E2E8F0', '#CBD5E1', '#94A3B8'];
    case 'weather-wind':
      return ['#99F6E4', '#5EEAD4', '#E0F2FE'];
  }
}

export function createSeasonalParticles(
  season: SeasonalAnimationId,
  count = 14,
): SeasonalParticle[] {
  if (season === 'none') return [];
  const safeCount = Math.min(24, Math.max(4, Math.round(count)));
  const palette = getSeasonPalette(season);

  return Array.from({ length: safeCount }).map((_, idx) => {
    const hash = ((idx + 1) * 37 + season.length * 19) % 97;
    const leftPercent = Math.round(((idx * 73 + hash) % 92) + 4);
    const topPercent = Math.round(((idx * 41 + hash) % 76) + 8);
    const sizePx = 7 + ((idx + hash) % 6);
    const durationSec = Number((2.4 + ((idx * 13 + hash) % 22) * 0.1).toFixed(2));
    const delaySec = Number((((idx * 7) % 18) * 0.15).toFixed(2));
    const driftPx = ((idx % 2 === 0 ? 1 : -1) * (8 + (hash % 14)));
    const rotationDeg = (hash * 7) % 360;
    const opacity = Number((0.55 + ((idx + hash) % 4) * 0.1).toFixed(2));

    return {
      id: idx,
      leftPercent,
      topPercent,
      sizePx,
      durationSec,
      delaySec,
      driftPx,
      rotationDeg,
      opacity,
      colorHex: palette[idx % palette.length],
    };
  });
}

function getActorColors(season: Exclude<SeasonalAnimationId, 'none'>, idx: number) {
  switch (season) {
    case 'winter-snow': {
      const outfits = [
        { hatColor: '#F8FAFC', coatColor: '#475569', scarfColor: '#38BDF8' },
        { hatColor: '#FEF3C7', coatColor: '#1E293B', scarfColor: '#F97316' },
        { hatColor: '#E2E8F0', coatColor: '#334155', scarfColor: '#A78BFA' },
        { hatColor: '#FFFFFF', coatColor: '#0F172A', scarfColor: '#FB7185' },
      ];
      return outfits[idx % outfits.length];
    }
    case 'spring-blossom':
      return { hatColor: '#FBCFE8', coatColor: '#F472B6', scarfColor: '#FDF2F8' };
    case 'summer-sunshine':
      return { hatColor: '#FEF08A', coatColor: '#F59E0B', scarfColor: '#FDE68A' };
    case 'autumn-leaves':
      return { hatColor: '#FED7AA', coatColor: '#EA580C', scarfColor: '#FBBF24' };
    case 'holiday-sparkles':
      return { hatColor: '#FEF08A', coatColor: '#C084FC', scarfColor: '#34D399' };
    case 'weather-rain':
    case 'weather-thunder':
      return { hatColor: '#E0F2FE', coatColor: '#60A5FA', scarfColor: '#FEF08A' };
    case 'weather-sunny':
      return { hatColor: '#FFFFFF', coatColor: '#FDE68A', scarfColor: '#FBBF24' };
    case 'weather-fog':
      return { hatColor: '#F8FAFC', coatColor: '#CBD5E1', scarfColor: '#94A3B8' };
    case 'weather-wind':
      return { hatColor: '#CCFBF1', coatColor: '#5EEAD4', scarfColor: '#E2E8F0' };
  }
}

function computeFigure8Point(
  idx: number,
  t: number,
  width: number,
  height: number,
): { x: number; y: number } {
  const safeW = Math.max(80, width);
  const safeH = Math.max(48, height);
  const centerX = safeW * (0.18 + idx * 0.22);
  const centerY = safeH * (idx % 2 === 0 ? 0.6 : 0.48);
  const radiusX = Math.min(safeW * 0.16, 78);
  const radiusY = Math.min(safeH * 0.24, 22);
  const speed = 0.72 + idx * 0.13;
  const phase = idx * 1.65;
  const angle = t * speed + phase;

  const rawX = centerX + Math.sin(angle) * radiusX + Math.cos(angle * 0.5) * (radiusX * 0.35);
  const rawY = centerY + Math.sin(angle * 2) * radiusY;

  return {
    x: Math.max(18, Math.min(safeW - 18, rawX)),
    y: Math.max(16, Math.min(safeH - 14, rawY)),
  };
}

export function sampleSeasonalActors(
  season: SeasonalAnimationId,
  timeSec: number,
  width: number,
  height: number,
): SeasonalActorState[] {
  if (season === 'none') return [];

  const actorCount = season === 'winter-snow' ? 4 : 3;
  const trailSteps = 22;
  const trailDt = 0.085;

  return Array.from({ length: actorCount }).map((_, idx) => {
    const current = computeFigure8Point(idx, timeSec, width, height);
    const prev = computeFigure8Point(idx, timeSec - 0.04, width, height);
    const trail: SeasonalActorTrailPoint[] = [];

    for (let step = trailSteps; step >= 1; step--) {
      const pt = computeFigure8Point(idx, timeSec - step * trailDt, width, height);
      trail.push({
        x: pt.x,
        y: pt.y,
        alpha: Number((0.08 + (1 - step / trailSteps) * 0.55).toFixed(2)),
      });
    }

    const colors = getActorColors(season, idx);

    return {
      id: idx,
      x: current.x,
      y: current.y,
      facingRight: current.x >= prev.x,
      ...colors,
      trail,
    };
  });
}

export function generateSeasonalComposeWrapper(
  season: SeasonalAnimationId,
  trigger: SeasonalTriggerMode,
  fieldSnippet: string,
): string {
  const meta = resolveSeasonalMeta(season);
  if (meta.id === 'none') return fieldSnippet;

  const onlyActiveComment =
    trigger === 'focus-or-type'
      ? 'val isEffectActive = isFocused // Triggered on focus/typing'
      : 'val isEffectActive = true // Always animating';

  const indentedField = fieldSnippet
    .split('\n')
    .map((line) => `        ${line}`)
    .join('\n');

  return `// ${meta.category === 'weather' ? 'Weather Simulation' : 'Seasonal'} TextField Scene (${meta.label})
val infiniteTransition = rememberInfiniteTransition(label = "seasonalField")
val phase by infiniteTransition.animateFloat(
    initialValue = 0f,
    targetValue = 1f,
    animationSpec = infiniteRepeatable(tween(durationMillis = 3200, easing = LinearEasing)),
    label = "particlePhase",
)
${onlyActiveComment}

Box(
    modifier = Modifier
        .fillMaxWidth()
        .clip(RoundedCornerShape(24.dp))
        .background(Color(0xFF102844).copy(alpha = 0.90f)),
) {
    if (isEffectActive) {
        SeasonalParticleCanvas(
            effect = ${meta.composeEnum},
            phase = phase,
            accentColor = Color(0xFF${meta.accentHex.slice(1)}),
            modifier = Modifier.matchParentSize(),
        )
    }
${indentedField}
}`;
}
