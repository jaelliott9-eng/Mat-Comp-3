import { useState } from 'react';
import { Languages } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface StringTruncationCheckerSectionProps {
  scheme: M3ColorScheme;
}

type LocaleCode = 'en' | 'de' | 'es' | 'fr' | 'ar';

const LOCALE_LABELS: Record<
  LocaleCode,
  { name: string; rtl?: boolean; cta: string; chip: string; tabs: [string, string, string] }
> = {
  en: {
    name: 'English',
    cta: 'Apply Theme',
    chip: 'Sync Wallpaper',
    tabs: ['Home', 'Tokens', 'Export'],
  },
  de: {
    name: 'Deutsch',
    cta: 'Designschema anwenden',
    chip: 'Hintergrundbild synchronisieren',
    tabs: ['Startseite', 'Gestaltungstokens', 'Exportieren'],
  },
  es: {
    name: 'Español',
    cta: 'Aplicar tema dinámico',
    chip: 'Sincronizar fondo',
    tabs: ['Inicio', 'Tokens', 'Exportar'],
  },
  fr: {
    name: 'Français',
    cta: 'Appliquer le thème',
    chip: "Synchroniser l'écran",
    tabs: ['Accueil', 'Jetons', 'Exporter'],
  },
  ar: {
    name: 'العربية',
    rtl: true,
    cta: 'تطبيق السمة',
    chip: 'مزامنة الخلفية',
    tabs: ['الرئيسية', 'الرموز', 'تصدير'],
  },
};

export function StringTruncationCheckerSection({
  scheme,
}: StringTruncationCheckerSectionProps) {
  const [locale, setLocale] = useState<LocaleCode>('de');
  const [maxWidth, setMaxWidth] = useState(260);
  const data = LOCALE_LABELS[locale];
  const isRisky = data.cta.length > 16 && maxWidth < 290;

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Languages className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Localization String Truncation Checker
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Test English, German, Spanish, French, and Arabic (RTL) strings inside your active M3 buttons, chips, and tabs to spot clipping.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(LOCALE_LABELS) as LocaleCode[]).map((code) => {
            const active = locale === code;
            return (
              <button
                key={code}
                type="button"
                aria-pressed={active}
                onClick={() => setLocale(code)}
                className="m3-spring-fast px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer"
                style={{
                  backgroundColor: active ? scheme.primary : 'transparent',
                  color: active ? scheme.onPrimary : undefined,
                  borderColor: active ? 'transparent' : 'rgba(128,128,128,0.25)',
                }}
              >
                {LOCALE_LABELS[code].name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-5 space-y-3">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="truncation-width" className="font-medium text-neutral-700 dark:text-neutral-300">
                Simulated Container Width
              </label>
              <span className="font-mono tabular-nums font-semibold">{maxWidth}dp</span>
            </div>
            <input
              id="truncation-width"
              type="range"
              min={180}
              max={380}
              step={10}
              value={maxWidth}
              onChange={(e) => setMaxWidth(Number(e.target.value))}
              className="w-full accent-neutral-900 dark:accent-white cursor-pointer"
            />
          </div>
          <div
            className="p-3 rounded-xl text-xs"
            style={{
              backgroundColor: isRisky ? scheme.errorContainer : scheme.primaryContainer,
              color: isRisky ? scheme.onErrorContainer : scheme.onPrimaryContainer,
            }}
          >
            {isRisky
              ? `Heads up: "${data.cta}" (${data.cta.length} chars) may ellipsize or wrap at ${maxWidth}dp.`
              : `Good fit: ${data.name} labels fit comfortably at ${maxWidth}dp.`}
          </div>
        </div>

        <div className="lg:col-span-7 flex justify-center">
          <div
            dir={data.rtl ? 'rtl' : 'ltr'}
            className="m3-spring p-4 rounded-2xl border border-black/10 dark:border-white/10 space-y-3 overflow-hidden"
            style={{
              width: `${maxWidth}px`,
              maxWidth: '100%',
              backgroundColor: scheme.surfaceContainerLow,
              color: scheme.onSurface,
            }}
          >
            {/* Tabs */}
            <div
              className="grid grid-cols-3 rounded-xl p-1 gap-1"
              style={{ backgroundColor: scheme.surfaceContainerHighest }}
            >
              {data.tabs.map((tab, i) => (
                <div
                  key={tab}
                  className="px-2 py-1.5 rounded-lg text-[11px] font-semibold text-center truncate"
                  style={
                    i === 0
                      ? { backgroundColor: scheme.surfaceContainerLowest, color: scheme.primary }
                      : { color: scheme.onSurfaceVariant }
                  }
                >
                  {tab}
                </div>
              ))}
            </div>

            {/* Filter Chip */}
            <div className="flex">
              <span
                className="px-3 py-1.5 rounded-lg text-[11px] font-medium truncate max-w-full"
                style={{
                  backgroundColor: scheme.secondaryContainer,
                  color: scheme.onSecondaryContainer,
                }}
              >
                {data.chip}
              </span>
            </div>

            {/* Primary CTA Button */}
            <button
              type="button"
              className="w-full h-10 px-4 rounded-full text-xs font-semibold truncate"
              style={{
                backgroundColor: scheme.primary,
                color: scheme.onPrimary,
              }}
            >
              {data.cta}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
