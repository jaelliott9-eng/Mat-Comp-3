import { GradleSetupConfig } from './androidDevTools';
import { ShapeStyle, normalizeHex } from './m3Color';

export type ImportedCodeFormat =
  | 'compose-color-kt'
  | 'material-theme-json'
  | 'android-colors-xml'
  | 'gradle-config'
  | 'compose-ui-snippet'
  | 'unknown';

export interface ImportedColorToken {
  name: string;
  hex: string;
}

export interface ImportedDevCodeResult {
  detectedFormat: ImportedCodeFormat;
  summary: string;
  seedHex?: string;
  extractedColors: ImportedColorToken[];
  packageName?: string;
  shapeStyle?: ShapeStyle;
  isDarkHint?: boolean;
  gradlePatch?: Partial<GradleSetupConfig>;
  warnings: string[];
}

export interface ImportSampleSnippet {
  id: string;
  label: string;
  code: string;
}

export const IMPORT_SAMPLE_SNIPPETS: ImportSampleSnippet[] = [
  {
    id: 'color-kt',
    label: 'Color.kt + Theme.kt',
    code: `package com.acme.pixelnotes.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Shapes
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

val seedPrimary = Color(0xFF0E6BA8)
val md_theme_light_secondary = Color(0xFF535F70)
val md_theme_light_tertiary = Color(0xFF6B5778)

val AppShapes = Shapes(
    extraLarge = RoundedCornerShape(32.dp)
)`,
  },
  {
    id: 'mtb-json',
    label: 'Theme Builder JSON',
    code: `{
  "seed": "#B33B24",
  "coreColors": {
    "primary": "#B33B24"
  },
  "schemes": {
    "light": {
      "primary": "#A6371F",
      "secondary": "#77574F",
      "tertiary": "#6C5D2F"
    },
    "dark": {
      "primary": "#FFB4A4"
    }
  }
}`,
  },
  {
    id: 'colors-xml',
    label: 'Android colors.xml',
    code: `<resources>
    <color name="md_theme_primary">#2E6B4E</color>
    <color name="md_theme_secondary">#4E6356</color>
    <color name="md_theme_tertiary">#3D6472</color>
</resources>`,
  },
  {
    id: 'gradle-toml',
    label: 'libs.versions.toml',
    code: `[versions]
agp = "8.9.1"
kotlin = "2.1.20"
composeBom = "2025.05.00"
hilt = "2.56.1"

[libraries]
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-material3-adaptive = { group = "androidx.compose.material3.adaptive", name = "adaptive" }
androidx-navigation-compose = { group = "androidx.navigation", name = "navigation-compose" }
hilt-android = { group = "com.google.dagger", name = "hilt-android", version.ref = "hilt" }`,
  },
  {
    id: 'compose-widget',
    label: '@Composable Snippet',
    code: `@Composable
fun CheckoutActionBar(onPay: () -> Unit) {
    Surface(
        color = MaterialTheme.colorScheme.surfaceContainerHigh,
        shape = RoundedCornerShape(24.dp),
    ) {
        Button(onClick = onPay) {
            Text("Continue to Checkout")
        }
    }
}`,
  },
];

function argbIntHexToRgbHex(argb: string): string | null {
  const clean = argb.trim().toUpperCase();
  if (/^[0-9A-F]{8}$/.test(clean)) {
    return normalizeHex(clean.slice(2));
  }
  if (/^[0-9A-F]{6}$/.test(clean)) {
    return normalizeHex(clean);
  }
  return null;
}

