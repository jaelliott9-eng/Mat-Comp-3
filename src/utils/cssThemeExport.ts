import { M3ThemeBundle, ShapeStyle, getShapeTokens } from './m3Color';
import { TypographyMotionConfig, resolveFontOption } from './studioPresets';

export interface CssThemeExportInput {
  bundle: M3ThemeBundle;
  shapeStyle: ShapeStyle;
  typographyConfig: TypographyMotionConfig;
}

export function generateThemeCss(input: CssThemeExportInput): string {
  const { bundle, shapeStyle, typographyConfig } = input;
  const shapes = getShapeTokens(shapeStyle);
  const displayFont = resolveFontOption(typographyConfig.displayFont).cssStack;
  const bodyFont = resolveFontOption(typographyConfig.bodyFont).cssStack;

  const varsFor = (s: M3ThemeBundle['light']) => `  --m3-primary: ${s.primary};
  --m3-on-primary: ${s.onPrimary};
  --m3-primary-container: ${s.primaryContainer};
  --m3-on-primary-container: ${s.onPrimaryContainer};
  --m3-secondary: ${s.secondary};
  --m3-on-secondary: ${s.onSecondary};
  --m3-secondary-container: ${s.secondaryContainer};
  --m3-on-secondary-container: ${s.onSecondaryContainer};
  --m3-tertiary: ${s.tertiary};
  --m3-on-tertiary: ${s.onTertiary};
  --m3-tertiary-container: ${s.tertiaryContainer};
  --m3-on-tertiary-container: ${s.onTertiaryContainer};
  --m3-surface: ${s.surface};
  --m3-on-surface: ${s.onSurface};
  --m3-surface-container-low: ${s.surfaceContainerLow};
  --m3-surface-container-high: ${s.surfaceContainerHigh};
  --m3-surface-container-highest: ${s.surfaceContainerHighest};
  --m3-outline: ${s.outline};
  --m3-error: ${s.error};
  --m3-on-error: ${s.onError};`;

  return `/* Compose M3 Studio — CSS Variables & Tailwind v4 @theme
 * Seed: ${bundle.seedHex} · Contrast: ${bundle.contrastLevel} · Shape: ${shapeStyle}
 */

@theme {
  --color-m3-primary: var(--m3-primary);
  --color-m3-on-primary: var(--m3-on-primary);
  --color-m3-primary-container: var(--m3-primary-container);
  --color-m3-on-primary-container: var(--m3-on-primary-container);
  --color-m3-secondary: var(--m3-secondary);
  --color-m3-secondary-container: var(--m3-secondary-container);
  --color-m3-tertiary: var(--m3-tertiary);
  --color-m3-surface: var(--m3-surface);
  --color-m3-on-surface: var(--m3-on-surface);
  --color-m3-outline: var(--m3-outline);
  --radius-m3-sm: ${shapes.small};
  --radius-m3-md: ${shapes.medium};
  --radius-m3-lg: ${shapes.large};
  --radius-m3-xl: ${shapes.extraLarge};
  --font-m3-display: ${displayFont};
  --font-m3-body: ${bodyFont};
}

:root {
${varsFor(bundle.light)}
  --m3-type-scale: ${typographyConfig.typeScale.toFixed(2)};
}

.dark {
${varsFor(bundle.dark)}
}

.dark.amoled {
  --m3-surface: #000000;
  --m3-surface-container-low: #0A0A0A;
  --m3-surface-container-high: #141414;
  --m3-surface-container-highest: #1C1C1C;
}
`;
}
