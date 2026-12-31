import { M3ThemeBundle, ShapeStyle, getShapeTokens } from './m3Color';

export interface PlayStoreKitInput {
  appName: string;
  packageName: string;
  tagline: string;
  bundle: M3ThemeBundle;
  shapeStyle: ShapeStyle;
}

export interface PlayStoreListingBundle {
  title: string;
  shortDescription: string;
  fullDescription: string;
  releaseNotes: string;
  privacyPolicy: string;
}

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generatePlayStoreListing(input: PlayStoreKitInput): PlayStoreListingBundle {
  const title = (input.appName.trim() || 'Compose M3 App').slice(0, 30);
  const pkg = input.packageName.trim() || 'com.studio.m3.app';
  const tagline = (
    input.tagline.trim() || 'Adaptive Material 3 design built for modern Android.'
  ).slice(0, 80);

  return {
    title,
    shortDescription: tagline,
    fullDescription: `${title} brings a responsive Material 3 interface built with Jetpack Compose, dynamic color theming, and full light, dark, and AMOLED support.

Key highlights:
• Adaptive Material You palette generated from seed ${input.bundle.seedHex} (${input.bundle.contrastLevel} contrast)
• Cohesive ${input.shapeStyle} corner system across cards, dialogs, and controls
• Smooth edge-to-edge navigation and accessible typography scaling
• Optimized for Android phones and modern OLED displays

Package ID: ${pkg}`,
    releaseNotes: `<en-US>
• Initial Play Store release of ${title} (v1.0.0)
• Material 3 dynamic color system with Light, Dark, and AMOLED surfaces
• Tuned typography, accessibility contrast checks, and adaptive app icon
</en-US>`,
    privacyPolicy: `Privacy Policy for ${title}
Effective Date: ${new Date().toISOString().slice(0, 10)}

${title} (${pkg}) respects your privacy.
- Data Collection: This starter application does not collect, sell, or share personal information with third parties.
- Local Storage: Theme preferences and in-app progress are stored locally on your device.
- Contact: Replace this line with your support email before publishing to Google Play.`,
  };
}

export function generateFeatureGraphicSvg(input: PlayStoreKitInput): string {
  const s = input.bundle.light;
  const shapes = getShapeTokens(input.shapeStyle);
  const radius = Math.min(36, Math.max(8, parseFloat(shapes.extraLarge) || 24));
  const title = escapeXml((input.appName.trim() || 'Compose M3 App').slice(0, 30));
  const tagline = escapeXml(
    (input.tagline.trim() || 'Material 3 · Light, Dark & AMOLED').slice(0, 64),
  );
  const pkg = escapeXml(input.packageName.trim() || 'com.studio.m3.app');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" viewBox="0 0 1024 500">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${s.primary}" />
      <stop offset="65%" stop-color="${s.primaryContainer}" />
      <stop offset="100%" stop-color="${s.tertiaryContainer}" />
    </linearGradient>
  </defs>
  <rect width="1024" height="500" fill="url(#bg)" />
  <circle cx="880" cy="110" r="170" fill="${s.tertiary}" opacity="0.22" />
  <circle cx="140" cy="440" r="150" fill="${s.secondary}" opacity="0.20" />

  <g transform="translate(64, 96)">
    <rect x="0" y="0" width="136" height="34" rx="17" fill="${s.surface}" opacity="0.92" />
    <circle cx="22" cy="17" r="7" fill="${s.primary}" />
    <text x="38" y="22" font-family="system-ui, sans-serif" font-size="13" font-weight="700" fill="${s.onSurface}">${escapeXml(input.bundle.seedHex)}</text>

    <text x="0" y="122" font-family="system-ui, -apple-system, sans-serif" font-size="60" font-weight="800" fill="${s.onPrimary}">${title}</text>
    <text x="0" y="172" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="500" fill="${s.onPrimary}" opacity="0.92">${tagline}</text>

    <text x="0" y="248" font-family="ui-monospace, monospace" font-size="15" font-weight="600" fill="${s.onPrimary}" opacity="0.80">${pkg} · ${escapeXml(input.shapeStyle)} · ${escapeXml(input.bundle.contrastLevel)}</text>
  </g>

  <g transform="translate(748, 66)">
    <rect x="0" y="0" width="212" height="368" rx="34" fill="#111113" stroke="rgba(255,255,255,0.28)" stroke-width="4" />
    <rect x="10" y="10" width="192" height="348" rx="26" fill="${s.surface}" />
    <rect x="78" y="18" width="56" height="6" rx="3" fill="${s.outlineVariant}" />
    <rect x="24" y="42" width="164" height="84" rx="${radius * 0.7}" fill="${s.primaryContainer}" />
    <text x="38" y="76" font-family="system-ui, sans-serif" font-size="13" font-weight="700" fill="${s.onPrimaryContainer}">${title}</text>
    <rect x="38" y="92" width="84" height="18" rx="9" fill="${s.primary}" />
    <rect x="24" y="140" width="76" height="72" rx="${radius * 0.6}" fill="${s.secondaryContainer}" />
    <rect x="112" y="140" width="76" height="72" rx="${radius * 0.6}" fill="${s.tertiaryContainer}" />
    <rect x="24" y="226" width="164" height="58" rx="${radius * 0.6}" fill="${s.surfaceContainerHigh}" />
    <rect x="24" y="302" width="164" height="40" rx="18" fill="${s.surfaceContainer}" />
    <rect x="42" y="314" width="38" height="16" rx="8" fill="${s.primaryContainer}" />
    <circle cx="110" cy="322" r="6" fill="${s.onSurfaceVariant}" opacity="0.5" />
    <circle cx="152" cy="322" r="6" fill="${s.onSurfaceVariant}" opacity="0.5" />
  </g>
</svg>`;
}
