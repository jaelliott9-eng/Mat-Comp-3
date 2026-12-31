import { AppIconShape } from './androidCustomizer';
import { M3ColorScheme } from './m3Color';
import { StudioFontFamilyId } from './studioPresets';

export type IconGlyphId =
  | 'sparkles'
  | 'compass'
  | 'music'
  | 'camera'
  | 'shield'
  | 'bolt'
  | 'layers'
  | 'monogram';

export type IconBackgroundFill = 'solid' | 'linear-gradient' | 'radial-mesh';

export interface AdaptiveIconSplashConfig {
  glyph: IconGlyphId;
  monogramText: string;
  monogramFont: StudioFontFamilyId;
  foregroundScale: number; // 0.52 to 0.96
  backgroundFill: IconBackgroundFill;
  useCustomColors: boolean;
  customBgHex: string;
  customFgHex: string;
  includeMonochromeLayer: boolean;
  previewMask: AppIconShape | 'square';
  splashTagline: string;
  splashDurationMs: number; // 400 to 1500
  showSplashBranding: boolean;
}

export function createDefaultAdaptiveIconSplashConfig(): AdaptiveIconSplashConfig {
  return {
    glyph: 'sparkles',
    monogramText: 'M3',
    monogramFont: 'plus-jakarta',
    foregroundScale: 0.72,
    backgroundFill: 'linear-gradient',
    useCustomColors: false,
    customBgHex: '#6750A4',
    customFgHex: '#FFFFFF',
    includeMonochromeLayer: true,
    previewMask: 'squircle',
    splashTagline: 'Crafted with Material You',
    splashDurationMs: 700,
    showSplashBranding: true,
  };
}

export function sanitizeAdaptiveIconSplashConfig(
  raw: Partial<AdaptiveIconSplashConfig> | null | undefined,
): AdaptiveIconSplashConfig {
  const d = createDefaultAdaptiveIconSplashConfig();
  if (!raw || typeof raw !== 'object') return d;
  const fgScale = Number(raw.foregroundScale ?? d.foregroundScale);
  const dur = Number(raw.splashDurationMs ?? d.splashDurationMs);

  return {
    ...d,
    ...raw,
    monogramText:
      typeof raw.monogramText === 'string' && raw.monogramText.trim()
        ? raw.monogramText.trim().slice(0, 3).toUpperCase()
        : d.monogramText,
    foregroundScale: Number.isFinite(fgScale) ? Math.min(0.96, Math.max(0.52, fgScale)) : d.foregroundScale,
    splashDurationMs: Number.isFinite(dur) ? Math.min(1500, Math.max(400, Math.round(dur))) : d.splashDurationMs,
    splashTagline:
      typeof raw.splashTagline === 'string' ? raw.splashTagline.slice(0, 42) : d.splashTagline,
  };
}

export function resolveIconColors(
  config: AdaptiveIconSplashConfig,
  scheme: M3ColorScheme,
): { bgStart: string; bgEnd: string; fg: string } {
  if (config.useCustomColors) {
    return {
      bgStart: config.customBgHex,
      bgEnd: scheme.tertiary,
      fg: config.customFgHex,
    };
  }
  return {
    bgStart: scheme.primary,
    bgEnd: scheme.tertiary,
    fg: scheme.onPrimary,
  };
}

export function getAdaptiveMaskRadius(mask: AppIconShape | 'square'): string {
  switch (mask) {
    case 'circle':
      return '9999px';
    case 'squircle':
      return '32%';
    case 'rounded-square':
      return '20px';
    case 'teardrop':
      return '50% 50% 18% 50%';
    case 'square':
      return '4px';
  }
}

export function generateAdaptiveIconXml(config: AdaptiveIconSplashConfig): string {
  const mono = config.includeMonochromeLayer
    ? `\n    <monochrome android:drawable="@drawable/ic_launcher_monochrome" />`
    : '';
  return `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />${mono}
</adaptive-icon>`;
}

export function generateIconBackgroundXml(
  config: AdaptiveIconSplashConfig,
  scheme: M3ColorScheme,
): string {
  const colors = resolveIconColors(config, scheme);
  if (config.backgroundFill === 'solid') {
    return `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="${colors.bgStart}" />
</shape>`;
  }
  return `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <gradient
        android:type="${config.backgroundFill === 'radial-mesh' ? 'radial' : 'linear'}"
        android:angle="135"
        android:gradientRadius="90dp"
        android:startColor="${colors.bgStart}"
        android:endColor="${colors.bgEnd}" />
</shape>`;
}

export function generateSplashThemeXml(
  config: AdaptiveIconSplashConfig,
  scheme: M3ColorScheme,
): string {
  const colors = resolveIconColors(config, scheme);
  return `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <!-- Android 12+ SplashScreen API Theme -->
    <style name="Theme.App.Starting" parent="Theme.SplashScreen">
        <item name="windowSplashScreenBackground">${colors.bgStart}</item>
        <item name="windowSplashScreenAnimatedIcon">@drawable/ic_launcher_foreground</item>
        <item name="windowSplashScreenAnimationDuration">${config.splashDurationMs}</item>
        <item name="postSplashScreenTheme">@android:style/Theme.Material.Light.NoActionBar</item>
    </style>
</resources>`;
}
