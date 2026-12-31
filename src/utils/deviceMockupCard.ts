import { ContrastLevel, M3ThemeBundle, ShapeStyle, getShapeTokens } from './m3Color';

export interface DeviceMockupCardInput {
  appName: string;
  packageName: string;
  bundle: M3ThemeBundle;
  isDark: boolean;
  shapeStyle: ShapeStyle;
  contrastLevel: ContrastLevel;
  displayFontLabel: string;
  bodyFontLabel: string;
}

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateDeviceMockupCardSvg(input: DeviceMockupCardInput): string {
  const s = input.isDark ? input.bundle.dark : input.bundle.light;
  const shapes = getShapeTokens(input.shapeStyle);
  const bg = input.isDark ? '#0B0B0F' : '#F4F4F7';
  const cardBg = input.isDark ? '#15151C' : '#FFFFFF';
  const textPrimary = input.isDark ? '#F5F5F7' : '#111114';
  const textMuted = input.isDark ? '#9A9AA8' : '#5E5E6B';
  const radius = Math.min(28, Math.max(6, parseFloat(shapes.large) || 16));
  const title = escapeXml((input.appName.trim() || 'Compose M3 App').slice(0, 32));
  const pkg = escapeXml(input.packageName.trim() || 'com.studio.m3.app');
  const swatches = [
    { label: 'Primary', hex: s.primary },
    { label: 'Secondary', hex: s.secondary },
    { label: 'Tertiary', hex: s.tertiary },
    { label: 'Container', hex: s.primaryContainer },
    { label: 'Surface', hex: s.surface },
    { label: 'Outline', hex: s.outline },
  ];

  const swatchNodes = swatches
    .map(
      (sw, idx) => `<g transform="translate(${idx * 102}, 0)">
      <rect x="0" y="0" width="90" height="58" rx="12" fill="${sw.hex}" stroke="rgba(128,128,128,0.28)" />
      <text x="0" y="76" font-family="system-ui, sans-serif" font-size="11" font-weight="600" fill="${textPrimary}">${sw.label}</text>
      <text x="0" y="92" font-family="ui-monospace, monospace" font-size="11" fill="${textMuted}">${sw.hex}</text>
    </g>`,
    )
    .join('\n    ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="720" viewBox="0 0 1200 720">
  <rect width="1200" height="720" fill="${bg}" />
  <rect x="36" y="36" width="1128" height="648" rx="32" fill="${cardBg}" stroke="rgba(128,128,128,0.18)" />

  <!-- Left Brand & Token Panel -->
  <g transform="translate(88, 98)">
    <text x="0" y="16" font-family="ui-monospace, monospace" font-size="13" font-weight="700" fill="${s.primary}" letter-spacing="1.2">COMPOSE MATERIAL 3 STUDIO</text>
    <text x="0" y="78" font-family="system-ui, sans-serif" font-size="52" font-weight="800" fill="${textPrimary}">${title}</text>
    <text x="0" y="116" font-family="ui-monospace, monospace" font-size="15" fill="${textMuted}">${pkg}</text>

    <!-- Meta Pills -->
    <g transform="translate(0, 146)">
      <rect x="0" y="0" width="128" height="36" rx="10" fill="${s.primaryContainer}" />
      <circle cx="20" cy="18" r="7" fill="${s.primary}" />
      <text x="36" y="23" font-family="ui-monospace, monospace" font-size="13" font-weight="700" fill="${s.onPrimaryContainer}">${escapeXml(input.bundle.seedHex)}</text>

      <rect x="142" y="0" width="102" height="36" rx="10" fill="${s.secondaryContainer}" />
      <text x="193" y="23" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" font-weight="600" fill="${s.onSecondaryContainer}">${input.isDark ? 'Dark' : 'Light'}</text>

      <rect x="258" y="0" width="122" height="36" rx="10" fill="${s.tertiaryContainer}" />
      <text x="319" y="23" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" font-weight="600" fill="${s.onTertiaryContainer}">${escapeXml(input.shapeStyle)}</text>

      <rect x="394" y="0" width="124" height="36" rx="10" fill="${input.isDark ? '#252530' : '#EBEBF0'}" />
      <text x="456" y="23" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" font-weight="600" fill="${textPrimary}">${escapeXml(input.contrastLevel)} contrast</text>
    </g>

    <!-- Swatch Strip -->
    <text x="0" y="246" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="${textPrimary}">Color Roles</text>
    <g transform="translate(0, 266)">
    ${swatchNodes}
    </g>

    <!-- Typography Summary -->
    <g transform="translate(0, 412)">
      <rect x="0" y="0" width="600" height="96" rx="16" fill="${input.isDark ? '#1E1E28' : '#F4F4F8'}" />
      <text x="24" y="34" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="${textMuted}">TYPOGRAPHY PAIRING</text>
      <text x="24" y="68" font-family="system-ui, sans-serif" font-size="22" font-weight="700" fill="${textPrimary}">${escapeXml(input.displayFontLabel)}  /  ${escapeXml(input.bodyFontLabel)}</text>
    </g>
  </g>

  <!-- Right Device Frame -->
  <g transform="translate(808, 92)">
    <rect x="0" y="0" width="286" height="536" rx="44" fill="#101014" stroke="rgba(160,160,180,0.35)" stroke-width="3" />
    <rect x="12" y="12" width="262" height="512" rx="34" fill="${s.surface}" />
    <rect x="108" y="22" width="70" height="8" rx="4" fill="${s.outlineVariant}" />

    <text x="32" y="66" font-family="system-ui, sans-serif" font-size="18" font-weight="700" fill="${s.onSurface}">${title}</text>
    <rect x="28" y="84" width="230" height="122" rx="${radius}" fill="${s.primaryContainer}" />
    <text x="48" y="118" font-family="system-ui, sans-serif" font-size="13" font-weight="600" fill="${s.onPrimaryContainer}">Active Material 3 Palette</text>
    <text x="48" y="152" font-family="system-ui, sans-serif" font-size="28" font-weight="800" fill="${s.onPrimaryContainer}">${escapeXml(input.bundle.seedHex)}</text>
    <rect x="48" y="168" width="96" height="22" rx="11" fill="${s.primary}" />
    <text x="96" y="183" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="${s.onPrimary}">Preview</text>

    <rect x="28" y="222" width="108" height="104" rx="${radius * 0.85}" fill="${s.secondaryContainer}" />
    <text x="44" y="256" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="${s.onSecondaryContainer}">Steps</text>
    <text x="44" y="294" font-family="system-ui, sans-serif" font-size="26" font-weight="800" fill="${s.onSecondaryContainer}">8,420</text>

    <rect x="150" y="222" width="108" height="104" rx="${radius * 0.85}" fill="${s.tertiaryContainer}" />
    <text x="166" y="256" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="${s.onTertiaryContainer}">Shape</text>
    <text x="166" y="292" font-family="system-ui, sans-serif" font-size="19" font-weight="800" fill="${s.onTertiaryContainer}">${escapeXml(input.shapeStyle)}</text>

    <rect x="28" y="342" width="230" height="86" rx="${radius * 0.85}" fill="${s.surfaceContainerHigh}" />
    <rect x="46" y="364" width="132" height="12" rx="6" fill="${s.onSurface}" opacity="0.8" />
    <rect x="46" y="388" width="184" height="10" rx="5" fill="${s.onSurfaceVariant}" opacity="0.45" />

    <rect x="28" y="454" width="230" height="52" rx="24" fill="${s.surfaceContainer}" />
    <rect x="46" y="468" width="52" height="24" rx="12" fill="${s.primaryContainer}" />
    <circle cx="143" cy="480" r="7" fill="${s.onSurfaceVariant}" opacity="0.55" />
    <circle cx="212" cy="480" r="7" fill="${s.onSurfaceVariant}" opacity="0.55" />
  </g>
</svg>`;
}
