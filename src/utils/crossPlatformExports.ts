import { M3ColorScheme, M3ThemeBundle, ShapeStyle, getShapeTokens } from './m3Color';

function toSnake(str: string): string {
  return str.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();
}

const XML_KEYS: (keyof M3ColorScheme)[] = [
  'primary',
  'onPrimary',
  'primaryContainer',
  'onPrimaryContainer',
  'secondary',
  'onSecondary',
  'secondaryContainer',
  'onSecondaryContainer',
  'tertiary',
  'onTertiary',
  'tertiaryContainer',
  'onTertiaryContainer',
  'error',
  'onError',
  'errorContainer',
  'onErrorContainer',
  'surface',
  'onSurface',
  'surfaceVariant',
  'onSurfaceVariant',
  'surfaceContainerLowest',
  'surfaceContainerLow',
  'surfaceContainer',
  'surfaceContainerHigh',
  'surfaceContainerHighest',
  'outline',
  'outlineVariant',
  'inverseSurface',
  'inverseOnSurface',
  'inversePrimary',
];

function formatColorsXml(scheme: M3ColorScheme, comment: string): string {
  const lines = XML_KEYS.map(
    (key) => `    <color name="md_theme_${toSnake(key)}">${scheme[key].toUpperCase()}</color>`,
  );
  return `<?xml version="1.0" encoding="utf-8"?>
<!-- ${comment} -->
<resources>
${lines.join('\n')}
</resources>`;
}

export function generateAndroidColorsXml(bundle: M3ThemeBundle): string {
  const lightXml = formatColorsXml(
    bundle.light,
    `Light theme — Seed ${bundle.seedHex} (${bundle.contrastLevel}) -> res/values/colors.xml`,
  );
  const darkXml = formatColorsXml(
    bundle.dark,
    `Dark theme — Seed ${bundle.seedHex} (${bundle.contrastLevel}) -> res/values-night/colors.xml`,
  );
  return `${lightXml}\n\n<!-- ======================================== -->\n<!-- res/values-night/colors.xml               -->\n<!-- ======================================== -->\n\n${darkXml}\n`;
}

function hexToSwiftColor(hex: string): string {
  const clean = hex.replace('#', '').padEnd(6, '0').slice(0, 6);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `Color(red: ${(r / 255).toFixed(3)}, green: ${(g / 255).toFixed(3)}, blue: ${(b / 255).toFixed(3)})`;
}

function hexToDartColor(hex: string): string {
  const clean = hex.replace('#', '').toUpperCase().padEnd(6, '0').slice(0, 6);
  return `Color(0xFF${clean})`;
}

function parseRadiusNum(px: string): number {
  const n = parseFloat(px);
  return Number.isFinite(n) ? n : 12;
}

export function generateSwiftUiTheme(bundle: M3ThemeBundle, shapeStyle: ShapeStyle): string {
  const shapes = getShapeTokens(shapeStyle);
  const makeStruct = (name: string, s: M3ColorScheme) => `  struct ${name} {
    static let primary = ${hexToSwiftColor(s.primary)}
    static let onPrimary = ${hexToSwiftColor(s.onPrimary)}
    static let primaryContainer = ${hexToSwiftColor(s.primaryContainer)}
    static let onPrimaryContainer = ${hexToSwiftColor(s.onPrimaryContainer)}
    static let secondary = ${hexToSwiftColor(s.secondary)}
    static let onSecondary = ${hexToSwiftColor(s.onSecondary)}
    static let secondaryContainer = ${hexToSwiftColor(s.secondaryContainer)}
    static let onSecondaryContainer = ${hexToSwiftColor(s.onSecondaryContainer)}
    static let tertiary = ${hexToSwiftColor(s.tertiary)}
    static let onTertiary = ${hexToSwiftColor(s.onTertiary)}
    static let surface = ${hexToSwiftColor(s.surface)}
    static let onSurface = ${hexToSwiftColor(s.onSurface)}
    static let surfaceContainer = ${hexToSwiftColor(s.surfaceContainer)}
    static let outline = ${hexToSwiftColor(s.outline)}
    static let error = ${hexToSwiftColor(s.error)}
    static let onError = ${hexToSwiftColor(s.onError)}
  }`;

  return `// Compose M3 Studio — SwiftUI Theme Export
// Seed: ${bundle.seedHex} · Contrast: ${bundle.contrastLevel} · Shape: ${shapeStyle}

import SwiftUI

enum AppTheme {
  enum Radius {
    static let small: CGFloat = ${parseRadiusNum(shapes.small)}
    static let medium: CGFloat = ${parseRadiusNum(shapes.medium)}
    static let large: CGFloat = ${parseRadiusNum(shapes.large)}
    static let extraLarge: CGFloat = ${parseRadiusNum(shapes.extraLarge)}
  }

${makeStruct('Light', bundle.light)}

${makeStruct('Dark', bundle.dark)}
}
`;
}

