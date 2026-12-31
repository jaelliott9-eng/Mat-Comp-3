import {
  ContrastLevel,
  M3ThemeBundle,
  ShapeStyle,
  getShapeTokens,
  normalizeHex,
} from './m3Color';
import { TypographyMotionConfig, resolveFontOption } from './studioPresets';

export interface DesignTokenExportInput {
  bundle: M3ThemeBundle;
  shapeStyle: ShapeStyle;
  typographyConfig: TypographyMotionConfig;
  packageName?: string;
}

export interface ImportedDesignTokensPatch {
  seedHex?: string;
  shapeStyle?: ShapeStyle;
  contrastLevel?: ContrastLevel;
  typeScale?: number;
  summary: string[];
}

export type DesignTokensParseResult =
  | { ok: true; patch: ImportedDesignTokensPatch }
  | { ok: false; error: string };

export function exportW3CDesignTokensJson(input: DesignTokenExportInput): string {
  const { bundle, shapeStyle, typographyConfig } = input;
  const shapes = getShapeTokens(shapeStyle);

  const colorGroup = (scheme: M3ThemeBundle['light']) => ({
    primary: { $value: scheme.primary, $type: 'color' },
    onPrimary: { $value: scheme.onPrimary, $type: 'color' },
    primaryContainer: { $value: scheme.primaryContainer, $type: 'color' },
    onPrimaryContainer: { $value: scheme.onPrimaryContainer, $type: 'color' },
    secondary: { $value: scheme.secondary, $type: 'color' },
    onSecondary: { $value: scheme.onSecondary, $type: 'color' },
    secondaryContainer: { $value: scheme.secondaryContainer, $type: 'color' },
    onSecondaryContainer: { $value: scheme.onSecondaryContainer, $type: 'color' },
    tertiary: { $value: scheme.tertiary, $type: 'color' },
    onTertiary: { $value: scheme.onTertiary, $type: 'color' },
    surface: { $value: scheme.surface, $type: 'color' },
    onSurface: { $value: scheme.onSurface, $type: 'color' },
    surfaceContainerLow: { $value: scheme.surfaceContainerLow, $type: 'color' },
    surfaceContainerHigh: { $value: scheme.surfaceContainerHigh, $type: 'color' },
    surfaceContainerHighest: { $value: scheme.surfaceContainerHighest, $type: 'color' },
    outline: { $value: scheme.outline, $type: 'color' },
    error: { $value: scheme.error, $type: 'color' },
  });

  const payload = {
    $schema: 'https://tr.designtokens.org/format/',
    $extensions: {
      composeM3Studio: {
        packageName: input.packageName ?? 'com.studio.m3.app',
        shapeStyle,
        contrastLevel: bundle.contrastLevel,
        typeScale: Number(typographyConfig.typeScale.toFixed(2)),
        motionPreset: typographyConfig.motionPreset,
      },
    },
    seed: {
      $value: bundle.seedHex,
      $type: 'color',
      $description: 'Primary Material 3 dynamic seed color',
    },
    color: {
      light: colorGroup(bundle.light),
      dark: colorGroup(bundle.dark),
    },
    shape: {
      family: { $value: shapeStyle, $type: 'string' },
      small: { $value: shapes.small, $type: 'dimension' },
      medium: { $value: shapes.medium, $type: 'dimension' },
      large: { $value: shapes.large, $type: 'dimension' },
      extraLarge: { $value: shapes.extraLarge, $type: 'dimension' },
    },
    typography: {
      scale: { $value: Number(typographyConfig.typeScale.toFixed(2)), $type: 'number' },
      displayFont: {
        $value: resolveFontOption(typographyConfig.displayFont).label,
        $type: 'fontFamily',
      },
      bodyFont: {
        $value: resolveFontOption(typographyConfig.bodyFont).label,
        $type: 'fontFamily',
      },
      clockFont: {
        $value: resolveFontOption(typographyConfig.clockFont).label,
        $type: 'fontFamily',
      },
      letterSpacing: {
        $value: `${typographyConfig.letterSpacingSp.toFixed(2)}px`,
        $type: 'dimension',
      },
    },
  };

  return JSON.stringify(payload, null, 2);
}

function readTokenValue(node: unknown): unknown {
  if (node && typeof node === 'object' && '$value' in node) {
    return (node as { $value: unknown }).$value;
  }
  return node;
}

export function parseW3CDesignTokensJson(rawText: string): DesignTokensParseResult {
  let parsed: Record<string, unknown>;
  try {
    const val = JSON.parse(rawText);
    if (!val || typeof val !== 'object' || Array.isArray(val)) {
      return { ok: false, error: 'tokens.json must be a JSON object.' };
    }
    parsed = val as Record<string, unknown>;
  } catch {
    return { ok: false, error: 'Invalid JSON syntax in tokens.json.' };
  }

  const patch: ImportedDesignTokensPatch = { summary: [] };

  // Seed color: supports W3C `seed.$value`, `color.light.primary.$value`, or flat `primary`
  const colorObj =
    parsed.color && typeof parsed.color === 'object'
      ? (parsed.color as Record<string, unknown>)
      : null;
  const lightObj =
    colorObj?.light && typeof colorObj.light === 'object'
      ? (colorObj.light as Record<string, unknown>)
      : null;
  const seedCandidate =
    readTokenValue(parsed.seed) ??
    readTokenValue(lightObj?.primary) ??
    readTokenValue(colorObj?.primary);

  if (typeof seedCandidate === 'string') {
    const normalized = normalizeHex(seedCandidate);
    if (normalized) {
      patch.seedHex = normalized;
      patch.summary.push(`seed ${normalized}`);
    }
  }

  // Shape family from `shape.family.$value` or `$extensions.composeM3Studio.shapeStyle`
  const ext =
    parsed.$extensions && typeof parsed.$extensions === 'object'
      ? ((parsed.$extensions as Record<string, unknown>).composeM3Studio as
          | Record<string, unknown>
          | undefined)
      : undefined;
  const shapeObj =
    parsed.shape && typeof parsed.shape === 'object'
      ? (parsed.shape as Record<string, unknown>)
      : null;
  const shapeCandidate = readTokenValue(shapeObj?.family) ?? ext?.shapeStyle;
  if (
    shapeCandidate === 'sharp' ||
    shapeCandidate === 'standard' ||
    shapeCandidate === 'rounded'
  ) {
    patch.shapeStyle = shapeCandidate;
    patch.summary.push(`${shapeCandidate} shape`);
  }

  // Contrast level
  const contrastCandidate = ext?.contrastLevel;
  if (
    contrastCandidate === 'standard' ||
    contrastCandidate === 'medium' ||
    contrastCandidate === 'high'
  ) {
    patch.contrastLevel = contrastCandidate;
    patch.summary.push(`${contrastCandidate} contrast`);
  }

  // Type scale
  const typoObj =
    parsed.typography && typeof parsed.typography === 'object'
      ? (parsed.typography as Record<string, unknown>)
      : null;
  const scaleCandidate = Number(readTokenValue(typoObj?.scale) ?? ext?.typeScale);
  if (Number.isFinite(scaleCandidate) && scaleCandidate >= 0.85 && scaleCandidate <= 1.25) {
    patch.typeScale = Number(scaleCandidate.toFixed(2));
    patch.summary.push(`${patch.typeScale}x type scale`);
  }

  if (patch.summary.length === 0) {
    return {
      ok: false,
      error:
        'No recognized Material 3 tokens found. Expected seed.$value, color.light.primary.$value, shape.family.$value, or typography.scale.$value.',
    };
  }

  return { ok: true, patch };
}
