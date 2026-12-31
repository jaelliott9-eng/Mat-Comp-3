export type PreviewLocaleId = 'en-US' | 'ar-SA' | 'he-IL' | 'de-DE' | 'ja-JP';

export interface LocalePreviewPack {
  id: PreviewLocaleId;
  label: string;
  direction: 'ltr' | 'rtl';
  topTitle: string;
  searchPlaceholder: string;
  cardHeadline: string;
  cardBody: string;
  primaryAction: string;
  secondaryAction: string;
  navHome: string;
  navExplore: string;
  navAlerts: string;
  navSettings: string;
  chipLabels: [string, string, string];
}

export const LOCALE_PREVIEW_PACKS: LocalePreviewPack[] = [
  {
    id: 'en-US',
    label: 'English (LTR)',
    direction: 'ltr',
    topTitle: 'Material Studio',
    searchPlaceholder: 'Search components & tokens...',
    cardHeadline: 'Adaptive Dynamic Color',
    cardBody: 'Surfaces, elevation, and typography respond automatically to system scale.',
    primaryAction: 'Apply Theme',
    secondaryAction: 'Inspect',
    navHome: 'Home',
    navExplore: 'Explore',
    navAlerts: 'Alerts',
    navSettings: 'Settings',
    chipLabels: ['Compose', 'Dynamic', 'Adaptive'],
  },
  {
    id: 'ar-SA',
    label: 'العربية Arabic (RTL)',
    direction: 'rtl',
    topTitle: 'استوديو ماتيريال',
    searchPlaceholder: 'ابحث عن المكونات والرموز...',
    cardHeadline: 'الألوان الديناميكية المتكيفة',
    cardBody: 'تستجيب الأسطح والتباين ومقياس الخط تلقائياً لإعدادات النظام وإمكانية الوصول.',
    primaryAction: 'تطبيق السمة',
    secondaryAction: 'معاينة',
    navHome: 'الرئيسية',
    navExplore: 'استكشاف',
    navAlerts: 'التنبيهات',
    navSettings: 'الإعدادات',
    chipLabels: ['كومبوز', 'ديناميكي', 'متكيف'],
  },
  {
    id: 'he-IL',
    label: 'עברית Hebrew (RTL)',
    direction: 'rtl',
    topTitle: 'סטודיו מטריאל',
    searchPlaceholder: 'חפש רכיבים ואסימונים...',
    cardHeadline: 'צבע דינמי מותאם',
    cardBody: 'משטחים, עומק וטיפוגרפיה מגיבים אוטומטית לכיוון הכתיבה וגודל הגופן.',
    primaryAction: 'החל ערכה',
    secondaryAction: 'בדוק',
    navHome: 'בית',
    navExplore: 'גלה',
    navAlerts: 'התראות',
    navSettings: 'הגדרות',
    chipLabels: ['קומפוז', 'דינמי', 'מותאם'],
  },
  {
    id: 'de-DE',
    label: 'Deutsch Long Strings (LTR)',
    direction: 'ltr',
    topTitle: 'Komponentenbibliothek',
    searchPlaceholder: 'Barrierefreiheitseinstellungen suchen...',
    cardHeadline: 'Dynamische Farbschemagestaltung',
    cardBody: 'Kontrastverhältnisse und Schriftgrößenanpassungen werden für lange Wörter automatisch geprüft.',
    primaryAction: 'Übernehmen',
    secondaryAction: 'Vorschau',
    navHome: 'Startseite',
    navExplore: 'Entdecken',
    navAlerts: 'Meldungen',
    navSettings: 'Einstell.',
    chipLabels: ['Materialien', 'Barrierefrei', 'Skaliert'],
  },
  {
    id: 'ja-JP',
    label: '日本語 Japanese (LTR)',
    direction: 'ltr',
    topTitle: 'マテリアルスタジオ',
    searchPlaceholder: 'コンポーネントとトークンを検索...',
    cardHeadline: 'アダプティブ動的カラー',
    cardBody: 'サーフェスと文字サイズがシステム設定やアクセシビリティ倍率に合わせて自動調整されます。',
    primaryAction: 'テーマ適用',
    secondaryAction: '詳細を見る',
    navHome: 'ホーム',
    navExplore: '探索',
    navAlerts: '通知',
    navSettings: '設定',
    chipLabels: ['Compose', '動的カラー', '適応設計'],
  },
];

export interface AccessibilityRiskAudit {
  fontScale: number;
  direction: 'ltr' | 'rtl';
  riskLevel: 'safe' | 'caution' | 'high';
  notes: string[];
}

export function evaluateLocaleAccessibilityRisk(
  localeId: PreviewLocaleId,
  fontScale: number,
): AccessibilityRiskAudit {
  const pack = LOCALE_PREVIEW_PACKS.find((p) => p.id === localeId) ?? LOCALE_PREVIEW_PACKS[0];
  const safeScale = Number.isFinite(fontScale) ? Math.min(1.6, Math.max(0.85, fontScale)) : 1.0;
  const notes: string[] = [];

  if (pack.direction === 'rtl') {
    notes.push('Use Modifier.padding(start = ..., end = ...) instead of left/right for RTL mirroring.');
    notes.push('TopAppBar navigation arrow and trailing actions automatically flip in Compose RTL.');
  }
  if (localeId === 'de-DE') {
    notes.push('Compound words expand button & nav labels by ~30%; allow maxLines = 2 or ellipsis.');
  }
  if (safeScale >= 1.3) {
    notes.push(`At ${safeScale.toFixed(2)}x fontScale, fixed heights (e.g. 48.dp) should become heightIn(min = 48.dp).`);
  }

  const riskLevel =
    safeScale >= 1.4 || (safeScale >= 1.25 && localeId === 'de-DE')
      ? 'high'
      : safeScale >= 1.2 || pack.direction === 'rtl' || localeId === 'de-DE'
        ? 'caution'
        : 'safe';

  if (notes.length === 0) {
    notes.push('Baseline LTR and 1.0x scale layout comfortably satisfies M3 48dp touch targets.');
  }

  return {
    fontScale: safeScale,
    direction: pack.direction,
    riskLevel,
    notes,
  };
}

export function generateLocaleMultiPreviewKt(
  localeId: PreviewLocaleId,
  fontScale: number,
  packageName = 'com.studio.m3.ui',
): string {
  const safePkg = packageName.trim() || 'com.studio.m3.ui';
  const langCode = localeId.split('-')[0];
  return `package ${safePkg}

import androidx.compose.runtime.Composable
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.tooling.preview.PreviewFontScale

@Preview(name = "${localeId} Layout", locale = "${langCode}", showBackground = true)
@Preview(name = "Custom Scale ${fontScale.toFixed(2)}x", fontScale = ${fontScale.toFixed(2)}f, locale = "${langCode}", showBackground = true)
@PreviewFontScale
annotation class StudioLocaleAndScalePreviews

@StudioLocaleAndScalePreviews
@Composable
fun LocaleResponsiveCardPreview() {
    // Wrap preview content with MaterialTheme & LayoutDirection support
}`;
}