export function generateFlutterThemeDart(bundle: M3ThemeBundle, shapeStyle: ShapeStyle): string {
  const shapes = getShapeTokens(shapeStyle);
  const makeScheme = (brightness: 'light' | 'dark', s: M3ColorScheme) => `  static const ColorScheme ${brightness}Scheme = ColorScheme(
    brightness: Brightness.${brightness},
    primary: ${hexToDartColor(s.primary)},
    onPrimary: ${hexToDartColor(s.onPrimary)},
    primaryContainer: ${hexToDartColor(s.primaryContainer)},
    onPrimaryContainer: ${hexToDartColor(s.onPrimaryContainer)},
    secondary: ${hexToDartColor(s.secondary)},
    onSecondary: ${hexToDartColor(s.onSecondary)},
    secondaryContainer: ${hexToDartColor(s.secondaryContainer)},
    onSecondaryContainer: ${hexToDartColor(s.onSecondaryContainer)},
    tertiary: ${hexToDartColor(s.tertiary)},
    onTertiary: ${hexToDartColor(s.onTertiary)},
    tertiaryContainer: ${hexToDartColor(s.tertiaryContainer)},
    onTertiaryContainer: ${hexToDartColor(s.onTertiaryContainer)},
    error: ${hexToDartColor(s.error)},
    onError: ${hexToDartColor(s.onError)},
    surface: ${hexToDartColor(s.surface)},
    onSurface: ${hexToDartColor(s.onSurface)},
    surfaceContainerLowest: ${hexToDartColor(s.surfaceContainerLowest)},
    surfaceContainerLow: ${hexToDartColor(s.surfaceContainerLow)},
    surfaceContainer: ${hexToDartColor(s.surfaceContainer)},
    surfaceContainerHigh: ${hexToDartColor(s.surfaceContainerHigh)},
    surfaceContainerHighest: ${hexToDartColor(s.surfaceContainerHighest)},
    outline: ${hexToDartColor(s.outline)},
    outlineVariant: ${hexToDartColor(s.outlineVariant)},
  );`;

  return `// Compose M3 Studio — Flutter Material 3 Theme Export
// Seed: ${bundle.seedHex} · Contrast: ${bundle.contrastLevel} · Shape: ${shapeStyle}

import 'package:flutter/material.dart';

class AppM3Theme {
  static const double radiusSmall = ${parseRadiusNum(shapes.small)}.0;
  static const double radiusMedium = ${parseRadiusNum(shapes.medium)}.0;
  static const double radiusLarge = ${parseRadiusNum(shapes.large)}.0;
  static const double radiusExtraLarge = ${parseRadiusNum(shapes.extraLarge)}.0;

${makeScheme('light', bundle.light)}

${makeScheme('dark', bundle.dark)}

  static ThemeData lightTheme() => ThemeData(
        useMaterial3: true,
        colorScheme: lightScheme,
        cardTheme: CardThemeData(
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(radiusLarge),
          ),
        ),
      );

  static ThemeData darkTheme() => ThemeData(
        useMaterial3: true,
        colorScheme: darkScheme,
        cardTheme: CardThemeData(
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(radiusLarge),
          ),
        ),
      );
}
`;
}