export function parseImportedDevCode(rawInput: string): ImportedDevCodeResult {
  const raw = rawInput.trim();
  if (!raw) {
    return {
      detectedFormat: 'unknown',
      summary: 'Paste Color.kt, Material Theme Builder JSON, colors.xml, libs.versions.toml, or a @Composable snippet.',
      extractedColors: [],
      warnings: ['Input is empty.'],
    };
  }

  const warnings: string[] = [];
  const extractedColors: ImportedColorToken[] = [];

  const pkgMatch =
    raw.match(/^\s*package\s+([A-Za-z0-9_.]+)/m) ||
    raw.match(/applicationId\s*=\s*"([^"]+)"/) ||
    raw.match(/namespace\s*=\s*"([^"]+)"/);
  const packageName = pkgMatch?.[1];

  let shapeStyle: ShapeStyle | undefined;
  const radiusMatch = raw.match(/extraLarge\s*=\s*RoundedCornerShape\(\s*(\d+)\.dp\s*\)/);
  if (radiusMatch) {
    const dp = Number(radiusMatch[1]);
    shapeStyle = dp <= 14 ? 'sharp' : dp >= 30 ? 'rounded' : 'standard';
  }

  if (raw.startsWith('{') && raw.endsWith('}')) {
    try {
      const json = JSON.parse(raw) as Record<string, unknown>;
      const pushColor = (name: string, val: unknown) => {
        if (typeof val === 'string') {
          const hex = normalizeHex(val);
          if (hex) extractedColors.push({ name, hex });
        }
      };

      pushColor('seed', json.seed);
      const core = json.coreColors as Record<string, unknown> | undefined;
      if (core && typeof core === 'object') {
        pushColor('core.primary', core.primary);
      }
      const schemes = json.schemes as Record<string, Record<string, unknown>> | undefined;
      if (schemes?.light) {
        pushColor('light.primary', schemes.light.primary);
        pushColor('light.secondary', schemes.light.secondary);
        pushColor('light.tertiary', schemes.light.tertiary);
      }
      if (schemes?.dark) {
        pushColor('dark.primary', schemes.dark.primary);
      }

      if (extractedColors.length > 0) {
        const deduped = extractedColors.filter(
          (entry, idx, arr) =>
            arr.findIndex((other) => other.hex === entry.hex && other.name === entry.name) === idx,
        );
        return {
          detectedFormat: 'material-theme-json',
          summary: `Parsed Material Theme Builder JSON with ${deduped.length} color token${deduped.length === 1 ? '' : 's'}.`,
          seedHex: deduped[0].hex,
          extractedColors: deduped,
          packageName,
          shapeStyle,
          warnings,
        };
      }
    } catch {
      warnings.push('Input starts with "{" but could not be parsed as valid JSON.');
    }
  }

  if (raw.includes('<color') && raw.includes('</color>')) {
    const xmlRegex = /<color\s+name="([^"]+)"\s*>\s*(#[0-9A-Fa-f]{6,8})\s*<\/color>/g;
    let m: RegExpExecArray | null;
    while ((m = xmlRegex.exec(raw)) !== null) {
      const hex = m[2].length === 9 ? normalizeHex(m[2].slice(3)) : normalizeHex(m[2]);
      if (hex) {
        extractedColors.push({ name: m[1], hex });
      }
    }
    if (extractedColors.length > 0) {
      const primary =
        extractedColors.find((c) => /seed|primary/i.test(c.name)) || extractedColors[0];
      return {
        detectedFormat: 'android-colors-xml',
        summary: `Extracted ${extractedColors.length} color resource${extractedColors.length === 1 ? '' : 's'} from Android colors.xml.`,
        seedHex: primary.hex,
        extractedColors: extractedColors.slice(0, 12),
        packageName,
        shapeStyle,
        warnings,
      };
    }
  }

  if (
    raw.includes('[versions]') ||
    raw.includes('[libraries]') ||
    raw.includes('dependencies {') ||
    raw.includes('composeBom') ||
    raw.includes('minSdk')
  ) {
    const minSdkMatch = raw.match(/minSdk\s*=\s*(\d+)/);
    const targetSdkMatch = raw.match(/(?:targetSdk|compileSdk)\s*=\s*(\d+)/);
    const bomMatch = raw.match(/composeBom\s*=\s*"([^"]+)"/);

    const gradlePatch: Partial<GradleSetupConfig> = {
      ...(packageName ? { packageName } : {}),
      ...(minSdkMatch ? { minSdk: Number(minSdkMatch[1]) } : {}),
      ...(targetSdkMatch ? { targetSdk: Number(targetSdkMatch[1]) } : {}),
      ...(bomMatch ? { composeBom: bomMatch[1] } : {}),
      includeIconsExtended: /material-icons-extended|material\.icons\.extended/.test(raw),
      includeNavigation: /navigation-compose|navigation\.compose/.test(raw),
      includeAdaptive: /adaptive/.test(raw),
      includeHilt: /hilt/.test(raw),
    };

    return {
      detectedFormat: 'gradle-config',
      summary: 'Detected Android Gradle / Version Catalog configuration.',
      extractedColors: [],
      packageName,
      gradlePatch,
      warnings,
    };
  }

  const namedKotlinRegex =
    /(?:val|const\s+val)\s+([A-Za-z0-9_]+)\s*=\s*Color\(\s*0x([0-9A-Fa-f]{6,8})\s*\)/g;
  let ktMatch: RegExpExecArray | null;
  while ((ktMatch = namedKotlinRegex.exec(raw)) !== null) {
    const hex = argbIntHexToRgbHex(ktMatch[2]);
    if (hex) {
      extractedColors.push({ name: ktMatch[1], hex });
    }
  }

  if (extractedColors.length === 0) {
    const anonRegex = /Color\(\s*0x([0-9A-Fa-f]{6,8})\s*\)/g;
    let idx = 1;
    while ((ktMatch = anonRegex.exec(raw)) !== null) {
      const hex = argbIntHexToRgbHex(ktMatch[1]);
      if (hex) {
        extractedColors.push({ name: `color_${idx++}`, hex });
      }
    }
  }

  if (extractedColors.length > 0) {
    const preferred =
      extractedColors.find((c) => /seed|primary/i.test(c.name)) || extractedColors[0];
    const isDarkHint = /darkColorScheme|darkTheme\s*=\s*true/i.test(raw) ? true : undefined;
    return {
      detectedFormat: 'compose-color-kt',
      summary: `Imported ${extractedColors.length} Compose Color token${extractedColors.length === 1 ? '' : 's'}${packageName ? ` for ${packageName}` : ''}.`,
      seedHex: preferred.hex,
      extractedColors: extractedColors.slice(0, 12),
      packageName,
      shapeStyle,
      isDarkHint,
      warnings,
    };
  }

  if (
    /@Composable/.test(raw) ||
    /MaterialTheme\.colorScheme/.test(raw) ||
    /RoundedCornerShape/.test(raw)
  ) {
    return {
      detectedFormat: 'compose-ui-snippet',
      summary: 'Detected a Jetpack Compose UI snippet ready to inspect or extend with AI Build Helper.',
      extractedColors: [],
      packageName,
      shapeStyle,
      warnings,
    };
  }

  return {
    detectedFormat: 'unknown',
    summary: 'Unrecognized format. You can still send this snippet to the AI Build Helper for conversion.',
    extractedColors: [],
    warnings: ['No Compose Color tokens, JSON schemes, XML colors, or Gradle catalogs matched.'],
  };
}
